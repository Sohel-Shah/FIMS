// server/src/controllers/copoController.ts
// CO-PO attainment module: course ownership, outcomes, PO catalog, CO-PO
// mapping matrix, exams/questions, mark entry, and computed attainment.
// Rosters are pulled straight from the existing CourseEnrollment model — the
// "interlink" with the student database — rather than duplicating a roster
// concept.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import {
  computeCoAttainment,
  computePoAttainment,
  computeGapAnalysis,
  computeIndirectPoAttainment,
  computeFinalPoAttainment,
  SurveyResponseInput
} from "../utils/attainmentCalculator";

import prisma from "../lib/prisma";

const isAdminRole = (req: AuthRequest) => req.user?.role === "ADMIN" || req.user?.role === "SUPERADMIN";

async function getMyFacultyProfile(req: AuthRequest) {
  return prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
}

// Resolves the owning course for a nested resource and checks the caller may access it.
async function checkCourseAccess(req: AuthRequest, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return { course: null, allowed: false };
  if (isAdminRole(req)) return { course, allowed: true };
  const profile = await getMyFacultyProfile(req);
  return { course, allowed: !!profile && course.facultyId === profile.id };
}

// Stakeholder surveys are department-scoped (not tied to one course), so
// write access is checked against the caller's own department instead.
async function checkDepartmentAccess(req: AuthRequest, department: string) {
  if (isAdminRole(req)) return true;
  const profile = await getMyFacultyProfile(req);
  return !!profile && profile.department === department;
}

// ==========================================
// COURSES
// ==========================================
export const createCourse = async (req: AuthRequest, res: Response) => {
  try {
    const { courseCode, courseName, department, semester, credits, academicYear } = req.body;
    if (!courseCode || !courseName || !department || !semester || !academicYear) {
      return res.status(400).json({ message: "courseCode, courseName, department, semester, academicYear are required" });
    }
    const existing = await prisma.course.findUnique({ where: { courseCode } });
    if (existing) return res.status(400).json({ message: "A course with this code already exists" });

    let facultyId: string | null = null;
    if (!isAdminRole(req)) {
      const profile = await getMyFacultyProfile(req);
      if (!profile) return res.status(400).json({ message: "Faculty profile not found" });
      facultyId = profile.id;
    } else if (req.body.facultyId) {
      facultyId = req.body.facultyId;
    }

    const course = await prisma.course.create({
      data: {
        courseCode, courseName, department,
        semester: parseInt(semester),
        credits: credits ? parseFloat(credits) : 3,
        academicYear,
        facultyId
      }
    });
    res.status(201).json(course);
  } catch (error) {
    console.error("Create Course (CO-PO) Error:", error);
    res.status(500).json({ message: "Error creating course" });
  }
};

export const getMyCourses = async (req: AuthRequest, res: Response) => {
  try {
    let where: any = {};
    if (!isAdminRole(req)) {
      const profile = await getMyFacultyProfile(req);
      if (!profile) return res.status(400).json({ message: "Faculty profile not found" });
      where.facultyId = profile.id;
    }
    const courses = await prisma.course.findMany({
      where,
      include: {
        _count: { select: { courseOutcomes: true, exams: true, enrollments: true } },
        faculty: { select: { firstName: true, lastName: true } }
      },
      orderBy: [{ academicYear: "desc" }, { courseCode: "asc" }]
    });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: "Error fetching courses" });
  }
};

export const getCourseById = async (req: AuthRequest, res: Response) => {
  try {
    const { course, allowed } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "You do not have access to this course" });
    const full = await prisma.course.findUnique({
      where: { id: course.id },
      include: {
        courseOutcomes: true,
        exams: { include: { questions: true } },
        faculty: { select: { firstName: true, lastName: true } },
        _count: { select: { enrollments: true } }
      }
    });
    res.json(full);
  } catch (error) {
    res.status(500).json({ message: "Error fetching course" });
  }
};

export const updateCourseConfig = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { coTargetPct, directWeight, indirectWeight } = req.body;
    const updated = await prisma.course.update({
      where: { id: course.id },
      data: {
        coTargetPct: coTargetPct !== undefined ? parseInt(coTargetPct) : undefined,
        directWeight: directWeight !== undefined ? parseInt(directWeight) : undefined,
        indirectWeight: indirectWeight !== undefined ? parseInt(indirectWeight) : undefined
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating course configuration" });
  }
};

// ==========================================
// COURSE OUTCOMES
// ==========================================
export const getCourseOutcomes = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const outcomes = await prisma.courseOutcome.findMany({ where: { courseId: course.id }, orderBy: { coNumber: "asc" } });
    res.json(outcomes);
  } catch (error) {
    res.status(500).json({ message: "Error fetching course outcomes" });
  }
};

export const createCourseOutcome = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { coNumber, description, bloomLevel } = req.body;
    if (!coNumber || !description) return res.status(400).json({ message: "coNumber and description are required" });
    const co = await prisma.courseOutcome.create({
      data: { courseId: course.id, coNumber, description, bloomLevel }
    });
    res.status(201).json(co);
  } catch (error: any) {
    if (error.code === "P2002") return res.status(400).json({ message: "This CO number already exists for this course" });
    res.status(500).json({ message: "Error creating course outcome" });
  }
};

export const updateCourseOutcome = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.courseOutcome.findUnique({ where: { id: req.params.outcomeId } });
    if (!existing) return res.status(404).json({ message: "Course outcome not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { coNumber, description, bloomLevel } = req.body;
    const updated = await prisma.courseOutcome.update({
      where: { id: existing.id },
      data: { coNumber, description, bloomLevel }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating course outcome" });
  }
};

export const deleteCourseOutcome = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.courseOutcome.findUnique({ where: { id: req.params.outcomeId } });
    if (!existing) return res.status(404).json({ message: "Course outcome not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    await prisma.courseOutcome.delete({ where: { id: existing.id } });
    res.json({ message: "Course outcome deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting course outcome" });
  }
};

// ==========================================
// PROGRAM OUTCOMES (institution-wide catalog)
// ==========================================
export const getProgramOutcomes = async (req: AuthRequest, res: Response) => {
  try {
    const { department } = req.query;
    const where: any = department ? { OR: [{ department: null }, { department: String(department) }] } : {};
    const pos = await prisma.programOutcome.findMany({ where, orderBy: [{ type: "asc" }, { poId: "asc" }] });
    res.json(pos);
  } catch (error) {
    res.status(500).json({ message: "Error fetching program outcomes" });
  }
};

export const createProgramOutcome = async (req: AuthRequest, res: Response) => {
  try {
    const { poId, description, type, department } = req.body;
    if (!poId || !description) return res.status(400).json({ message: "poId and description are required" });
    const po = await prisma.programOutcome.create({
      data: { poId, description, type: type || "PO", department: department || null }
    });
    res.status(201).json(po);
  } catch (error: any) {
    if (error.code === "P2002") return res.status(400).json({ message: "This PO ID already exists" });
    res.status(500).json({ message: "Error creating program outcome" });
  }
};

// ==========================================
// CO-PO MAPPING MATRIX
// ==========================================
export const getCopoMap = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const mappings = await prisma.cOPOMapping.findMany({
      where: { courseOutcome: { courseId: course.id } },
      include: { po: true }
    });
    res.json(mappings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching CO-PO map" });
  }
};

// body: { mappings: [{ courseOutcomeId, poId, correlationLevel }] } — full replace for the course
export const setCopoMap = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });

    const { mappings } = req.body as { mappings: { courseOutcomeId: string; poId: string; correlationLevel: number }[] };
    if (!Array.isArray(mappings)) return res.status(400).json({ message: "mappings array is required" });

    await prisma.$transaction(async (tx) => {
      for (const m of mappings) {
        if (m.correlationLevel <= 0) {
          await tx.cOPOMapping.deleteMany({ where: { courseOutcomeId: m.courseOutcomeId, poId: m.poId } });
        } else {
          await tx.cOPOMapping.upsert({
            where: { courseOutcomeId_poId: { courseOutcomeId: m.courseOutcomeId, poId: m.poId } },
            update: { correlationLevel: m.correlationLevel },
            create: { courseOutcomeId: m.courseOutcomeId, poId: m.poId, correlationLevel: m.correlationLevel }
          });
        }
      }
    });

    const mapped = await prisma.cOPOMapping.findMany({ where: { courseOutcome: { courseId: course.id } }, include: { po: true } });
    res.json(mapped);
  } catch (error) {
    console.error("Set CO-PO Map Error:", error);
    res.status(500).json({ message: "Error saving CO-PO map" });
  }
};

// ==========================================
// EXAMS & QUESTIONS
// ==========================================
export const getExams = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const exams = await prisma.exam.findMany({
      where: { courseId: course.id },
      include: { questions: { include: { courseOutcome: { select: { coNumber: true } } } } },
      orderBy: { examDate: "asc" }
    });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: "Error fetching exams" });
  }
};

export const createExam = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { title, examType, totalMarks, examDate, academicYear } = req.body;
    if (!title || !examType || !totalMarks) return res.status(400).json({ message: "title, examType, totalMarks are required" });
    const exam = await prisma.exam.create({
      data: {
        courseId: course.id, title, examType,
        totalMarks: parseInt(totalMarks),
        examDate: examDate ? new Date(examDate) : null,
        academicYear: academicYear || course.academicYear
      }
    });
    res.status(201).json(exam);
  } catch (error) {
    res.status(500).json({ message: "Error creating exam" });
  }
};

export const updateExam = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.exam.findUnique({ where: { id: req.params.examId } });
    if (!existing) return res.status(404).json({ message: "Exam not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { title, examType, totalMarks, examDate, status, paperUrl, moderationRemarks } = req.body;
    const updated = await prisma.exam.update({
      where: { id: existing.id },
      data: {
        title, examType,
        totalMarks: totalMarks ? parseInt(totalMarks) : undefined,
        examDate: examDate ? new Date(examDate) : undefined,
        status, paperUrl, moderationRemarks
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating exam" });
  }
};

export const deleteExam = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.exam.findUnique({ where: { id: req.params.examId } });
    if (!existing) return res.status(404).json({ message: "Exam not found" });
    const { allowed } = await checkCourseAccess(req, existing.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    await prisma.exam.delete({ where: { id: existing.id } });
    res.json({ message: "Exam deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting exam (it may still have marks recorded)" });
  }
};

export const addExamQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const exam = await prisma.exam.findUnique({ where: { id: req.params.examId } });
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    const { allowed } = await checkCourseAccess(req, exam.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { label, maxMarks, courseOutcomeId } = req.body;
    if (!label || !maxMarks) return res.status(400).json({ message: "label and maxMarks are required" });
    const question = await prisma.examQuestion.create({
      data: { examId: exam.id, label, maxMarks: parseFloat(maxMarks), courseOutcomeId: courseOutcomeId || null }
    });
    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: "Error adding question" });
  }
};

export const updateExamQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.examQuestion.findUnique({ where: { id: req.params.questionId }, include: { exam: true } });
    if (!existing) return res.status(404).json({ message: "Question not found" });
    const { allowed } = await checkCourseAccess(req, existing.exam.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { label, maxMarks, courseOutcomeId } = req.body;
    const updated = await prisma.examQuestion.update({
      where: { id: existing.id },
      data: { label, maxMarks: maxMarks ? parseFloat(maxMarks) : undefined, courseOutcomeId: courseOutcomeId ?? undefined }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating question" });
  }
};

export const deleteExamQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.examQuestion.findUnique({ where: { id: req.params.questionId }, include: { exam: true } });
    if (!existing) return res.status(404).json({ message: "Question not found" });
    const { allowed } = await checkCourseAccess(req, existing.exam.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    await prisma.examQuestion.delete({ where: { id: existing.id } });
    res.json({ message: "Question deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting question" });
  }
};

// ==========================================
// ROSTER (the student-database interlink — reuses CourseEnrollment)
// ==========================================
export const getRoster = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { courseId: course.id },
      include: {
        student: {
          select: { id: true, prn: true, firstName: true, middleName: true, lastName: true, division: true }
        }
      },
      orderBy: { student: { firstName: "asc" } }
    });
    res.json(enrollments.map((e) => e.student));
  } catch (error) {
    res.status(500).json({ message: "Error fetching roster" });
  }
};

// ==========================================
// MARKS
// ==========================================
export const getMarks = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });
    const { examId } = req.query;
    const where: any = { question: { exam: { courseId: course.id } } };
    if (examId) where.question = { examId: String(examId) };
    const marks = await prisma.studentMark.findMany({ where });
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: "Error fetching marks" });
  }
};

// body: { entries: [{ studentId, questionId, marksObtained }] }
export const bulkUpsertMarks = async (req: AuthRequest, res: Response) => {
  try {
    const { entries } = req.body as { entries: { studentId: string; questionId: string; marksObtained: number }[] };
    if (!Array.isArray(entries) || entries.length === 0) return res.status(400).json({ message: "entries array is required" });

    // Verify access via the first entry's question -> exam -> course (all entries expected from one save action / one course)
    const firstQuestion = await prisma.examQuestion.findUnique({ where: { id: entries[0].questionId }, include: { exam: true } });
    if (!firstQuestion) return res.status(404).json({ message: "Question not found" });
    const { allowed } = await checkCourseAccess(req, firstQuestion.exam.courseId);
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });

    await prisma.$transaction(
      entries.map((e) =>
        prisma.studentMark.upsert({
          where: { studentId_questionId: { studentId: e.studentId, questionId: e.questionId } },
          update: { marksObtained: e.marksObtained },
          create: { studentId: e.studentId, questionId: e.questionId, marksObtained: e.marksObtained }
        })
      )
    );

    res.json({ message: `${entries.length} mark(s) saved` });
  } catch (error) {
    console.error("Bulk Upsert Marks Error:", error);
    res.status(500).json({ message: "Error saving marks" });
  }
};

// ==========================================
// ATTAINMENT
// ==========================================
export const getAttainment = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });

    const [courseOutcomes, exams, mappings, feedback, enrollments, programOutcomes] = await Promise.all([
      prisma.courseOutcome.findMany({ where: { courseId: course.id } }),
      prisma.exam.findMany({ where: { courseId: course.id }, include: { questions: true } }),
      prisma.cOPOMapping.findMany({ where: { courseOutcome: { courseId: course.id } } }),
      prisma.coExitFeedback.findMany({ where: { courseOutcome: { courseId: course.id } } }),
      prisma.courseEnrollment.findMany({ where: { courseId: course.id }, select: { studentId: true } }),
      prisma.programOutcome.findMany({ where: { OR: [{ department: null }, { department: course.department }] } })
    ]);

    const questions = exams.flatMap((exam) =>
      exam.questions.map((q) => ({ questionId: q.id, examId: exam.id, maxMarks: q.maxMarks, courseOutcomeId: q.courseOutcomeId }))
    );
    const questionIds = questions.map((q) => q.questionId);
    const marks = questionIds.length > 0
      ? await prisma.studentMark.findMany({ where: { questionId: { in: questionIds } } })
      : [];

    const config = { coTargetPct: course.coTargetPct, directWeight: course.directWeight, indirectWeight: course.indirectWeight };
    const enrolledStudentIds = enrollments.map((e) => e.studentId);

    const coResults = computeCoAttainment(
      courseOutcomes,
      exams.map((e) => ({ id: e.id, examType: e.examType, totalMarks: e.totalMarks })),
      questions,
      marks,
      feedback,
      enrolledStudentIds,
      config
    );
    const poResults = computePoAttainment(programOutcomes, mappings, coResults, config);
    const gaps = computeGapAnalysis(poResults, config);

    // Blend in stakeholder-survey-derived indirect PO attainment (department +
    // academic year scoped) to get a "final" PO number, mirroring the source
    // repo's separate PO-level direct/indirect blend.
    const surveyConfig = await prisma.poSurveyConfig.findUnique({
      where: { department_academicYear: { department: course.department, academicYear: course.academicYear } }
    });
    const sc = surveyConfig || { scale: 5, alumniWeight: 34, employerWeight: 33, graduateWeight: 33 };
    const surveyResponses = await prisma.poSurveyResponse.findMany({
      where: { department: course.department, academicYear: course.academicYear }
    });
    const toRatingRows = (type: string): SurveyResponseInput[] =>
      surveyResponses
        .filter((r) => r.surveyType === type)
        .map((r) => ({ ratings: (r.ratings as Record<string, number>) || {} }));
    const alumniResponses = toRatingRows("Alumni");
    const employerResponses = toRatingRows("Employer");
    const graduateResponses = toRatingRows("Graduate");

    const poAttainmentWithIndirect = poResults.map((po) => {
      const indirectAttainment = computeIndirectPoAttainment(alumniResponses, employerResponses, graduateResponses, po.poId, sc);
      const finalAttainment = computeFinalPoAttainment(po.attainment, indirectAttainment, course.poDirectWeight, course.poIndirectWeight);
      return { ...po, indirectAttainment, finalAttainment };
    });

    res.json({
      course: { id: course.id, courseCode: course.courseCode, courseName: course.courseName, config },
      outcomes: coResults,
      poAttainment: poAttainmentWithIndirect,
      gaps,
      surveyResponseCounts: {
        alumni: alumniResponses.length,
        employer: employerResponses.length,
        graduate: graduateResponses.length
      }
    });
  } catch (error) {
    console.error("Get Attainment Error:", error);
    res.status(500).json({ message: "Error computing attainment" });
  }
};

// ==========================================
// STAKEHOLDER PO SURVEYS (department + academic-year scoped indirect PO attainment)
// ==========================================
export const getSurveyConfig = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear } = req.query;
    if (!department || !academicYear) return res.status(400).json({ message: "department and academicYear are required" });
    const config = await prisma.poSurveyConfig.findUnique({
      where: { department_academicYear: { department: String(department), academicYear: String(academicYear) } }
    });
    res.json(config || { department: String(department), academicYear: String(academicYear), scale: 5, alumniWeight: 34, employerWeight: 33, graduateWeight: 33 });
  } catch (error) {
    res.status(500).json({ message: "Error fetching survey config" });
  }
};

export const updateSurveyConfig = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, scale, alumniWeight, employerWeight, graduateWeight } = req.body;
    if (!department || !academicYear) return res.status(400).json({ message: "department and academicYear are required" });
    if (!(await checkDepartmentAccess(req, department))) return res.status(403).json({ message: "Not authorized for this department" });

    const aw = parseInt(alumniWeight), ew = parseInt(employerWeight), gw = parseInt(graduateWeight);
    if (aw + ew + gw !== 100) return res.status(400).json({ message: "alumniWeight + employerWeight + graduateWeight must sum to 100" });

    const config = await prisma.poSurveyConfig.upsert({
      where: { department_academicYear: { department, academicYear } },
      update: { scale: parseInt(scale) || 5, alumniWeight: aw, employerWeight: ew, graduateWeight: gw },
      create: { department, academicYear, scale: parseInt(scale) || 5, alumniWeight: aw, employerWeight: ew, graduateWeight: gw }
    });
    res.json(config);
  } catch (error) {
    res.status(500).json({ message: "Error saving survey config" });
  }
};

export const getSurveyResponses = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, surveyType } = req.query;
    if (!department || !academicYear) return res.status(400).json({ message: "department and academicYear are required" });
    const where: any = { department: String(department), academicYear: String(academicYear) };
    if (surveyType) where.surveyType = String(surveyType);
    const responses = await prisma.poSurveyResponse.findMany({ where, orderBy: { submittedAt: "desc" } });
    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: "Error fetching survey responses" });
  }
};

// body: { department, academicYear, surveyType, respondentName, ratings: { PO1: 4, ... } }
export const submitSurveyResponse = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, surveyType, respondentName, ratings } = req.body;
    if (!department || !academicYear || !surveyType || !ratings || Object.keys(ratings).length === 0) {
      return res.status(400).json({ message: "department, academicYear, surveyType, and ratings are required" });
    }
    if (!["Alumni", "Employer", "Graduate"].includes(surveyType)) {
      return res.status(400).json({ message: "surveyType must be Alumni, Employer, or Graduate" });
    }
    if (!(await checkDepartmentAccess(req, department))) return res.status(403).json({ message: "Not authorized for this department" });

    const response = await prisma.poSurveyResponse.create({
      data: { department, academicYear, surveyType, respondentName: respondentName || null, ratings }
    });
    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ message: "Error submitting survey response" });
  }
};

export const deleteSurveyResponse = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.poSurveyResponse.findUnique({ where: { id: req.params.responseId } });
    if (!existing) return res.status(404).json({ message: "Response not found" });
    if (!(await checkDepartmentAccess(req, existing.department))) return res.status(403).json({ message: "Not authorized for this department" });
    await prisma.poSurveyResponse.delete({ where: { id: existing.id } });
    res.json({ message: "Response deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting response" });
  }
};

// ==========================================
// 3-YEAR ATTAINMENT TREND
// ==========================================
export const getTrend = async (req: AuthRequest, res: Response) => {
  try {
    const { allowed, course } = await checkCourseAccess(req, req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!allowed) return res.status(403).json({ message: "Not authorized for this course" });

    const siblings = await prisma.course.findMany({
      where: { courseCode: course.courseCode },
      orderBy: { academicYear: "desc" },
      take: 3
    });

    const years = [];
    for (const sibling of siblings) {
      const [courseOutcomes, exams, mappings, feedback, enrollments, programOutcomes] = await Promise.all([
        prisma.courseOutcome.findMany({ where: { courseId: sibling.id } }),
        prisma.exam.findMany({ where: { courseId: sibling.id }, include: { questions: true } }),
        prisma.cOPOMapping.findMany({ where: { courseOutcome: { courseId: sibling.id } } }),
        prisma.coExitFeedback.findMany({ where: { courseOutcome: { courseId: sibling.id } } }),
        prisma.courseEnrollment.findMany({ where: { courseId: sibling.id }, select: { studentId: true } }),
        prisma.programOutcome.findMany({ where: { OR: [{ department: null }, { department: sibling.department }] } })
      ]);
      const questions = exams.flatMap((exam) =>
        exam.questions.map((q) => ({ questionId: q.id, examId: exam.id, maxMarks: q.maxMarks, courseOutcomeId: q.courseOutcomeId }))
      );
      const questionIds = questions.map((q) => q.questionId);
      const marks = questionIds.length > 0 ? await prisma.studentMark.findMany({ where: { questionId: { in: questionIds } } }) : [];
      const config = { coTargetPct: sibling.coTargetPct, directWeight: sibling.directWeight, indirectWeight: sibling.indirectWeight };
      const coResults = computeCoAttainment(
        courseOutcomes,
        exams.map((e) => ({ id: e.id, examType: e.examType, totalMarks: e.totalMarks })),
        questions,
        marks,
        feedback,
        enrollments.map((e) => e.studentId),
        config
      );
      const poResults = computePoAttainment(programOutcomes, mappings, coResults, config);
      years.push({ academicYear: sibling.academicYear, courseId: sibling.id, outcomes: coResults, poAttainment: poResults });
    }

    res.json(years);
  } catch (error) {
    console.error("Get Trend Error:", error);
    res.status(500).json({ message: "Error computing attainment trend" });
  }
};
