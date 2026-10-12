// server/src/controllers/accreditationController.ts
// Accreditation: Vision/Mission + PEOs (NBA Criterion 1) and Academic Audit
// records (NBA Criterion 8.2), plus a read-only dashboard aggregating counts
// already collected by earlier phases. ADMIN/SUPERADMIN only, no HOD gate -
// accreditation/SAR compilation is coordinated centrally, matching the
// Library precedent.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";

import prisma from "../lib/prisma";

// ==========================================
// DEPARTMENT PROFILE (Vision & Mission)
// ==========================================
export const getDepartmentProfile = async (req: AuthRequest, res: Response) => {
  try {
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department) return res.status(400).json({ message: "department is required" });
    const profile = await prisma.departmentProfile.findUnique({ where: { department } });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: "Error fetching department profile" });
  }
};

export const upsertDepartmentProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { vision, mission, department } = req.body;
    if (!department) return res.status(400).json({ message: "department is required" });
    const profile = await prisma.departmentProfile.upsert({
      where: { department },
      update: { vision: vision ?? null, mission: mission ?? null },
      create: { department, vision: vision ?? null, mission: mission ?? null }
    });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: "Error saving department profile" });
  }
};

// ==========================================
// PROGRAM EDUCATIONAL OBJECTIVES
// ==========================================
export const getPeos = async (req: AuthRequest, res: Response) => {
  try {
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department) return res.status(400).json({ message: "department is required" });
    const peos = await prisma.programEducationalObjective.findMany({
      where: { department },
      orderBy: { peoId: "asc" }
    });
    res.json(peos);
  } catch (error) {
    res.status(500).json({ message: "Error fetching PEOs" });
  }
};

export const createPeo = async (req: AuthRequest, res: Response) => {
  try {
    const { peoId, description, department } = req.body;
    if (!peoId || !description || !department) return res.status(400).json({ message: "peoId, description and department are required" });
    const peo = await prisma.programEducationalObjective.create({ data: { peoId, description, department } });
    res.status(201).json(peo);
  } catch (error: any) {
    if (error.code === "P2002") return res.status(400).json({ message: "This PEO ID already exists for this department" });
    res.status(500).json({ message: "Error creating PEO" });
  }
};

export const updatePeo = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.programEducationalObjective.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "PEO not found" });
    const { peoId, description } = req.body;
    const peo = await prisma.programEducationalObjective.update({
      where: { id: req.params.id },
      data: { peoId: peoId ?? undefined, description: description ?? undefined }
    });
    res.json(peo);
  } catch (error) {
    res.status(500).json({ message: "Error updating PEO" });
  }
};

export const deletePeo = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.programEducationalObjective.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "PEO not found" });
    await prisma.programEducationalObjective.delete({ where: { id: req.params.id } });
    res.json({ message: "PEO deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting PEO" });
  }
};

// ==========================================
// ACADEMIC AUDITS
// ==========================================
export const getAudits = async (req: AuthRequest, res: Response) => {
  try {
    const { status, academicYear } = req.query;
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department) return res.status(400).json({ message: "department is required" });
    const where: any = { department };
    if (status) where.status = String(status);
    if (academicYear) where.academicYear = String(academicYear);
    const audits = await prisma.academicAudit.findMany({ where, orderBy: { auditDate: "desc" } });
    res.json(audits);
  } catch (error) {
    res.status(500).json({ message: "Error fetching academic audits" });
  }
};

export const createAudit = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, auditDate, auditors, findings, actionTaken, status } = req.body;
    if (!department || !academicYear || !auditDate || !findings) {
      return res.status(400).json({ message: "department, academicYear, auditDate and findings are required" });
    }
    const audit = await prisma.academicAudit.create({
      data: {
        department, academicYear, auditDate: new Date(auditDate),
        auditors: auditors || null, findings, actionTaken: actionTaken || null,
        status: status || "Open"
      }
    });
    res.status(201).json(audit);
  } catch (error) {
    res.status(500).json({ message: "Error creating academic audit" });
  }
};

export const updateAudit = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.academicAudit.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Academic audit not found" });
    const { academicYear, auditDate, auditors, findings, actionTaken, status } = req.body;
    const audit = await prisma.academicAudit.update({
      where: { id: req.params.id },
      data: {
        academicYear: academicYear ?? undefined,
        auditDate: auditDate ? new Date(auditDate) : undefined,
        auditors: auditors ?? undefined,
        findings: findings ?? undefined,
        actionTaken: actionTaken ?? undefined,
        status: status ?? undefined
      }
    });
    res.json(audit);
  } catch (error) {
    res.status(500).json({ message: "Error updating academic audit" });
  }
};

// ==========================================
// DASHBOARD (read-only aggregation)
// ==========================================
export const getDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department) return res.status(400).json({ message: "department is required" });

    const [
      facultyCount, phdFacultyCount, studentCount,
      publicationCount, patentCount, projectCount,
      labCount, openAuditCount
    ] = await Promise.all([
      prisma.facultyProfile.count({ where: { department } }),
      prisma.facultyProfile.count({
        where: {
          department,
          OR: [
            { highestQualification: { contains: "Ph.D", mode: "insensitive" } },
            { highestQualification: { contains: "PhD", mode: "insensitive" } },
            { highestQualification: { contains: "Doc", mode: "insensitive" } },
            { qualifications: { some: { degree: { contains: "Ph", mode: "insensitive" } } } }
          ]
        }
      }),
      prisma.studentProfile.count({ where: { department } }),
      prisma.publication.count({ where: { faculty: { department } } }),
      prisma.patent.count({ where: { faculty: { department } } }),
      prisma.project.count({ where: { faculty: { department } } }),
      prisma.laboratory.count({ where: { department } }),
      prisma.academicAudit.count({ where: { department, status: "Open" } })
    ]);

    res.json({
      facultyCount, phdFacultyCount, studentCount,
      publicationCount, patentCount, projectCount,
      labCount, openAuditCount
    });
  } catch (error) {
    res.status(500).json({ message: "Error building accreditation dashboard" });
  }
};
