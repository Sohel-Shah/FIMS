// server/src/routes/programRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getAllPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
  toggleProgramStatus
} from "../controllers/programController";

const router = Router();

// Public / Authenticated read routes for all users (e.g. students, faculty dropdowns)
router.get("/", protect, getAllPrograms);

// Superadmin / Admin modification routes
router.post("/", protect, authorize("SUPERADMIN", "ADMIN"), createProgram);
router.put("/:id", protect, authorize("SUPERADMIN", "ADMIN"), updateProgram);
router.patch("/:id/toggle", protect, authorize("SUPERADMIN", "ADMIN"), toggleProgramStatus);
router.delete("/:id", protect, authorize("SUPERADMIN"), deleteProgram);

export default router;
