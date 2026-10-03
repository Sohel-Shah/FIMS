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
  getMyStudentProfile,
  getStudentSummary,
  getFeedbackCourses,
  submitFeedback
} from "../controllers/studentController";

const router = Router();

// Specific routes MUST come before the generic "/:id" route
router.get("/my-advisees", protect, getMyAdvisees);
router.get("/me", protect, authorize("STUDENT"), getMyStudentProfile);
router.get("/me/feedback-courses", protect, authorize("STUDENT"), getFeedbackCourses);
router.post("/me/feedback", protect, authorize("STUDENT"), submitFeedback);
router.get("/summary", protect, authorize("ADMIN", "SUPERADMIN"), getStudentSummary);

router.post("/", protect, authorize("ADMIN", "SUPERADMIN"), createStudent);
router.get("/", protect, authorize("ADMIN", "SUPERADMIN"), getAllStudents);
router.get("/:id", protect, authorize("ADMIN", "SUPERADMIN"), getStudentById);
router.put("/:id", protect, authorize("ADMIN", "SUPERADMIN"), updateStudent);
router.delete("/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteStudent);

export default router;
