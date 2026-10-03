// server/src/routes/extracurricularRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getMyActivities, addMyActivity, updateMyActivity, deleteMyActivity,
  getActivitiesForStudent
} from "../controllers/extracurricularController";

const router = Router();

// Student self-managed
router.get("/my-activities", protect, authorize("STUDENT"), getMyActivities);
router.post("/", protect, authorize("STUDENT"), addMyActivity);
router.put("/:id", protect, authorize("STUDENT"), updateMyActivity);
router.delete("/:id", protect, authorize("STUDENT"), deleteMyActivity);

// Admin/Faculty read-only view of a specific student's activities
router.get("/student/:studentId", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), getActivitiesForStudent);

export default router;
