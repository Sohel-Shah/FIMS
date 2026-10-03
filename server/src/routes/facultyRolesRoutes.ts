// server/src/routes/facultyRolesRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import { getLaboratories, createLaboratory, updateLaboratory, deleteLaboratory, getPortfolios, getClassAdvisors } from "../controllers/facultyRolesController";

const router = Router();

router.get("/laboratories", protect, getLaboratories);
router.post("/laboratories", protect, authorize("ADMIN", "SUPERADMIN"), createLaboratory);
router.put("/laboratories/:id", protect, authorize("ADMIN", "SUPERADMIN"), updateLaboratory);
router.delete("/laboratories/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteLaboratory);
router.get("/portfolios", protect, getPortfolios);
router.get("/class-advisors", protect, getClassAdvisors);

export default router;
