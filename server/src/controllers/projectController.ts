// server/src/controllers/projectController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import path from "path";
import fs from 'fs';

const prisma = new PrismaClient();

// ==========================================
// 1. CONFIGURE FILE STORAGE (Multer)
// ==========================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Create specific folder for projects to keep things organized
    const uploadPath = 'uploads/projects/';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: Proj_fieldname_timestamp.ext
    // e.g. Proj_hyperlinkDoc_1712345678.pdf
    cb(null, `Proj_${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`);
  }
});

// Define the Upload Middleware
// Accepts 1 Document ('hyperlinkDoc') and up to 2 Photos ('photos')
export const uploadProjectFiles = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit per file
}).fields([
  { name: 'hyperlinkDoc', maxCount: 1 },
  { name: 'photos', maxCount: 2 }
]);

// ==========================================
// 2. CONTROLLER FUNCTIONS
// ==========================================

// --- Get All Projects for Logged-in User ---
export const getMyProjects = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(404).send("Profile not found");

    const projects = await prisma.project.findMany({
      where: { facultyId: profile.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching projects");
  }
};

// --- Add New Project (With Files & Full Data) ---
export const createProject = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) {
      return res.status(400).json({ message: "Profile not found. Please fill Personal Info first." });
    }

    // 1. Handle Files
    // Multer attaches files to req.files (dictionary of arrays)
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    const docPath = files['hyperlinkDoc'] ? files['hyperlinkDoc'][0].path : null;

    // Map array of photos to array of path strings
    const photoPaths = files['photos'] ? files['photos'].map(f => f.path) : [];

    // 2. Helper to safely parse dates (handle empty strings)
    const parseDate = (d: any) => (d && d !== 'null' && d !== '') ? new Date(d) : null;

    // 3. Create Project in DB
    const project = await prisma.project.create({
      data: {
        facultyId: profile.id,

        // Basic Info
        academicYear: req.body.academicYear,
        projectTitle: req.body.projectTitle, // Note: Schema uses projectTitle
        role: req.body.role,
        status: req.body.status,

        // Faculty Details
        facultyIncharge: req.body.facultyIncharge,
        coPiFaculty: req.body.coPiFaculty,
        otherFaculty: req.body.otherFaculty,

        // Funding & Duration
        fundingAgency: req.body.fundingAgency,
        amount: parseFloat(req.body.amount || '0'), // Convert string to Float
        durationFrom: new Date(req.body.durationFrom), // Required
        durationTo: new Date(req.body.durationTo),     // Required

        // Donor Info
        donorContactName: req.body.donorContactName,
        donorEmail: req.body.donorEmail,
        donorMobile: req.body.donorMobile,
        donorDesignation: req.body.donorDesignation,

        // Admin Details
        letterNo: req.body.letterNo,
        sanctionDate: parseDate(req.body.sanctionDate),
        riilNo: req.body.riilNo,

        // Installments
        firstInstallment: req.body.firstInstallment,
        secondInstallment: req.body.secondInstallment,
        thirdInstallment: req.body.thirdInstallment,

        // Files
        hyperlinkDoc: docPath,
        photos: photoPaths // Stored as String[]
      }
    });

    res.status(201).json(project);

  } catch (error) {
    console.error("Create Project Error:", error);
    // Optional: Cleanup uploaded files if DB insert fails
    res.status(500).json({ message: "Error creating project" });
  }
};

// --- Delete Project ---
export const deleteProject = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Optional: Fetch project first to delete associated files from disk
    const project = await prisma.project.findUnique({ where: { id } });
    if (project) {
      // Delete Doc
      if (project.hyperlinkDoc && fs.existsSync(project.hyperlinkDoc)) {
        fs.unlinkSync(project.hyperlinkDoc);
      }
      // Delete Photos
      if (project.photos && project.photos.length > 0) {
        project.photos.forEach(photo => {
          if (fs.existsSync(photo)) fs.unlinkSync(photo);
        });
      }
    }

    await prisma.project.delete({ where: { id } });
    res.json({ message: "Project deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting project" });
  }
};

// --- Update Project ---
export const updateProject = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const project = await prisma.project.findUnique({ where: { id } });
    if (!project || project.facultyId !== profile.id) {
      return res.status(404).json({ message: "Project not found or unauthorized" });
    }

    // 1. Handle Files
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    let docPath = project.hyperlinkDoc;
    if (files['hyperlinkDoc']) {
      // Delete old file if exists
      if (docPath && fs.existsSync(docPath)) fs.unlinkSync(docPath);
      docPath = files['hyperlinkDoc'][0].path;
    }

    let photoPaths = project.photos;
    if (files['photos']) {
      // Delete old photos
      if (project.photos && project.photos.length > 0) {
        project.photos.forEach(photo => {
          if (fs.existsSync(photo)) fs.unlinkSync(photo);
        });
      }
      photoPaths = files['photos'].map(f => f.path);
    }

    // 2. Helper
    const parseDate = (d: any) => (d && d !== 'null' && d !== '') ? new Date(d) : null;

    // 3. Update
    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        academicYear: req.body.academicYear,
        projectTitle: req.body.projectTitle,
        role: req.body.role,
        status: req.body.status,
        facultyIncharge: req.body.facultyIncharge,
        coPiFaculty: req.body.coPiFaculty,
        otherFaculty: req.body.otherFaculty,
        fundingAgency: req.body.fundingAgency,
        amount: parseFloat(req.body.amount || '0'),
        durationFrom: new Date(req.body.durationFrom),
        durationTo: new Date(req.body.durationTo),
        donorContactName: req.body.donorContactName,
        donorEmail: req.body.donorEmail,
        donorMobile: req.body.donorMobile,
        donorDesignation: req.body.donorDesignation,
        letterNo: req.body.letterNo,
        sanctionDate: parseDate(req.body.sanctionDate),
        riilNo: req.body.riilNo,
        firstInstallment: req.body.firstInstallment,
        secondInstallment: req.body.secondInstallment,
        thirdInstallment: req.body.thirdInstallment,
        hyperlinkDoc: docPath,
        photos: photoPaths
      }
    });

    res.json(updatedProject);

  } catch (error) {
    console.error("Update Project Error:", error);
    res.status(500).json({ message: "Error updating project" });
  }
};