// server/src/controllers/moocController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import prisma from "../lib/prisma";

export const addMoocRecord = async (req: AuthRequest, res: Response) => {
  try {
    const { type, courseName, platform, offeredBy, gradeObtained } = req.body;
    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const newItem = await prisma.moocRecord.create({
      data: { facultyId: profile.id, type, courseName, platform, offeredBy, gradeObtained }
    });
    res.json(newItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding MOOC record" });
  }
};

export const deleteMoocRecord = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const item = await prisma.moocRecord.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Record not found" });

    if (!isAuthorizedForFaculty(req, item.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || item.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    await prisma.moocRecord.delete({ where: { id } });
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting MOOC record" });
  }
};

export const updateMoocRecord = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { type, courseName, platform, offeredBy, gradeObtained } = req.body;

    const item = await prisma.moocRecord.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Record not found" });

    if (!isAuthorizedForFaculty(req, item.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || item.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    const updated = await prisma.moocRecord.update({
      where: { id },
      data: { type, courseName, platform, offeredBy, gradeObtained }
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating MOOC record" });
  }
};
