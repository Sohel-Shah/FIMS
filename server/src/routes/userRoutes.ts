import { Router, Response } from "express";
import { protect, authorize, AuthRequest } from "../middlewares/authMiddleware";
import { hashPassword, comparePassword } from "../utils/authUtils";
import prisma from "../lib/prisma";

const router = Router();

// GET /api/user/me -> Get current user's details
router.get("/me", protect, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user?.userId },
      select: { id: true, email: true, role: true, createdAt: true } // Don't return password!
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// PUT /api/user/change-password
// Allows users to change their own password (requires current password)
// OR allows ADMIN/SUPERADMIN to reset any user's password directly (using targetUserId or facultyId)
router.put("/change-password", protect, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword, targetUserId, facultyId, studentId, prn } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters long" });
    }

    const isElevated = req.user?.role === "SUPERADMIN" || req.user?.role === "ADMIN";

    // 1. Admin/Superadmin updating someone else's password
    if (isElevated && (targetUserId || facultyId || studentId || prn)) {
      let userToUpdateId = targetUserId;

      if (!userToUpdateId && facultyId) {
        const profile = await prisma.facultyProfile.findUnique({
          where: { id: facultyId },
          select: { userId: true }
        });
        if (!profile) {
          return res.status(404).json({ message: "Faculty profile not found" });
        }
        userToUpdateId = profile.userId;
      }

      if (!userToUpdateId && (studentId || prn)) {
        const student = await prisma.studentProfile.findFirst({
          where: {
            OR: [
              ...(studentId ? [{ id: studentId }] : []),
              ...(prn ? [{ prn: String(prn) }] : [])
            ]
          },
          select: { userId: true }
        });
        if (!student) {
          return res.status(404).json({ message: "Student profile not found" });
        }
        userToUpdateId = student.userId;
      }

      const targetUser = await prisma.user.findUnique({
        where: { id: userToUpdateId }
      });

      if (!targetUser) {
        return res.status(404).json({ message: "Target user not found" });
      }

      const hashedPassword = await hashPassword(newPassword);
      await prisma.user.update({
        where: { id: targetUser.id },
        data: { password: hashedPassword }
      });

      return res.json({ message: `Password for ${targetUser.email} has been updated successfully.` });
    }

    // 2. User updating their own password
    const user = await prisma.user.findUnique({
      where: { id: req.user?.userId }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!currentPassword) {
      return res.status(400).json({ message: "Current password is required" });
    }

    const isMatch = await comparePassword(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect current password" });
    }

    const hashedPassword = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    res.json({ message: "Your password has been changed successfully." });
  } catch (error) {
    console.error("Change Password Error:", error);
    res.status(500).json({ message: "Server error changing password" });
  }
});

// PUT /api/user/:id/password
// Admin/Superadmin direct route to update password for a specific user ID or faculty ID
router.put("/:id/password", protect, authorize("ADMIN", "SUPERADMIN"), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters long" });
    }

    // Try finding by userId first, then by facultyProfile id, then by studentProfile id or prn
    let user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      const profile = await prisma.facultyProfile.findUnique({
        where: { id },
        include: { user: true }
      });
      if (profile && profile.user) {
        user = profile.user;
      }
    }
    if (!user) {
      const student = await prisma.studentProfile.findFirst({
        where: {
          OR: [{ id }, { prn: id }]
        },
        include: { user: true }
      });
      if (student && student.user) {
        user = student.user;
      }
    }

    if (!user) {
      return res.status(404).json({ message: "Account not found" });
    }

    const hashedPassword = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    res.json({ message: `Password for ${user.email} updated successfully.` });
  } catch (error) {
    console.error("Direct Password Reset Error:", error);
    res.status(500).json({ message: "Server error resetting password" });
  }
});

export default router;
