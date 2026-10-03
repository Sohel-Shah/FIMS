// server/src/controllers/grievanceController.ts
// Student Grievance Redressal: any departmental problem a student raises,
// routed by category to the respective authority (see grievanceAccess.ts),
// always CC'ing the faculty advisor + HOD. Two-stage notification: a
// "Raised" email fires on submission, a "DeadlineSet" email fires once the
// routed authority sets a deadline (no fixed SLA - set manually per case),
// and a "Resolved" email fires on resolution.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { GRIEVANCE_CATEGORIES, resolveAuthorityEmails, resolveCcEmails, canActOnGrievance } from "../utils/grievanceAccess";
import { isAdminRole } from "../utils/courseAccess";
import { sendMail } from "../lib/mailer";

import prisma from "../lib/prisma";

const getOwnStudentId = async (userId: string) => {
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  return profile?.id || null;
};

const recordNotification = async (
  grievanceId: string,
  type: "Raised" | "DeadlineSet" | "Resolved",
  recipients: string[],
  result: { success: boolean; errorMessage?: string }
) => {
  await prisma.grievanceNotification.create({
    data: {
      grievanceId,
      type,
      recipients: recipients.join(", "),
      success: result.success,
      errorMessage: result.errorMessage || null,
    },
  });
};

// ==========================================
// STUDENT
// ==========================================
export const createGrievance = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });

    const { category, subject, description } = req.body;
    if (!category || !subject || !description) {
      return res.status(400).json({ message: "category, subject and description are required" });
    }
    if (!GRIEVANCE_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: `category must be one of: ${GRIEVANCE_CATEGORIES.join(", ")}` });
    }

    const student = await prisma.studentProfile.findUnique({ where: { id: studentId } });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    const grievance = await prisma.studentGrievance.create({
      data: { studentId, category, subject, description },
    });

    const to = await resolveAuthorityEmails(category, student.department);
    const cc = (await resolveCcEmails(studentId, student.department)).filter((e) => !to.includes(e));
    const result = await sendMail({
      to,
      cc,
      subject: `[FIMS Grievance] New ${category} grievance: ${subject}`,
      text:
        `A new grievance has been submitted by ${student.firstName} ${student.lastName} (${student.department}).\n\n` +
        `Category: ${category}\nSubject: ${subject}\nDescription: ${description}\n\n` +
        `Please review this grievance and set a resolution deadline in the FIMS system.`,
    });
    await recordNotification(grievance.id, "Raised", [...to, ...cc], result);

    res.status(201).json(grievance);
  } catch (error) {
    console.error("Create Grievance Error:", error);
    res.status(500).json({ message: "Error submitting grievance" });
  }
};

export const getMyGrievances = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const grievances = await prisma.studentGrievance.findMany({
      where: { studentId },
      include: { notifications: { orderBy: { sentAt: "asc" } } },
      orderBy: { submittedAt: "desc" },
    });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your grievances" });
  }
};

// ==========================================
// STAFF REVIEW QUEUE
// ==========================================
export const getGrievanceQueue = async (req: AuthRequest, res: Response) => {
  try {
    const role = req.user!.role;
    let where: any = {};

    if (isAdminRole(req)) {
      // ADMIN/SUPERADMIN see everything
      where = {};
    } else if (role === "INFRA_STAFF") {
      where = { category: "Infrastructure" };
    } else if (role === "LIBRARIAN") {
      where = { category: "Library" };
    } else if (role === "FACULTY") {
      // HOD-only, scoped to their own department's Academic/Other grievances
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile?.isHOD) return res.json([]);
      where = { category: { in: ["Academic", "Other"] }, student: { department: profile.department } };
    } else {
      return res.json([]);
    }

    const grievances = await prisma.studentGrievance.findMany({
      where,
      include: { student: { select: { firstName: true, lastName: true, prn: true, department: true } } },
      orderBy: { submittedAt: "desc" },
    });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "Error fetching grievance queue" });
  }
};

export const setGrievanceDeadline = async (req: AuthRequest, res: Response) => {
  try {
    const grievance = await prisma.studentGrievance.findUnique({
      where: { id: req.params.id },
      include: { student: { include: { user: { select: { email: true } } } } },
    });
    if (!grievance) return res.status(404).json({ message: "Grievance not found" });

    const allowed = await canActOnGrievance(req, grievance.category, grievance.student.department);
    if (!allowed) return res.status(403).json({ message: "You are not authorized to act on this grievance" });

    const { deadline } = req.body;
    if (!deadline) return res.status(400).json({ message: "deadline is required" });

    const updated = await prisma.studentGrievance.update({
      where: { id: grievance.id },
      data: {
        deadline: new Date(deadline),
        deadlineSetAt: new Date(),
        deadlineSetById: req.user!.userId,
        status: "InProgress",
      },
    });

    const to = [grievance.student.user.email];
    const cc = (await resolveCcEmails(grievance.studentId, grievance.student.department)).filter((e) => !to.includes(e));
    const result = await sendMail({
      to,
      cc,
      subject: `[FIMS Grievance] Deadline set for your grievance: ${grievance.subject}`,
      text:
        `Your grievance "${grievance.subject}" (${grievance.category}) has been reviewed.\n\n` +
        `Resolution deadline: ${new Date(deadline).toDateString()}\n\n` +
        `You can track its status in the FIMS Student Portal.`,
    });
    await recordNotification(grievance.id, "DeadlineSet", [...to, ...cc], result);

    res.json(updated);
  } catch (error) {
    console.error("Set Grievance Deadline Error:", error);
    res.status(500).json({ message: "Error setting deadline" });
  }
};

export const resolveGrievance = async (req: AuthRequest, res: Response) => {
  try {
    const grievance = await prisma.studentGrievance.findUnique({
      where: { id: req.params.id },
      include: { student: { include: { user: { select: { email: true } } } } },
    });
    if (!grievance) return res.status(404).json({ message: "Grievance not found" });

    const allowed = await canActOnGrievance(req, grievance.category, grievance.student.department);
    if (!allowed) return res.status(403).json({ message: "You are not authorized to act on this grievance" });

    const { status, resolutionNotes } = req.body;
    if (!status || !["Resolved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "status must be Resolved or Rejected" });
    }

    const updated = await prisma.studentGrievance.update({
      where: { id: grievance.id },
      data: { status, resolutionNotes: resolutionNotes || null, resolvedAt: new Date() },
    });

    const to = [grievance.student.user.email];
    const cc = (await resolveCcEmails(grievance.studentId, grievance.student.department)).filter((e) => !to.includes(e));
    const result = await sendMail({
      to,
      cc,
      subject: `[FIMS Grievance] Your grievance has been ${status.toLowerCase()}: ${grievance.subject}`,
      text:
        `Your grievance "${grievance.subject}" (${grievance.category}) has been marked ${status}.\n\n` +
        (resolutionNotes ? `Notes: ${resolutionNotes}\n\n` : "") +
        `You can view full details in the FIMS Student Portal.`,
    });
    await recordNotification(grievance.id, "Resolved", [...to, ...cc], result);

    res.json(updated);
  } catch (error) {
    console.error("Resolve Grievance Error:", error);
    res.status(500).json({ message: "Error resolving grievance" });
  }
};
