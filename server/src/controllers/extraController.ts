// server/src/controllers/extraController.ts
import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/authMiddleware";

const prisma = new PrismaClient();

// MEMBERSHIPS
export const addMembership = async (req: AuthRequest, res: Response) => {
  try {
    const { societyName, membershipId, type, grade } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    // Ensure the model name in schema.prisma is 'Membership' (capital M), 
    // so prisma.membership (lowercase) is generated.
    const newItem = await prisma.membership.create({
      data: {
        facultyId: profile.id,
        societyName,
        membershipId,
        type,
        grade
      }
    });
    res.json(newItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding membership" });
  }
};

export const deleteMembership = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.membership.delete({ where: { id } });
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting membership" });
  }
};

export const updateMembership = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { societyName, membershipId, type, grade } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const item = await prisma.membership.findUnique({ where: { id } });
    if (!item || item.facultyId !== profile.id) {
      return res.status(404).json({ message: "Membership not found or unauthorized" });
    }

    const updated = await prisma.membership.update({
      where: { id },
      data: { societyName, membershipId, type, grade }
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating membership" });
  }
};

// AWARDS
export const addAward = async (req: AuthRequest, res: Response) => {
  try {
    const { title, agency, year, description } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const newItem = await prisma.award.create({
      data: {
        facultyId: profile.id,
        title,
        agency,
        year: parseInt(year),
        description
      }
    });
    res.json(newItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding award" });
  }
};

export const deleteAward = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.award.delete({ where: { id } });
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting award" });
  }
};

export const updateAward = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, agency, year, description } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const item = await prisma.award.findUnique({ where: { id } });
    if (!item || item.facultyId !== profile.id) {
      return res.status(404).json({ message: "Award not found or unauthorized" });
    }

    const updated = await prisma.award.update({
      where: { id },
      data: {
        title,
        agency,
        year: parseInt(year),
        description
      }
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating award" });
  }
};