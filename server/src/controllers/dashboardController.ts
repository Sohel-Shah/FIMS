// server/src/controllers/dashboardController.ts
import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/authMiddleware";

const prisma = new PrismaClient();

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get the profile ID first
    const profile = await prisma.facultyProfile.findUnique({
      where: { userId },
      select: { id: true, firstName: true }
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const facultyId = profile.id;

    // 1. Calculate Research Funding (Sum of all project amounts)
    const funding = await prisma.project.aggregate({
      where: { facultyId },
      _sum: { amount: true }
    });

    // 2. Calculate Total Impact Factor (Replacing removed 'citationCount')
    // We use Impact Factor now as per your new schema
    const impactStats = await prisma.publication.aggregate({
      where: { facultyId },
      _sum: { impactFactor: true }
    });

    // 3. Get Counts for all modules
    const pubCount = await prisma.publication.count({ where: { facultyId } });
    const projectCount = await prisma.project.count({ where: { facultyId } });
    const studentCount = await prisma.thesisSupervision.count({ where: { facultyId } });
    const trainingCount = await prisma.event.count({ where: { facultyId } });
    const patentCount = await prisma.patent.count({ where: { facultyId } }); // <--- Added Patent Count

    res.json({
      userName: profile.firstName,
      totalGrant: funding._sum.amount || 0,
      totalImpactFactor: impactStats._sum.impactFactor || 0, // <--- Updated metric
      counts: {
        publications: pubCount,
        projects: projectCount,
        students: studentCount,
        trainings: trainingCount,
        patents: patentCount // <--- Added to response
      }
    });

  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({ message: "Error fetching dashboard stats" });
  }
};