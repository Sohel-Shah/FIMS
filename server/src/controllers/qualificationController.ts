// server/src/controllers/qualificationController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import prisma from "../lib/prisma";

// 1. Add a New Qualification
export const addQualification = async (req: AuthRequest, res: Response) => {
  try {
    const { degree, specialization, university, yearOfPassing } = req.body;
    const profile = await resolveFacultyProfile(req);

    if (!profile) {
      return res.status(400).json({ message: "Please save Personal Info first" });
    }

    const newQual = await prisma.qualification.create({
      data: {
        facultyId: profile.id,
        degree,
        specialization,
        university,
        yearOfPassing: parseInt(yearOfPassing),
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
    const { id } = req.params;

    const qualification = await prisma.qualification.findUnique({ where: { id } });
    if (!qualification) return res.status(404).json({ message: "Qualification not found" });

    if (!isAuthorizedForFaculty(req, qualification.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || qualification.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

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

    const qualification = await prisma.qualification.findUnique({ where: { id } });
    if (!qualification) return res.status(404).json({ message: "Qualification not found" });

    if (!isAuthorizedForFaculty(req, qualification.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || qualification.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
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