// server/src/controllers/qualificationController.ts
import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/authMiddleware";

const prisma = new PrismaClient();

// 1. Add a New Qualification
// server/src/controllers/qualificationController.ts

export const addQualification = async (req: AuthRequest, res: Response) => {
  try {
    const { degree, specialization, university, yearOfPassing } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({
      where: { userId }
    });

    if (!profile) {
      return res.status(400).json({ message: "Please save Personal Info first" });
    }

    const newQual = await prisma.qualification.create({
      data: {
        facultyId: profile.id, // <--- Correct Key
        degree,
        specialization,        // <--- Matches schema
        university,            // <--- Matches schema
        yearOfPassing: parseInt(yearOfPassing), // <--- Must be an Integer
        // proofUrl is optional, so we can skip it for now
      }
    });

    res.json(newQual);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding qualification" });
  }
};

// 2. Delete a Qualification
export const deleteQualification = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params; // Get the ID from the URL

    await prisma.qualification.delete({
      where: { id }
    });

    res.json({ message: "Qualification deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting qualification" });
  }
};

// 3. Update Qualification
export const updateQualification = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { degree, specialization, university, yearOfPassing } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    // Verify ownership
    const qualification = await prisma.qualification.findUnique({ where: { id } });
    if (!qualification || qualification.facultyId !== profile.id) {
      return res.status(404).json({ message: "Qualification not found or unauthorized" });
    }

    const updatedQual = await prisma.qualification.update({
      where: { id },
      data: {
        degree,
        specialization,
        university,
        yearOfPassing: parseInt(yearOfPassing),
      }
    });

    res.json(updatedQual);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating qualification" });
  }
};