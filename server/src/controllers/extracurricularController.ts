// server/src/controllers/extracurricularController.ts
// Student-managed extracurricular/achievement portfolio
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";

import prisma from "../lib/prisma";

const parseDate = (d: any) => (d && d !== "" ? new Date(d) : null);

const getOwnStudentId = async (userId: string) => {
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  return profile?.id || null;
};

// --- Student: manage own activities ---
export const getMyActivities = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const activities = await prisma.extracurricularActivity.findMany({
      where: { studentId },
      orderBy: { activityDate: "desc" }
    });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: "Error fetching activities" });
  }
};

export const addMyActivity = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });

    const { title, category, level, achievement, activityDate, description } = req.body;
    if (!title || !category) return res.status(400).json({ message: "title and category are required" });

    const activity = await prisma.extracurricularActivity.create({
      data: { studentId, title, category, level, achievement, activityDate: parseDate(activityDate), description }
    });
    res.status(201).json(activity);
  } catch (error) {
    console.error("Add Activity Error:", error);
    res.status(500).json({ message: "Error adding activity" });
  }
};

export const updateMyActivity = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });

    const activity = await prisma.extracurricularActivity.findUnique({ where: { id: req.params.id } });
    if (!activity || activity.studentId !== studentId) {
      return res.status(404).json({ message: "Activity not found or unauthorized" });
    }

    const { title, category, level, achievement, activityDate, description } = req.body;
    const updated = await prisma.extracurricularActivity.update({
      where: { id: req.params.id },
      data: { title, category, level, achievement, activityDate: parseDate(activityDate), description }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating activity" });
  }
};

export const deleteMyActivity = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });

    const activity = await prisma.extracurricularActivity.findUnique({ where: { id: req.params.id } });
    if (!activity || activity.studentId !== studentId) {
      return res.status(404).json({ message: "Activity not found or unauthorized" });
    }

    await prisma.extracurricularActivity.delete({ where: { id: req.params.id } });
    res.json({ message: "Activity deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting activity" });
  }
};

// --- Admin/Faculty: view any student's activities (read-only) ---
export const getActivitiesForStudent = async (req: AuthRequest, res: Response) => {
  try {
    const activities = await prisma.extracurricularActivity.findMany({
      where: { studentId: req.params.studentId },
      orderBy: { activityDate: "desc" }
    });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: "Error fetching activities" });
  }
};
