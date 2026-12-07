import { Router } from "express";
import { protect, authorize, adminOnly } from "../middlewares/authMiddleware";
import { upload } from "../middlewares/uploadMiddleware";

// Controller Imports
import {
  getMyProfile,
  getProfileById,
  updateProfile,
  getAllProfiles,
  createStaffProfile
} from "../controllers/profileController";

import {
  generateProfileReport,
  generateDetailedCvReport,
  generateShortCvReport,
  generateDepartmentReport,
  generateNbaCriteria5to8Report,
  getDepartmentSummary,
  getComprehensiveFacultyReportData,
  getFacultySelfReportData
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
  addMoocRecord,
  deleteMoocRecord,
  updateMoocRecord
} from "../controllers/moocController";

import {
  addIndustryCollaboration,
  deleteIndustryCollaboration,
  updateIndustryCollaboration
} from "../controllers/industryController";

import {
  getMous,
  addMou,
  deleteMou,
  updateMou
} from "../controllers/mouController";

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

// Target profile endpoints for superadmin / admin (or self)
router.get("/by-faculty/:id", protect, getProfileById);

router.put(
  "/by-faculty/:id",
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
router.post("/qualification", protect, upload.single('proof'), addQualification);
router.delete("/qualification/:id", protect, deleteQualification);
router.put("/qualification/:id", protect, upload.single('proof'), updateQualification);

// Publications
router.post("/publication", protect, addPublication);
router.delete("/publication/:id", protect, deletePublication);

// Training / FDPs
router.post("/event", protect, upload.single('proof'), addEvent);
router.delete("/event/:id", protect, deleteEvent);
router.put("/event/:id", protect, upload.single('proof'), updateEvent);

// Thesis / Student Supervision
router.post("/thesis", protect, addThesis);
router.delete("/thesis/:id", protect, deleteThesis);
router.put("/thesis/:id", protect, updateThesis);

// Experience
router.post("/experience", protect, upload.single('proof'), addExperience);
router.delete("/experience/:id", protect, deleteExperience);
router.put("/experience/:id", protect, upload.single('proof'), updateExperience);

// Memberships
router.post("/membership", protect, upload.single('proof'), addMembership);
router.delete("/membership/:id", protect, deleteMembership);
router.put("/membership/:id", protect, upload.single('proof'), updateMembership);

// Awards
router.post("/award", protect, upload.single('proof'), addAward);
router.delete("/award/:id", protect, deleteAward);
router.put("/award/:id", protect, upload.single('proof'), updateAward);

// MOOCs (Development & Certification) - NBA 6.1.3 / 6.1.4
router.post("/mooc", protect, addMoocRecord);
router.delete("/mooc/:id", protect, deleteMoocRecord);
router.put("/mooc/:id", protect, updateMoocRecord);

// Industry Collaboration - NBA 6.1.7
router.post("/industry", protect, upload.single('proof'), addIndustryCollaboration);
router.delete("/industry/:id", protect, deleteIndustryCollaboration);
router.put("/industry/:id", protect, upload.single('proof'), updateIndustryCollaboration);

// 14. MoU (Memorandum of Understanding)
router.get("/mou", protect, getMous);
router.post(
  "/mou",
  protect,
  upload.fields([
    { name: 'signedMou', maxCount: 1 },
    { name: 'activityReports', maxCount: 10 }
  ]),
  addMou
);
router.delete("/mou/:id", protect, deleteMou);
router.put(
  "/mou/:id",
  protect,
  upload.fields([
    { name: 'signedMou', maxCount: 1 },
    { name: 'activityReports', maxCount: 10 }
  ]),
  updateMou
);

// ==========================================
// 3. Reports & Dashboard
// ==========================================
router.get("/report/pdf", protect, generateProfileReport);
router.get("/report/cv/detailed", protect, generateDetailedCvReport);
router.get("/report/cv/short", protect, generateShortCvReport);
router.get("/report/department", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), generateDepartmentReport);
router.get("/report/nba-5-8", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), generateNbaCriteria5to8Report);
router.get("/report/faculty-data", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getComprehensiveFacultyReportData);
router.get("/report/faculty-self-data", protect, getFacultySelfReportData);
router.get("/dashboard-stats", protect, getDashboardStats);

// ==========================================
// 4. Utility Routes
// ==========================================

// Search All Faculty - open to any authenticated user (not just admin), since
// several self-service flows (e.g. student mentor search in
// researchController.ts) need to look up faculty by name too.
router.get("/search", protect, getAllProfiles);

// Admin-Only Staff / Faculty Profile Creation
router.post("/staff", protect, adminOnly, createStaffProfile);

// Department Summary for Superadmin / Admin / Faculty
router.get("/summary", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getDepartmentSummary);

// General Single File Upload (if used elsewhere)
router.post("/upload", protect, singleUpload.single('file'), uploadFile);

// Direct single profile route (must be last to avoid catching specific string routes)
router.get("/:id", protect, getProfileById);

router.put(
  "/:id",
  protect,
  upload.fields([
    { name: 'photoUrl', maxCount: 1 },
    { name: 'aadharUrl', maxCount: 1 },
    { name: 'panUrl', maxCount: 1 }
  ]),
  updateProfile
);

export default router;