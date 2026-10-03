// server/src/routes/copoRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  createCourse, getMyCourses, getCourseById, updateCourseConfig,
  getCourseOutcomes, createCourseOutcome, updateCourseOutcome, deleteCourseOutcome,
  getProgramOutcomes, createProgramOutcome,
  getCopoMap, setCopoMap,
  getExams, createExam, updateExam, deleteExam,
  addExamQuestion, updateExamQuestion, deleteExamQuestion,
  getRoster,
  getMarks, bulkUpsertMarks,
  getAttainment,
  getSurveyConfig, updateSurveyConfig,
  getSurveyResponses, submitSurveyResponse, deleteSurveyResponse,
  getTrend
} from "../controllers/copoController";

const router = Router();

// Courses (faculty manage their own; admin/superadmin see all)
router.get("/courses", protect, getMyCourses);
router.post("/courses", protect, createCourse);
router.get("/courses/:id", protect, getCourseById);
router.put("/courses/:id/config", protect, updateCourseConfig);

// Course Outcomes
router.get("/courses/:id/outcomes", protect, getCourseOutcomes);
router.post("/courses/:id/outcomes", protect, createCourseOutcome);
router.put("/outcomes/:outcomeId", protect, updateCourseOutcome);
router.delete("/outcomes/:outcomeId", protect, deleteCourseOutcome);

// Program Outcomes (institution-wide catalog)
router.get("/pos", protect, getProgramOutcomes);
router.post("/pos", protect, authorize("ADMIN", "SUPERADMIN"), createProgramOutcome);

// CO-PO Mapping matrix
router.get("/courses/:id/copo-map", protect, getCopoMap);
router.put("/courses/:id/copo-map", protect, setCopoMap);

// Exams & Questions
router.get("/courses/:id/exams", protect, getExams);
router.post("/courses/:id/exams", protect, createExam);
router.put("/exams/:examId", protect, updateExam);
router.delete("/exams/:examId", protect, deleteExam);
router.post("/exams/:examId/questions", protect, addExamQuestion);
router.put("/questions/:questionId", protect, updateExamQuestion);
router.delete("/questions/:questionId", protect, deleteExamQuestion);

// Roster (interlinked via existing CourseEnrollment)
router.get("/courses/:id/roster", protect, getRoster);

// Marks
router.get("/courses/:id/marks", protect, getMarks);
router.post("/marks/bulk", protect, bulkUpsertMarks);

// Attainment
router.get("/courses/:id/attainment", protect, getAttainment);

// Attainment Trend (3-year)
router.get("/courses/:id/trend", protect, getTrend);

// Stakeholder PO Surveys (department + academic-year scoped)
router.get("/surveys/config", protect, getSurveyConfig);
router.put("/surveys/config", protect, updateSurveyConfig);
router.get("/surveys/responses", protect, getSurveyResponses);
router.post("/surveys/responses", protect, submitSurveyResponse);
router.delete("/surveys/responses/:responseId", protect, deleteSurveyResponse);

export default router;
