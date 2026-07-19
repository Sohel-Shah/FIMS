// server/src/controllers/publicationController.ts
import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/authMiddleware";
import { renameFileWithInitials } from "../utils/fileHelper"; // Import the helper

const prisma = new PrismaClient();

// ==========================================
// 1. GET ALL PUBLICATIONS
// ==========================================
export const getPublications = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Find the profile linked to the user
    const profile = await prisma.facultyProfile.findUnique({
      where: { userId }
    });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // Fetch publications sorted by newest created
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
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) {
      return res.status(400).json({ message: "Profile not found" });
    }

    // Destructure all incoming fields from the frontend form
    const {
      academicYear,
      facultyName,
      title,
      publicationName,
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

    // ------------------------------------------
    // FILE RENAMING LOGIC (For Paper Proofs)
    // ------------------------------------------
    let proofUrl = null;
    if (req.file) {
      // "Paper" is the docType here. It will generate files like: A_K_S_Paper_893211.pdf
      proofUrl = renameFileWithInitials(req.file, profile, "Paper");
    }

    // Helper: Safely parse numbers (handle empty strings coming from form)
    const parseNum = (val: any) => (val && !isNaN(val)) ? parseFloat(val) : 0.0;
    const parseIntNum = (val: any) => (val && !isNaN(val)) ? parseInt(val) : new Date().getFullYear();

    const newPub = await prisma.publication.create({
      data: {
        facultyId: profile.id,

        // Basic Info
        academicYear,
        facultyName,
        title,

        // Publication Details
        publicationName,
        publicationType: publicationType || 'Journal',
        indexing,

        // Metrics (Stored as Floats)
        quartile: quartile || 'NA',
        impactFactor: parseNum(impactFactor),
        hIndex: parseNum(hIndex),
        i10Index: parseNum(i10Index),
        issn,

        // Volume Info
        volume,
        issue,
        year: parseIntNum(year),
        pages,
        doi,

        // Links & Citations
        link,
        apaCitation,
        mlaCitation,

        // Dates & Others
        dateOfPublication: new Date(dateOfPublication),
        coAuthors,
        sponsoredBy,

        // File Proof
        proofUrl: proofUrl // Save the renamed path to DB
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
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    // Verify ownership
    const publication = await prisma.publication.findUnique({ where: { id } });
    if (!publication || publication.facultyId !== profile.id) {
      return res.status(404).json({ message: "Publication not found or unauthorized" });
    }

    const {
      academicYear, facultyName, title, publicationName, publicationType,
      indexing, quartile, impactFactor, hIndex, i10Index, issn, volume,
      issue, year, pages, doi, link, apaCitation, mlaCitation,
      dateOfPublication, coAuthors, sponsoredBy
    } = req.body;

    // Helper to safely parse numbers
    const parseNum = (val: any) => (val && !isNaN(val)) ? parseFloat(val) : 0.0;
    const parseIntNum = (val: any) => (val && !isNaN(val)) ? parseInt(val) : new Date().getFullYear();

    // Handle File Renaming if a new file is uploaded
    let proofUrl = publication.proofUrl; // Default to existing
    if (req.file) {
      proofUrl = renameFileWithInitials(req.file, profile, "Paper");
    }

    const updatedPub = await prisma.publication.update({
      where: { id },
      data: {
        academicYear, facultyName, title, publicationName,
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