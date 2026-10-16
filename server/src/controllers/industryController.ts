// server/src/controllers/industryController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import { renameFileWithInitials } from "../utils/fileHelper";
import prisma from "../lib/prisma";

export const addIndustryCollaboration = async (req: AuthRequest, res: Response) => {
  try {
    const { title, companyName, place, duration, outcomes } = req.body;
    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    let proofUrl = null;
    if (req.file) {
      proofUrl = renameFileWithInitials(req.file, profile, "Industry_Collab");
    } else if (req.body.proofUrl) {
      proofUrl = req.body.proofUrl;
    }

    const newItem = await prisma.industryCollaboration.create({
      data: {
        facultyId: profile.id,
        title,
        companyName,
        place: place || null,
        duration: duration || null,
        outcomes: outcomes || null,
        proofUrl
      }
    });
    res.json(newItem);
  } catch (error) {
    console.error("Error adding industry collaboration:", error);
    res.status(500).json({ message: "Error adding industry collaboration" });
  }
};

export const deleteIndustryCollaboration = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const item = await prisma.industryCollaboration.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Record not found" });

    if (!isAuthorizedForFaculty(req, item.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || item.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    await prisma.industryCollaboration.delete({ where: { id } });
    res.json({ message: "Deleted" });
  } catch (error) {
    console.error("Error deleting industry collaboration:", error);
    res.status(500).json({ message: "Error deleting industry collaboration" });
  }
};

export const updateIndustryCollaboration = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, companyName, place, duration, outcomes } = req.body;

    const item = await prisma.industryCollaboration.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Record not found" });

    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    if (!isAuthorizedForFaculty(req, item.facultyId)) {
      if (item.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    let proofUrl = item.proofUrl;
    if (req.file) {
      proofUrl = renameFileWithInitials(req.file, profile, "Industry_Collab");
    } else if (req.body.proofUrl !== undefined) {
      proofUrl = req.body.proofUrl || null;
    }

    const updated = await prisma.industryCollaboration.update({
      where: { id },
      data: {
        title,
        companyName,
        place: place || null,
        duration: duration || null,
        outcomes: outcomes || null,
        proofUrl
      }
    });
    res.json(updated);
  } catch (error) {
    console.error("Error updating industry collaboration:", error);
    res.status(500).json({ message: "Error updating industry collaboration" });
  }
};
