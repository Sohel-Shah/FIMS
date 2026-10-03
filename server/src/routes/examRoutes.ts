// server/src/routes/examRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import { upload } from "../middlewares/uploadMiddleware";
import {
  submitExamForApproval, getPendingApprovals, approveExam, rejectExam,
  generateHallTickets, getHallTicket, getMyHallTicket,
  createRevaluationRequest, getMyRevaluationRequests, getRevaluationRequestsForCourse, updateRevaluationRequest
} from "../controllers/examController";

const router = Router();

// Question paper submission & approval
router.put("/:examId/submit", protect, upload.single("paper"), submitExamForApproval);
router.get("/approvals", protect, getPendingApprovals);
router.put("/:examId/approve", protect, approveExam);
router.put("/:examId/reject", protect, rejectExam);

// Hall tickets
router.post("/hall-tickets/generate", protect, authorize("ADMIN", "SUPERADMIN"), generateHallTickets);
router.get("/hall-tickets", protect, authorize("ADMIN", "SUPERADMIN"), getHallTicket);
router.get("/hall-tickets/my", protect, authorize("STUDENT"), getMyHallTicket);

// Revaluation
router.post("/revaluation", protect, authorize("STUDENT"), createRevaluationRequest);
router.get("/revaluation/my", protect, authorize("STUDENT"), getMyRevaluationRequests);
router.get("/courses/:id/revaluation", protect, getRevaluationRequestsForCourse);
router.put("/revaluation/:id", protect, updateRevaluationRequest);

export default router;
