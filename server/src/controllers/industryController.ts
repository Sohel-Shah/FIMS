// server/src/controllers/industryController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import prisma from "../lib/prisma";

export const addIndustryCollaboration = async (req: AuthRequest, res: Response) => {
  try {
    const { title, companyName, place, duration, outcomes } = req.body;
    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const newItem = await prisma.industryCollaboration.create({
      data: { facultyId: profile.id, title, companyName, place, duration, outcomes }
    });
    res.json(newItem);
  } catch (error) {
    console.error(error);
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
    res.status(500).json({ message: "Error deleting industry collaboration" });
  }
};

export const updateIndustryCollaboration = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, companyName, place, duration, outcomes } = req.body;

    const item = await prisma.industryCollaboration.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Record not found" });

    if (!isAuthorizedForFaculty(req, item.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || item.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    const updated = await prisma.industryCollaboration.update({
      where: { id },
      data: { title, companyName, place, duration, outcomes }
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating industry collaboration" });
  }
};
