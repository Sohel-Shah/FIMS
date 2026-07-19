// server/src/controllers/patentController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 1. Get My Patents
export const getMyPatents = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(404).send("Profile not found");

    const patents = await prisma.patent.findMany({
      where: { facultyId: profile.id },
      //orderBy: { createdAt: 'desc' }
    });
    res.json(patents);
  } catch (error) {
    res.status(500).send("Error fetching patents");
  }
};

// 2. Add Patent
export const createPatent = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(404).send("Profile not found");

    // Helper to parse dates safely
    const parseDate = (d: any) => (d && d !== '') ? new Date(d) : null;

    const patent = await prisma.patent.create({
      data: {
        facultyId: profile.id,
        academicYear: req.body.academicYear,
        patentType: req.body.patentType,
        patentTitle: req.body.patentTitle,
        department: req.body.department,

        facultyPI: req.body.facultyPI,
        details: req.body.details,

        patentAgency: req.body.patentAgency,
        registrationType: req.body.registrationType,
        applicationNo: req.body.applicationNo,

        // Required Date
        fileDate: new Date(req.body.fileDate),

        // Optional Dates & Fields
        publishedDate: parseDate(req.body.publishedDate),
        publishedReference: req.body.publishedReference,

        patentNo: req.body.patentNo,
        grantedDate: parseDate(req.body.grantedDate),
        grantedReference: req.body.grantedReference,

        currentStatus: req.body.currentStatus,
        refLink: req.body.refLink
      }
    });

    res.status(201).json(patent);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating patent");
  }
};

// 3. Delete Patent
export const deletePatent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.patent.delete({ where: { id } });
    res.json({ message: "Patent deleted" });
  } catch (error) {
    res.status(500).send("Error deleting patent");
  }
};

// 4. Update Patent
export const updatePatent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(404).send("Profile not found");

    const patent = await prisma.patent.findUnique({ where: { id } });
    if (!patent || patent.facultyId !== profile.id) {
      return res.status(404).json({ message: "Patent not found or unauthorized" });
    }

    // Helper to parse dates safely
    const parseDate = (d: any) => (d && d !== '') ? new Date(d) : null;

    const updatedPatent = await prisma.patent.update({
      where: { id },
      data: {
        academicYear: req.body.academicYear,
        patentType: req.body.patentType,
        patentTitle: req.body.patentTitle,
        department: req.body.department,
        facultyPI: req.body.facultyPI,
        details: req.body.details,
        patentAgency: req.body.patentAgency,
        registrationType: req.body.registrationType,
        applicationNo: req.body.applicationNo,
        fileDate: new Date(req.body.fileDate), // Required
        publishedDate: parseDate(req.body.publishedDate),
        publishedReference: req.body.publishedReference,
        patentNo: req.body.patentNo,
        grantedDate: parseDate(req.body.grantedDate),
        grantedReference: req.body.grantedReference,
        currentStatus: req.body.currentStatus,
        refLink: req.body.refLink
      }
    });

    res.json(updatedPatent);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating patent");
  }
};