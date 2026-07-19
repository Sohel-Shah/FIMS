"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/publicationRoutes.ts
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
const publicationController_1 = require("../controllers/publicationController");
const router = express_1.default.Router();
// GET all publications for the logged-in user
router.get("/", authMiddleware_1.protect, publicationController_1.getPublications);
// POST a new publication (With all 23 fields)
router.post("/", authMiddleware_1.protect, publicationController_1.addPublication);
// DELETE a publication by ID
router.delete("/:id", authMiddleware_1.protect, publicationController_1.deletePublication);
exports.default = router;
