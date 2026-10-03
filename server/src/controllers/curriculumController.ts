// server/src/controllers/curriculumController.ts
// Curriculum Design: semester-wise structure (CurriculumPlan ->
// CurriculumCourseEntry) plus unit-level syllabus content (SyllabusUnit).
// Reads are open to any authenticated role; every write is department-scoped
// via checkHodOrAdminAccess (same HOD-or-admin gate FPMS/exam approvals use)
// so a department's own HOD - not just institute admins - can author its
// curriculum. Approving a plan (Draft -> Approved) is ADMIN/SUPERADMIN only.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { checkHodOrAdminAccess } from "../utils/courseAccess";

import prisma from "../lib/prisma";

// ==========================================
// CURRICULUM PLANS
// ==========================================
export const getCurriculumPlans = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear } = req.query;
    const where: any = {};
    if (department) where.department = String(department);
    if (academicYear) where.academicYear = String(academicYear);
    const plans = await prisma.curriculumPlan.findMany({
      where,
      include: { _count: { select: { courseEntries: true } } },
      orderBy: [{ department: "asc" }, { academicYear: "desc" }]
    });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: "Error fetching curriculum plans" });
  }
};

export const getCurriculumPlanById = async (req: AuthRequest, res: Response) => {
  try {
    const plan = await prisma.curriculumPlan.findUnique({
      where: { id: req.params.id },
      include: { courseEntries: { include: { syllabusUnits: true }, orderBy: [{ semester: "asc" }, { courseCode: "asc" }] } }
    });
    if (!plan) return res.status(404).json({ message: "Curriculum plan not found" });
    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: "Error fetching curriculum plan" });
  }
};

export const createCurriculumPlan = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear } = req.body;
    if (!department || !academicYear) return res.status(400).json({ message: "department and academicYear are required" });
    if (!(await checkHodOrAdminAccess(req, department))) {
      return res.status(403).json({ message: "Only that department's HOD or an admin can create its curriculum plan" });
    }
    const plan = await prisma.curriculumPlan.create({ data: { department, academicYear } });
    res.status(201).json(plan);
  } catch (error: any) {
    if (error?.code === "P2002") return res.status(400).json({ message: "A curriculum plan for this department and academic year already exists" });
    res.status(500).json({ message: "Error creating curriculum plan" });
  }
};

export const updateCurriculumPlan = async (req: AuthRequest, res: Response) => {
  try {
    const plan = await prisma.curriculumPlan.findUnique({ where: { id: req.params.id } });
    if (!plan) return res.status(404).json({ message: "Curriculum plan not found" });
    if (!(await checkHodOrAdminAccess(req, plan.department))) return res.status(403).json({ message: "Access denied" });
    if (plan.status === "Approved") return res.status(400).json({ message: "An approved plan cannot be edited" });

    const { academicYear } = req.body;
    const updated = await prisma.curriculumPlan.update({ where: { id: plan.id }, data: { academicYear } });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating curriculum plan" });
  }
};

export const deleteCurriculumPlan = async (req: AuthRequest, res: Response) => {
  try {
    const plan = await prisma.curriculumPlan.findUnique({ where: { id: req.params.id } });
    if (!plan) return res.status(404).json({ message: "Curriculum plan not found" });
    if (!(await checkHodOrAdminAccess(req, plan.department))) return res.status(403).json({ message: "Access denied" });
    await prisma.curriculumPlan.delete({ where: { id: plan.id } });
    res.json({ message: "Curriculum plan deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting curriculum plan" });
  }
};

export const approveCurriculumPlan = async (req: AuthRequest, res: Response) => {
  try {
    const plan = await prisma.curriculumPlan.findUnique({ where: { id: req.params.id } });
    if (!plan) return res.status(404).json({ message: "Curriculum plan not found" });
    const updated = await prisma.curriculumPlan.update({ where: { id: plan.id }, data: { status: "Approved" } });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error approving curriculum plan" });
  }
};

// ==========================================
// COURSE ENTRIES
// ==========================================
export const addCourseEntry = async (req: AuthRequest, res: Response) => {
  try {
    const plan = await prisma.curriculumPlan.findUnique({ where: { id: req.params.id } });
    if (!plan) return res.status(404).json({ message: "Curriculum plan not found" });
    if (!(await checkHodOrAdminAccess(req, plan.department))) return res.status(403).json({ message: "Access denied" });

    const { semester, courseCode, courseName, credits, type, category } = req.body;
    if (!semester || !courseCode || !courseName) return res.status(400).json({ message: "semester, courseCode and courseName are required" });

    const entry = await prisma.curriculumCourseEntry.create({
      data: {
        planId: plan.id, semester: parseInt(semester), courseCode, courseName,
        credits: credits !== undefined ? parseFloat(credits) : 3,
        type: type || "Core", category: category || null
      }
    });
    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: "Error adding course entry" });
  }
};

const getEntryWithPlan = (entryId: string) =>
  prisma.curriculumCourseEntry.findUnique({ where: { id: entryId }, include: { plan: true } });

export const updateCourseEntry = async (req: AuthRequest, res: Response) => {
  try {
    const entry = await getEntryWithPlan(req.params.entryId);
    if (!entry) return res.status(404).json({ message: "Course entry not found" });
    if (!(await checkHodOrAdminAccess(req, entry.plan.department))) return res.status(403).json({ message: "Access denied" });

    const { semester, courseCode, courseName, credits, type, category } = req.body;
    const updated = await prisma.curriculumCourseEntry.update({
      where: { id: entry.id },
      data: {
        semester: semester !== undefined ? parseInt(semester) : undefined,
        courseCode, courseName,
        credits: credits !== undefined ? parseFloat(credits) : undefined,
        type, category
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating course entry" });
  }
};

export const deleteCourseEntry = async (req: AuthRequest, res: Response) => {
  try {
    const entry = await getEntryWithPlan(req.params.entryId);
    if (!entry) return res.status(404).json({ message: "Course entry not found" });
    if (!(await checkHodOrAdminAccess(req, entry.plan.department))) return res.status(403).json({ message: "Access denied" });
    await prisma.curriculumCourseEntry.delete({ where: { id: entry.id } });
    res.json({ message: "Course entry deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting course entry" });
  }
};

// ==========================================
// SYLLABUS UNITS
// ==========================================
export const getSyllabusUnits = async (req: AuthRequest, res: Response) => {
  try {
    const units = await prisma.syllabusUnit.findMany({ where: { courseEntryId: req.params.entryId }, orderBy: { unitNumber: "asc" } });
    res.json(units);
  } catch (error) {
    res.status(500).json({ message: "Error fetching syllabus units" });
  }
};

export const createSyllabusUnit = async (req: AuthRequest, res: Response) => {
  try {
    const entry = await getEntryWithPlan(req.params.entryId);
    if (!entry) return res.status(404).json({ message: "Course entry not found" });
    if (!(await checkHodOrAdminAccess(req, entry.plan.department))) return res.status(403).json({ message: "Access denied" });

    const { unitNumber, title, topics, hours } = req.body;
    if (!unitNumber || !title || !topics) return res.status(400).json({ message: "unitNumber, title and topics are required" });

    const unit = await prisma.syllabusUnit.create({
      data: {
        courseEntryId: entry.id, unitNumber: parseInt(unitNumber), title, topics,
        hours: hours !== undefined && hours !== "" ? parseInt(hours) : null
      }
    });
    res.status(201).json(unit);
  } catch (error: any) {
    if (error?.code === "P2002") return res.status(400).json({ message: "This course already has a unit with that number" });
    res.status(500).json({ message: "Error creating syllabus unit" });
  }
};

const getUnitWithPlan = (unitId: string) =>
  prisma.syllabusUnit.findUnique({ where: { id: unitId }, include: { courseEntry: { include: { plan: true } } } });

export const updateSyllabusUnit = async (req: AuthRequest, res: Response) => {
  try {
    const unit = await getUnitWithPlan(req.params.unitId);
    if (!unit) return res.status(404).json({ message: "Syllabus unit not found" });
    if (!(await checkHodOrAdminAccess(req, unit.courseEntry.plan.department))) return res.status(403).json({ message: "Access denied" });

    const { unitNumber, title, topics, hours } = req.body;
    const updated = await prisma.syllabusUnit.update({
      where: { id: unit.id },
      data: {
        unitNumber: unitNumber !== undefined ? parseInt(unitNumber) : undefined,
        title, topics,
        hours: hours !== undefined ? (hours === "" ? null : parseInt(hours)) : undefined
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating syllabus unit" });
  }
};

export const deleteSyllabusUnit = async (req: AuthRequest, res: Response) => {
  try {
    const unit = await getUnitWithPlan(req.params.unitId);
    if (!unit) return res.status(404).json({ message: "Syllabus unit not found" });
    if (!(await checkHodOrAdminAccess(req, unit.courseEntry.plan.department))) return res.status(403).json({ message: "Access denied" });
    await prisma.syllabusUnit.delete({ where: { id: unit.id } });
    res.json({ message: "Syllabus unit deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting syllabus unit" });
  }
};
