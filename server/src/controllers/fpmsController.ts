// server/src/controllers/fpmsController.ts
// Faculty Performance Management System: annual appraisal cycles, faculty
// self-appraisal against the 35-KPI config (fpmsKpiConfig.ts), Reporting
// Officer (RptO, HOD) review, Reviewing Officer (RevO, ADMIN/SUPERADMIN)
// finalization, and grievance redressal. State machine per appraisal:
// Draft -> SelfAppraised -> RptOReviewed -> RevOFinalized -> Communicated.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { getMyFacultyProfile, checkHodOrAdminAccess } from "../utils/courseAccess";
import { cadreFromDesignation, getMaxMarks } from "../config/fpmsKpiConfig";
import { computeKpiScore, computeFinalScore, gradeFromScore, standingFromGrade } from "../utils/fpmsScoring";
import { FPMS_CATEGORIES, FPMS_KPIS, FPMS_QUALITATIVE_PARAMS } from "../config/fpmsKpiConfig";
import { APPRAISAL_TABLES, FORM_META, QUALITATIVE_MAX, QUALITATIVE_TOPICS } from "../config/fpmsAppraisalTemplate";
import { AppraisalFormData, sanitizeFormData, scoreAppraisalForm } from "../utils/fpmsAppraisalScoring";
import { ayStartYear, buildAutoFilledForm } from "../services/fpmsAppraisalAutoFill";
import { appraisalFileName, exportAppraisalWorkbook } from "../services/fpmsAppraisalExcel";
import { getCurrentAcademicYear } from "../utils/academicYear";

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
// Academic years a faculty member can appraise: the institute's AcademicYear
// records plus any existing cycles, newest first, normalized to "YYYY-YYYY".
async function appraisalPeriods() {
  const [years, cycles] = await Promise.all([
    prisma.academicYear.findMany({ where: { isArchived: false }, select: { year: true, isActive: true } }),
    prisma.fpmsCycle.findMany({ select: { appraisalPeriod: true } }),
  ]);
  const set = new Set<string>([...years.map((y) => y.year), ...cycles.map((c) => c.appraisalPeriod)]);
  const active = years.find((y) => y.isActive)?.year || getCurrentAcademicYear();
  return { periods: [...set].sort().reverse(), active };
}

// The year being appraised is normally the one that just ended, so with no
// open cycle the default is the year before the active academic year.
function previousPeriod(ay: string) {
  const start = ayStartYear(ay);
  return start ? `${start - 1}-${start}` : ay;
}

export const getMyAppraisal = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getMyFacultyProfile(req);
    if (!profile) return res.status(404).json({ message: "Faculty profile not found" });

    const { periods, active } = await appraisalPeriods();
    let period = req.query.period ? String(req.query.period) : "";
    if (!period) {
      const open = await prisma.fpmsCycle.findFirst({ where: { status: "Open" }, orderBy: { appraisalPeriod: "desc" } });
      period = open?.appraisalPeriod || previousPeriod(active);
    }
    if (!/^\d{4}-\d{4}$/.test(period)) return res.status(400).json({ message: "Appraisal period must look like 2025-2026" });

    let cycle = await prisma.fpmsCycle.findUnique({ where: { appraisalPeriod: period } });
    if (!cycle) {
      const start = ayStartYear(period)!;
      if (!periods.includes(period) && (start < 2000 || start > new Date().getFullYear())) {
        return res.status(400).json({ message: `Unknown academic year ${period}` });
      }
      cycle = await prisma.fpmsCycle.upsert({ where: { appraisalPeriod: period }, update: {}, create: { appraisalPeriod: period } });
    }

    const appraisal = await prisma.fpmsAppraisal.upsert({
      where: { cycleId_facultyId: { cycleId: cycle.id, facultyId: profile.id } },
      update: {},
      create: { cycleId: cycle.id, facultyId: profile.id, cadre: cadreFromDesignation(profile.designation) },
      include: { kpiScores: true, qualitativeScores: true, grievances: true },
    });

    const { formData, ...rest } = appraisal;
    res.json({ cycle, appraisal: { ...rest, hasForm: !!formData }, periods: periods.includes(period) ? periods : [period, ...periods] });
  } catch (error) {
    console.error("Get My Appraisal Error:", error);
    res.status(500).json({ message: "Error fetching your appraisal" });
  }
};

// ==========================================
// ANNEXURE 2 SELF-APPRAISAL WORKBOOK (auto-fill, edit, Excel export)
// ==========================================
function templateMeta(cadre: string) {
  return {
    forms: FORM_META,
    tables: APPRAISAL_TABLES,
    qualitativeTopics: QUALITATIVE_TOPICS.map(({ name, prompt }) => ({ name, prompt })),
    qualitativeMax: QUALITATIVE_MAX,
    maxMarks: Object.fromEntries(APPRAISAL_TABLES.map((t) => [t.code, getMaxMarks(t.kpiId, cadre as any)])),
  };
}

function scoreForm(form: AppraisalFormData, cadre: string) {
  return scoreAppraisalForm(form, cadre, (kpiId) => getMaxMarks(kpiId, cadre as any));
}

// Mirrors workbook scores into the existing per-KPI rows so the RptO/RevO
// review screens see what the faculty claimed in the workbook (run on submit).
async function syncWorkbookScores(appraisalId: string, form: AppraisalFormData, summary: ReturnType<typeof scoreForm>) {
  const ops = summary.kpis.map((k) => {
    const def = FPMS_KPIS.find((x) => x.id === k.kpiId);
    const entries = (form.tables[k.code] || []).length;
    const selfClaimedPct = k.maxMarks > 0 ? Math.round(Math.min(100, (k.score / k.maxMarks) * 100)) : 0;
    const evidenceNote = `Annexure 2 workbook: ${entries} entr${entries === 1 ? "y" : "ies"}, self-review score ${k.score}`;
    return prisma.fpmsKpiScore.upsert({
      where: { appraisalId_kpiId: { appraisalId, kpiId: k.kpiId } },
      update: { selfScore: k.score, selfClaimedPct, evidenceNote },
      create: { appraisalId, kpiId: k.kpiId, category: def?.category || k.kpiId[0], selfScore: k.score, selfClaimedPct, evidenceNote },
    });
  });
  FPMS_QUALITATIVE_PARAMS.forEach((p, i) => {
    const q = form.qualitative[i];
    if (!q) return;
    const selfScore = q.score === null ? null : Math.round(q.score);
    ops.push(
      prisma.fpmsQualitativeScore.upsert({
        where: { appraisalId_parameterId: { appraisalId, parameterId: p.id } },
        update: { selfScore, selfNarrative: q.narrative || null },
        create: { appraisalId, parameterId: p.id, parameterName: p.name, selfScore, selfNarrative: q.narrative || null },
      }) as any
    );
  });
  await prisma.$transaction(ops);
}

async function loadOwnAppraisal(req: AuthRequest, appraisalId: string) {
  const profile = await getMyFacultyProfile(req);
  if (!profile) return { ok: false as const, status: 404, message: "Faculty profile not found" };
  const appraisal = await prisma.fpmsAppraisal.findUnique({ where: { id: appraisalId }, include: { cycle: true } });
  if (!appraisal) return { ok: false as const, status: 404, message: "Appraisal not found" };
  if (appraisal.facultyId !== profile.id) return { ok: false as const, status: 403, message: "You do not have access to this appraisal" };
  return { ok: true as const, appraisal };
}

export const getMyAppraisalForm = async (req: AuthRequest, res: Response) => {
  try {
    const check = await loadOwnAppraisal(req, req.params.id);
    if (!check.ok) return res.status(check.status).json({ message: check.message });
    const { appraisal } = check;

    let form: AppraisalFormData;
    if (appraisal.formData) {
      form = appraisal.formData as unknown as AppraisalFormData;
    } else {
      form = await buildAutoFilledForm(appraisal.facultyId, appraisal.cycle.appraisalPeriod, appraisal.cadre);
      if (appraisal.status === "Draft") {
        await prisma.fpmsAppraisal.update({ where: { id: appraisal.id }, data: { formData: form as any } });
      }
    }
    res.json({ form, scores: scoreForm(form, appraisal.cadre), template: templateMeta(appraisal.cadre), editable: appraisal.status === "Draft" });
  } catch (error) {
    console.error("Get Appraisal Form Error:", error);
    res.status(500).json({ message: "Error loading your appraisal form" });
  }
};

export const saveMyAppraisalForm = async (req: AuthRequest, res: Response) => {
  try {
    const check = await assertOwnDraftAppraisal(req, req.params.id);
    if (!check.ok) return res.status(check.status).json({ message: check.message });
    const { appraisal } = check;

    const existing = (appraisal.formData || {}) as any;
    const form = sanitizeFormData(req.body?.form, existing.header || { academicYear: "", facultyName: "", department: "", designation: appraisal.cadre, email: "" });
    const summary = scoreForm(form, appraisal.cadre);
    await prisma.fpmsAppraisal.update({ where: { id: appraisal.id }, data: { formData: form as any } });
    res.json({ form, scores: summary });
  } catch (error) {
    console.error("Save Appraisal Form Error:", error);
    res.status(500).json({ message: "Error saving your appraisal form" });
  }
};

// Re-reads FIMS records. Tables FIMS has data for are replaced; tables it has
// nothing for keep the faculty's own entries. Qualitative answers are kept.
export const refreshMyAppraisalForm = async (req: AuthRequest, res: Response) => {
  try {
    const check = await assertOwnDraftAppraisal(req, req.params.id);
    if (!check.ok) return res.status(check.status).json({ message: check.message });
    const { appraisal } = check;
    const cycle = await prisma.fpmsCycle.findUnique({ where: { id: appraisal.cycleId } });

    const fresh = await buildAutoFilledForm(appraisal.facultyId, cycle!.appraisalPeriod, appraisal.cadre);
    const old = appraisal.formData as unknown as AppraisalFormData | null;
    if (old) {
      for (const def of APPRAISAL_TABLES) {
        if (!fresh.sources?.[def.code]) {
          fresh.tables[def.code] = old.tables?.[def.code] || [];
          fresh.params[def.code] = old.params?.[def.code] ?? null;
        }
      }
      fresh.qualitative = old.qualitative || fresh.qualitative;
    }
    const summary = scoreForm(fresh, appraisal.cadre);
    await prisma.fpmsAppraisal.update({ where: { id: appraisal.id }, data: { formData: fresh as any } });
    res.json({ form: fresh, scores: summary });
  } catch (error) {
    console.error("Refresh Appraisal Form Error:", error);
    res.status(500).json({ message: "Error refreshing your appraisal from FIMS data" });
  }
};

// Owner, the HOD of the faculty's department, or ADMIN/SUPERADMIN.
export const exportAppraisalExcel = async (req: AuthRequest, res: Response) => {
  try {
    const appraisal = await prisma.fpmsAppraisal.findUnique({
      where: { id: req.params.id },
      include: { cycle: true, faculty: { select: { id: true, department: true } } },
    });
    if (!appraisal) return res.status(404).json({ message: "Appraisal not found" });
    const profile = await getMyFacultyProfile(req);
    const isOwner = !!profile && profile.id === appraisal.facultyId;
    if (!isOwner && !(await checkHodOrAdminAccess(req, appraisal.faculty.department))) {
      return res.status(403).json({ message: "You do not have access to this appraisal" });
    }

    const form = appraisal.formData
      ? (appraisal.formData as unknown as AppraisalFormData)
      : await buildAutoFilledForm(appraisal.facultyId, appraisal.cycle.appraisalPeriod, appraisal.cadre);
    const buffer = await exportAppraisalWorkbook(form, appraisal.cadre);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="${appraisalFileName(form)}"`);
    res.send(buffer);
  } catch (error) {
    console.error("Export Appraisal Excel Error:", error);
    res.status(500).json({ message: "Error generating the appraisal workbook" });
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

    // Workbook appraisals hand their per-KPI scores to the RptO/RevO review here.
    if (check.appraisal.formData) {
      const form = check.appraisal.formData as unknown as AppraisalFormData;
      await syncWorkbookScores(check.appraisal.id, form, scoreForm(form, check.appraisal.cadre));
    }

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
