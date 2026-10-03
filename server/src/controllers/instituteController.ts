// server/src/controllers/instituteController.ts
// Institute-wide, read-only summary: branches, capacity, lab/faculty/
// student/asset counts. Open to every authenticated role (including
// STUDENT) - no authorize() gate at the route layer, this is a public-to-
// the-institute dashboard, not an administrative surface.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";

import prisma from "../lib/prisma";

export const getInstituteSummary = async (req: AuthRequest, res: Response) => {
  try {
    const [
      departmentProfiles, labCounts, facultyCounts, studentCounts, assetCounts,
      totalFaculty, totalStudents, totalLabs, totalAssets, openMaintenanceRequests
    ] = await Promise.all([
      prisma.departmentProfile.findMany({ orderBy: { department: "asc" } }),
      prisma.laboratory.groupBy({ by: ["department"], _count: true }),
      prisma.facultyProfile.groupBy({ by: ["department"], _count: true }),
      prisma.studentProfile.groupBy({ by: ["department"], _count: true }),
      prisma.infrastructureAsset.groupBy({ by: ["department"], _count: true }),
      prisma.facultyProfile.count(),
      prisma.studentProfile.count(),
      prisma.laboratory.count(),
      prisma.infrastructureAsset.count(),
      prisma.maintenanceRequest.count({ where: { status: { not: "Resolved" } } })
    ]);

    // Union of every department name seen anywhere, so a department shows up
    // even if it only has a DepartmentProfile row (vision/mission set before
    // any faculty/students/labs exist) or vice versa.
    const departmentNames = new Set<string>();
    departmentProfiles.forEach((d) => departmentNames.add(d.department));
    labCounts.forEach((d) => departmentNames.add(d.department));
    facultyCounts.forEach((d) => departmentNames.add(d.department));
    studentCounts.forEach((d) => departmentNames.add(d.department));

    const countFor = (rows: { department: string | null; _count: number }[], dept: string) =>
      rows.find((r) => r.department === dept)?._count || 0;

    const departments = await Promise.all(
      Array.from(departmentNames).sort().map(async (department) => {
        const profile = departmentProfiles.find((d) => d.department === department);
        const hod = await prisma.facultyProfile.findFirst({
          where: { department, isHOD: true },
          select: { firstName: true, lastName: true }
        });
        return {
          department,
          sanctionedIntake: profile?.sanctionedIntake ?? null,
          establishedYear: profile?.establishedYear ?? null,
          vision: profile?.vision ?? null,
          mission: profile?.mission ?? null,
          hodName: hod ? `${hod.firstName} ${hod.lastName}` : null,
          facultyCount: countFor(facultyCounts, department),
          studentCount: countFor(studentCounts, department),
          labCount: countFor(labCounts, department),
          infraAssetCount: countFor(assetCounts, department)
        };
      })
    );

    res.json({
      kpis: {
        totalFaculty,
        totalStudents,
        totalLabs,
        totalAssets,
        openMaintenanceRequests,
        totalDepartments: departments.length
      },
      departments
    });
  } catch (error) {
    console.error("Institute Summary Error:", error);
    res.status(500).json({ message: "Error fetching institute summary" });
  }
};
