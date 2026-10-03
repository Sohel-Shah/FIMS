// server/src/routes/academicRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  createCourse, getCourses, deleteCourse,
  enrollStudent, getEnrollmentsForStudent, updateEnrollment, deleteEnrollment,
  addSemesterResult, getResultsForStudent, updateSemesterResult, deleteSemesterResult,
  addAttendanceRecord, getAttendanceForStudent, updateAttendanceRecord, deleteAttendanceRecord,
  getMyCourses, getMyResults, getMyAttendance
} from "../controllers/academicController";

const router = Router();

// Student self-view (must come before admin :studentId-style routes to avoid ambiguity — different base paths anyway)
router.get("/my-courses", protect, authorize("STUDENT"), getMyCourses);
router.get("/my-results", protect, authorize("STUDENT"), getMyResults);
router.get("/my-attendance", protect, authorize("STUDENT"), getMyAttendance);

// Course catalog (Admin/HOD)
router.post("/courses", protect, authorize("ADMIN", "SUPERADMIN"), createCourse);
router.get("/courses", protect, authorize("ADMIN", "SUPERADMIN"), getCourses);
router.delete("/courses/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteCourse);

// Enrollment (Admin/HOD)
router.post("/enrollments", protect, authorize("ADMIN", "SUPERADMIN"), enrollStudent);
router.get("/enrollments/student/:studentId", protect, authorize("ADMIN", "SUPERADMIN"), getEnrollmentsForStudent);
router.put("/enrollments/:id", protect, authorize("ADMIN", "SUPERADMIN"), updateEnrollment);
router.delete("/enrollments/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteEnrollment);

// Semester results / CGPA (Admin/HOD)
router.post("/results", protect, authorize("ADMIN", "SUPERADMIN"), addSemesterResult);
router.get("/results/student/:studentId", protect, authorize("ADMIN", "SUPERADMIN"), getResultsForStudent);
router.put("/results/:id", protect, authorize("ADMIN", "SUPERADMIN"), updateSemesterResult);
router.delete("/results/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteSemesterResult);

// Attendance (Admin/HOD)
router.post("/attendance", protect, authorize("ADMIN", "SUPERADMIN"), addAttendanceRecord);
router.get("/attendance/student/:studentId", protect, authorize("ADMIN", "SUPERADMIN"), getAttendanceForStudent);
router.put("/attendance/:id", protect, authorize("ADMIN", "SUPERADMIN"), updateAttendanceRecord);
router.delete("/attendance/:id", protect, authorize("ADMIN", "SUPERADMIN"), deleteAttendanceRecord);

export default router;
