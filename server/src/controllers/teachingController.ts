// server/src/controllers/teachingController.ts
// Teaching-Learning Management: lesson plan (planned vs actual topic
// delivery), course activities (assignments/tutorials/quizzes/practicals/
// mini-projects/PBL/case studies), course material links, and a standalone
// question bank. All course-scoped via checkCourseAccess.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { checkCourseAccess } from "../utils/courseAccess";

import prisma from "../lib/prisma";

// ==========================================
// LESSON PLAN
// ==========================================
export const getLessonPlan = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const entries = await prisma.lessonPlanEntry.findMany({ where: { courseId: course.id }, orderBy: { plannedDate: "asc" } });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: "Error fetching lesson plan" });
  }
};

export const createLessonPlanEntry = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { unitTopic, courseOutcomeId, plannedDate, actualDate, remarks } = req.body;
    if (!unitTopic || !plannedDate) return res.status(400).json({ message: "unitTopic and plannedDate are required" });
    const entry = await prisma.lessonPlanEntry.create({
      data: {
        courseId: course.id,
        unitTopic,
        courseOutcomeId: courseOutcomeId || null,
        plannedDate: new Date(plannedDate),
        actualDate: actualDate ? new Date(actualDate) : null,
        remarks: remarks || null
      }
    });
    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: "Error creating lesson plan entry" });
  }
};

export const updateLessonPlanEntry = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.lessonPlanEntry.findUnique({ where: { id: req.params.entryId } });
    if (!existing) return res.status(404).json({ message: "Lesson plan entry not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { unitTopic, courseOutcomeId, plannedDate, actualDate, remarks } = req.body;
    const updated = await prisma.lessonPlanEntry.update({
      where: { id: existing.id },
      data: {
        unitTopic,
        courseOutcomeId: courseOutcomeId || null,
        plannedDate: plannedDate ? new Date(plannedDate) : undefined,
        actualDate: actualDate ? new Date(actualDate) : null,
        remarks: remarks || null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating lesson plan entry" });
  }
};

export const deleteLessonPlanEntry = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.lessonPlanEntry.findUnique({ where: { id: req.params.entryId } });
    if (!existing) return res.status(404).json({ message: "Lesson plan entry not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    await prisma.lessonPlanEntry.delete({ where: { id: existing.id } });
    res.json({ message: "Lesson plan entry deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting lesson plan entry" });
  }
};

// ==========================================
// COURSE ACTIVITIES (Assignment/Tutorial/Quiz/Practical/Mini Project/PBL/Case Study)
// ==========================================
export const getActivities = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const activities = await prisma.courseActivity.findMany({ where: { courseId: course.id }, orderBy: { createdAt: "desc" } });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: "Error fetching activities" });
  }
};

export const createActivity = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { activityType, title, description, dueDate, maxMarks, attachmentUrl } = req.body;
    if (!activityType || !title) return res.status(400).json({ message: "activityType and title are required" });
    const activity = await prisma.courseActivity.create({
      data: {
        courseId: course.id,
        activityType,
        title,
        description: description || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        maxMarks: maxMarks !== undefined && maxMarks !== "" ? parseFloat(maxMarks) : null,
        attachmentUrl: attachmentUrl || null
      }
    });
    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ message: "Error creating activity" });
  }
};

export const updateActivity = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.courseActivity.findUnique({ where: { id: req.params.activityId } });
    if (!existing) return res.status(404).json({ message: "Activity not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { activityType, title, description, dueDate, maxMarks, attachmentUrl } = req.body;
    const updated = await prisma.courseActivity.update({
      where: { id: existing.id },
      data: {
        activityType,
        title,
        description: description || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        maxMarks: maxMarks !== undefined && maxMarks !== "" ? parseFloat(maxMarks) : null,
        attachmentUrl: attachmentUrl || null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating activity" });
  }
};

export const deleteActivity = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.courseActivity.findUnique({ where: { id: req.params.activityId } });
    if (!existing) return res.status(404).json({ message: "Activity not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    await prisma.courseActivity.delete({ where: { id: existing.id } });
    res.json({ message: "Activity deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting activity" });
  }
};

// ==========================================
// COURSE MATERIAL (Video/NPTEL/Virtual Lab/MOOC/Document links)
// ==========================================
export const getMaterials = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const materials = await prisma.courseMaterial.findMany({ where: { courseId: course.id }, orderBy: { createdAt: "desc" } });
    res.json(materials);
  } catch (error) {
    res.status(500).json({ message: "Error fetching materials" });
  }
};

export const createMaterial = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { materialType, title, url, description } = req.body;
    if (!materialType || !title || !url) return res.status(400).json({ message: "materialType, title and url are required" });
    const material = await prisma.courseMaterial.create({
      data: { courseId: course.id, materialType, title, url, description: description || null }
    });
    res.status(201).json(material);
  } catch (error) {
    res.status(500).json({ message: "Error creating material" });
  }
};

export const updateMaterial = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.courseMaterial.findUnique({ where: { id: req.params.materialId } });
    if (!existing) return res.status(404).json({ message: "Material not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { materialType, title, url, description } = req.body;
    const updated = await prisma.courseMaterial.update({
      where: { id: existing.id },
      data: { materialType, title, url, description: description || null }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating material" });
  }
};

export const deleteMaterial = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.courseMaterial.findUnique({ where: { id: req.params.materialId } });
    if (!existing) return res.status(404).json({ message: "Material not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    await prisma.courseMaterial.delete({ where: { id: existing.id } });
    res.json({ message: "Material deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting material" });
  }
};

// ==========================================
// QUESTION BANK (standalone repository, not linked to ExamQuestion)
// ==========================================
export const getQuestionBank = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const items = await prisma.questionBankItem.findMany({ where: { courseId: course.id }, orderBy: { createdAt: "desc" } });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Error fetching question bank" });
  }
};

export const createQuestionBankItem = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { courseOutcomeId, questionText, marks, unit, difficulty } = req.body;
    if (!questionText) return res.status(400).json({ message: "questionText is required" });
    const item = await prisma.questionBankItem.create({
      data: {
        courseId: course.id,
        courseOutcomeId: courseOutcomeId || null,
        questionText,
        marks: marks !== undefined && marks !== "" ? parseFloat(marks) : null,
        unit: unit || null,
        difficulty: difficulty || null
      }
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Error creating question bank item" });
  }
};

export const updateQuestionBankItem = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.questionBankItem.findUnique({ where: { id: req.params.itemId } });
    if (!existing) return res.status(404).json({ message: "Question bank item not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { courseOutcomeId, questionText, marks, unit, difficulty } = req.body;
    const updated = await prisma.questionBankItem.update({
      where: { id: existing.id },
      data: {
        courseOutcomeId: courseOutcomeId || null,
        questionText,
        marks: marks !== undefined && marks !== "" ? parseFloat(marks) : null,
        unit: unit || null,
        difficulty: difficulty || null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating question bank item" });
  }
};

export const deleteQuestionBankItem = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.questionBankItem.findUnique({ where: { id: req.params.itemId } });
    if (!existing) return res.status(404).json({ message: "Question bank item not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    await prisma.questionBankItem.delete({ where: { id: existing.id } });
    res.json({ message: "Question bank item deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting question bank item" });
  }
};
