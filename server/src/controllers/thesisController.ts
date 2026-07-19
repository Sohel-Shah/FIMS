// server/src/controllers/thesisController.ts
import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/authMiddleware";

const prisma = new PrismaClient();

// 1. Add Thesis Supervision
export const addThesis = async (req: AuthRequest, res: Response) => {
  try {
    const { studentName, program, status, year } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const newThesis = await prisma.thesisSupervision.create({
      data: {
        facultyId: profile.id,
        studentName,
        program,
        status,
        year: parseInt(year)
      }
    });

    res.json(newThesis);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding thesis record" });
  }
};

// 2. Delete Thesis Record
export const deleteThesis = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.thesisSupervision.delete({ where: { id } });
    res.json({ message: "Record deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting record" });
  }
};

// 3. Update Thesis Record
export const updateThesis = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { studentName, program, status, year } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    // Verify ownership
    const thesis = await prisma.thesisSupervision.findUnique({ where: { id } });
    if (!thesis || thesis.facultyId !== profile.id) {
      return res.status(404).json({ message: "Record not found or unauthorized" });
    }

    const updatedThesis = await prisma.thesisSupervision.update({
      where: { id },
      data: {
        studentName,
        program,
        status,
        year: parseInt(year)
      }
    });

    res.json(updatedThesis);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating record" });
  }
};