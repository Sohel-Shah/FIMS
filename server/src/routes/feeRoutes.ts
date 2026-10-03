// server/src/routes/feeRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getFeeStructure, upsertFeeStructure, deleteFeeStructure,
  getStudentLedger, recordPayment, deletePayment,
  getMyLedger, getCollectionReport
} from "../controllers/feeController";

const router = Router();

router.get("/structure", protect, authorize("ADMIN", "SUPERADMIN"), getFeeStructure);
router.post("/structure", protect, authorize("ADMIN", "SUPERADMIN"), upsertFeeStructure);
router.delete("/structure/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteFeeStructure);

router.get("/payments/student/:studentId", protect, authorize("ADMIN", "SUPERADMIN"), getStudentLedger);
router.post("/payments", protect, authorize("ADMIN", "SUPERADMIN"), recordPayment);
router.delete("/payments/:id", protect, authorize("ADMIN", "SUPERADMIN"), deletePayment);

router.get("/my-payments", protect, authorize("STUDENT"), getMyLedger);

router.get("/reports/collection", protect, authorize("ADMIN", "SUPERADMIN"), getCollectionReport);

export default router;
