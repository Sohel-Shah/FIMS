// server/src/routes/patentRoutes.ts
import express from "express";
import { protect } from "../middlewares/authMiddleware";
import { getMyPatents, createPatent, deletePatent, updatePatent } from "../controllers/patentController";

const router = express.Router();

router.get("/", protect, getMyPatents);
router.post("/", protect, createPatent);
router.put("/:id", protect, updatePatent);
router.delete("/:id", protect, deletePatent);

export default router;