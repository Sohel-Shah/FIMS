// server/src/utils/courseAccess.ts
// Shared ownership-check helpers for course-scoped and department-scoped
// resources, used by teachingController.ts and examController.ts. Mirrors
// the identical local helpers already in copoController.ts (left untouched
// there to avoid refactoring working code) so we don't triplicate this a
// third time.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";

import prisma from "../lib/prisma";

export const isAdminRole = (req: AuthRequest) => req.user?.role === "ADMIN" || req.user?.role === "SUPERADMIN";

export async function getMyFacultyProfile(req: AuthRequest) {
  return prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
}

export async function checkCourseAccess(req: AuthRequest, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return { course: null, allowed: false };
  if (isAdminRole(req)) return { course, allowed: true };
  const profile = await getMyFacultyProfile(req);
  return { course, allowed: !!profile && course.facultyId === profile.id };
}

// Exam approval and department-wide "pending" lists are a department-authority
// action, not a course-ownership one: any faculty flagged isHOD in that
// department, or admin/superadmin.
export async function checkHodOrAdminAccess(req: AuthRequest, department: string) {
  if (isAdminRole(req)) return true;
  const profile = await getMyFacultyProfile(req);
  return !!profile && profile.department === department && profile.isHOD === true;
}

// Institute-wide READ authority: ADMIN/SUPERADMIN, or any FacultyProfile
// flagged isHOD - elevated to see every department's data, on top of (not
// replacing) their existing department-scoped approval powers from
// checkHodOrAdminAccess above.
export async function isInstituteWideReader(req: AuthRequest) {
  if (isAdminRole(req)) return true;
  const profile = await getMyFacultyProfile(req);
  return !!profile?.isHOD;
}
