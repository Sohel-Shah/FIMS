// server/src/routes/curriculumRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getCurriculumPlans, getCurriculumPlanById, createCurriculumPlan, updateCurriculumPlan,
  deleteCurriculumPlan, approveCurriculumPlan,
  addCourseEntry, updateCourseEntry, deleteCourseEntry,
  getSyllabusUnits, createSyllabusUnit, updateSyllabusUnit, deleteSyllabusUnit
} from "../controllers/curriculumController";

const router = Router();

router.get("/plans", protect, getCurriculumPlans);
router.get("/plans/:id", protect, getCurriculumPlanById);
router.post("/plans", protect, createCurriculumPlan);
router.put("/plans/:id", protect, updateCurriculumPlan);
router.delete("/plans/:id", protect, deleteCurriculumPlan);
router.put("/plans/:id/approve", protect, authorize("ADMIN", "SUPERADMIN"), approveCurriculumPlan);

router.post("/plans/:id/course-entries", protect, addCourseEntry);
router.put("/course-entries/:entryId", protect, updateCourseEntry);
router.delete("/course-entries/:entryId", protect, deleteCourseEntry);

router.get("/course-entries/:entryId/units", protect, getSyllabusUnits);
router.post("/course-entries/:entryId/units", protect, createSyllabusUnit);
router.put("/units/:unitId", protect, updateSyllabusUnit);
router.delete("/units/:unitId", protect, deleteSyllabusUnit);

export default router;
