// server/src/routes/instituteRoutes.ts
import { Router } from "express";
import { protect } from "../middlewares/authMiddleware";
import { getInstituteSummary } from "../controllers/instituteController";

const router = Router();

// No authorize() - open to every authenticated role, including STUDENT.
router.get("/summary", protect, getInstituteSummary);

export default router;
