// server/src/controllers/fpmsController.ts
// Faculty Performance Management System: annual appraisal cycles, faculty
// self-appraisal against the 35-KPI config (fpmsKpiConfig.ts), Reporting
// Officer (RptO, HOD) review, Reviewing Officer (RevO, ADMIN/SUPERADMIN)
// finalization, and grievance redressal. State machine per appraisal:
// Draft -> SelfAppraised -> RptOReviewed -> RevOFinalized -> Communicated.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { getMyFacultyProfile, checkHodOrAdminAccess } from "../utils/courseAccess";
import { cadreFromDesignation } from "../config/fpmsKpiConfig";
import { computeKpiScore, computeFinalScore, gradeFromScore, standingFromGrade } from "../utils/fpmsScoring";
import { FPMS_CATEGORIES, FPMS_KPIS, FPMS_QUALITATIVE_PARAMS } from "../config/fpmsKpiConfig";

import prisma from "../lib/prisma";

// ==========================================
// CONFIG (any authenticated user - drives the self-appraisal + review forms)
// ==========================================
export const getConfig = async (_req: AuthRequest, res: Response) => {
  res.json({ categories: FPMS_CATEGORIES, kpis: FPMS_KPIS, qualitativeParams: FPMS_QUALITATIVE_PARAMS });
};

// ==========================================
// CYCLES
// ==========================================
export const listCycles = async (_req: AuthRequest, res: Response) => {
  try {
    const cycles = await prisma.fpmsCycle.findMany({ orderBy: { appraisalPeriod: "desc" } });
    res.json(cycles);
  } catch (error) {
    res.status(500).json({ message: "Error fetching FPMS cycles" });
  }
};

export const createCycle = async (req: AuthRequest, res: Response) => {
  try {
    const { appraisalPeriod, startDate, endDate } = req.body;
    if (!appraisalPeriod) return res.status(400).json({ message: "appraisalPeriod is required" });

    const cycle = await prisma.fpmsCycle.create({
      data: {
        appraisalPeriod,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    const activeFaculty = await prisma.facultyProfile.findMany({
      where: { status: "Active" },
      select: { id: true, designation: true },
    });

    await prisma.fpmsAppraisal.createMany({
      data: activeFaculty.map((f) => ({
        cycleId: cycle.id,
        facultyId: f.id,
        cadre: cadreFromDesignation(f.designation),
      })),
    });

    res.status(201).json({ cycle, appraisalsCreated: activeFaculty.length });
  } catch (error: any) {
    if (error.code === "P2002") return res.status(400).json({ message: "A cycle with this appraisal period already exists" });
    console.error("Create FPMS Cycle Error:", error);
    res.status(500).json({ message: "Error creating FPMS cycle" });
  }
};

// ==========================================
// FACULTY SELF-APPRAISAL
// ==========================================
export const getMyAppraisal = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getMyFacultyProfile(req);
    if (!profile) return res.status(404).json({ message: "Faculty profile not found" });

    const { period } = req.query;
    const cycle = period
      ? await prisma.fpmsCycle.findUnique({ where: { appraisalPeriod: String(period) } })
      : await prisma.fpmsCycle.findFirst({ where: { status: "Open" }, orderBy: { appraisalPeriod: "desc" } });
    if (!cycle) return res.status(404).json({ message: "No FPMS cycle found" });

    const appraisal = await prisma.fpmsAppraisal.findUnique({
      where: { cycleId_facultyId: { cycleId: cycle.id, facultyId: profile.id } },
      include: { kpiScores: true, qualitativeScores: true, grievances: true },
    });
    if (!appraisal) return res.status(404).json({ message: "No appraisal found for you in this cycle" });

    res.json({ cycle, appraisal });
  } catch (error) {
    res.status(500).json({ message: "Error fetching your appraisal" });
  }
};

async function assertOwnDraftAppraisal(req: AuthRequest, appraisalId: string) {
  const profile = await getMyFacultyProfile(req);
  if (!profile) return { ok: false as const, status: 404, message: "Faculty profile not found" };
  const appraisal = await prisma.fpmsAppraisal.findUnique({ where: { id: appraisalId } });
  if (!appraisal) return { ok: false as const, status: 404, message: "Appraisal not found" };
  if (appraisal.facultyId !== profile.id) return { ok: false as const, status: 403, message: "You do not have access to this appraisal" };
  if (appraisal.status !== "Draft") return { ok: false as const, status: 400, message: "This appraisal is no longer editable" };
  return { ok: true as const, appraisal };
}

export const saveMyKpiScore = async (req: AuthRequest, res: Response) => {
  try {
    const check = await assertOwnDraftAppraisal(req, req.params.id);
    if (!check.ok) return res.status(check.status).json({ message: check.message });

    const { selfClaimedPct, evidenceUrl, evidenceNote } = req.body;
    const kpiId = req.params.kpiId;
    const kpi = FPMS_KPIS.find((k) => k.id === kpiId);
    if (!kpi) return res.status(400).json({ message: "Unknown KPI id" });

    const pct = Math.max(0, Math.min(100, Number(selfClaimedPct) || 0));
    const selfScore = computeKpiScore(pct, kpiId, check.appraisal.cadre as any);

    const row = await prisma.fpmsKpiScore.upsert({
      where: { appraisalId_kpiId: { appraisalId: check.appraisal.id, kpiId } },
      update: { selfClaimedPct: pct, selfScore, evidenceUrl: evidenceUrl ?? undefined, evidenceNote: evidenceNote ?? undefined },
      create: { appraisalId: check.appraisal.id, kpiId, category: kpi.category, selfClaimedPct: pct, selfScore, evidenceUrl: evidenceUrl || null, evidenceNote: evidenceNote || null },
    });
    res.json(row);
  } catch (error) {
    res.status(500).json({ message: "Error saving KPI score" });
  }
};

export const saveMyQualitative = async (req: AuthRequest, res: Response) => {
  try {
    const check = await assertOwnDraftAppraisal(req, req.params.id);
    if (!check.ok) return res.status(check.status).json({ message: check.message });

    const parameterId = req.params.parameterId;
    const param = FPMS_QUALITATIVE_PARAMS.find((p) => p.id === parameterId);
    if (!param) return res.status(400).json({ message: "Unknown qualitative parameter id" });

    const { selfScore, selfNarrative } = req.body;
    const score = selfScore !== undefined ? Math.max(0, Math.min(param.maxMarks, Number(selfScore))) : null;

    const row = await prisma.fpmsQualitativeScore.upsert({
      where: { appraisalId_parameterId: { appraisalId: check.appraisal.id, parameterId } },
      update: { selfScore: score, selfNarrative: selfNarrative ?? undefined },
      create: { appraisalId: check.appraisal.id, parameterId, parameterName: param.name, selfScore: score, selfNarrative: selfNarrative || null },
    });
    res.json(row);
  } catch (error) {
    res.status(500).json({ message: "Error saving qualitative self-assessment" });
  }
};

export const submitMyAppraisal = async (req: AuthRequest, res: Response) => {
  try {
    const check = await assertOwnDraftAppraisal(req, req.params.id);
    if (!check.ok) return res.status(check.status).json({ message: check.message });

    const updated = await prisma.fpmsAppraisal.update({
      where: { id: check.appraisal.id },
      data: { status: "SelfAppraised" },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error submitting appraisal" });
  }
};

// ==========================================
// RPTO REVIEW (Reporting Officer - HOD or ADMIN/SUPERADMIN, department-scoped)
// ==========================================
export const getReviewQueue = async (req: AuthRequest, res: Response) => {
  try {
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department) return res.status(400).json({ message: "department is required" });
    const allowed = await checkHodOrAdminAccess(req, department);
    if (!allowed) return res.status(403).json({ message: "You do not have HOD/admin access to this department" });

    const appraisals = await prisma.fpmsAppraisal.findMany({
      where: { status: "SelfAppraised", faculty: { department } },
      include: { faculty: { select: { firstName: true, lastName: true, empId: true, designation: true } }, kpiScores: true, qualitativeScores: true },
      orderBy: { createdAt: "asc" },
    });
    res.json(appraisals);
  } catch (error) {
    res.status(500).json({ message: "Error fetching review queue" });
  }
};

async function assertRptoAccess(req: AuthRequest, appraisalId: string, requiredStatus: string) {
  const appraisal = await prisma.fpmsAppraisal.findUnique({ where: { id: appraisalId }, include: { faculty: { select: { department: true } } } });
  if (!appraisal) return { ok: false as const, status: 404, message: "Appraisal not found" };
  const allowed = await checkHodOrAdminAccess(req, appraisal.faculty.department);
  if (!allowed) return { ok: false as const, status: 403, message: "You do not have HOD/admin access to this appraisal" };
  if (appraisal.status !== requiredStatus) return { ok: false as const, status: 400, message: `This appraisal is not in ${requiredStatus} status` };
  return { ok: true as const, appraisal };
}

export const saveRptoKpiScore = async (req: AuthRequest, res: Response) => {
  try {
    const check = await assertRptoAccess(req, req.params.id, "SelfAppraised");
    if (!check.ok) return res.status(check.status).json({ message: check.message });

    const kpiId = req.params.kpiId;
    const existing = await prisma.fpmsKpiScore.findUnique({ where: { appraisalId_kpiId: { appraisalId: check.appraisal.id, kpiId } } });
    if (!existing) return res.status(404).json({ message: "No self-appraised score found for this KPI" });

    const { rptoAwardedPct, rptoRemark } = req.body;
    const pct = Math.max(0, Math.min(100, Number(rptoAwardedPct) || 0));
    if (existing.selfClaimedPct !== null && pct > existing.selfClaimedPct) {
      return res.status(400).json({ message: "Awarded percentage cannot exceed the faculty's self-claimed percentage" });
    }
    const rptoScore = computeKpiScore(pct, kpiId, check.appraisal.cadre as any);

    const row = await prisma.fpmsKpiScore.update({
      where: { id: existing.id },
      data: { rptoAwardedPct: pct, rptoScore, rptoRemark: rptoRemark ?? undefined },
    });
    res.json(row);
  } catch (error) {
    res.status(500).json({ message: "Error saving RptO KPI score" });
  }
};

export const saveRptoQualitative = async (req: AuthRequest, res: Response) => {
  try {
    const check = await assertRptoAccess(req, req.params.id, "SelfAppraised");
    if (!check.ok) return res.status(check.status).json({ message: check.message });

    const parameterId = req.params.parameterId;
    const param = FPMS_QUALITATIVE_PARAMS.find((p) => p.id === parameterId);
    if (!param) return res.status(400).json({ message: "Unknown qualitative parameter id" });

    const { rptoScore, rptoRemark } = req.body;
    const score = rptoScore !== undefined ? Math.max(0, Math.min(param.maxMarks, Number(rptoScore))) : null;

    const row = await prisma.fpmsQualitativeScore.upsert({
      where: { appraisalId_parameterId: { appraisalId: check.appraisal.id, parameterId } },
      update: { rptoScore: score, rptoRemark: rptoRemark ?? undefined },
      create: { appraisalId: check.appraisal.id, parameterId, parameterName: param.name, rptoScore: score, rptoRemark: rptoRemark || null },
    });
    res.json(row);
  } catch (error) {
    res.status(500).json({ message: "Error saving RptO qualitative score" });
  }
};

export const submitRptoReview = async (req: AuthRequest, res: Response) => {
  try {
    const check = await assertRptoAccess(req, req.params.id, "SelfAppraised");
    if (!check.ok) return res.status(check.status).json({ message: check.message });

    const kpiScores = await prisma.fpmsKpiScore.findMany({ where: { appraisalId: check.appraisal.id } });
    const finalQuantScore = kpiScores.reduce((sum, k) => sum + (k.rptoScore || 0), 0);

    const rpto = await getMyFacultyProfile(req);
    const updated = await prisma.fpmsAppraisal.update({
      where: { id: check.appraisal.id },
      data: {
        status: "RptOReviewed",
        finalQuantScore,
        rptoUserId: req.user!.userId,
        rptoComments: req.body?.rptoComments ?? undefined,
        rptoReviewedAt: new Date(),
      },
    });
    res.json(updated);
  } catch (error) {
    console.error("Submit RptO Review Error:", error);
    res.status(500).json({ message: "Error submitting RptO review" });
  }
};

// ==========================================
// REVO FINALIZATION (Reviewing Officer - ADMIN/SUPERADMIN, institute-wide)
// ==========================================
export const getRevoQueue = async (_req: AuthRequest, res: Response) => {
  try {
    const appraisals = await prisma.fpmsAppraisal.findMany({
      where: { status: "RptOReviewed" },
      include: { faculty: { select: { firstName: true, lastName: true, empId: true, designation: true, department: true } }, kpiScores: true, qualitativeScores: true },
      orderBy: { rptoReviewedAt: "asc" },
    });
    res.json(appraisals);
  } catch (error) {
    res.status(500).json({ message: "Error fetching RevO queue" });
  }
};

export const saveRevoQualitative = async (req: AuthRequest, res: Response) => {
  try {
    const appraisal = await prisma.fpmsAppraisal.findUnique({ where: { id: req.params.id } });
    if (!appraisal) return res.status(404).json({ message: "Appraisal not found" });
    if (appraisal.status !== "RptOReviewed") return res.status(400).json({ message: "This appraisal is not in RptOReviewed status" });

    const parameterId = req.params.parameterId;
    const param = FPMS_QUALITATIVE_PARAMS.find((p) => p.id === parameterId);
    if (!param) return res.status(400).json({ message: "Unknown qualitative parameter id" });

    const { revoScore, revoRemark } = req.body;
    const score = revoScore !== undefined ? Math.max(0, Math.min(param.maxMarks, Number(revoScore))) : null;

    const row = await prisma.fpmsQualitativeScore.upsert({
      where: { appraisalId_parameterId: { appraisalId: appraisal.id, parameterId } },
      update: { revoScore: score, revoRemark: revoRemark ?? undefined },
      create: { appraisalId: appraisal.id, parameterId, parameterName: param.name, revoScore: score, revoRemark: revoRemark || null },
    });
    res.json(row);
  } catch (error) {
    res.status(500).json({ message: "Error saving RevO qualitative score" });
  }
};

export const finalizeRevo = async (req: AuthRequest, res: Response) => {
  try {
    const appraisal = await prisma.fpmsAppraisal.findUnique({ where: { id: req.params.id } });
    if (!appraisal) return res.status(404).json({ message: "Appraisal not found" });
    if (appraisal.status !== "RptOReviewed") return res.status(400).json({ message: "This appraisal is not in RptOReviewed status" });

    const qualScores = await prisma.fpmsQualitativeScore.findMany({ where: { appraisalId: appraisal.id } });
    const finalQualScore = qualScores.reduce((sum, q) => sum + (q.revoScore || 0), 0);
    const finalScore = computeFinalScore(appraisal.finalQuantScore || 0, finalQualScore);
    const finalGrade = gradeFromScore(finalScore);
    const performanceStanding = standingFromGrade(finalGrade);

    const updated = await prisma.fpmsAppraisal.update({
      where: { id: appraisal.id },
      data: {
        status: "RevOFinalized",
        finalQualScore,
        finalScore,
        finalGrade,
        performanceStanding,
        revoUserId: req.user!.userId,
        revoJustification: req.body?.revoJustification ?? undefined,
        revoFinalizedAt: new Date(),
      },
    });
    res.json(updated);
  } catch (error) {
    console.error("Finalize RevO Error:", error);
    res.status(500).json({ message: "Error finalizing appraisal" });
  }
};

export const communicateAppraisal = async (req: AuthRequest, res: Response) => {
  try {
    const appraisal = await prisma.fpmsAppraisal.findUnique({ where: { id: req.params.id } });
    if (!appraisal) return res.status(404).json({ message: "Appraisal not found" });
    if (appraisal.status !== "RevOFinalized") return res.status(400).json({ message: "This appraisal has not been finalized yet" });

    const updated = await prisma.fpmsAppraisal.update({
      where: { id: appraisal.id },
      data: { status: "Communicated", communicatedAt: new Date() },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error communicating appraisal" });
  }
};

// ==========================================
// GRIEVANCES
// ==========================================
export const createGrievance = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getMyFacultyProfile(req);
    if (!profile) return res.status(404).json({ message: "Faculty profile not found" });

    const { appraisalId, reason } = req.body;
    if (!appraisalId || !reason) return res.status(400).json({ message: "appraisalId and reason are required" });

    const appraisal = await prisma.fpmsAppraisal.findUnique({ where: { id: appraisalId } });
    if (!appraisal) return res.status(404).json({ message: "Appraisal not found" });
    if (appraisal.facultyId !== profile.id) return res.status(403).json({ message: "You do not have access to this appraisal" });
    if (appraisal.status !== "Communicated") return res.status(400).json({ message: "You can only raise a grievance once your appraisal result has been communicated" });

    const grievance = await prisma.fpmsGrievance.create({
      data: { appraisalId, submittedById: profile.id, reason },
    });
    res.status(201).json(grievance);
  } catch (error) {
    res.status(500).json({ message: "Error submitting grievance" });
  }
};

export const getMyGrievances = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getMyFacultyProfile(req);
    if (!profile) return res.status(404).json({ message: "Faculty profile not found" });
    const grievances = await prisma.fpmsGrievance.findMany({
      where: { submittedById: profile.id },
      orderBy: { submittedAt: "desc" },
    });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your grievances" });
  }
};

export const getGrievanceQueue = async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;
    const where: any = {};
    if (status) where.status = String(status);
    const grievances = await prisma.fpmsGrievance.findMany({
      where,
      include: { submittedBy: { select: { firstName: true, lastName: true, empId: true, department: true } }, appraisal: { select: { cycleId: true, finalGrade: true } } },
      orderBy: { submittedAt: "asc" },
    });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "Error fetching grievances" });
  }
};

export const resolveGrievance = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.fpmsGrievance.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Grievance not found" });

    const { status, remarks } = req.body;
    const VALID = ["UnderReview", "Resolved", "Rejected"];
    if (!VALID.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const resolver = await getMyFacultyProfile(req);
    const updated = await prisma.fpmsGrievance.update({
      where: { id: existing.id },
      data: {
        status,
        remarks: remarks ?? undefined,
        resolvedAt: status === "UnderReview" ? undefined : new Date(),
        resolvedById: resolver?.id || undefined,
      },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error resolving grievance" });
  }
};
