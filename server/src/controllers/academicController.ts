// server/src/controllers/academicController.ts
// Course catalog, course enrollment, semester CGPA, and attendance tracking
import { Response } from "express";
import fs from "fs";
import path from "path";
import { AuthRequest } from "../middlewares/authMiddleware";

import prisma from "../lib/prisma";

// ==========================================
// COURSE CATALOG (Admin/HOD)
// ==========================================

export const createCourse = async (req: AuthRequest, res: Response) => {
  try {
    const { courseCode, courseName, department, semester, credits, academicYear } = req.body;
    if (!courseCode || !courseName || !department || !semester || !academicYear) {
      return res.status(400).json({ message: "courseCode, courseName, department, semester, academicYear are required" });
    }
    const existing = await prisma.course.findUnique({ where: { courseCode } });
    if (existing) return res.status(400).json({ message: "A course with this code already exists" });

    const course = await prisma.course.create({
      data: {
        courseCode, courseName, department,
        semester: parseInt(semester),
        credits: credits ? parseFloat(credits) : 3,
        academicYear
      }
    });
    res.status(201).json(course);
  } catch (error) {
    console.error("Create Course Error:", error);
    res.status(500).json({ message: "Error creating course" });
  }
};

export const getCourses = async (req: AuthRequest, res: Response) => {
  try {
    const { department, semester } = req.query;
    const where: any = {};
    if (department) where.department = String(department);
    if (semester) where.semester = parseInt(String(semester));
    const courses = await prisma.course.findMany({ where, orderBy: [{ semester: "asc" }, { courseCode: "asc" }] });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: "Error fetching courses" });
  }
};

export const deleteCourse = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.course.delete({ where: { id: req.params.id } });
    res.json({ message: "Course deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting course (it may still have enrollments)" });
  }
};

// ==========================================
// COURSE ENROLLMENT (Admin/HOD)
// ==========================================

export const enrollStudent = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, courseId, academicYear, semester, status, grade } = req.body;
    if (!studentId || !courseId || !academicYear || !semester) {
      return res.status(400).json({ message: "studentId, courseId, academicYear, semester are required" });
    }
    const enrollment = await prisma.courseEnrollment.create({
      data: { studentId, courseId, academicYear, semester: parseInt(semester), status: status || "Ongoing", grade }
    });
    res.status(201).json(enrollment);
  } catch (error: any) {
    if (error.code === "P2002") return res.status(400).json({ message: "Student is already enrolled in this course for this academic year" });
    console.error("Enroll Student Error:", error);
    res.status(500).json({ message: "Error enrolling student" });
  }
};

export const getEnrollmentsForStudent = async (req: AuthRequest, res: Response) => {
  try {
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { studentId: req.params.studentId },
      include: { course: true },
      orderBy: [{ academicYear: "desc" }, { semester: "asc" }]
    });
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ message: "Error fetching enrollments" });
  }
};

export const updateEnrollment = async (req: AuthRequest, res: Response) => {
  try {
    const { status, grade } = req.body;
    const updated = await prisma.courseEnrollment.update({
      where: { id: req.params.id },
      data: { status, grade }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating enrollment" });
  }
};

export const deleteEnrollment = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.courseEnrollment.delete({ where: { id: req.params.id } });
    res.json({ message: "Enrollment removed" });
  } catch (error) {
    res.status(500).json({ message: "Error removing enrollment" });
  }
};

// ==========================================
// SEMESTER RESULTS / CGPA (Admin/HOD)
// ==========================================

export const addSemesterResult = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, semester, academicYear, sgpa, cgpa, result } = req.body;
    if (!studentId || !semester || !academicYear || sgpa == null || cgpa == null) {
      return res.status(400).json({ message: "studentId, semester, academicYear, sgpa, cgpa are required" });
    }
    const record = await prisma.semesterResult.create({
      data: {
        studentId, semester: parseInt(semester), academicYear,
        sgpa: parseFloat(sgpa), cgpa: parseFloat(cgpa), result: result || "Pass"
      }
    });
    res.status(201).json(record);
  } catch (error: any) {
    if (error.code === "P2002") return res.status(400).json({ message: "A result for this semester already exists — edit it instead" });
    console.error("Add Semester Result Error:", error);
    res.status(500).json({ message: "Error adding semester result" });
  }
};

export const getResultsForStudent = async (req: AuthRequest, res: Response) => {
  try {
    const results = await prisma.semesterResult.findMany({
      where: { studentId: req.params.studentId },
      orderBy: { semester: "asc" }
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: "Error fetching results" });
  }
};

export const updateSemesterResult = async (req: AuthRequest, res: Response) => {
  try {
    const { sgpa, cgpa, result } = req.body;
    const updated = await prisma.semesterResult.update({
      where: { id: req.params.id },
      data: { sgpa: sgpa != null ? parseFloat(sgpa) : undefined, cgpa: cgpa != null ? parseFloat(cgpa) : undefined, result }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating result" });
  }
};

export const deleteSemesterResult = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.semesterResult.delete({ where: { id: req.params.id } });
    res.json({ message: "Result deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting result" });
  }
};

// ==========================================
// ATTENDANCE (Admin/HOD)
// ==========================================

export const addAttendanceRecord = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, subjectName, academicYear, semester, totalLectures, attendedLectures } = req.body;
    if (!studentId || !subjectName || !academicYear || !semester || totalLectures == null || attendedLectures == null) {
      return res.status(400).json({ message: "studentId, subjectName, academicYear, semester, totalLectures, attendedLectures are required" });
    }
    const record = await prisma.attendanceRecord.create({
      data: {
        studentId, subjectName, academicYear, semester: parseInt(semester),
        totalLectures: parseInt(totalLectures), attendedLectures: parseInt(attendedLectures)
      }
    });
    res.status(201).json(record);
  } catch (error) {
    console.error("Add Attendance Error:", error);
    res.status(500).json({ message: "Error adding attendance record" });
  }
};

export const getAttendanceForStudent = async (req: AuthRequest, res: Response) => {
  try {
    const records = await prisma.attendanceRecord.findMany({
      where: { studentId: req.params.studentId },
      orderBy: [{ academicYear: "desc" }, { semester: "asc" }]
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Error fetching attendance" });
  }
};

export const updateAttendanceRecord = async (req: AuthRequest, res: Response) => {
  try {
    const { subjectName, totalLectures, attendedLectures } = req.body;
    const updated = await prisma.attendanceRecord.update({
      where: { id: req.params.id },
      data: {
        subjectName,
        totalLectures: totalLectures != null ? parseInt(totalLectures) : undefined,
        attendedLectures: attendedLectures != null ? parseInt(attendedLectures) : undefined
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating attendance record" });
  }
};

export const deleteAttendanceRecord = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.attendanceRecord.delete({ where: { id: req.params.id } });
    res.json({ message: "Attendance record deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting attendance record" });
  }
};

// ==========================================
// STUDENT SELF-VIEW ("MY ...")
// ==========================================

const getOwnStudentId = async (userId: string) => {
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  return profile?.id || null;
};

export const getMyCourses = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.user!.userId },
      include: { user: { select: { email: true } } }
    });
    if (!profile) return res.status(404).json({ message: "Student profile not found" });

    const norm = (v: any) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const parseSem = (v: any): number => {
      if (typeof v === "number") return v;
      const s = String(v || "").trim().toUpperCase();
      const m = s.match(/(\d+)/);
      if (m) return parseInt(m[1], 10);
      if (s === "VIII") return 8;
      if (s === "VII") return 7;
      if (s === "VI") return 6;
      if (s === "IV") return 4;
      if (s === "V") return 5;
      if (s === "III") return 3;
      if (s === "II") return 2;
      if (s === "I") return 1;
      return 1;
    };

    // Build planner lookup map for assigned faculty, credits, and programme metadata
    const plannerLookup = new Map<string, any>();
    try {
      const plannerPath = path.join(process.cwd(), "uploads", "academic_planner_data.json");
      if (fs.existsSync(plannerPath)) {
        const allData = JSON.parse(fs.readFileSync(plannerPath, "utf-8"));
        const depts = allData.departments ? Object.values(allData.departments) : [allData];
        const globalActiveYear = allData.academicYears?.find((y: any) => y.isActive)?.label || "2026-27";
        for (const dept of depts as any[]) {
          if (!dept || typeof dept !== "object") continue;
          const deptActiveYear =
            dept.academicYears?.find((y: any) => y.isActive)?.label || globalActiveYear;
          for (const prog of dept.programs || []) {
            for (const sem of prog.semesters || []) {
              for (const c of sem.courses || []) {
                const facNames = Array.isArray(c.assignments)
                  ? c.assignments.map((a: any) => a?.facultyName || a?.name).filter(Boolean)
                  : [];
                const info = {
                  id: c.id || c.code,
                  courseCode: String(c.code || c.id || "").trim(),
                  courseName: String(c.title || c.name || c.code || "").trim(),
                  credits: Number(c.credits) || 3,
                  semester: Number(sem.sem) || 1,
                  academicYear: c.academicYear || deptActiveYear,
                  department: dept.department || profile.department,
                  programName: prog.name || "",
                  facultyName: facNames.length > 0 ? facNames.join(", ") : "Unassigned"
                };
                if (c.id) plannerLookup.set(norm(c.id), info);
                if (c.code) plannerLookup.set(norm(c.code), info);
              }
            }
          }
        }
      }
    } catch { }

    const dbEnrollments = await prisma.courseEnrollment.findMany({
      where: { studentId: profile.id },
      include: {
        course: {
          include: {
            faculty: { select: { firstName: true, lastName: true, universityEmail: true } }
          }
        }
      },
      orderBy: [{ academicYear: "desc" }, { semester: "asc" }]
    });

    const resultMap = new Map<string, any>();

    for (const e of dbEnrollments) {
      const codeNorm = norm(e.course?.courseCode || e.courseId);
      const plannerInfo = plannerLookup.get(codeNorm);
      const dbFac = e.course?.faculty
        ? `${e.course.faculty.firstName || ""} ${e.course.faculty.lastName || ""}`.trim()
        : "";
      const facultyName = plannerInfo?.facultyName && plannerInfo.facultyName !== "Unassigned"
        ? plannerInfo.facultyName
        : (dbFac || "Unassigned");
      const key = `${codeNorm}_${norm(e.academicYear)}`;
      resultMap.set(key, {
        ...e,
        facultyName,
        department: e.course?.department || plannerInfo?.department || profile.department,
        programName: plannerInfo?.programName || profile.program || "",
        course: {
          ...e.course,
          facultyName,
          programName: plannerInfo?.programName || profile.program || ""
        }
      });
    }

    // Also inspect CO-PO Studio course states so roster allocations reflect immediately in Student Portal
    try {
      const statesDir = path.join(process.cwd(), "uploads", "studio_course_states");
      if (fs.existsSync(statesDir)) {
        const studentPrnNorm = norm(profile.prn);
        const studentEmail = String(profile.user?.email || "").trim().toLowerCase();
        const files = fs.readdirSync(statesDir).filter((f) => f.endsWith(".json"));

        for (const f of files) {
          try {
            const raw = fs.readFileSync(path.join(statesDir, f), "utf-8");
            const state = JSON.parse(raw);
            const roster = Array.isArray(state?.students) ? state.students : [];
            const isEnrolled = roster.some((s: any) => {
              if (!s) return false;
              if (s.studentProfileId && s.studentProfileId === profile.id) return true;
              if (s.id && s.id === profile.id) return true;
              const sPrn = norm(s.prn || s.misNo || s.mis || s.rollNo || s.roll);
              if (studentPrnNorm && sPrn && sPrn === studentPrnNorm) return true;
              const sEmail = String(s.email || "").trim().toLowerCase();
              if (studentEmail && sEmail && sEmail === studentEmail) return true;
              return false;
            });
            if (!isEnrolled) continue;

            const cObj = state.course || {};
            const codeStr = String(cObj.code || cObj.courseId || cObj.id || f.replace(/\.json$/, "")).trim();
            const codeNorm = norm(codeStr);
            const plannerInfo = plannerLookup.get(norm(cObj.id)) || plannerLookup.get(codeNorm);
            const acadYear = String(cObj.academicYear || state.academicYear || plannerInfo?.academicYear || "2026-27").trim();
            const key = `${codeNorm}_${norm(acadYear)}`;
            if (resultMap.has(key)) continue;

            const semNum = parseSem(cObj.semester || state.selectedSemester || plannerInfo?.semester || 1);
            const facName =
              (plannerInfo?.facultyName && plannerInfo.facultyName !== "Unassigned" ? plannerInfo.facultyName : "") ||
              (cObj.faculty && cObj.faculty !== "Unassigned" ? cObj.faculty : "") ||
              (state.facultyName && state.facultyName !== "Unassigned" ? state.facultyName : "") ||
              "Unassigned";

            resultMap.set(key, {
              id: `roster_${codeNorm}_${norm(acadYear)}`,
              studentId: profile.id,
              courseId: cObj.courseId || cObj.id || codeStr,
              academicYear: acadYear,
              semester: semNum,
              status: "Ongoing",
              grade: null,
              facultyName: facName,
              department: cObj.department || state.department || plannerInfo?.department || profile.department,
              programName: cObj.programName || state.programName || plannerInfo?.programName || profile.program || "",
              course: {
                id: cObj.id || codeStr,
                courseCode: codeStr,
                courseName: cObj.name || state.coursePlan?.course || plannerInfo?.courseName || codeStr,
                credits: Number(cObj.credits || state.coursePlan?.credits || plannerInfo?.credits) || 3,
                semester: semNum,
                department: cObj.department || state.department || plannerInfo?.department || profile.department,
                programName: cObj.programName || state.programName || plannerInfo?.programName || profile.program || "",
                academicYear: acadYear,
                facultyName: facName
              }
            });
          } catch { }
        }
      }
    } catch { }

    const combined = Array.from(resultMap.values()).sort((a, b) => {
      const ya = String(b.academicYear || "").localeCompare(String(a.academicYear || ""));
      if (ya !== 0) return ya;
      return (Number(a.semester || a.course?.semester) || 0) - (Number(b.semester || b.course?.semester) || 0);
    });

    res.json(combined);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your courses" });
  }
};

export const getMyResults = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const results = await prisma.semesterResult.findMany({ where: { studentId }, orderBy: { semester: "asc" } });
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your results" });
  }
};

export const getMyAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const { academicYear } = req.query;
    const where: any = { studentId };
    if (academicYear) where.academicYear = String(academicYear);
    const records = await prisma.attendanceRecord.findMany({
      where,
      orderBy: [{ academicYear: "desc" }, { semester: "asc" }]
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your attendance" });
  }
};
