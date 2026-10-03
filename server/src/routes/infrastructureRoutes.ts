// server/src/routes/infrastructureRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getAssets, createAsset, updateAsset, deleteAsset,
  getEquipment, createEquipment, updateEquipment, deleteEquipment,
  getMaintenanceQueue, getMyMaintenanceRequests, createMaintenanceRequest, resolveMaintenanceRequest
} from "../controllers/infrastructureController";

const router = Router();

router.get("/assets", protect, getAssets);
router.post("/assets", protect, authorize("INFRA_STAFF", "ADMIN", "SUPERADMIN"), createAsset);
router.put("/assets/:id", protect, authorize("INFRA_STAFF", "ADMIN", "SUPERADMIN"), updateAsset);
router.delete("/assets/:id", protect, authorize("INFRA_STAFF", "ADMIN", "SUPERADMIN"), deleteAsset);

router.get("/equipment", protect, getEquipment);
router.post("/equipment", protect, authorize("INFRA_STAFF", "ADMIN", "SUPERADMIN"), createEquipment);
router.put("/equipment/:id", protect, authorize("INFRA_STAFF", "ADMIN", "SUPERADMIN"), updateEquipment);
router.delete("/equipment/:id", protect, authorize("INFRA_STAFF", "ADMIN", "SUPERADMIN"), deleteEquipment);

router.get("/maintenance-requests", protect, authorize("INFRA_STAFF", "ADMIN", "SUPERADMIN"), getMaintenanceQueue);
router.get("/maintenance-requests/mine", protect, getMyMaintenanceRequests);
router.post("/maintenance-requests", protect, authorize("FACULTY", "STUDENT", "ADMIN", "SUPERADMIN"), createMaintenanceRequest);
router.put("/maintenance-requests/:id/resolve", protect, authorize("INFRA_STAFF", "ADMIN", "SUPERADMIN"), resolveMaintenanceRequest);

export default router;
