// src/routes/authRoutes.ts
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login, register } from "../controllers/authController";

const router = Router();

// Credential-guessing / account-spam surface - keep this much tighter than
// the general API limiter below. Keyed by IP (express-rate-limit default).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200,
  message: { message: "Too many attempts. Please try again in a few minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST /api/auth/register
router.post("/register", authLimiter, register);

// POST /api/auth/login
router.post("/login", authLimiter, login);

export default router;