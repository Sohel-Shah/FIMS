// server/src/routes/researchRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import { createInnovation, getMyInnovations, getInnovations, reviewInnovation } from "../controllers/researchController";

const router = Router();

router.post("/innovations", protect, authorize("STUDENT"), createInnovation);
router.get("/innovations/my", protect, authorize("STUDENT"), getMyInnovations);
router.get("/innovations", protect, authorize("ADMIN", "SUPERADMIN"), getInnovations);
router.put("/innovations/:id/review", protect, authorize("ADMIN", "SUPERADMIN"), reviewInnovation);

export default router;
