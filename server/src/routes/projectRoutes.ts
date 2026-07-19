// server/src/routes/projectRoutes.ts
import express from "express";
import { protect } from "../middlewares/authMiddleware";
import {
  createProject,
  getMyProjects,
  deleteProject,
  uploadProjectFiles,
  updateProject
} from "../controllers/projectController";

const router = express.Router();

// GET all projects for the logged-in user
router.get("/", protect, getMyProjects);

// POST a new project (Handles Text Data + Files)
// 'uploadProjectFiles' is the Multer middleware we defined in the controller
router.post("/", protect, uploadProjectFiles, createProject);

// PUT update project
router.put("/:id", protect, uploadProjectFiles, updateProject);

// DELETE a project by ID
router.delete("/:id", protect, deleteProject);

export default router;