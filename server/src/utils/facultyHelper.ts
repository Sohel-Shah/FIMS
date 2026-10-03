// server/src/utils/facultyHelper.ts
import { AuthRequest } from "../middlewares/authMiddleware";
import prisma from "../lib/prisma";

/**
 * Resolves the faculty profile for a request.
 * If the user has SUPERADMIN or ADMIN role and specifies a target facultyId or userId,
 * that target profile is resolved. Otherwise, the caller's own profile is returned.
 */
export const resolveFacultyProfile = async (req: AuthRequest) => {
  const isElevated = req.user?.role === "SUPERADMIN" || req.user?.role === "ADMIN";
  const targetFacultyId = isElevated ? (req.body?.facultyId || req.query?.facultyId || req.params?.facultyId) : null;
  const targetUserId = isElevated ? (req.body?.userId || req.query?.userId) : null;

  if (targetFacultyId) {
    const profile = await prisma.facultyProfile.findUnique({ where: { id: String(targetFacultyId) } });
    if (profile) return profile;
  }

  if (targetUserId) {
    const profile = await prisma.facultyProfile.findUnique({ where: { userId: String(targetUserId) } });
    if (profile) return profile;
  }

  if (!req.user?.userId) return null;

  return await prisma.facultyProfile.findUnique({ where: { userId: req.user.userId } });
};

/**
 * Checks whether the current user is authorized to modify a specific faculty's record.
 */
export const isAuthorizedForFaculty = (req: AuthRequest, facultyProfileId?: string) => {
  if (req.user?.role === "SUPERADMIN" || req.user?.role === "ADMIN") {
    return true;
  }
  return false;
};
