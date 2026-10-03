// server/src/routes/accreditationRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getDepartmentProfile, upsertDepartmentProfile,
  getPeos, createPeo, updatePeo, deletePeo,
  getAudits, createAudit, updateAudit,
  getDashboard
} from "../controllers/accreditationController";

const router = Router();

router.use(protect, authorize("ADMIN", "SUPERADMIN"));

router.get("/profile", getDepartmentProfile);
router.put("/profile", upsertDepartmentProfile);

router.get("/peos", getPeos);
router.post("/peos", createPeo);
router.put("/peos/:id", updatePeo);
router.delete("/peos/:id", deletePeo);

router.get("/audits", getAudits);
router.post("/audits", createAudit);
router.put("/audits/:id", updateAudit);

router.get("/dashboard", getDashboard);

export default router;
