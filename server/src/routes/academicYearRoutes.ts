// server/src/routes/academicYearRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getAllAcademicYears,
  getActiveAcademicYear,
  createAcademicYear,
  updateAcademicYear,
  setActiveAcademicYear,
  toggleArchiveAcademicYear,
  deleteAcademicYear
} from "../controllers/academicYearController";

const router = Router();

// Public / System-wide reads (Available to any authenticated user for reports, filtering & forms)
router.get("/active", protect, getActiveAcademicYear);
router.get("/", protect, getAllAcademicYears);

// Superadmin Exclusive Central Management
router.post("/", protect, authorize("SUPERADMIN"), createAcademicYear);
router.put("/:id/set-active", protect, authorize("SUPERADMIN"), setActiveAcademicYear);
router.put("/:id/archive", protect, authorize("SUPERADMIN"), toggleArchiveAcademicYear);
router.put("/:id", protect, authorize("SUPERADMIN"), updateAcademicYear);
router.delete("/:id", protect, authorize("SUPERADMIN"), deleteAcademicYear);

export default router;
