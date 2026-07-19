"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/profileRoutes.ts
const express_1 = require("express");
const authMiddleware_1 = require("../middlewares/authMiddleware");
// 1. Corrected Imports from profileController
const profileController_1 = require("../controllers/profileController");
// Import Report & Dashboard
const reportController_1 = require("../controllers/reportController");
const dashboardController_1 = require("../controllers/dashboardController");
// Import Section Controllers
const qualificationController_1 = require("../controllers/qualificationController");
const publicationController_1 = require("../controllers/publicationController");
const eventController_1 = require("../controllers/eventController");
const thesisController_1 = require("../controllers/thesisController");
const experienceController_1 = require("../controllers/experienceController");
const extraController_1 = require("../controllers/extraController");
const uploadController_1 = require("../controllers/uploadController");
// *** IMPORT MULTER CONFIG ***
const uploadMiddleware_1 = require("../middlewares/uploadMiddleware"); // Ensure this path is correct
const router = (0, express_1.Router)();
// ==========================================
// 1. Personal Info Routes
// ==========================================
router.get("/me", authMiddleware_1.protect, profileController_1.getMyProfile);
// *** FIXED: ADDED FILE UPLOAD MIDDLEWARE HERE ***
router.put("/me", authMiddleware_1.protect, uploadMiddleware_1.upload.fields([
    { name: 'photoUrl', maxCount: 1 },
    { name: 'aadharUrl', maxCount: 1 },
    { name: 'panUrl', maxCount: 1 }
]), profileController_1.updateProfile);
// ==========================================
// 2. Section Routes
// ==========================================
// Qualifications
router.post("/qualification", authMiddleware_1.protect, qualificationController_1.addQualification);
router.delete("/qualification/:id", authMiddleware_1.protect, qualificationController_1.deleteQualification);
// Publications
router.post("/publication", authMiddleware_1.protect, publicationController_1.addPublication);
router.delete("/publication/:id", authMiddleware_1.protect, publicationController_1.deletePublication);
// Projects (Uncomment if needed)
// router.post("/project", protect, addProject);
// router.delete("/project/:id", protect, deleteProject);
// Training / FDPs
router.post("/event", authMiddleware_1.protect, eventController_1.addEvent);
router.delete("/event/:id", authMiddleware_1.protect, eventController_1.deleteEvent);
// Thesis / Student Supervision
router.post("/thesis", authMiddleware_1.protect, thesisController_1.addThesis);
router.delete("/thesis/:id", authMiddleware_1.protect, thesisController_1.deleteThesis);
// Experience
router.post("/experience", authMiddleware_1.protect, experienceController_1.addExperience);
router.delete("/experience/:id", authMiddleware_1.protect, experienceController_1.deleteExperience);
// Memberships
router.post("/membership", authMiddleware_1.protect, extraController_1.addMembership);
router.delete("/membership/:id", authMiddleware_1.protect, extraController_1.deleteMembership);
// Awards
router.post("/award", authMiddleware_1.protect, extraController_1.addAward);
router.delete("/award/:id", authMiddleware_1.protect, extraController_1.deleteAward);
// ==========================================
// 3. Reports & Dashboard
// ==========================================
router.get("/report/pdf", authMiddleware_1.protect, reportController_1.generateProfileReport);
router.get("/report/department", authMiddleware_1.protect, reportController_1.generateDepartmentReport);
router.get("/dashboard-stats", authMiddleware_1.protect, dashboardController_1.getDashboardStats);
// ==========================================
// 4. Utility Routes
// ==========================================
// Search All Faculty
router.get("/search", authMiddleware_1.protect, profileController_1.getAllProfiles);
// General Single File Upload (if used elsewhere)
router.post("/upload", authMiddleware_1.protect, uploadController_1.upload.single('file'), uploadController_1.uploadFile);
exports.default = router;
