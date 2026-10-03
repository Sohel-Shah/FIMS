// server/src/controllers/thesisController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import prisma from "../lib/prisma";

// 1. Add Thesis Supervision
export const addThesis = async (req: AuthRequest, res: Response) => {
  try {
    const { studentName, program, status, year } = req.body;
    const profile = await resolveFacultyProfile(req);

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

    const thesis = await prisma.thesisSupervision.findUnique({ where: { id } });
    if (!thesis) return res.status(404).json({ message: "Record not found" });

    if (!isAuthorizedForFaculty(req, thesis.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || thesis.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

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

    const thesis = await prisma.thesisSupervision.findUnique({ where: { id } });
    if (!thesis) return res.status(404).json({ message: "Record not found" });

    if (!isAuthorizedForFaculty(req, thesis.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || thesis.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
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