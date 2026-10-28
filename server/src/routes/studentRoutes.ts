// server/src/routes/studentRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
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
  getStudentFullProfile
} from "../controllers/studentController";

const router = Router();

// Specific routes MUST come before the generic "/:id" route
router.get("/my-advisees", protect, getMyAdvisees);
router.post("/assign-advisees", protect, assignAdvisees);
router.post("/unassign-advisees", protect, unassignAdvisees);
router.get("/me", protect, authorize("STUDENT"), getMyStudentProfile);
router.get("/me/feedback-courses", protect, authorize("STUDENT"), getFeedbackCourses);
router.post("/me/feedback", protect, authorize("STUDENT"), submitFeedback);
router.get("/summary", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getStudentSummary);
router.get("/:id/full-profile", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getStudentFullProfile);

router.post("/", protect, authorize("ADMIN", "SUPERADMIN"), createStudent);
router.get("/", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getAllStudents);
router.get("/:id", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getStudentById);
router.put("/:id", protect, authorize("ADMIN", "SUPERADMIN"), updateStudent);
router.delete("/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteStudent);

export default router;
