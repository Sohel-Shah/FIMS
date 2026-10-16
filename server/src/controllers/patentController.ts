// server/src/controllers/patentController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import { renameFileWithInitials } from "../utils/fileHelper";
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

    const parseDate = (d: any) => (d && d !== '' && d !== 'null') ? new Date(d) : null;

    let proofUrl = null;
    if (req.file) {
      proofUrl = renameFileWithInitials(req.file, profile, "Patent");
    } else if (req.body.proofUrl) {
      proofUrl = req.body.proofUrl;
    }

    const patent = await prisma.patent.create({
      data: {
        facultyId: profile.id,
        academicYear: req.body.academicYear || null,
        patentType: req.body.patentType || null,
        patentTitle: req.body.patentTitle || req.body.title,
        department: req.body.department || profile.department || null,

        facultyPI: req.body.facultyPI || req.body.inventors || null,
        details: req.body.details || req.body.assignee || null,

        patentAgency: req.body.patentAgency || req.body.country || 'India',
        registrationType: req.body.registrationType || req.body.patentType || 'National',
        applicationNo: req.body.applicationNo || null,

        fileDate: new Date(req.body.fileDate),

        publishedDate: parseDate(req.body.publishedDate),
        publishedReference: req.body.publishedReference || null,

        patentNo: req.body.patentNo || null,
        grantedDate: parseDate(req.body.grantedDate),
        grantedReference: req.body.grantedReference || null,

        currentStatus: req.body.currentStatus || req.body.status || 'Filed',
        refLink: req.body.refLink || null,
        proofUrl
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

    const targetProfile = await prisma.facultyProfile.findUnique({ where: { id: patent.facultyId } });

    const parseDate = (d: any) => (d && d !== '' && d !== 'null') ? new Date(d) : null;

    let proofUrl = patent.proofUrl;
    if (req.file && targetProfile) {
      proofUrl = renameFileWithInitials(req.file, targetProfile, "Patent");
    } else if (req.body.proofUrl !== undefined) {
      proofUrl = req.body.proofUrl;
    }

    const updatedPatent = await prisma.patent.update({
      where: { id },
      data: {
        academicYear: req.body.academicYear !== undefined ? req.body.academicYear : patent.academicYear,
        patentType: req.body.patentType !== undefined ? req.body.patentType : patent.patentType,
        patentTitle: req.body.patentTitle || req.body.title || patent.patentTitle,
        department: req.body.department !== undefined ? req.body.department : patent.department,
        facultyPI: req.body.facultyPI || req.body.inventors || patent.facultyPI,
        details: req.body.details || req.body.assignee || patent.details,
        patentAgency: req.body.patentAgency || req.body.country || patent.patentAgency,
        registrationType: req.body.registrationType || req.body.patentType || patent.registrationType,
        applicationNo: req.body.applicationNo !== undefined ? req.body.applicationNo : patent.applicationNo,
        fileDate: req.body.fileDate ? new Date(req.body.fileDate) : patent.fileDate,
        publishedDate: req.body.publishedDate !== undefined ? parseDate(req.body.publishedDate) : patent.publishedDate,
        publishedReference: req.body.publishedReference !== undefined ? req.body.publishedReference : patent.publishedReference,
        patentNo: req.body.patentNo !== undefined ? req.body.patentNo : patent.patentNo,
        grantedDate: req.body.grantedDate !== undefined ? parseDate(req.body.grantedDate) : patent.grantedDate,
        grantedReference: req.body.grantedReference !== undefined ? req.body.grantedReference : patent.grantedReference,
        currentStatus: req.body.currentStatus || req.body.status || patent.currentStatus,
        refLink: req.body.refLink !== undefined ? req.body.refLink : patent.refLink,
        proofUrl
      }
    });

    res.json(updatedPatent);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating patent");
  }
};