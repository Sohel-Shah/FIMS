"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/routes/patentRoutes.ts
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
const patentController_1 = require("../controllers/patentController");
const router = express_1.default.Router();
router.get("/", authMiddleware_1.protect, patentController_1.getMyPatents);
router.post("/", authMiddleware_1.protect, patentController_1.createPatent);
router.delete("/:id", authMiddleware_1.protect, patentController_1.deletePatent);
exports.default = router;
