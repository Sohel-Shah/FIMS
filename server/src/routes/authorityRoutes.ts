// server/src/routes/authorityRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getAllAuthorities,
  createAuthority,
  updateAuthority,
  deleteAuthority,
  getAuthorityAuditLogs
} from "../controllers/authorityController";

const router = Router();

// Superadmin exclusive management routes
router.get("/audit-logs", protect, authorize("SUPERADMIN", "ADMIN"), getAuthorityAuditLogs);
router.get("/", protect, authorize("SUPERADMIN", "ADMIN"), getAllAuthorities);
router.post("/", protect, authorize("SUPERADMIN"), createAuthority);
router.put("/:id", protect, authorize("SUPERADMIN"), updateAuthority);
router.delete("/:id", protect, authorize("SUPERADMIN"), deleteAuthority);

export default router;
