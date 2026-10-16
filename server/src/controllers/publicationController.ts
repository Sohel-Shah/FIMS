// server/src/controllers/publicationController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { renameFileWithInitials } from "../utils/fileHelper";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import prisma from "../lib/prisma";

// ==========================================
// 1. GET ALL PUBLICATIONS
// ==========================================
export const getPublications = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveFacultyProfile(req);

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const publications = await prisma.publication.findMany({
      where: { facultyId: profile.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json(publications);
  } catch (error) {
    console.error("Error fetching publications:", error);
    res.status(500).json({ message: "Error fetching publications" });
  }
};

// ==========================================
// 2. ADD PUBLICATION (With File Renaming)
// ==========================================
export const addPublication = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveFacultyProfile(req);

    if (!profile) {
      return res.status(400).json({ message: "Profile not found" });
    }

    const {
      academicYear,
      facultyName,
      title,
      publicationName,
      publisherName,
      publicationType,
      indexing,
      quartile,
      impactFactor,
      hIndex,
      i10Index,
      issn,
      volume,
      issue,
      year,
      pages,
      doi,
      link,
      apaCitation,
      mlaCitation,
      dateOfPublication,
      coAuthors,
      sponsoredBy
    } = req.body;

    let proofUrl = null;
    if (req.file) {
      proofUrl = renameFileWithInitials(req.file, profile, "Paper");
    }

    const parseNum = (val: any) => (val && !isNaN(val)) ? parseFloat(val) : 0.0;
    const parseIntNum = (val: any) => (val && !isNaN(val)) ? parseInt(val) : new Date().getFullYear();

    const newPub = await prisma.publication.create({
      data: {
        facultyId: profile.id,
        academicYear,
        facultyName,
        title,
        publicationName,
        publisherName: publisherName || null,
        publicationType: publicationType || 'Journal',
        indexing,
        quartile: quartile || 'NA',
        impactFactor: parseNum(impactFactor),
        hIndex: parseNum(hIndex),
        i10Index: parseNum(i10Index),
        issn,
        volume,
        issue,
        year: parseIntNum(year),
        pages,
        doi,
        link,
        apaCitation,
        mlaCitation,
        dateOfPublication: new Date(dateOfPublication),
        coAuthors,
        sponsoredBy,
        proofUrl
      }
    });

    res.status(201).json(newPub);
  } catch (error) {
    console.error("Error adding publication:", error);
    res.status(500).json({ message: "Error adding publication" });
  }
};

// ==========================================
// 3. DELETE PUBLICATION
// ==========================================
export const deletePublication = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const publication = await prisma.publication.findUnique({ where: { id } });
    if (!publication) return res.status(404).json({ message: "Publication not found" });

    if (!isAuthorizedForFaculty(req, publication.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || publication.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    await prisma.publication.delete({ where: { id } });
    res.json({ message: "Publication deleted" });
  } catch (error) {
    console.error("Error deleting publication:", error);
    res.status(500).json({ message: "Error deleting publication" });
  }
};

// ==========================================
// 4. UPDATE PUBLICATION
// ==========================================
export const updatePublication = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const publication = await prisma.publication.findUnique({ where: { id } });
    if (!publication) return res.status(404).json({ message: "Publication not found" });

    if (!isAuthorizedForFaculty(req, publication.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || publication.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    const targetProfile = await prisma.facultyProfile.findUnique({ where: { id: publication.facultyId } });

    const {
      academicYear, facultyName, title, publicationName, publisherName, publicationType,
      indexing, quartile, impactFactor, hIndex, i10Index, issn, volume,
      issue, year, pages, doi, link, apaCitation, mlaCitation,
      dateOfPublication, coAuthors, sponsoredBy
    } = req.body;

    const parseNum = (val: any) => (val && !isNaN(val)) ? parseFloat(val) : 0.0;
    const parseIntNum = (val: any) => (val && !isNaN(val)) ? parseInt(val) : new Date().getFullYear();

    let proofUrl = publication.proofUrl;
    if (req.file && targetProfile) {
      proofUrl = renameFileWithInitials(req.file, targetProfile, "Paper");
    }

    const updatedPub = await prisma.publication.update({
      where: { id },
      data: {
        academicYear, facultyName, title, publicationName,
        publisherName: publisherName !== undefined ? publisherName : publication.publisherName,
        publicationType: publicationType || 'Journal', indexing,
        quartile: quartile || 'NA',
        impactFactor: parseNum(impactFactor),
        hIndex: parseNum(hIndex),
        i10Index: parseNum(i10Index),
        issn, volume, issue,
        year: parseIntNum(year),
        pages, doi, link, apaCitation, mlaCitation,
        dateOfPublication: new Date(dateOfPublication),
        coAuthors, sponsoredBy,
        proofUrl
      }
    });

    res.json(updatedPub);
  } catch (error) {
    console.error("Error updating publication:", error);
    res.status(500).json({ message: "Error updating publication" });
  }
};