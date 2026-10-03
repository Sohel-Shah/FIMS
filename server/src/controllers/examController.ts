// server/src/controllers/examController.ts
// Examination & COE workflow: question-paper submission/approval, hall
// ticket generation, and revaluation requests. The existing Exam/
// ExamQuestion/StudentMark CRUD and marks entry stay in copoController.ts -
// this file only owns the new workflow concerns layered on top of Exam.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { checkCourseAccess, checkHodOrAdminAccess, getMyFacultyProfile } from "../utils/courseAccess";

import prisma from "../lib/prisma";

const getOwnStudentId = async (userId: string) => {
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  return profile?.id || null;
};

// ==========================================
// QUESTION PAPER SUBMISSION & APPROVAL
// ==========================================
export const submitExamForApproval = async (req: AuthRequest, res: Response) => {
  try {
    const exam = await prisma.exam.findUnique({ where: { id: req.params.examId } });
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    const { allowed } = await checkCourseAccess(req, exam.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });

    const updated = await prisma.exam.update({
      where: { id: exam.id },
      data: {
        status: "Submitted",
        paperUrl: req.file ? req.file.path : exam.paperUrl,
        approvedById: null,
        approvedAt: null,
        moderationRemarks: null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error submitting exam for approval" });
  }
};

export const getPendingApprovals = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear } = req.query;
    if (!department) return res.status(400).json({ message: "department is required" });
    if (!(await checkHodOrAdminAccess(req, String(department)))) {
      return res.status(403).json({ message: "Not authorized - HOD or admin access required" });
    }
    const where: any = { status: "Submitted", course: { department: String(department) } };
    if (academicYear) where.course.academicYear = String(academicYear);
    const exams = await prisma.exam.findMany({ where, include: { course: true }, orderBy: { updatedAt: "desc" } });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: "Error fetching pending approvals" });
  }
};

export const approveExam = async (req: AuthRequest, res: Response) => {
  try {
    const exam = await prisma.exam.findUnique({ where: { id: req.params.examId }, include: { course: true } });
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    if (!(await checkHodOrAdminAccess(req, exam.course.department))) {
      return res.status(403).json({ message: "Not authorized - HOD or admin access required" });
    }
    const approver = await getMyFacultyProfile(req);
    const updated = await prisma.exam.update({
      where: { id: exam.id },
      data: {
        status: "Approved",
        approvedById: approver?.id || null,
        approvedAt: new Date(),
        moderationRemarks: req.body.moderationRemarks || null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error approving exam" });
  }
};

export const rejectExam = async (req: AuthRequest, res: Response) => {
  try {
    const exam = await prisma.exam.findUnique({ where: { id: req.params.examId }, include: { course: true } });
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    if (!(await checkHodOrAdminAccess(req, exam.course.department))) {
      return res.status(403).json({ message: "Not authorized - HOD or admin access required" });
    }
    const approver = await getMyFacultyProfile(req);
    const updated = await prisma.exam.update({
      where: { id: exam.id },
      data: {
        status: "Rejected",
        approvedById: approver?.id || null,
        approvedAt: new Date(),
        moderationRemarks: req.body.moderationRemarks || null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error rejecting exam" });
  }
};

// ==========================================
// HALL TICKETS (ADMIN/SUPERADMIN only, no per-record ownership concept)
// ==========================================
export const generateHallTickets = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, semester, examCenter } = req.body;
    if (!department || !academicYear || !semester) {
      return res.status(400).json({ message: "department, academicYear and semester are required" });
    }
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { academicYear, semester: Number(semester), student: { department } },
      select: { studentId: true },
      distinct: ["studentId"]
    });
    if (enrollments.length === 0) return res.status(404).json({ message: "No enrolled students found for this department/year/semester" });

    const allocations = await prisma.$transaction(
      enrollments.map((e, index) =>
        prisma.examSeatAllocation.upsert({
          where: { studentId_academicYear_semester: { studentId: e.studentId, academicYear, semester: Number(semester) } },
          update: { examCenter: examCenter || null },
          create: {
            studentId: e.studentId,
            academicYear,
            semester: Number(semester),
            seatNumber: String(index + 1).padStart(4, "0"),
            examCenter: examCenter || null
          }
        })
      )
    );
    res.json({ message: `${allocations.length} hall ticket(s) generated`, allocations });
  } catch (error) {
    console.error("Generate Hall Tickets Error:", error);
    res.status(500).json({ message: "Error generating hall tickets" });
  }
};

async function composeHallTicket(studentId: string, academicYear?: string, semester?: number) {
  const allocation = academicYear && semester
    ? await prisma.examSeatAllocation.findUnique({ where: { studentId_academicYear_semester: { studentId, academicYear, semester } } })
    : await prisma.examSeatAllocation.findFirst({ where: { studentId }, orderBy: { generatedAt: "desc" } });
  if (!allocation) return null;

  const student = await prisma.studentProfile.findUnique({ where: { id: studentId } });
  const enrollments = await prisma.courseEnrollment.findMany({
    where: { studentId, academicYear: allocation.academicYear, semester: allocation.semester },
    include: { course: { include: { exams: { where: { examType: "End Semester" } } } } }
  });
  return { allocation, student, enrollments };
}

export const getHallTicket = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, academicYear, semester } = req.query;
    if (!studentId) return res.status(400).json({ message: "studentId is required" });
    const ticket = await composeHallTicket(String(studentId), academicYear ? String(academicYear) : undefined, semester ? Number(semester) : undefined);
    if (!ticket) return res.status(404).json({ message: "No hall ticket allocation found for this student" });
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: "Error fetching hall ticket" });
  }
};

export const getMyHallTicket = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const { academicYear, semester } = req.query;
    const ticket = await composeHallTicket(studentId, academicYear ? String(academicYear) : undefined, semester ? Number(semester) : undefined);
    if (!ticket) return res.status(404).json({ message: "No hall ticket has been generated for you yet" });
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your hall ticket" });
  }
};

// ==========================================
// REVALUATION REQUESTS
// ==========================================
export const createRevaluationRequest = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const { courseId, examId, academicYear, semester, reason } = req.body;
    if (!courseId || !academicYear || !semester || !reason) {
      return res.status(400).json({ message: "courseId, academicYear, semester and reason are required" });
    }
    const enrollment = await prisma.courseEnrollment.findFirst({ where: { studentId, courseId } });
    if (!enrollment) return res.status(403).json({ message: "You are not enrolled in this course" });

    const request = await prisma.revaluationRequest.create({
      data: { studentId, courseId, examId: examId || null, academicYear, semester: Number(semester), reason }
    });
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: "Error submitting revaluation request" });
  }
};

export const getMyRevaluationRequests = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const requests = await prisma.revaluationRequest.findMany({
      where: { studentId },
      include: { course: true },
      orderBy: { requestedAt: "desc" }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your revaluation requests" });
  }
};

export const getRevaluationRequestsForCourse = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const requests = await prisma.revaluationRequest.findMany({
      where: { courseId: course.id },
      include: { student: { select: { firstName: true, lastName: true, prn: true } } },
      orderBy: { requestedAt: "desc" }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching revaluation requests" });
  }
};

export const updateRevaluationRequest = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.revaluationRequest.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Revaluation request not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { status, revisedMarks, remarks } = req.body;
    const updated = await prisma.revaluationRequest.update({
      where: { id: existing.id },
      data: {
        status: status || existing.status,
        revisedMarks: revisedMarks !== undefined && revisedMarks !== "" ? parseFloat(revisedMarks) : existing.revisedMarks,
        remarks: remarks !== undefined ? remarks : existing.remarks,
        resolvedAt: status && status !== "Pending" ? new Date() : existing.resolvedAt
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating revaluation request" });
  }
};
