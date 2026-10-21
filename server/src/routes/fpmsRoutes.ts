// server/src/routes/fpmsRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getConfig,
  listCycles, createCycle,
  getMyAppraisal, saveMyKpiScore, saveMyQualitative, submitMyAppraisal,
  getMyAppraisalForm, saveMyAppraisalForm, refreshMyAppraisalForm, exportAppraisalExcel,
  getReviewQueue, saveRptoKpiScore, saveRptoQualitative, submitRptoReview,
  getRevoQueue, saveRevoQualitative, finalizeRevo, communicateAppraisal,
  createGrievance, getMyGrievances, getGrievanceQueue, resolveGrievance,
} from "../controllers/fpmsController";

const router = Router();

router.get("/config", protect, getConfig);

router.get("/cycles", protect, listCycles);
router.post("/cycles", protect, authorize("ADMIN", "SUPERADMIN"), createCycle);

router.get("/my-appraisal", protect, getMyAppraisal);
router.put("/my-appraisal/:id/kpi/:kpiId", protect, saveMyKpiScore);
router.put("/my-appraisal/:id/qualitative/:parameterId", protect, saveMyQualitative);
router.post("/my-appraisal/:id/submit", protect, submitMyAppraisal);
router.get("/my-appraisal/:id/form", protect, getMyAppraisalForm);
router.put("/my-appraisal/:id/form", protect, saveMyAppraisalForm);
router.post("/my-appraisal/:id/form/refresh", protect, refreshMyAppraisalForm);
router.get("/appraisals/:id/export", protect, exportAppraisalExcel);

router.get("/review-queue", protect, getReviewQueue);
router.put("/review-queue/:id/kpi/:kpiId", protect, saveRptoKpiScore);
router.put("/review-queue/:id/qualitative/:parameterId", protect, saveRptoQualitative);
router.post("/review-queue/:id/submit", protect, submitRptoReview);

router.get("/revo-queue", protect, authorize("ADMIN", "SUPERADMIN"), getRevoQueue);
router.put("/revo-queue/:id/qualitative/:parameterId", protect, authorize("ADMIN", "SUPERADMIN"), saveRevoQualitative);
router.post("/revo-queue/:id/finalize", protect, authorize("ADMIN", "SUPERADMIN"), finalizeRevo);
router.post("/revo-queue/:id/communicate", protect, authorize("ADMIN", "SUPERADMIN"), communicateAppraisal);

router.post("/grievances", protect, createGrievance);
router.get("/my-grievances", protect, getMyGrievances);
router.get("/grievances", protect, authorize("ADMIN", "SUPERADMIN"), getGrievanceQueue);
router.put("/grievances/:id/resolve", protect, authorize("ADMIN", "SUPERADMIN"), resolveGrievance);

export default router;
