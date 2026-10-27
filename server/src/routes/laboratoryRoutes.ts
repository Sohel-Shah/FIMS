// server/src/routes/laboratoryRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import { upload } from "../middlewares/uploadMiddleware";
import {
  getLaboratories,
  getLaboratoryById,
  createLaboratory,
  updateLaboratory,
  deleteLaboratory,
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  getMaintenance,
  createMaintenance,
  deleteMaintenance,
  getLabDashboardStats,
  getFacultyByDepartment,
  getFacultyAssistants,
  getSubBranchesByDepartment,
} from "../controllers/laboratoryController";

const router = Router();

// ==========================================
// 1. Dashboard Stats
// ==========================================
router.get("/stats", protect, getLabDashboardStats);

// ==========================================
// 2. Dynamic Faculty Directory & Sub-Branches Lookups
// ==========================================
router.get("/faculty-by-department", protect, getFacultyByDepartment);
router.get("/faculty-assistants", protect, getFacultyAssistants);
router.get("/sub-branches", protect, getSubBranchesByDepartment);

// ==========================================
// 3. Document / Image File Upload
// ==========================================
router.post("/upload", protect, upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({
    success: true,
    fileUrl,
    filename: req.file.originalname,
    storedFilename: req.file.filename,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });
});

// ==========================================
// 4. Laboratories CRUD
// ==========================================
router.get("/", protect, getLaboratories);
router.get("/:id", protect, getLaboratoryById);
router.post("/", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), createLaboratory);
router.put("/:id", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), updateLaboratory);
router.delete("/:id", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), deleteLaboratory);

// ==========================================
// 5. Equipment CRUD
// ==========================================
router.get("/items/equipment", protect, getEquipment);
router.post("/items/equipment", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), createEquipment);
router.put("/items/equipment/:id", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), updateEquipment);
router.delete("/items/equipment/:id", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), deleteEquipment);

// ==========================================
// 6. Maintenance CRUD
// ==========================================
router.get("/items/maintenance", protect, getMaintenance);
router.post("/items/maintenance", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), createMaintenance);
router.delete("/items/maintenance/:id", protect, authorize("ADMIN", "SUPERADMIN", "FACULTY"), deleteMaintenance);

export default router;
