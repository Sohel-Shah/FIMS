import { Router, Response } from "express";
import { protect, AuthRequest } from "../middlewares/authMiddleware";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

// GET /api/user/me -> Get current user's details
router.get("/me", protect, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user?.userId },
      select: { id: true, email: true, role: true, createdAt: true } // Don't return password!
    });
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;