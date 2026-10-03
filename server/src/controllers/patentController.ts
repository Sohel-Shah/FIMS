// server/src/controllers/patentController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import prisma from "../lib/prisma";

// 1. Get Patents (My or Target Faculty)
export const getMyPatents = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveFacultyProfile(req);

    if (!profile) return res.status(404).send("Profile not found");

    const patents = await prisma.patent.findMany({
      where: { facultyId: profile.id },
      orderBy: { fileDate: 'desc' }
    });
    res.json(patents);
  } catch (error) {
    res.status(500).send("Error fetching patents");
  }
};

// 2. Add Patent
export const createPatent = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveFacultyProfile(req);

    if (!profile) return res.status(404).send("Profile not found");

    const parseDate = (d: any) => (d && d !== '') ? new Date(d) : null;

    const patent = await prisma.patent.create({
      data: {
        facultyId: profile.id,
        academicYear: req.body.academicYear,
        patentType: req.body.patentType,
        patentTitle: req.body.patentTitle || req.body.title,
        department: req.body.department,

        facultyPI: req.body.facultyPI || req.body.inventors,
        details: req.body.details || req.body.assignee,

        patentAgency: req.body.patentAgency || req.body.country,
        registrationType: req.body.registrationType,
        applicationNo: req.body.applicationNo,

        fileDate: new Date(req.body.fileDate),

        publishedDate: parseDate(req.body.publishedDate),
        publishedReference: req.body.publishedReference,

        patentNo: req.body.patentNo,
        grantedDate: parseDate(req.body.grantedDate),
        grantedReference: req.body.grantedReference,

        currentStatus: req.body.currentStatus || req.body.status || 'Filed',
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

    const patent = await prisma.patent.findUnique({ where: { id } });
    if (!patent) return res.status(404).json({ message: "Patent not found" });

    if (!isAuthorizedForFaculty(req, patent.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || patent.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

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

    const patent = await prisma.patent.findUnique({ where: { id } });
    if (!patent) {
      return res.status(404).json({ message: "Patent not found" });
    }

    if (!isAuthorizedForFaculty(req, patent.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || patent.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    const parseDate = (d: any) => (d && d !== '') ? new Date(d) : null;

    const updatedPatent = await prisma.patent.update({
      where: { id },
      data: {
        academicYear: req.body.academicYear,
        patentType: req.body.patentType,
        patentTitle: req.body.patentTitle || req.body.title,
        department: req.body.department,
        facultyPI: req.body.facultyPI || req.body.inventors,
        details: req.body.details || req.body.assignee,
        patentAgency: req.body.patentAgency || req.body.country,
        registrationType: req.body.registrationType,
        applicationNo: req.body.applicationNo,
        fileDate: new Date(req.body.fileDate),
        publishedDate: parseDate(req.body.publishedDate),
        publishedReference: req.body.publishedReference,
        patentNo: req.body.patentNo,
        grantedDate: parseDate(req.body.grantedDate),
        grantedReference: req.body.grantedReference,
        currentStatus: req.body.currentStatus || req.body.status,
        refLink: req.body.refLink
      }
    });

    res.json(updatedPatent);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating patent");
  }
};