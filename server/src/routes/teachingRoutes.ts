// server/src/routes/teachingRoutes.ts
import { Router } from "express";
import { protect } from "../middlewares/authMiddleware";
import {
  getLessonPlan, createLessonPlanEntry, updateLessonPlanEntry, deleteLessonPlanEntry,
  getActivities, createActivity, updateActivity, deleteActivity,
  getMaterials, createMaterial, updateMaterial, deleteMaterial,
  getQuestionBank, createQuestionBankItem, updateQuestionBankItem, deleteQuestionBankItem
} from "../controllers/teachingController";

const router = Router();

// Lesson Plan
router.get("/courses/:id/lesson-plan", protect, getLessonPlan);
router.post("/courses/:id/lesson-plan", protect, createLessonPlanEntry);
router.put("/lesson-plan/:entryId", protect, updateLessonPlanEntry);
router.delete("/lesson-plan/:entryId", protect, deleteLessonPlanEntry);

// Course Activities
router.get("/courses/:id/activities", protect, getActivities);
router.post("/courses/:id/activities", protect, createActivity);
router.put("/activities/:activityId", protect, updateActivity);
router.delete("/activities/:activityId", protect, deleteActivity);

// Course Material
router.get("/courses/:id/materials", protect, getMaterials);
router.post("/courses/:id/materials", protect, createMaterial);
router.put("/materials/:materialId", protect, updateMaterial);
router.delete("/materials/:materialId", protect, deleteMaterial);

// Question Bank
router.get("/courses/:id/question-bank", protect, getQuestionBank);
router.post("/courses/:id/question-bank", protect, createQuestionBankItem);
router.put("/question-bank/:itemId", protect, updateQuestionBankItem);
router.delete("/question-bank/:itemId", protect, deleteQuestionBankItem);

export default router;
