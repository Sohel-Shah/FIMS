// server/src/controllers/studentController.ts
import { Response } from "express";
import crypto from "crypto";
import { AuthRequest } from "../middlewares/authMiddleware";
import { hashPassword } from "../utils/authUtils";
import { computeYearLabel, getCurrentAcademicYear } from "../utils/academicYear";

import prisma from "../lib/prisma";

const genPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let pw = "";
  for (let i = 0; i < 10; i++) pw += chars[crypto.randomInt(chars.length)];
  return pw + "!" + crypto.randomInt(10, 99);
};

const parseDate = (d: any) => (d && d !== "" ? new Date(d) : null);

// --- Create Student (Admin/HOD) ---
export const createStudent = async (req: AuthRequest, res: Response) => {
  try {
    const {
      email, prn, firstName, middleName, lastName, gender, dob,
      contactNo, personalEmail, address, guardianName, guardianContact,
      department, program, admissionYear, currentYear, division, semester,
      admissionType, status, dateOfAdmission, facultyAdvisorId
    } = req.body;

    const dept = department;
    if (!email || !prn || !firstName || !lastName || !dept || !admissionYear || !currentYear) {
      return res.status(400).json({ message: "email, prn, firstName, lastName, department, admissionYear, currentYear are required" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ message: "A user with this email already exists" });

    const existingPrn = await prisma.studentProfile.findUnique({ where: { prn } });
    if (existingPrn) return res.status(400).json({ message: "A student with this PRN already exists" });

    const plainPassword = genPassword();
    const hashed = await hashPassword(plainPassword);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, password: hashed, role: "STUDENT" }
      });

      const student = await tx.studentProfile.create({
        data: {
          userId: user.id,
          prn, firstName, middleName, lastName, gender,
          dob: parseDate(dob),
          contactNo, personalEmail, address, guardianName, guardianContact,
          department: dept, program,
          admissionYear, currentYear, division,
          semester: semester ? parseInt(semester) : null,
          admissionType: admissionType || "Regular",
          status: status || "Active",
          dateOfAdmission: parseDate(dateOfAdmission),
          facultyAdvisorId: facultyAdvisorId || null
        }
      });

      return { user, student };
    });

    res.status(201).json({
      message: "Student created",
      student: result.student,
      credentials: { email, password: plainPassword }
    });
  } catch (error) {
    console.error("Create Student Error:", error);
    res.status(500).json({ message: "Error creating student" });
  }
};

// Helper to normalize year string representations
const normalizeYearFilter = (yr: string) => {
  const y = yr.trim().toLowerCase();
  if (y === "fy" || y === "f.y." || y === "first year" || y === "1st year" || y === "fe") return "First Year";
  if (y === "sy" || y === "s.y." || y === "second year" || y === "2nd year" || y === "se") return "Second Year";
  if (y === "ty" || y === "t.y." || y === "third year" || y === "3rd year" || y === "te") return "Third Year";
  if (y === "final year" || y === "final" || y === "b.tech final year" || y === "be" || y === "4th year") return "Final Year";
  return yr;
};

// Helper to normalize academic level matching
const matchLevel = (levelFilter?: string, programStr?: string | null) => {
  if (!levelFilter || levelFilter === 'All Levels') return true;
  const s = (programStr || '').toLowerCase();
  const lvl = levelFilter.toLowerCase();
  if (lvl.includes('phd') || lvl.includes('ph.d') || lvl.includes('doctoral')) {
    return s.includes('phd') || s.includes('ph.d') || s.includes('doctoral');
  }
  if (lvl.includes('pg') || lvl.includes('postgraduate') || lvl.includes('master')) {
    return (
      (s.includes('pg') || s.includes('postgraduate') || s.includes('mtech') || s.includes('m.tech') || s.includes('master') || s.includes('m.e') || s.includes('me ') || s.includes('msc') || s.includes('m.sc') || s.includes('mba')) &&
      !s.includes('btech') && !s.includes('b.tech')
    );
  }
  if (lvl.includes('diploma') || lvl.includes('polytechnic')) {
    return s.includes('diploma') || s.includes('polytechnic');
  }
  if (lvl.includes('ug') || lvl.includes('undergraduate')) {
    const isPg = (s.includes('pg') || s.includes('postgraduate') || s.includes('mtech') || s.includes('m.tech') || s.includes('master'));
    const isPhd = (s.includes('phd') || s.includes('ph.d') || s.includes('doctoral'));
    const isDip = (s.includes('diploma') || s.includes('polytechnic'));
    return !isPg && !isPhd && !isDip;
  }
  return true;
};

// --- List / Search Students (Admin/HOD/Faculty) ---
export const getAllStudents = async (req: AuthRequest, res: Response) => {
  try {
    const {
      query,
      department,
      currentYear,
      division,
      admissionType,
      status,
      facultyAdvisorId,
      academicYear,
      academicLevel,
      level
    } = req.query;
    const targetAcademicYear = academicYear ? String(academicYear) : getCurrentAcademicYear();

    const where: any = {};
    const dept = department && department !== "All Departments" ? String(department) : undefined;
    if (dept) where.department = dept;

    if (division && division !== "All Divisions") {
      const divStr = String(division).trim();
      const cleanDiv = divStr.replace(/^(Div|Division)\s*/i, "").trim();
      where.OR = [
        { division: { equals: divStr, mode: "insensitive" } },
        { division: { equals: cleanDiv, mode: "insensitive" } },
        { division: { equals: `Div ${cleanDiv}`, mode: "insensitive" } },
        { division: { equals: `Division ${cleanDiv}`, mode: "insensitive" } }
      ];
    }

    if (admissionType && admissionType !== "All Types") where.admissionType = String(admissionType);
    if (status && status !== "All Statuses") where.status = String(status);

    if (facultyAdvisorId && facultyAdvisorId !== "All Advisors") {
      if (facultyAdvisorId === "Unassigned") {
        where.facultyAdvisorId = null;
      } else {
        where.facultyAdvisorId = String(facultyAdvisorId);
      }
    }

    if (query) {
      const q = String(query).trim();
      const queryConditions = [
        { firstName: { contains: q, mode: "insensitive" } },
        { middleName: { contains: q, mode: "insensitive" } },
        { lastName: { contains: q, mode: "insensitive" } },
        { prn: { contains: q, mode: "insensitive" } },
        { personalEmail: { contains: q, mode: "insensitive" } },
        { contactNo: { contains: q, mode: "insensitive" } },
        { user: { email: { contains: q, mode: "insensitive" } } }
      ];

      if (where.OR) {
        where.AND = [
          { OR: where.OR },
          { OR: queryConditions }
        ];
        delete where.OR;
      } else {
        where.OR = queryConditions;
      }
    }

    const students = await prisma.studentProfile.findMany({
      where,
      include: {
        user: { select: { email: true } },
        facultyAdvisor: { select: { id: true, firstName: true, lastName: true, department: true } }
      },
      orderBy: [{ department: "asc" }, { firstName: "asc" }]
    });

    // currentYear is computed relative to the selected academic year rather than
    // trusted from the stored column, which would otherwise go stale every rollover.
    let withComputedYear = students.map((s) => ({
      ...s,
      currentYear: computeYearLabel(s.admissionYear, s.admissionType, targetAcademicYear)
    }));

    if (currentYear && currentYear !== "All Years") {
      const targetYearNorm = normalizeYearFilter(String(currentYear));
      withComputedYear = withComputedYear.filter((s) => {
        const sNorm = normalizeYearFilter(s.currentYear || "");
        if (sNorm.toLowerCase() === targetYearNorm.toLowerCase() || s.currentYear === String(currentYear)) {
          return true;
        }
        if (targetYearNorm.toLowerCase() === "m.tech" && s.program?.toLowerCase().includes("m.tech")) {
          return true;
        }
        if (targetYearNorm.toLowerCase() === "ph.d." && (s.program?.toLowerCase().includes("ph.d") || s.program?.toLowerCase().includes("phd"))) {
          return true;
        }
        return false;
      });
    }

    const targetLevel = (academicLevel || level) ? String(academicLevel || level) : undefined;
    if (targetLevel && targetLevel !== "All Levels") {
      withComputedYear = withComputedYear.filter((s) => matchLevel(targetLevel, s.program));
    }

    res.json(withComputedYear);
  } catch (error) {
    console.error("Get Students Error:", error);
    res.status(500).json({ message: "Error fetching students" });
  }
};

// --- Get a Single Student (Admin/HOD) ---
export const getStudentById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const student = await prisma.studentProfile.findUnique({
      where: { id },
      include: {
        user: { select: { email: true } },
        facultyAdvisor: { select: { id: true, firstName: true, lastName: true } }
      }
    });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: "Error fetching student" });
  }
};

// --- Update Student (Admin/HOD) ---
export const updateStudent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.studentProfile.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Student not found" });
    const {
      prn, firstName, middleName, lastName, gender, dob,
      contactNo, personalEmail, address, guardianName, guardianContact,
      department, program, admissionYear, currentYear, division, semester,
      admissionType, status, dateOfAdmission, dateOfLeaving, facultyAdvisorId
    } = req.body;
    const dept = department;

    const updated = await prisma.studentProfile.update({
      where: { id },
      data: {
        prn, firstName, middleName, lastName, gender,
        dob: parseDate(dob),
        contactNo, personalEmail, address, guardianName, guardianContact,
        department: dept, program, admissionYear, currentYear, division,
        semester: semester ? parseInt(semester) : null,
        admissionType,
        status,
        dateOfAdmission: parseDate(dateOfAdmission),
        dateOfLeaving: parseDate(dateOfLeaving),
        facultyAdvisorId: facultyAdvisorId || null
      }
    });

    res.json(updated);
  } catch (error) {
    console.error("Update Student Error:", error);
    res.status(500).json({ message: "Error updating student" });
  }
};

// --- Delete Student (Admin/HOD) ---
export const deleteStudent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const student = await prisma.studentProfile.findUnique({ where: { id } });
    if (!student) return res.status(404).json({ message: "Student not found" });

    await prisma.$transaction([
      prisma.studentProfile.delete({ where: { id } }),
      prisma.user.delete({ where: { id: student.userId } })
    ]);

    res.json({ message: "Student deleted" });
  } catch (error) {
    console.error("Delete Student Error:", error);
    res.status(500).json({ message: "Error deleting student" });
  }
};

// --- My Advisees (any Faculty/Admin/Superadmin who has advisees assigned to them) ---
export const getMyAdvisees = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(400).json({ message: "Faculty profile not found" });

    const targetAcademicYear = req.query.academicYear ? String(req.query.academicYear) : getCurrentAcademicYear();

    const advisees = await prisma.studentProfile.findMany({
      where: { facultyAdvisorId: profile.id },
      include: { user: { select: { email: true } } },
      orderBy: [{ department: "asc" }, { firstName: "asc" }]
    });

    const withComputedYear = advisees.map((s) => ({
      ...s,
      currentYear: computeYearLabel(s.admissionYear, s.admissionType, targetAcademicYear)
    }));

    res.json(withComputedYear);
  } catch (error) {
    console.error("Get My Advisees Error:", error);
    res.status(500).json({ message: "Error fetching advisees" });
  }
};

// --- Assign Advisees (Faculty / Admin / Superadmin) ---
export const assignAdvisees = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    let targetAdvisorId = req.body.facultyAdvisorId;

    if (!targetAdvisorId) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
      if (!profile) return res.status(400).json({ message: "Faculty profile not found" });
      targetAdvisorId = profile.id;
    }

    const { studentIds } = req.body;
    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ message: "studentIds array is required and must not be empty" });
    }

    const updateResult = await prisma.studentProfile.updateMany({
      where: { id: { in: studentIds } },
      data: { facultyAdvisorId: targetAdvisorId }
    });

    res.json({
      message: `Successfully assigned ${updateResult.count} advisee(s)`,
      count: updateResult.count
    });
  } catch (error) {
    console.error("Assign Advisees Error:", error);
    res.status(500).json({ message: "Error assigning advisees" });
  }
};

// --- Unassign Advisees (Faculty / Admin / Superadmin) ---
export const unassignAdvisees = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
    const isElevated = req.user?.role === "ADMIN" || req.user?.role === "SUPERADMIN";

    const { studentIds } = req.body;
    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ message: "studentIds array is required" });
    }

    const whereClause: any = { id: { in: studentIds } };
    if (!isElevated && profile) {
      whereClause.facultyAdvisorId = profile.id;
    }

    const updateResult = await prisma.studentProfile.updateMany({
      where: whereClause,
      data: { facultyAdvisorId: null }
    });

    res.json({
      message: `Successfully removed ${updateResult.count} advisee(s)`,
      count: updateResult.count
    });
  } catch (error) {
    console.error("Unassign Advisees Error:", error);
    res.status(500).json({ message: "Error unassigning advisees" });
  }
};

// --- My Own Profile (Student) ---
export const getMyStudentProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
      include: {
        user: { select: { email: true } },
        facultyAdvisor: { select: { firstName: true, lastName: true, designation: true, department: true } }
      }
    });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    const targetAcademicYear = req.query.academicYear ? String(req.query.academicYear) : getCurrentAcademicYear();
    res.json({
      ...student,
      currentYear: computeYearLabel(student.admissionYear, student.admissionType, targetAcademicYear)
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching profile" });
  }
};

// --- Department Student Summary (used by NBA report + admin dashboards) ---
export const getStudentSummary = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear } = req.query;
    const targetAcademicYear = academicYear ? String(academicYear) : getCurrentAcademicYear();
    const where: any = { status: "Active" };
    const dept = department && department !== "All Departments" ? String(department) : undefined;
    if (dept) where.department = dept;

    const students = await prisma.studentProfile.findMany({
      where,
      select: { admissionYear: true, admissionType: true }
    });

    const total = students.length;
    const counts: Record<string, number> = {};
    for (const s of students) {
      const label = computeYearLabel(s.admissionYear, s.admissionType, targetAcademicYear);
      counts[label] = (counts[label] || 0) + 1;
    }
    const byYear = Object.entries(counts).map(([currentYear, count]) => ({ currentYear, _count: count }));

    res.json({ department: department || "All Departments", academicYear: targetAcademicYear, total, byYear });
  } catch (error) {
    res.status(500).json({ message: "Error fetching student summary" });
  }
};

// --- Course-Exit Feedback (Student): the indirect CO attainment data source ---
export const getFeedbackCourses = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    const enrollments = await prisma.courseEnrollment.findMany({
      where: { studentId: student.id },
      include: {
        course: {
          include: { courseOutcomes: { orderBy: { coNumber: "asc" } } }
        }
      }
    });

    const eligible = enrollments.filter((e) => e.course.courseOutcomes.length > 0);
    const submitted = await prisma.coExitFeedback.findMany({
      where: { studentId: student.id },
      select: { courseOutcomeId: true }
    });
    const submittedCoIds = new Set(submitted.map((s) => s.courseOutcomeId));

    const courses = eligible.map((e) => ({
      courseId: e.course.id,
      courseCode: e.course.courseCode,
      courseName: e.course.courseName,
      outcomes: e.course.courseOutcomes.map((co) => ({ id: co.id, coNumber: co.coNumber, description: co.description })),
      alreadySubmitted: e.course.courseOutcomes.every((co) => submittedCoIds.has(co.id))
    }));

    res.json(courses);
  } catch (error) {
    console.error("Get Feedback Courses Error:", error);
    res.status(500).json({ message: "Error fetching courses for feedback" });
  }
};

// body: { courseId, ratings: { [courseOutcomeId]: 1-5 } }
export const submitFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    const { courseId, ratings } = req.body as { courseId: string; ratings: Record<string, number> };
    if (!courseId || !ratings || Object.keys(ratings).length === 0) {
      return res.status(400).json({ message: "courseId and ratings are required" });
    }

    const enrollment = await prisma.courseEnrollment.findFirst({ where: { studentId: student.id, courseId } });
    if (!enrollment) return res.status(403).json({ message: "You are not enrolled in this course" });

    const outcomes = await prisma.courseOutcome.findMany({ where: { courseId } });
    const validCoIds = new Set(outcomes.map((o) => o.id));

    const entries = Object.entries(ratings).filter(([coId]) => validCoIds.has(coId));
    await prisma.$transaction(
      entries.map(([courseOutcomeId, rating]) =>
        prisma.coExitFeedback.upsert({
          where: { studentId_courseOutcomeId: { studentId: student.id, courseOutcomeId } },
          update: { rating: Math.max(1, Math.min(5, Math.round(rating))) },
          create: { studentId: student.id, courseOutcomeId, rating: Math.max(1, Math.min(5, Math.round(rating))) }
        })
      )
    );

    res.json({ message: "Feedback submitted, thank you!" });
  } catch (error) {
    console.error("Submit Feedback Error:", error);
    res.status(500).json({ message: "Error submitting feedback" });
  }
};

// --- Detailed Student Profile Viewer (Admissions, Academics, Documents, Fees) ---
export const getStudentFullProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const student = await prisma.studentProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true } },
        facultyAdvisor: {
          select: { id: true, firstName: true, lastName: true, designation: true, department: true }
        },
        admissionApplication: {
          include: {
            documents: true,
            verifiedBy: { select: { firstName: true, lastName: true, designation: true } }
          }
        },
        feePayments: { orderBy: { paymentDate: "desc" } }
      }
    });

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    const targetAcademicYear = req.query.academicYear ? String(req.query.academicYear) : getCurrentAcademicYear();
    const formatted = {
      ...student,
      currentYear: computeYearLabel(student.admissionYear, student.admissionType, targetAcademicYear)
    };

    res.json(formatted);
  } catch (error) {
    console.error("Get Student Full Profile Error:", error);
    res.status(500).json({ message: "Error fetching student full profile" });
  }
};
