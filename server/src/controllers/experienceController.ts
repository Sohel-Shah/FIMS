// server/src/controllers/experienceController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import { renameFileWithInitials } from "../utils/fileHelper";
import prisma from "../lib/prisma";

// 1. Add Experience
export const addExperience = async (req: AuthRequest, res: Response) => {
  try {
    const { organization, designation, startDate, endDate, type } = req.body;
    const profile = await resolveFacultyProfile(req);

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const end = (endDate && endDate !== "" && endDate !== "null") ? new Date(endDate) : null;

    let proofUrl = null;
    if (req.file) {
      proofUrl = renameFileWithInitials(req.file, profile, "Experience_Letter");
    } else if (req.body.proofUrl) {
      proofUrl = req.body.proofUrl;
    }

    const newExp = await prisma.experience.create({
      data: {
        facultyId: profile.id,
        organization,
        designation,
        type,
        startDate: new Date(startDate),
        endDate: end,
        proofUrl
      }
    });

    res.json(newExp);
  } catch (error) {
    console.error("Error adding experience:", error);
    res.status(500).json({ message: "Error adding experience" });
  }
};

// 2. Delete Experience
export const deleteExperience = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const experience = await prisma.experience.findUnique({ where: { id } });
    if (!experience) return res.status(404).json({ message: "Experience not found" });

    if (!isAuthorizedForFaculty(req, experience.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || experience.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    await prisma.experience.delete({ where: { id } });
    res.json({ message: "Experience deleted" });
  } catch (error) {
    console.error("Error deleting experience:", error);
    res.status(500).json({ message: "Error deleting experience" });
  }
};

// 3. Update Experience
export const updateExperience = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { organization, designation, startDate, endDate, type } = req.body;

    const experience = await prisma.experience.findUnique({ where: { id } });
    if (!experience) return res.status(404).json({ message: "Experience not found" });

    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    if (!isAuthorizedForFaculty(req, experience.facultyId)) {
      if (experience.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    const end = (endDate && endDate !== "" && endDate !== "null") ? new Date(endDate) : null;

    let proofUrl = experience.proofUrl;
    if (req.file) {
      proofUrl = renameFileWithInitials(req.file, profile, "Experience_Letter");
    } else if (req.body.proofUrl !== undefined) {
      proofUrl = req.body.proofUrl || null;
    }

    const updatedExp = await prisma.experience.update({
      where: { id },
      data: {
        organization,
        designation,
        type,
        startDate: new Date(startDate),
        endDate: end,
        proofUrl
      }
    });

    res.json(updatedExp);
  } catch (error) {
    console.error("Error updating experience:", error);
    res.status(500).json({ message: "Error updating experience" });
  }
};