import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import { upload } from "../middlewares/uploadMiddleware";

// Controller Imports
import {
  getMyProfile,
  updateProfile,
  getAllProfiles
} from "../controllers/profileController";

import {
  generateProfileReport,
  generateDepartmentReport,
  getDepartmentSummary
} from "../controllers/reportController";

import { getDashboardStats } from "../controllers/dashboardController";

import {
  addQualification,
  deleteQualification,
  updateQualification
} from "../controllers/qualificationController";

import {
  addPublication,
  deletePublication
} from "../controllers/publicationController";

import {
  addEvent,
  deleteEvent,
  updateEvent
} from "../controllers/eventController";

import {
  addThesis,
  deleteThesis,
  updateThesis
} from "../controllers/thesisController";

import {
  addExperience,
  deleteExperience,
  updateExperience
} from "../controllers/experienceController";

import {
  addMembership,
  deleteMembership,
  updateMembership,
  addAward,
  deleteAward,
  updateAward
} from "../controllers/extraController";

import {
  upload as singleUpload,
  uploadFile
} from "../controllers/uploadController";

const router = Router();

// ==========================================
// 1. Personal Info Routes
// ==========================================
router.get("/me", protect, getMyProfile);

router.put(
  "/me",
  protect,
  upload.fields([
    { name: 'photoUrl', maxCount: 1 },
    { name: 'aadharUrl', maxCount: 1 },
    { name: 'panUrl', maxCount: 1 }
  ]),
  updateProfile
);

// ==========================================
// 2. Section Routes
// ==========================================

// Qualifications
router.post("/qualification", protect, addQualification);
router.delete("/qualification/:id", protect, deleteQualification);
router.put("/qualification/:id", protect, updateQualification);

// Publications
router.post("/publication", protect, addPublication);
router.delete("/publication/:id", protect, deletePublication);

// Training / FDPs
router.post("/event", protect, addEvent);
router.delete("/event/:id", protect, deleteEvent);
router.put("/event/:id", protect, updateEvent);

// Thesis / Student Supervision
router.post("/thesis", protect, addThesis);
router.delete("/thesis/:id", protect, deleteThesis);
router.put("/thesis/:id", protect, updateThesis);

// Experience
router.post("/experience", protect, addExperience);
router.delete("/experience/:id", protect, deleteExperience);
router.put("/experience/:id", protect, updateExperience);

// Memberships
router.post("/membership", protect, addMembership);
router.delete("/membership/:id", protect, deleteMembership);
router.put("/membership/:id", protect, updateMembership);

// Awards
router.post("/award", protect, addAward);
router.delete("/award/:id", protect, deleteAward);
router.put("/award/:id", protect, updateAward);

// ==========================================
// 3. Reports & Dashboard
// ==========================================
router.get("/report/pdf", protect, generateProfileReport);
router.get("/report/department", protect, generateDepartmentReport);
router.get("/dashboard-stats", protect, getDashboardStats);

// ==========================================
// 4. Utility Routes
// ==========================================

// Search All Faculty (Restricted to Admin & Superadmin)
router.get("/search", protect, authorize("ADMIN", "SUPERADMIN"), getAllProfiles);

// Department Summary for Superadmin
router.get("/summary", protect, authorize("SUPERADMIN"), getDepartmentSummary);

// General Single File Upload (if used elsewhere)
router.post("/upload", protect, singleUpload.single('file'), uploadFile);

export default router;