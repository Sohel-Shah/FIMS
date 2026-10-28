// client/src/App.tsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Layout from './components/Layout';
import ProfilePage from './pages/profile/ProfilePage';
import type { RootState } from './store/store';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import MyAdvisees from './pages/faculty/MyAdvisees';
import DepartmentLaboratories from './pages/faculty/DepartmentLaboratories';
import PortfolioDirectory from './pages/faculty/PortfolioDirectory';
import CopoStudioWrapper from './pages/faculty/copo/CopoStudioWrapper';
import CourseDetail from './pages/faculty/copo/CourseDetail';
import StakeholderSurveys from './pages/faculty/copo/StakeholderSurveys';
import QuestionPaperApprovals from './pages/faculty/QuestionPaperApprovals';
import CurriculumDesign from './pages/faculty/curriculum/CurriculumDesign';
import MyLibrary from './pages/faculty/MyLibrary';
import FpmsSelfAppraisal from './pages/faculty/fpms/FpmsSelfAppraisal';
import FpmsReview from './pages/admin/FpmsReview';
import ReportMaintenance from './pages/shared/ReportMaintenance';
import GrievanceReview from './pages/shared/GrievanceReview';
import HostelManagement from './pages/hostel/HostelManagement';
import HostelLogin from './pages/hostel/HostelLogin';
import FacultyReportGeneration from './pages/faculty/FacultyReportGeneration';

// Admin portal
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './components/AdminLayout';
import FacultySearch from './pages/admin/FacultySearch';
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard';
import StudentDirectory from './pages/admin/StudentDirectory';
import InnovationReview from './pages/admin/InnovationReview';
import AccreditationDashboard from './pages/admin/AccreditationDashboard';
import HallTickets from './pages/admin/HallTickets';
import IDCardManagement from './pages/admin/IDCardManagement';
import AdmissionApplications from './pages/admin/AdmissionApplications';
import AdmissionApplicationDetail from './pages/admin/AdmissionApplicationDetail';
import SeatMatrix from './pages/admin/SeatMatrix';
import FeeStructure from './pages/admin/FeeStructure';
import CurriculumOversight from './pages/admin/CurriculumOversight';
import ReportGeneration from './pages/admin/ReportGeneration';
import RolesAndAuthorities from './pages/admin/RolesAndAuthorities';
import DepartmentPrograms from './pages/admin/DepartmentPrograms';

// Library portal
import LibraryLogin from './pages/library/LibraryLogin';
import LibraryLayout from './components/LibraryLayout';
import LibraryCatalog from './pages/library/LibraryCatalog';
import LibraryIssueDesk from './pages/library/LibraryIssueDesk';

// Infrastructure portal
import InfraLogin from './pages/infra/InfraLogin';
import InfraLayout from './components/InfraLayout';
import InfrastructureManagement from './pages/infra/InfrastructureManagement';
import MaintenanceQueue from './pages/infra/MaintenanceQueue';

// Institute portal
import InstituteLogin from './pages/institute/InstituteLogin';
import InstituteLayout from './components/InstituteLayout';
import InstituteDashboard from './pages/institute/InstituteDashboard';

// Student system (SIMS)
import HallTicket from './pages/student/HallTicket';
import Revaluation from './pages/student/Revaluation';
import MyFees from './pages/student/MyFees';
import StudentMyLibrary from './pages/student/MyLibrary';
import MyInnovations from './pages/student/MyInnovations';
import CourseFeedback from './pages/student/CourseFeedback';
import StudentLogin from './pages/student/StudentLogin';
import StudentLayout from './components/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import MyCGPA from './pages/student/MyCGPA';
import MyCourses from './pages/student/MyCourses';
import MyAttendance from './pages/student/MyAttendance';
import MyExtracurricular from './pages/student/MyExtracurricular';
import Grievances from './pages/student/Grievances';

// Protected Route Wrapper — Faculty/Admin system (redirects to the Faculty login)
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Protected Route Wrapper — Student system (redirects to the Student login)
const StudentProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/student" replace />;
  }
  return <>{children}</>;
};

// Protected Route Wrapper — Admin portal (redirects to the Admin login)
const AdminProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/admin" replace />;
  }
  return <>{children}</>;
};

// Protected Route Wrapper — Library portal (redirects to the Library login)
const LibraryProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/library" replace />;
  }
  return <>{children}</>;
};

// Protected Route Wrapper — Infrastructure portal (redirects to the Infra login)
const InfraProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/infra" replace />;
  }
  return <>{children}</>;
};

// Protected Route Wrapper — Hostel system (redirects to the Hostel login, restricted to HOSTEL_MANAGER, ADMIN, SUPERADMIN)
const HostelProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  if (!token) {
    return <Navigate to="/hostel/login" replace />;
  }
  if (user && user.role !== 'HOSTEL_MANAGER' && user.role !== 'ADMIN' && user.role !== 'SUPERADMIN') {
    return <Navigate to="/hostel/login" replace />;
  }
  return <>{children}</>;
};

// Protected Route Wrapper — Institute portal: token-only, no role filter,
// since InstituteLogin accepts every role.
const InstituteProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/institute" replace />;
  }
  return <>{children}</>;
};

import PublicAdmissionApply from './pages/public/PublicAdmissionApply';

function App() {
  return (
    <Routes>
      {/* ============ Landing & Public Admissions ============ */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/admissions/apply" element={<PublicAdmissionApply />} />
      <Route path="/apply" element={<PublicAdmissionApply />} />
      <Route path="/signup" element={<PublicAdmissionApply />} />

      {/* ============ FIMS: Faculty ============ */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/reports" element={<FacultyReportGeneration />} />
        <Route path="/my-advisees" element={<MyAdvisees />} />
        <Route path="/laboratories" element={<DepartmentLaboratories />} />
        <Route path="/portfolios" element={<PortfolioDirectory />} />
        <Route path="/my-courses/*" element={<CopoStudioWrapper />} />
        <Route path="/my-courses/detail/:id" element={<CourseDetail />} />
        <Route path="/stakeholder-surveys" element={<StakeholderSurveys />} />
        <Route path="/question-paper-approvals" element={<QuestionPaperApprovals />} />
        <Route path="/curriculum-design" element={<CurriculumDesign />} />
        <Route path="/my-library" element={<MyLibrary />} />
        <Route path="/fpms/my-appraisal" element={<FpmsSelfAppraisal />} />
        <Route path="/fpms/review" element={<FpmsReview />} />
        <Route path="/report-maintenance" element={<ReportMaintenance />} />
        <Route path="/grievances/review" element={<GrievanceReview />} />
      </Route>

      {/* ============ Admin Portal ============ */}
      <Route path="/admin" element={<AdminLogin />} />

      <Route element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
        <Route path="/admin/dashboard" element={<SuperAdminDashboard />} />
        <Route path="/admin/profile" element={<ProfilePage />} />
        <Route path="/admin/question-paper-approvals" element={<QuestionPaperApprovals />} />
        <Route path="/admin/copo-studio/*" element={<CopoStudioWrapper />} />
        <Route path="/admin/hall-tickets" element={<HallTickets />} />
        <Route path="/admin/id-cards" element={<IDCardManagement />} />
        <Route path="/admin/curriculum-oversight" element={<CurriculumOversight />} />
        <Route path="/admin/fpms/review" element={<FpmsReview />} />
        <Route path="/admin/faculty-directory" element={<FacultySearch />} />
        <Route path="/admin/faculty-directory/edit/:facultyId" element={<ProfilePage />} />
        <Route path="/admin/faculty/:facultyId" element={<ProfilePage />} />
        <Route path="/admin/students" element={<StudentDirectory />} />
        <Route path="/admin/admissions" element={<AdmissionApplications />} />
        <Route path="/admin/admissions/new" element={<PublicAdmissionApply />} />
        <Route path="/admin/admissions/:id" element={<AdmissionApplicationDetail />} />
        <Route path="/admin/seat-matrix" element={<SeatMatrix />} />
        <Route path="/admin/fee-structure" element={<FeeStructure />} />
        <Route path="/admin/innovation-review" element={<InnovationReview />} />
        <Route path="/admin/accreditation" element={<AccreditationDashboard />} />
        <Route path="/admin/reports" element={<ReportGeneration />} />
        <Route path="/admin/reports/faculty" element={<ReportGeneration />} />
        <Route path="/admin/reports/student" element={<ReportGeneration />} />
        <Route path="/admin/report-maintenance" element={<ReportMaintenance />} />
        <Route path="/admin/grievances" element={<GrievanceReview />} />
        <Route path="/admin/hostel" element={<HostelManagement />} />
        <Route path="/admin/authorities" element={<RolesAndAuthorities />} />
        <Route path="/admin/programs" element={<DepartmentPrograms />} />
        <Route path="/admin/laboratories" element={<DepartmentLaboratories />} />
      </Route>

      {/* ============ Library Portal ============ */}
      <Route path="/library" element={<LibraryLogin />} />

      <Route element={<LibraryProtectedRoute><LibraryLayout /></LibraryProtectedRoute>}>
        <Route path="/library/profile" element={<ProfilePage />} />
        <Route path="/library/catalog" element={<LibraryCatalog />} />
        <Route path="/library/issue-desk" element={<LibraryIssueDesk />} />
        <Route path="/library/grievances" element={<GrievanceReview />} />
      </Route>

      {/* ============ Infrastructure Portal ============ */}
      <Route path="/infra" element={<InfraLogin />} />

      <Route element={<InfraProtectedRoute><InfraLayout /></InfraProtectedRoute>}>
        <Route path="/infra/profile" element={<ProfilePage />} />
        <Route path="/infra/management" element={<InfrastructureManagement />} />
        <Route path="/infra/maintenance-queue" element={<MaintenanceQueue />} />
        <Route path="/infra/grievances" element={<GrievanceReview />} />
      </Route>

      {/* ============ Institute Portal (open to every role) ============ */}
      <Route path="/institute" element={<InstituteLogin />} />

      <Route element={<InstituteProtectedRoute><InstituteLayout /></InstituteProtectedRoute>}>
        <Route path="/institute/dashboard" element={<InstituteDashboard />} />
      </Route>

      {/* ============ Student System (SIMS) ============ */}
      <Route path="/student" element={<StudentLogin />} />

      <Route element={<StudentProtectedRoute><StudentLayout /></StudentProtectedRoute>}>
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/cgpa" element={<MyCGPA />} />
        <Route path="/student/courses" element={<MyCourses />} />
        <Route path="/student/attendance" element={<MyAttendance />} />
        <Route path="/student/extracurricular" element={<MyExtracurricular />} />
        <Route path="/student/feedback" element={<CourseFeedback />} />
        <Route path="/student/hall-ticket" element={<HallTicket />} />
        <Route path="/student/revaluation" element={<Revaluation />} />
        <Route path="/student/fees" element={<MyFees />} />
        <Route path="/student/my-library" element={<StudentMyLibrary />} />
        <Route path="/student/my-innovations" element={<MyInnovations />} />
        <Route path="/student/grievances" element={<Grievances />} />
      </Route>

      {/* ============ Hostel Portal ============ */}
      <Route path="/hostel/login" element={<HostelLogin />} />
      <Route path="/hostel-login" element={<HostelLogin />} />
      <Route path="/hostel" element={<HostelProtectedRoute><HostelManagement /></HostelProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
