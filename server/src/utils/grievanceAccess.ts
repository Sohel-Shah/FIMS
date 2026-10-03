// server/src/utils/grievanceAccess.ts
// Category -> recipient routing and access control for the Student
// Grievance module. Recipients are resolved live at send-time from
// category + department + Role, rather than stored as a FK, so routing
// never goes stale if staff change.
import { AuthRequest } from "../middlewares/authMiddleware";
import { checkHodOrAdminAccess, isAdminRole } from "./courseAccess";

import prisma from "../lib/prisma";

export const GRIEVANCE_CATEGORIES = ["Academic", "Infrastructure", "Library", "Administrative", "Other"] as const;
export type GrievanceCategory = typeof GRIEVANCE_CATEGORIES[number];

async function getDepartmentHodEmail(department: string): Promise<string | null> {
  const hod = await prisma.facultyProfile.findFirst({
    where: { department, isHOD: true },
    include: { user: { select: { email: true } } },
  });
  return hod?.user.email || null;
}

// Primary "To" recipients for a category.
export async function resolveAuthorityEmails(category: string, department: string): Promise<string[]> {
  if (category === "Infrastructure") {
    const users = await prisma.user.findMany({ where: { role: "INFRA_STAFF" }, select: { email: true } });
    return users.map((u) => u.email);
  }
  if (category === "Library") {
    const users = await prisma.user.findMany({ where: { role: "LIBRARIAN" }, select: { email: true } });
    return users.map((u) => u.email);
  }
  if (category === "Administrative") {
    const users = await prisma.user.findMany({ where: { role: { in: ["ADMIN", "SUPERADMIN"] } }, select: { email: true } });
    return users.map((u) => u.email);
  }
  // Academic | Other
  const hodEmail = await getDepartmentHodEmail(department);
  return hodEmail ? [hodEmail] : [];
}

// Always-CC list: the student's faculty advisor + the department HOD,
// deduped against whatever's already in the "To" list by the caller.
export async function resolveCcEmails(studentId: string, department: string): Promise<string[]> {
  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: { facultyAdvisor: { include: { user: { select: { email: true } } } } },
  });
  const emails = new Set<string>();
  if (student?.facultyAdvisor) emails.add(student.facultyAdvisor.user.email);
  const hodEmail = await getDepartmentHodEmail(department);
  if (hodEmail) emails.add(hodEmail);
  return Array.from(emails);
}

// Server-side gate for who may set a deadline / resolve a grievance of a
// given category, for a student in the given department.
export async function canActOnGrievance(req: AuthRequest, category: string, department: string): Promise<boolean> {
  if (category === "Infrastructure") return isAdminRole(req) || req.user?.role === "INFRA_STAFF";
  if (category === "Library") return isAdminRole(req) || req.user?.role === "LIBRARIAN";
  if (category === "Administrative") return isAdminRole(req);
  // Academic | Other
  return checkHodOrAdminAccess(req, department);
}
