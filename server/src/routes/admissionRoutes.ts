// server/src/routes/admissionRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import { upload } from "../middlewares/uploadMiddleware";
import {
  getApplications, getApplicationById, createApplication, updateApplication, deleteApplication,
  addApplicationDocument, deleteApplicationDocument,
  verifyApplication, setMerit, allocateSeat, setFee, confirmAdmission, cancelApplication, migrateApplication,
  rejectApplication, publicApplyAdmission, publicUploadDocument, getPublicAdmissionConfig,
  getSeatMatrix, upsertSeatMatrixRow, deleteSeatMatrixRow,
  getCategoryReport
} from "../controllers/admissionController";
import {
  downloadDemoExcelTemplate,
  validateStudentExcel,
  bulkImportStudents
} from "../controllers/studentController";

const router = Router();

// ==========================================
// PUBLIC ROUTES (Candidate Intake Portal)
// ==========================================
router.post("/public/apply", publicApplyAdmission);
router.post("/public/upload", upload.single("file"), publicUploadDocument);
router.get("/public/config", getPublicAdmissionConfig);

// ==========================================
// PROTECTED ROUTES (Admin / Admission Cell)
// ==========================================
router.use(protect, authorize("ADMIN", "SUPERADMIN"));

router.get("/applications", getApplications);
router.post("/applications", createApplication);
router.get("/applications/:id", getApplicationById);
router.put("/applications/:id", updateApplication);
router.delete("/applications/:id", deleteApplication);

router.post("/applications/:id/documents", upload.single("file"), addApplicationDocument);
router.delete("/documents/:docId", deleteApplicationDocument);

router.put("/applications/:id/verify", verifyApplication);
router.put("/applications/:id/reject", rejectApplication);
router.put("/applications/:id/merit", setMerit);
router.put("/applications/:id/allocate-seat", allocateSeat);
router.put("/applications/:id/fee", setFee);
router.post("/applications/:id/confirm", confirmAdmission);
router.put("/applications/:id/cancel", cancelApplication);
router.put("/applications/:id/migrate", migrateApplication);

router.get("/seat-matrix", getSeatMatrix);
router.post("/seat-matrix", upsertSeatMatrixRow);
router.delete("/seat-matrix/:id", deleteSeatMatrixRow);

router.get("/reports/category", getCategoryReport);

// Bulk Admission Upload & Template
router.get("/template/excel", downloadDemoExcelTemplate);
router.post("/bulk-validate", upload.single("file"), validateStudentExcel);
router.post("/bulk-import", upload.single("file"), bulkImportStudents);

export default router;
