"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/projectRoutes.ts
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
const projectController_1 = require("../controllers/projectController");
const router = express_1.default.Router();
// GET all projects for the logged-in user
router.get("/", authMiddleware_1.protect, projectController_1.getMyProjects);
// POST a new project (Handles Text Data + Files)
// 'uploadProjectFiles' is the Multer middleware we defined in the controller
router.post("/", authMiddleware_1.protect, projectController_1.uploadProjectFiles, projectController_1.createProject);
// DELETE a project by ID
router.delete("/:id", authMiddleware_1.protect, projectController_1.deleteProject);
exports.default = router;
