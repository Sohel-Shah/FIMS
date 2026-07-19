// server/src/controllers/experienceController.ts
import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/authMiddleware";

const prisma = new PrismaClient();

// 1. Add Experience
export const addExperience = async (req: AuthRequest, res: Response) => {
  try {
    const { organization, designation, startDate, endDate, type } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    // Handle "Currently Working" (endDate might be null or empty)
    const end = endDate ? new Date(endDate) : null;

    const newExp = await prisma.experience.create({
      data: {
        facultyId: profile.id,
        organization,
        designation,
        type, // Industry or Academic
        startDate: new Date(startDate),
        endDate: end
      }
    });

    res.json(newExp);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding experience" });
  }
};

// 2. Delete Experience
export const deleteExperience = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.experience.delete({ where: { id } });
    res.json({ message: "Experience deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting experience" });
  }
};

// 3. Update Experience
export const updateExperience = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { organization, designation, startDate, endDate, type } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    // Verify ownership
    const experience = await prisma.experience.findUnique({ where: { id } });
    if (!experience || experience.facultyId !== profile.id) {
      return res.status(404).json({ message: "Experience not found or unauthorized" });
    }

    // Handle "Currently Working"
    const end = endDate ? new Date(endDate) : null;

    const updatedExp = await prisma.experience.update({
      where: { id },
      data: {
        organization,
        designation,
        type,
        startDate: new Date(startDate),
        endDate: end
      }
    });

    res.json(updatedExp);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating experience" });
  }
};