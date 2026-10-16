// server/src/routes/patentRoutes.ts
import express from "express";
import { protect } from "../middlewares/authMiddleware";
import { upload } from "../middlewares/uploadMiddleware";
import { getMyPatents, createPatent, deletePatent, updatePatent } from "../controllers/patentController";

const router = express.Router();

router.get("/", protect, getMyPatents);
router.post("/", protect, upload.single('proof'), createPatent);
router.put("/:id", protect, upload.single('proof'), updatePatent);
router.delete("/:id", protect, deletePatent);

export default router;