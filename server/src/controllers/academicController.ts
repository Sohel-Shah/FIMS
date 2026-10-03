// server/src/controllers/academicController.ts
// Course catalog, course enrollment, semester CGPA, and attendance tracking
import { Response } from "express";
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
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { studentId },
      include: { course: true },
      orderBy: [{ academicYear: "desc" }, { semester: "asc" }]
    });
    res.json(enrollments);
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
