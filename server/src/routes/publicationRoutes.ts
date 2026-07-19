// server/src/routes/publicationRoutes.ts
import express from "express";
import { protect } from "../middlewares/authMiddleware";
import {
  getPublications,
  addPublication,
  deletePublication,
  updatePublication
} from "../controllers/publicationController";

const router = express.Router();

// GET all publications for the logged-in user
router.get("/", protect, getPublications);

// POST a new publication (With all 23 fields)
router.post("/", protect, addPublication);

// PUT update publication
router.put("/:id", protect, updatePublication);

// DELETE a publication by ID
router.delete("/:id", protect, deletePublication);

export default router;