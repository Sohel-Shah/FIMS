// server/src/controllers/studentController.ts
import { Response } from "express";
import crypto from "crypto";
import * as XLSX from "xlsx";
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
      admissionType, status, dateOfAdmission, facultyAdvisorId,
      nameDevnagari, motherName, bloodGroup, abcId, antiRaggingRefNo,
      category, caste, religion, seatType, quota, annualIncome,
      nationality, region, maritalStatus, addressTaluka, addressDistrict,
      addressState, addressPin, entranceExamName, entranceExamScore, entranceRank,
      birthPlaceCity, birthPlaceState, motherTongue, identificationMark, password
    } = req.body;

    const dept = department;
    if (!email || !prn || !firstName || !lastName || !dept || !admissionYear || !currentYear) {
      return res.status(400).json({ message: "email, prn, firstName, lastName, department, admissionYear, currentYear are required" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ message: "A user with this email already exists" });

    const existingPrn = await prisma.studentProfile.findUnique({ where: { prn } });
    if (existingPrn) return res.status(400).json({ message: "A student with this PRN already exists" });

    const plainPassword = password || "coep@123";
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
          facultyAdvisorId: facultyAdvisorId || null,
          nameDevnagari, motherName, bloodGroup, abcId, antiRaggingRefNo,
          category, caste, religion, seatType, quota,
          annualIncome: annualIncome ? parseFloat(annualIncome) : null,
          nationality: nationality || "Indian",
          region, maritalStatus, addressTaluka, addressDistrict,
          addressState: addressState || "Maharashtra",
          addressPin, entranceExamName,
          entranceExamScore: entranceExamScore ? parseFloat(entranceExamScore) : null,
          entranceRank: entranceRank ? parseInt(entranceRank) : null,
          birthPlaceCity, birthPlaceState, motherTongue, identificationMark
        }
      });

      return { user, student };
    });

    res.status(201).json({
      message: "Student created",
      student: result.student,
      credentials: { email, password: plainPassword, username: prn }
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

// --- Update Student (Admin / Respective Faculty Advisor) ---
export const updateStudent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.studentProfile.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Student not found" });

    // Role-based authorization: Admin/Superadmin can update any student;
    // Faculty Advisor can only update their assigned advisees (or HOD for their department).
    const isElevated = req.user?.role === "ADMIN" || req.user?.role === "SUPERADMIN";
    if (!isElevated) {
      const facultyProfile = await prisma.facultyProfile.findUnique({
        where: { userId: req.user!.userId }
      });
      if (!facultyProfile) {
        return res.status(403).json({ message: "Not authorized to update student records." });
      }

      const isAssignedAdvisor = existing.facultyAdvisorId === facultyProfile.id;
      const isDeptHod = facultyProfile.isHOD && existing.department.toLowerCase() === facultyProfile.department.toLowerCase();

      if (!isAssignedAdvisor && !isDeptHod) {
        return res.status(403).json({
          message: "Access restricted: You are only authorized to edit records of your assigned advisees."
        });
      }
    }

    const {
      prn, firstName, middleName, lastName, gender, dob,
      contactNo, personalEmail, address, guardianName, guardianContact,
      department, program, admissionYear, currentYear, division, semester,
      admissionType, status, dateOfAdmission, dateOfLeaving, facultyAdvisorId,
      nameDevnagari, motherName, bloodGroup, abcId, antiRaggingRefNo,
      category, caste, religion, seatType, quota, annualIncome,
      nationality, region, maritalStatus, addressTaluka, addressDistrict,
      addressState, addressPin, entranceExamName, entranceExamScore, entranceRank,
      birthPlaceCity, birthPlaceState, motherTongue, identificationMark
    } = req.body;
    const dept = department || existing.department;

    const updated = await prisma.studentProfile.update({
      where: { id },
      data: {
        prn: prn ?? existing.prn,
        firstName: firstName ?? existing.firstName,
        middleName: middleName !== undefined ? middleName : existing.middleName,
        lastName: lastName ?? existing.lastName,
        gender: gender !== undefined ? gender : existing.gender,
        dob: dob !== undefined ? parseDate(dob) : existing.dob,
        contactNo: contactNo !== undefined ? contactNo : existing.contactNo,
        personalEmail: personalEmail !== undefined ? personalEmail : existing.personalEmail,
        address: address !== undefined ? address : existing.address,
        guardianName: guardianName !== undefined ? guardianName : existing.guardianName,
        guardianContact: guardianContact !== undefined ? guardianContact : existing.guardianContact,
        department: dept,
        program: program !== undefined ? program : existing.program,
        admissionYear: admissionYear ?? existing.admissionYear,
        currentYear: currentYear ?? existing.currentYear,
        division: division !== undefined ? division : existing.division,
        semester: semester !== undefined ? (semester ? parseInt(semester) : null) : existing.semester,
        admissionType: admissionType ?? existing.admissionType,
        status: status ?? existing.status,
        dateOfAdmission: dateOfAdmission !== undefined ? parseDate(dateOfAdmission) : existing.dateOfAdmission,
        dateOfLeaving: dateOfLeaving !== undefined ? parseDate(dateOfLeaving) : existing.dateOfLeaving,
        facultyAdvisorId: facultyAdvisorId !== undefined ? (facultyAdvisorId || null) : existing.facultyAdvisorId,
        nameDevnagari: nameDevnagari !== undefined ? nameDevnagari : existing.nameDevnagari,
        motherName: motherName !== undefined ? motherName : existing.motherName,
        bloodGroup: bloodGroup !== undefined ? bloodGroup : existing.bloodGroup,
        abcId: abcId !== undefined ? abcId : existing.abcId,
        antiRaggingRefNo: antiRaggingRefNo !== undefined ? antiRaggingRefNo : existing.antiRaggingRefNo,
        category: category !== undefined ? category : existing.category,
        caste: caste !== undefined ? caste : existing.caste,
        religion: religion !== undefined ? religion : existing.religion,
        seatType: seatType !== undefined ? seatType : existing.seatType,
        quota: quota !== undefined ? quota : existing.quota,
        annualIncome: annualIncome !== undefined ? (annualIncome ? parseFloat(annualIncome) : null) : existing.annualIncome,
        nationality: nationality !== undefined ? nationality : existing.nationality,
        region: region !== undefined ? region : existing.region,
        maritalStatus: maritalStatus !== undefined ? maritalStatus : existing.maritalStatus,
        addressTaluka: addressTaluka !== undefined ? addressTaluka : existing.addressTaluka,
        addressDistrict: addressDistrict !== undefined ? addressDistrict : existing.addressDistrict,
        addressState: addressState !== undefined ? addressState : existing.addressState,
        addressPin: addressPin !== undefined ? addressPin : existing.addressPin,
        entranceExamName: entranceExamName !== undefined ? entranceExamName : existing.entranceExamName,
        entranceExamScore: entranceExamScore !== undefined ? (entranceExamScore ? parseFloat(entranceExamScore) : null) : existing.entranceExamScore,
        entranceRank: entranceRank !== undefined ? (entranceRank ? parseInt(entranceRank) : null) : existing.entranceRank,
        birthPlaceCity: birthPlaceCity !== undefined ? birthPlaceCity : existing.birthPlaceCity,
        birthPlaceState: birthPlaceState !== undefined ? birthPlaceState : existing.birthPlaceState,
        motherTongue: motherTongue !== undefined ? motherTongue : existing.motherTongue,
        identificationMark: identificationMark !== undefined ? identificationMark : existing.identificationMark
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
        facultyAdvisor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            designation: true,
            department: true,
            universityEmail: true,
            contactNo: true
          }
        }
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

// ============================================================================
// EXCEL TEMPLATE, VALIDATION, AND BULK IMPORT FOR STUDENT ADMISSIONS
// ============================================================================

export const EXCEL_HEADER_MAPPINGS: Record<string, string> = {
  "prn": "prn",
  "prn *": "prn",
  "roll no": "prn",
  "roll number": "prn",
  "registration no": "prn",
  "first name": "firstName",
  "first name *": "firstName",
  "firstname": "firstName",
  "middle name": "middleName",
  "middlename": "middleName",
  "last name": "lastName",
  "last name *": "lastName",
  "lastname": "lastName",
  "surname": "lastName",
  "name in devnagari": "nameDevnagari",
  "name (devnagari)": "nameDevnagari",
  "name devnagari": "nameDevnagari",
  "marathi name": "nameDevnagari",
  "mother name": "motherName",
  "mother's name": "motherName",
  "gender": "gender",
  "sex": "gender",
  "dob": "dob",
  "date of birth": "dob",
  "date of birth (yyyy-mm-dd)": "dob",
  "blood group": "bloodGroup",
  "bloodgroup": "bloodGroup",
  "contact number": "contactNo",
  "contact no": "contactNo",
  "mobile": "contactNo",
  "mobile no": "contactNo",
  "phone": "contactNo",
  "personal email": "personalEmail",
  "email": "personalEmail",
  "candidate email": "personalEmail",
  "department": "department",
  "department *": "department",
  "branch": "department",
  "dept": "department",
  "program": "program",
  "programme": "program",
  "course": "program",
  "admission year": "admissionYear",
  "admission year *": "admissionYear",
  "batch": "admissionYear",
  "academic year": "admissionYear",
  "current year": "currentYear",
  "current year *": "currentYear",
  "year level": "currentYear",
  "year": "currentYear",
  "division": "division",
  "div": "division",
  "semester": "semester",
  "sem": "semester",
  "admission type": "admissionType",
  "quota": "quota",
  "category": "category",
  "caste": "caste",
  "religion": "religion",
  "seat type": "seatType",
  "annual income": "annualIncome",
  "family income": "annualIncome",
  "nationality": "nationality",
  "region": "region",
  "marital status": "maritalStatus",
  "permanent address": "address",
  "address": "address",
  "taluka": "addressTaluka",
  "address taluka": "addressTaluka",
  "district": "addressDistrict",
  "address district": "addressDistrict",
  "state": "addressState",
  "address state": "addressState",
  "pin": "addressPin",
  "pincode": "addressPin",
  "address pin": "addressPin",
  "guardian name": "guardianName",
  "parent name": "guardianName",
  "father name": "guardianName",
  "guardian contact": "guardianContact",
  "parent contact": "guardianContact",
  "parent mobile": "guardianContact",
  "entrance exam": "entranceExamName",
  "entrance exam name": "entranceExamName",
  "entrance score": "entranceExamScore",
  "entrance exam score": "entranceExamScore",
  "entrance percentile": "entranceExamScore",
  "entrance rank": "entranceRank",
  "abc id": "abcId",
  "abc id / apaar id": "abcId",
  "apaar id": "abcId",
  "anti ragging ref no": "antiRaggingRefNo",
  "anti ragging reference number": "antiRaggingRefNo",
  "birth place city": "birthPlaceCity",
  "birth place state": "birthPlaceState",
  "mother tongue": "motherTongue",
  "identification mark": "identificationMark",
  "status": "status"
};

const normalizeExcelRow = (rawRow: Record<string, any>) => {
  const normalized: Record<string, any> = {};
  for (const [key, val] of Object.entries(rawRow)) {
    if (val === undefined || val === null) continue;
    const cleanKey = String(key).trim().toLowerCase().replace(/\s+/g, ' ');
    const mappedField = EXCEL_HEADER_MAPPINGS[cleanKey];
    if (mappedField) {
      const cleanVal = typeof val === 'string' ? val.trim() : val;
      if (cleanVal !== '') {
        normalized[mappedField] = cleanVal;
      }
    } else {
      // Direct assignment if key matches field name
      const camelKey = key.trim();
      normalized[camelKey] = typeof val === 'string' ? val.trim() : val;
    }
  }
  return normalized;
};

// --- 1. Download Demo Excel Template ---
export const downloadDemoExcelTemplate = async (_req: AuthRequest, res: Response) => {
  try {
    const columns = [
      "PRN *", "First Name *", "Middle Name", "Last Name *", "Name (Devnagari)",
      "Mother Name", "Gender", "Date of Birth (YYYY-MM-DD)", "Blood Group", "Contact Number",
      "Personal Email", "Department *", "Program", "Admission Year *", "Current Year *",
      "Division", "Semester", "Admission Type", "Quota", "Category",
      "Caste", "Religion", "Seat Type", "Annual Income", "Nationality",
      "Region", "Marital Status", "Permanent Address", "Address Taluka", "Address District",
      "Address State", "Address PIN", "Guardian Name", "Guardian Contact", "Entrance Exam Name",
      "Entrance Exam Score", "Entrance Rank", "ABC ID / APAAR ID", "Anti Ragging Ref No",
      "Birth Place City", "Birth Place State", "Mother Tongue", "Identification Mark", "Status"
    ];

    const demoRows = [
      [
        "612410001", "AARAV", "RAMESH", "PATIL", "आरव रमेश पाटील",
        "Sunita", "Male", "2005-08-14", "B+", "9823012345",
        "aarav.patil@gmail.com", "Mechanical Engineering", "BE Mechanical Engineering", "2024-2025", "First Year",
        "Div I", 1, "Regular", "CAP", "OBC",
        "Kunbi", "Hindu", "GOPEN", 250000, "Indian",
        "Urban", "Unmarried", "Flat 102, Shanti Heights, Shivajinagar", "Haveli", "Pune",
        "Maharashtra", "411005", "Ramesh Patil", "9823098765", "MHT-CET",
        98.75, 1420, "123456789012", "AR-2024-9988",
        "Pune", "Maharashtra", "Marathi", "Mole on right wrist", "Active"
      ],
      [
        "612410002", "ANANYA", "SANJAY", "KULKARNI", "अनन्या संजय कुलकर्णी",
        "Rekha", "Female", "2005-11-20", "O+", "9823012346",
        "ananya.kulkarni@gmail.com", "Computer Engineering", "B.Tech Computer Engineering", "2024-2025", "First Year",
        "Div A", 1, "Regular", "CAP", "Open",
        "Brahmin", "Hindu", "LOPEN", 400000, "Indian",
        "Urban", "Unmarried", "Plot 45, Kothrud", "Haveli", "Pune",
        "Maharashtra", "411038", "Sanjay Kulkarni", "9823098766", "JEE Main",
        99.12, 850, "123456789013", "AR-2024-9989",
        "Pune", "Maharashtra", "Marathi", "Scar on left forehead", "Active"
      ],
      [
        "612410003", "ROHAN", "VIJAY", "SHINDE", "रोहन विजय शिंदे",
        "Kavita", "Male", "2004-03-25", "A+", "9823012347",
        "rohan.shinde@gmail.com", "Civil Engineering", "B.Tech Civil Engineering", "2024-2025", "First Year",
        "Div I", 1, "Regular", "CAP", "Open",
        "Maratha", "Hindu", "GOPEN", 300000, "Indian",
        "Rural", "Unmarried", "At Post Shirur, Taluka Shirur", "Shirur", "Pune",
        "Maharashtra", "412210", "Vijay Shinde", "9823098767", "MHT-CET",
        96.40, 3210, "123456789014", "AR-2024-9990",
        "Shirur", "Maharashtra", "Marathi", "", "Active"
      ]
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([columns, ...demoRows]);

    // Set column widths
    ws["!cols"] = columns.map((col) => ({ wch: Math.max(col.length + 4, 16) }));

    XLSX.utils.book_append_sheet(wb, ws, "Student Admissions");
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", 'attachment; filename="COEP_Official_Student_Admission_Template.xlsx"');
    res.send(buffer);
  } catch (error) {
    console.error("Download Demo Template Error:", error);
    res.status(500).json({ message: "Error generating demo Excel template" });
  }
};

// --- 2. Validate Student Excel File / Records ---
export const validateStudentExcel = async (req: AuthRequest, res: Response) => {
  try {
    let rawRows: any[] = [];

    if (req.file) {
      const wb = XLSX.read(req.file.buffer, { type: "buffer" });
      const firstSheetName = wb.SheetNames[0];
      if (!firstSheetName) {
        return res.status(400).json({ message: "Uploaded Excel file has no sheets." });
      }
      rawRows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheetName], { defval: "" });
    } else if (req.body.rows && Array.isArray(req.body.rows)) {
      rawRows = req.body.rows;
    } else {
      return res.status(400).json({ message: "No Excel file or rows data provided for validation." });
    }

    if (rawRows.length === 0) {
      return res.status(400).json({ message: "Uploaded sheet contains no data rows." });
    }

    // Step A: Normalize rows & extract PRNs
    const normalizedRows = rawRows.map((r, idx) => ({
      rowNumber: idx + 2, // Excel row number (1 is header)
      data: normalizeExcelRow(r as Record<string, any>)
    }));

    const prnList = normalizedRows
      .map((r) => String(r.data.prn || "").trim())
      .filter((p) => p.length > 0);

    // Step B: Query DB for duplicate PRNs
    const existingStudents = await prisma.studentProfile.findMany({
      where: { prn: { in: prnList } },
      select: { prn: true, firstName: true, lastName: true, department: true }
    });
    const existingPrnMap = new Map(existingStudents.map((s) => [s.prn.toLowerCase(), s]));

    // Step C: Validate each row
    const seenPrnsInFile = new Set<string>();
    let validCount = 0;
    let warningCount = 0;
    let errorCount = 0;

    const validatedRows = normalizedRows.map(({ rowNumber, data }) => {
      const errors: string[] = [];
      const warnings: string[] = [];
      const prn = String(data.prn || "").trim();

      // Mandatory Field Checks
      if (!prn) errors.push("PRN is mandatory");
      if (!data.firstName) errors.push("First Name is mandatory");
      if (!data.lastName) errors.push("Last Name is mandatory");
      if (!data.department) errors.push("Department is mandatory");
      if (!data.admissionYear) errors.push("Admission Year is mandatory");
      if (!data.currentYear) errors.push("Current Year is mandatory");

      // PRN Duplication Check inside file
      if (prn) {
        const prnLower = prn.toLowerCase();
        if (seenPrnsInFile.has(prnLower)) {
          errors.push(`Duplicate PRN '${prn}' found multiple times in uploaded file`);
        } else {
          seenPrnsInFile.add(prnLower);
        }

        // PRN Duplication Check against Database
        if (existingPrnMap.has(prnLower)) {
          const ex = existingPrnMap.get(prnLower)!;
          warnings.push(`PRN '${prn}' already exists in database (${ex.firstName} ${ex.lastName}, ${ex.department}). Record will be skipped.`);
        }
      }

      // Email Format Check
      if (data.personalEmail) {
        const emailStr = String(data.personalEmail).trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailStr)) {
          warnings.push(`Email '${emailStr}' appears invalid`);
        }
      }

      // Contact Number Check
      if (data.contactNo) {
        const contactStr = String(data.contactNo).replace(/\D/g, "");
        if (contactStr.length < 10) {
          warnings.push(`Contact number '${data.contactNo}' may be incomplete (expected 10 digits)`);
        }
      }

      let status: "valid" | "warning" | "error" = "valid";
      if (errors.length > 0) {
        status = "error";
        errorCount++;
      } else if (warnings.length > 0) {
        status = "warning";
        warningCount++;
      } else {
        validCount++;
      }

      const displayName = [data.firstName, data.lastName].filter(Boolean).join(" ");

      return {
        rowNumber,
        prn: prn || "MISSING",
        name: displayName || "Unnamed",
        department: data.department || "-",
        currentYear: data.currentYear || "-",
        division: data.division || "-",
        status,
        errors,
        warnings,
        data
      };
    });

    res.json({
      summary: {
        totalRecords: normalizedRows.length,
        validCount,
        warningCount,
        errorCount,
        canImport: validCount + warningCount > 0
      },
      rows: validatedRows
    });
  } catch (error: any) {
    console.error("Validate Student Excel Error:", error);
    res.status(500).json({ message: "Error validating Excel data: " + (error?.message || "Unknown error") });
  }
};

// --- 3. Bulk Import Student Records (Admin/Superadmin) ---
export const bulkImportStudents = async (req: AuthRequest, res: Response) => {
  try {
    let rowsToImport: any[] = [];

    if (req.file) {
      const wb = XLSX.read(req.file.buffer, { type: "buffer" });
      const firstSheetName = wb.SheetNames[0];
      const rawRows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheetName], { defval: "" });
      rowsToImport = rawRows.map((r, idx) => ({
        rowNumber: idx + 2,
        ...normalizeExcelRow(r as Record<string, any>)
      }));
    } else if (req.body.rows && Array.isArray(req.body.rows)) {
      rowsToImport = req.body.rows.map((r: any, idx: number) => ({
        rowNumber: r.rowNumber || idx + 2,
        ...(r.data ? r.data : r)
      }));
    } else {
      return res.status(400).json({ message: "No student records provided for import." });
    }

    if (rowsToImport.length === 0) {
      return res.status(400).json({ message: "Empty records list provided." });
    }

    // Pre-query all existing PRNs from database to prevent duplicate PRNs
    const allPrns = rowsToImport
      .map((r) => String(r.prn || "").trim())
      .filter((p) => p.length > 0);

    const existingInDb = await prisma.studentProfile.findMany({
      where: { prn: { in: allPrns } },
      select: { prn: true, id: true }
    });
    const existingPrnSet = new Set(existingInDb.map((s) => s.prn.toLowerCase()));

    // Common default password hashed once for high performance
    const defaultInitialPassword = "coep@123";
    const hashedPassword = await hashPassword(defaultInitialPassword);

    const successful: any[] = [];
    const skipped: any[] = [];
    const failed: any[] = [];

    const seenInBatch = new Set<string>();

    for (const record of rowsToImport) {
      const prn = String(record.prn || "").trim();
      const firstName = String(record.firstName || "").trim();
      const lastName = String(record.lastName || "").trim();
      const department = String(record.department || "").trim();
      const admissionYear = String(record.admissionYear || "").trim();
      const currentYear = String(record.currentYear || "").trim();
      const rowNum = record.rowNumber || 0;
      const fullName = [firstName, lastName].filter(Boolean).join(" ");

      // Check mandatory fields
      if (!prn || !firstName || !lastName || !department || !admissionYear || !currentYear) {
        failed.push({
          rowNumber: rowNum,
          prn: prn || "N/A",
          name: fullName || "N/A",
          reason: "Missing mandatory fields (PRN, First Name, Last Name, Department, Admission Year, Current Year)"
        });
        continue;
      }

      const prnLower = prn.toLowerCase();

      // Check duplicate within DB
      if (existingPrnSet.has(prnLower)) {
        skipped.push({
          rowNumber: rowNum,
          prn,
          name: fullName,
          department,
          reason: `Student with PRN '${prn}' already exists in database.`
        });
        continue;
      }

      // Check duplicate in same batch
      if (seenInBatch.has(prnLower)) {
        skipped.push({
          rowNumber: rowNum,
          prn,
          name: fullName,
          department,
          reason: `Duplicate PRN '${prn}' repeated within the uploaded file.`
        });
        continue;
      }
      seenInBatch.add(prnLower);

      try {
        // Determine login email: use valid personalEmail if unique, otherwise prn@coeptech.ac.in
        let loginEmail = record.personalEmail && String(record.personalEmail).includes("@")
          ? String(record.personalEmail).trim().toLowerCase()
          : `${prn.toLowerCase()}@coeptech.ac.in`;

        // Check if user with loginEmail already exists
        const emailUser = await prisma.user.findUnique({ where: { email: loginEmail } });
        if (emailUser) {
          loginEmail = `${prn.toLowerCase()}@coeptech.ac.in`;
        }

        // Save User and StudentProfile permanently in transaction
        await prisma.$transaction(async (tx) => {
          let user = await tx.user.findUnique({ where: { email: loginEmail } });
          if (!user) {
            user = await tx.user.create({
              data: {
                email: loginEmail,
                password: hashedPassword,
                role: "STUDENT"
              }
            });
          }

          await tx.studentProfile.create({
            data: {
              userId: user.id,
              prn,
              firstName,
              middleName: record.middleName || null,
              lastName,
              nameDevnagari: record.nameDevnagari || null,
              motherName: record.motherName || null,
              gender: record.gender || null,
              dob: parseDate(record.dob),
              bloodGroup: record.bloodGroup || null,
              contactNo: record.contactNo ? String(record.contactNo).trim() : null,
              personalEmail: record.personalEmail ? String(record.personalEmail).trim() : null,
              address: record.address || null,
              addressTaluka: record.addressTaluka || null,
              addressDistrict: record.addressDistrict || null,
              addressState: record.addressState || "Maharashtra",
              addressPin: record.addressPin ? String(record.addressPin).trim() : null,
              guardianName: record.guardianName || null,
              guardianContact: record.guardianContact ? String(record.guardianContact).trim() : null,
              department,
              program: record.program || null,
              admissionYear,
              currentYear,
              division: record.division || null,
              semester: record.semester ? parseInt(record.semester) : null,
              admissionType: record.admissionType || "Regular",
              quota: record.quota || null,
              category: record.category || null,
              caste: record.caste || null,
              religion: record.religion || null,
              seatType: record.seatType || null,
              annualIncome: record.annualIncome ? parseFloat(record.annualIncome) : null,
              nationality: record.nationality || "Indian",
              region: record.region || null,
              maritalStatus: record.maritalStatus || null,
              entranceExamName: record.entranceExamName || null,
              entranceExamScore: record.entranceExamScore ? parseFloat(record.entranceExamScore) : null,
              entranceRank: record.entranceRank ? parseInt(record.entranceRank) : null,
              abcId: record.abcId ? String(record.abcId).trim() : null,
              antiRaggingRefNo: record.antiRaggingRefNo ? String(record.antiRaggingRefNo).trim() : null,
              birthPlaceCity: record.birthPlaceCity || null,
              birthPlaceState: record.birthPlaceState || null,
              motherTongue: record.motherTongue || null,
              identificationMark: record.identificationMark || null,
              status: record.status || "Active",
              dateOfAdmission: parseDate(record.dateOfAdmission) || new Date()
            }
          });
        });

        existingPrnSet.add(prnLower);
        successful.push({
          rowNumber: rowNum,
          prn,
          name: fullName,
          email: loginEmail,
          department,
          currentYear,
          initialPassword: defaultInitialPassword
        });
      } catch (err: any) {
        failed.push({
          rowNumber: rowNum,
          prn,
          name: fullName,
          reason: err?.message || "Database insert error"
        });
      }
    }

    res.json({
      message: `Student Bulk Import completed: ${successful.length} created, ${skipped.length} skipped, ${failed.length} failed`,
      summary: {
        total: rowsToImport.length,
        successful: successful.length,
        skipped: skipped.length,
        failed: failed.length,
        initialPassword: defaultInitialPassword
      },
      successful,
      skipped,
      failed
    });
  } catch (error: any) {
    console.error("Bulk Import Students Error:", error);
    res.status(500).json({ message: "Server error during bulk import: " + (error?.message || "Unknown error") });
  }
};

// --- 4. Admin Reset Student Password ---
export const resetStudentPassword = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    const student = await prisma.studentProfile.findFirst({
      where: {
        OR: [{ id }, { prn: id }]
      },
      include: {
        user: true
      }
    });

    if (!student || !student.user) {
      return res.status(404).json({ message: "Student account not found." });
    }

    // Default to official university default password coep@123 if none specified
    const targetPassword = newPassword && String(newPassword).length >= 6
      ? String(newPassword)
      : "coep@123";

    const hashedPassword = await hashPassword(targetPassword);

    await prisma.user.update({
      where: { id: student.user.id },
      data: { password: hashedPassword }
    });

    res.json({
      message: `Password for student ${student.firstName} ${student.lastName} (PRN: ${student.prn}) reset successfully to '${targetPassword}'.`,
      prn: student.prn,
      email: student.user.email,
      newPassword: targetPassword
    });
  } catch (error) {
    console.error("Reset Student Password Error:", error);
    res.status(500).json({ message: "Error resetting student password." });
  }
};

// ============================================================================
// STUDENT INFORMATION UPDATE & APPROVAL WORKFLOW
// ============================================================================

// Permitted fields that students may request to update
export const PERMITTED_UPDATE_FIELDS: Record<string, string> = {
  contactNo: "Contact Number",
  personalEmail: "Personal Email",
  address: "Permanent Address",
  addressTaluka: "Address Taluka",
  addressDistrict: "Address District",
  addressState: "Address State",
  addressPin: "Address PIN Code",
  bloodGroup: "Blood Group",
  guardianName: "Parent / Guardian Name",
  guardianContact: "Parent / Guardian Contact",
  nameDevnagari: "Name in Devnagari (Marathi)",
  motherName: "Mother's Name",
  caste: "Caste",
  religion: "Religion",
  annualIncome: "Annual Family Income",
  abcId: "ABC ID / APAAR ID",
  antiRaggingRefNo: "Anti Ragging Ref No",
  birthPlaceCity: "Birth Place City",
  birthPlaceState: "Birth Place State",
  motherTongue: "Mother Tongue",
  identificationMark: "Identification Mark",
  dob: "Date of Birth"
};

// --- 5. Submit Change Request (Student) ---
export const submitStudentChangeRequest = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!student) return res.status(404).json({ message: "Student profile not found." });

    const { changes, fieldName, fieldLabel, newValue, reason } = req.body;

    let itemsToProcess: Array<{ fieldName: string; fieldLabel?: string; newValue: string; reason: string }> = [];

    if (Array.isArray(changes) && changes.length > 0) {
      itemsToProcess = changes;
    } else if (fieldName && newValue !== undefined && reason) {
      itemsToProcess = [{ fieldName, fieldLabel, newValue: String(newValue), reason: String(reason) }];
    } else {
      return res.status(400).json({
        message: "Please specify fieldName, newValue, and reason for the correction request."
      });
    }

    const createdRequests: any[] = [];

    for (const item of itemsToProcess) {
      const field = item.fieldName.trim();
      const label = item.fieldLabel || PERMITTED_UPDATE_FIELDS[field] || field;
      const cleanNewVal = String(item.newValue || "").trim();
      const cleanReason = String(item.reason || "").trim();

      if (!cleanNewVal) {
        continue;
      }
      if (!cleanReason) {
        return res.status(400).json({ message: `Reason is mandatory for updating ${label}.` });
      }

      // Read existing verified value
      const rawOldVal = (student as any)[field];
      const oldValueStr = rawOldVal instanceof Date
        ? rawOldVal.toISOString().split("T")[0]
        : (rawOldVal !== null && rawOldVal !== undefined ? String(rawOldVal) : "");

      // Check if there is an existing pending request for this field
      const pendingExisting = await prisma.studentChangeRequest.findFirst({
        where: {
          studentId: student.id,
          fieldName: field,
          status: "Pending"
        }
      });

      if (pendingExisting) {
        // Update the existing pending request
        const updated = await prisma.studentChangeRequest.update({
          where: { id: pendingExisting.id },
          data: {
            oldValue: oldValueStr,
            newValue: cleanNewVal,
            reason: cleanReason,
            submittedAt: new Date()
          }
        });
        createdRequests.push(updated);
      } else {
        const created = await prisma.studentChangeRequest.create({
          data: {
            studentId: student.id,
            fieldName: field,
            fieldLabel: label,
            oldValue: oldValueStr,
            newValue: cleanNewVal,
            reason: cleanReason,
            status: "Pending"
          }
        });
        createdRequests.push(created);
      }
    }

    res.status(201).json({
      message: `Submitted ${createdRequests.length} update request(s) for Faculty Advisor / Admin approval.`,
      requests: createdRequests
    });
  } catch (error) {
    console.error("Submit Change Request Error:", error);
    res.status(500).json({ message: "Error submitting profile update request." });
  }
};

// --- 6. Get My Change Requests (Student) ---
export const getMyStudentChangeRequests = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await prisma.studentProfile.findUnique({ where: { userId } });
    if (!student) return res.status(404).json({ message: "Student profile not found." });

    const requests = await prisma.studentChangeRequest.findMany({
      where: { studentId: student.id },
      orderBy: { submittedAt: "desc" }
    });

    res.json(requests);
  } catch (error) {
    console.error("Get My Change Requests Error:", error);
    res.status(500).json({ message: "Error fetching profile change requests." });
  }
};

// --- 7. Get All Change Requests (Admin & Faculty Advisor) ---
export const getAllStudentChangeRequests = async (req: AuthRequest, res: Response) => {
  try {
    const isElevated = req.user?.role === "ADMIN" || req.user?.role === "SUPERADMIN";
    const { status, department } = req.query;

    const where: any = {};
    if (status && status !== "All") {
      where.status = String(status);
    }

    if (!isElevated) {
      // Scoped to Faculty Advisor's assigned advisees (or department if HOD)
      const faculty = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!faculty) return res.status(403).json({ message: "Faculty profile not found." });

      if (faculty.isHOD) {
        where.student = { department: faculty.department };
      } else {
        where.student = { facultyAdvisorId: faculty.id };
      }
    } else {
      if (department && department !== "All Departments") {
        where.student = { department: String(department) };
      }
    }

    const requests = await prisma.studentChangeRequest.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            prn: true,
            firstName: true,
            lastName: true,
            department: true,
            currentYear: true,
            division: true,
            facultyAdvisor: {
              select: { firstName: true, lastName: true, designation: true }
            }
          }
        }
      },
      orderBy: { submittedAt: "desc" }
    });

    res.json(requests);
  } catch (error) {
    console.error("Get All Change Requests Error:", error);
    res.status(500).json({ message: "Error fetching student change requests." });
  }
};

// --- 8. Review Change Request (Admin & Faculty Advisor) ---
export const reviewStudentChangeRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { action, comments } = req.body; // action: "approve" | "reject"

    if (action !== "approve" && action !== "reject") {
      return res.status(400).json({ message: "Action must be 'approve' or 'reject'." });
    }

    const changeRequest = await prisma.studentChangeRequest.findUnique({
      where: { id },
      include: { student: true }
    });

    if (!changeRequest) {
      return res.status(404).json({ message: "Change request not found." });
    }

    if (changeRequest.status !== "Pending") {
      return res.status(400).json({
        message: `This change request has already been ${changeRequest.status.toLowerCase()} on ${changeRequest.reviewedAt?.toLocaleDateString()}.`
      });
    }

    // Authorization verification
    const isElevated = req.user?.role === "ADMIN" || req.user?.role === "SUPERADMIN";
    let reviewerName = isElevated ? "Institutional Administrator" : "Faculty Advisor";
    let reviewerId = req.user!.userId;

    if (!isElevated) {
      const faculty = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!faculty) return res.status(403).json({ message: "Faculty profile not found." });

      const isAssigned = changeRequest.student.facultyAdvisorId === faculty.id;
      const isHod = faculty.isHOD && changeRequest.student.department.toLowerCase() === faculty.department.toLowerCase();

      if (!isAssigned && !isHod) {
        return res.status(403).json({ message: "You are only authorized to review requests from your assigned advisees." });
      }

      reviewerName = `Prof. ${faculty.firstName} ${faculty.lastName} (${faculty.designation})`;
      reviewerId = faculty.id;
    } else {
      const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
      if (user) reviewerName = `Admin (${user.email})`;
    }

    if (action === "approve") {
      // 1. Transactionally update StudentProfile and StudentChangeRequest
      const field = changeRequest.fieldName;
      const newVal = changeRequest.newValue;

      let parsedVal: any = newVal;
      if (field === "dob") {
        parsedVal = parseDate(newVal);
      } else if (field === "annualIncome" || field === "entranceExamScore") {
        parsedVal = parseFloat(newVal);
      } else if (field === "semester" || field === "entranceRank") {
        parsedVal = parseInt(newVal);
      }

      const result = await prisma.$transaction(async (tx) => {
        // Update official student record
        const updatedStudent = await tx.studentProfile.update({
          where: { id: changeRequest.studentId },
          data: {
            [field]: parsedVal
          }
        });

        // Update change request audit trail
        const updatedReq = await tx.studentChangeRequest.update({
          where: { id },
          data: {
            status: "Approved",
            reviewedById: reviewerId,
            reviewedByName: reviewerName,
            reviewedAt: new Date(),
            reviewerComments: comments || "Approved and updated in official directory."
          }
        });

        return { updatedStudent, updatedReq };
      });

      res.json({
        message: `Change request for ${changeRequest.fieldLabel} approved successfully. Official record updated.`,
        request: result.updatedReq,
        student: result.updatedStudent
      });
    } else {
      // Reject change request without modifying student record
      const updatedReq = await prisma.studentChangeRequest.update({
        where: { id },
        data: {
          status: "Rejected",
          reviewedById: reviewerId,
          reviewedByName: reviewerName,
          reviewedAt: new Date(),
          reviewerComments: comments || "Correction request rejected."
        }
      });

      res.json({
        message: `Change request for ${changeRequest.fieldLabel} rejected.`,
        request: updatedReq
      });
    }
  } catch (error) {
    console.error("Review Change Request Error:", error);
    res.status(500).json({ message: "Error reviewing change request." });
  }
};

// --- 9. Get Student Audit History ---
export const getStudentAuditHistory = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const student = await prisma.studentProfile.findFirst({
      where: {
        OR: [{ id }, { prn: id }]
      }
    });

    if (!student) return res.status(404).json({ message: "Student not found." });

    // Authorization check
    if (req.user?.role === "STUDENT") {
      const myStudent = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!myStudent || myStudent.id !== student.id) {
        return res.status(403).json({ message: "Not authorized to view other students' audit history." });
      }
    }

    const history = await prisma.studentChangeRequest.findMany({
      where: { studentId: student.id },
      orderBy: { submittedAt: "desc" }
    });

    res.json({
      prn: student.prn,
      studentName: `${student.firstName} ${student.lastName}`,
      department: student.department,
      history
    });
  } catch (error) {
    console.error("Get Student Audit History Error:", error);
    res.status(500).json({ message: "Error fetching student audit history." });
  }
};
