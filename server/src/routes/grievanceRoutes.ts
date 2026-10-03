// server/src/routes/grievanceRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  createGrievance, getMyGrievances, getGrievanceQueue,
  setGrievanceDeadline, resolveGrievance
} from "../controllers/grievanceController";

const router = Router();

router.post("/", protect, authorize("STUDENT"), createGrievance);
router.get("/my", protect, authorize("STUDENT"), getMyGrievances);

// Staff review queue - filtered server-side by role/HOD status inside the controller
router.get("/", protect, getGrievanceQueue);
router.put("/:id/deadline", protect, setGrievanceDeadline);
router.put("/:id/resolve", protect, resolveGrievance);

export default router;
