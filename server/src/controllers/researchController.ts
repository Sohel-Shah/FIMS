// server/src/controllers/researchController.ts
// Research & Innovation: student-submitted innovation pipeline, reviewed by
// ADMIN/SUPERADMIN. No HOD gate - an individual student's submission isn't a
// departmental spending decision, matching the Library/Store/Infrastructure
// precedent rather than Leave/Purchase Requisition's HOD-approval pattern.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";

import prisma from "../lib/prisma";

const getOwnStudentId = async (userId: string) => {
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  return profile?.id || null;
};

// ==========================================
// STUDENT SELF-SERVICE
// ==========================================
export const createInnovation = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const { title, description, category, academicYear, mentorId } = req.body;
    if (!title || !description || !academicYear) return res.status(400).json({ message: "title, description and academicYear are required" });
    const innovation = await prisma.studentInnovation.create({
      data: { studentId, title, description, category: category || null, academicYear, mentorId: mentorId || null }
    });
    res.status(201).json(innovation);
  } catch (error) {
    res.status(500).json({ message: "Error submitting innovation" });
  }
};

export const getMyInnovations = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const innovations = await prisma.studentInnovation.findMany({
      where: { studentId },
      include: { mentor: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" }
    });
    res.json(innovations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your innovations" });
  }
};

// ==========================================
// ADMIN REVIEW
// ==========================================
export const getInnovations = async (req: AuthRequest, res: Response) => {
  try {
    const { status, academicYear } = req.query;
    const where: any = {};
    if (status) where.status = String(status);
    if (academicYear) where.academicYear = String(academicYear);
    const innovations = await prisma.studentInnovation.findMany({
      where,
      include: {
        student: { select: { firstName: true, lastName: true, prn: true, department: true } },
        mentor: { select: { firstName: true, lastName: true } }
      },
      orderBy: { createdAt: "desc" }
    });
    res.json(innovations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching innovations" });
  }
};

const VALID_STATUSES = ["UnderReview", "Approved", "Rejected"];

export const reviewInnovation = async (req: AuthRequest, res: Response) => {
  try {
    const { status, reviewRemarks, ipFiled } = req.body;
    if (!VALID_STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status" });
    const innovation = await prisma.studentInnovation.update({
      where: { id: req.params.id },
      data: { status, reviewRemarks: reviewRemarks ?? undefined, ipFiled: ipFiled ?? undefined, reviewedAt: new Date() }
    });
    res.json(innovation);
  } catch (error) {
    res.status(500).json({ message: "Error reviewing innovation" });
  }
};
