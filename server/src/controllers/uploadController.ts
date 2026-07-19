// server/src/controllers/uploadController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import path from "path";
import fs from 'fs';

const prisma = new PrismaClient();

// 1. Configure Storage (Save as Temporary first)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/';
    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Save with a temporary name. We will rename it in the controller.
    cb(null, `temp-${Date.now()}-${file.originalname}`);
  }
});

// 2. Filter (Allow Images & PDFs)
const fileFilter = (req: any, file: any, cb: any) => {
  // Allow images (jpeg, png, etc.) AND PDFs
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only Images and PDFs allowed!'), false);
  }
};

export const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 * 5 } // 5MB limit
});

// 3. Controller Function (Rename & Save)
// This single function handles 'photo', 'aadhar', and 'pan' uploads
export const uploadFile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) return res.status(400).send('No file uploaded.');

    const userId = req.user!.userId;
    // 'type' will be sent from Frontend FormData (e.g., 'photo', 'aadhar', 'pan')
    const docType = req.body.type; 
    const tempPath = req.file.path; // The temp file Multer just saved

    // Fetch User Details to get the Name
    const profile = await prisma.facultyProfile.findUnique({
      where: { userId }
    });

    if (!profile) {
        // Cleanup: Delete the temp file if profile doesn't exist
        await fs.promises.unlink(tempPath);
        return res.status(404).send("Profile not found. Please fill Personal Info first.");
    }

    // 4. Construct the New Filename
    // Logic: First Initial + Full Surname + DocType + Timestamp
    // Example: A_Pathare_PAN_17392833.pdf
    const initial = profile.firstName ? profile.firstName[0].toUpperCase() : 'U';
    const surname = profile.lastName ? profile.lastName.replace(/\s+/g, '_') : 'User'; // Replace spaces with _
    const timestamp = Date.now();
    const extension = path.extname(req.file.originalname);
    
    // Default to 'doc' if no type provided
    const safeDocType = docType || 'doc'; 
    const newFilename = `${initial}_${surname}_${safeDocType}_${timestamp}${extension}`;
    const newPath = path.join('uploads', newFilename);

    // 5. Rename the file on disk
    await fs.promises.rename(tempPath, newPath);

    // 6. Update Database based on Document Type
    const updateData: any = {};
    
    if (safeDocType === 'photo') {
        updateData.photoUrl = newPath;
    } else if (safeDocType === 'aadhar') {
        updateData.aadharUrl = newPath;
    } else if (safeDocType === 'pan') {
        updateData.panUrl = newPath;
    }

    // Only update if we matched a valid type
    if (Object.keys(updateData).length > 0) {
        await prisma.facultyProfile.update({
            where: { userId },
            data: updateData
        });
    }

    res.json({ message: "Upload successful", url: newPath });

  } catch (error) {
    console.error(error);
    // Cleanup: If anything fails, try to delete the temp file
    if (req.file) {
        try { await fs.promises.unlink(req.file.path); } catch (e) {} 
    }
    res.status(500).send("Server Error");
  }
};