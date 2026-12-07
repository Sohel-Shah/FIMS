// server/src/routes/studentRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import { upload } from "../middlewares/uploadMiddleware";
import {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getMyAdvisees,
  assignAdvisees,
  unassignAdvisees,
  getMyStudentProfile,
  getStudentSummary,
  getFeedbackCourses,
  submitFeedback,
  getStudentFullProfile,
  downloadDemoExcelTemplate,
  validateStudentExcel,
  bulkImportStudents,
  resetStudentPassword,
  submitStudentChangeRequest,
  getMyStudentChangeRequests,
  getAllStudentChangeRequests,
  reviewStudentChangeRequest,
  getStudentAuditHistory
} from "../controllers/studentController";

const router = Router();

// Excel Template, Validation, and Bulk Import
router.get("/template/excel", protect, authorize("ADMIN", "SUPERADMIN"), downloadDemoExcelTemplate);
router.post("/bulk-validate", protect, authorize("ADMIN", "SUPERADMIN"), upload.single("file"), validateStudentExcel);
router.post("/bulk-import", protect, authorize("ADMIN", "SUPERADMIN"), upload.single("file"), bulkImportStudents);

// Student Profile Change Request Workflow
router.post("/me/change-requests", protect, authorize("STUDENT"), submitStudentChangeRequest);
router.get("/me/change-requests", protect, authorize("STUDENT"), getMyStudentChangeRequests);
router.get("/change-requests", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getAllStudentChangeRequests);
router.put("/change-requests/:id/review", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), reviewStudentChangeRequest);

// Specific routes MUST come before the generic "/:id" route
router.get("/my-advisees", protect, getMyAdvisees);
router.post("/assign-advisees", protect, assignAdvisees);
router.post("/unassign-advisees", protect, unassignAdvisees);
router.get("/me", protect, authorize("STUDENT"), getMyStudentProfile);
router.get("/me/feedback-courses", protect, authorize("STUDENT"), getFeedbackCourses);
router.post("/me/feedback", protect, authorize("STUDENT"), submitFeedback);
router.get("/summary", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getStudentSummary);
router.get("/:id/full-profile", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getStudentFullProfile);
router.get("/:id/audit-history", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY", "STUDENT"), getStudentAuditHistory);
router.post("/:id/reset-password", protect, authorize("ADMIN", "SUPERADMIN"), resetStudentPassword);

router.post("/", protect, authorize("ADMIN", "SUPERADMIN"), createStudent);
router.get("/", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getAllStudents);
router.get("/:id", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getStudentById);
router.put("/:id", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), updateStudent);
router.delete("/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteStudent);

export default router;
