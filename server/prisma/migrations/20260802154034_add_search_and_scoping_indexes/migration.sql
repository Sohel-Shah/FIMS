-- CreateIndex
CREATE INDEX "AcademicAudit_department_idx" ON "AcademicAudit"("department");

-- CreateIndex
CREATE INDEX "AcademicAudit_status_idx" ON "AcademicAudit"("status");

-- CreateIndex
CREATE INDEX "AdmissionApplication_department_idx" ON "AdmissionApplication"("department");

-- CreateIndex
CREATE INDEX "AdmissionApplication_admissionYear_idx" ON "AdmissionApplication"("admissionYear");

-- CreateIndex
CREATE INDEX "AdmissionApplication_status_idx" ON "AdmissionApplication"("status");

-- CreateIndex
CREATE INDEX "ApplicationDocument_applicationId_idx" ON "ApplicationDocument"("applicationId");

-- CreateIndex
CREATE INDEX "AttendanceRecord_studentId_idx" ON "AttendanceRecord"("studentId");

-- CreateIndex
CREATE INDEX "Award_facultyId_idx" ON "Award"("facultyId");

-- CreateIndex
CREATE INDEX "BookIssue_studentId_idx" ON "BookIssue"("studentId");

-- CreateIndex
CREATE INDEX "BookIssue_facultyId_idx" ON "BookIssue"("facultyId");

-- CreateIndex
CREATE INDEX "BookIssue_status_idx" ON "BookIssue"("status");

-- CreateIndex
CREATE INDEX "BookIssue_bookId_idx" ON "BookIssue"("bookId");

-- CreateIndex
CREATE INDEX "COPOMapping_poId_idx" ON "COPOMapping"("poId");

-- CreateIndex
CREATE INDEX "ClassAdvisor_facultyId_idx" ON "ClassAdvisor"("facultyId");

-- CreateIndex
CREATE INDEX "ClassAdvisor_department_idx" ON "ClassAdvisor"("department");

-- CreateIndex
CREATE INDEX "CoExitFeedback_courseOutcomeId_idx" ON "CoExitFeedback"("courseOutcomeId");

-- CreateIndex
CREATE INDEX "Course_department_idx" ON "Course"("department");

-- CreateIndex
CREATE INDEX "Course_facultyId_idx" ON "Course"("facultyId");

-- CreateIndex
CREATE INDEX "CourseActivity_courseId_idx" ON "CourseActivity"("courseId");

-- CreateIndex
CREATE INDEX "CourseEnrollment_courseId_idx" ON "CourseEnrollment"("courseId");

-- CreateIndex
CREATE INDEX "CourseMaterial_courseId_idx" ON "CourseMaterial"("courseId");

-- CreateIndex
CREATE INDEX "Event_facultyId_idx" ON "Event"("facultyId");

-- CreateIndex
CREATE INDEX "Exam_courseId_idx" ON "Exam"("courseId");

-- CreateIndex
CREATE INDEX "Exam_status_idx" ON "Exam"("status");

-- CreateIndex
CREATE INDEX "ExamQuestion_examId_idx" ON "ExamQuestion"("examId");

-- CreateIndex
CREATE INDEX "ExamQuestion_courseOutcomeId_idx" ON "ExamQuestion"("courseOutcomeId");

-- CreateIndex
CREATE INDEX "Experience_facultyId_idx" ON "Experience"("facultyId");

-- CreateIndex
CREATE INDEX "ExtracurricularActivity_studentId_idx" ON "ExtracurricularActivity"("studentId");

-- CreateIndex
CREATE INDEX "FacultyProfile_department_idx" ON "FacultyProfile"("department");

-- CreateIndex
CREATE INDEX "FeePayment_studentId_idx" ON "FeePayment"("studentId");

-- CreateIndex
CREATE INDEX "FeePayment_academicYear_idx" ON "FeePayment"("academicYear");

-- CreateIndex
CREATE INDEX "HostelAllocation_studentId_idx" ON "HostelAllocation"("studentId");

-- CreateIndex
CREATE INDEX "HostelAllocation_roomId_idx" ON "HostelAllocation"("roomId");

-- CreateIndex
CREATE INDEX "HostelAllocation_status_idx" ON "HostelAllocation"("status");

-- CreateIndex
CREATE INDEX "IndustryCollaboration_facultyId_idx" ON "IndustryCollaboration"("facultyId");

-- CreateIndex
CREATE INDEX "InfrastructureAsset_department_idx" ON "InfrastructureAsset"("department");

-- CreateIndex
CREATE INDEX "InfrastructureAsset_status_idx" ON "InfrastructureAsset"("status");

-- CreateIndex
CREATE INDEX "LabAssignment_labId_idx" ON "LabAssignment"("labId");

-- CreateIndex
CREATE INDEX "LabAssignment_facultyId_idx" ON "LabAssignment"("facultyId");

-- CreateIndex
CREATE INDEX "LabEquipment_labId_idx" ON "LabEquipment"("labId");

-- CreateIndex
CREATE INDEX "LabEquipment_status_idx" ON "LabEquipment"("status");

-- CreateIndex
CREATE INDEX "Laboratory_department_idx" ON "Laboratory"("department");

-- CreateIndex
CREATE INDEX "LeaveRequest_facultyId_idx" ON "LeaveRequest"("facultyId");

-- CreateIndex
CREATE INDEX "LeaveRequest_status_idx" ON "LeaveRequest"("status");

-- CreateIndex
CREATE INDEX "LessonPlanEntry_courseId_idx" ON "LessonPlanEntry"("courseId");

-- CreateIndex
CREATE INDEX "MaintenanceRequest_equipmentId_idx" ON "MaintenanceRequest"("equipmentId");

-- CreateIndex
CREATE INDEX "MaintenanceRequest_status_idx" ON "MaintenanceRequest"("status");

-- CreateIndex
CREATE INDEX "MaintenanceRequest_reportedById_idx" ON "MaintenanceRequest"("reportedById");

-- CreateIndex
CREATE INDEX "Membership_facultyId_idx" ON "Membership"("facultyId");

-- CreateIndex
CREATE INDEX "MoocRecord_facultyId_idx" ON "MoocRecord"("facultyId");

-- CreateIndex
CREATE INDEX "Patent_facultyId_idx" ON "Patent"("facultyId");

-- CreateIndex
CREATE INDEX "PlacementApplication_studentId_idx" ON "PlacementApplication"("studentId");

-- CreateIndex
CREATE INDEX "PlacementApplication_status_idx" ON "PlacementApplication"("status");

-- CreateIndex
CREATE INDEX "PlacementDrive_companyId_idx" ON "PlacementDrive"("companyId");

-- CreateIndex
CREATE INDEX "PlacementDrive_status_idx" ON "PlacementDrive"("status");

-- CreateIndex
CREATE INDEX "PoSurveyResponse_department_academicYear_idx" ON "PoSurveyResponse"("department", "academicYear");

-- CreateIndex
CREATE INDEX "Portfolio_department_idx" ON "Portfolio"("department");

-- CreateIndex
CREATE INDEX "PortfolioAssignment_portfolioId_idx" ON "PortfolioAssignment"("portfolioId");

-- CreateIndex
CREATE INDEX "PortfolioAssignment_facultyId_idx" ON "PortfolioAssignment"("facultyId");

-- CreateIndex
CREATE INDEX "ProgramEducationalObjective_department_idx" ON "ProgramEducationalObjective"("department");

-- CreateIndex
CREATE INDEX "ProgramOutcome_department_idx" ON "ProgramOutcome"("department");

-- CreateIndex
CREATE INDEX "Project_facultyId_idx" ON "Project"("facultyId");

-- CreateIndex
CREATE INDEX "Publication_facultyId_idx" ON "Publication"("facultyId");

-- CreateIndex
CREATE INDEX "PurchaseRequisition_department_idx" ON "PurchaseRequisition"("department");

-- CreateIndex
CREATE INDEX "PurchaseRequisition_status_idx" ON "PurchaseRequisition"("status");

-- CreateIndex
CREATE INDEX "PurchaseRequisition_requestedById_idx" ON "PurchaseRequisition"("requestedById");

-- CreateIndex
CREATE INDEX "Qualification_facultyId_idx" ON "Qualification"("facultyId");

-- CreateIndex
CREATE INDEX "QuestionBankItem_courseId_idx" ON "QuestionBankItem"("courseId");

-- CreateIndex
CREATE INDEX "RequisitionItem_requisitionId_idx" ON "RequisitionItem"("requisitionId");

-- CreateIndex
CREATE INDEX "RevaluationRequest_studentId_idx" ON "RevaluationRequest"("studentId");

-- CreateIndex
CREATE INDEX "RevaluationRequest_courseId_idx" ON "RevaluationRequest"("courseId");

-- CreateIndex
CREATE INDEX "RevaluationRequest_status_idx" ON "RevaluationRequest"("status");

-- CreateIndex
CREATE INDEX "StockMovement_itemId_idx" ON "StockMovement"("itemId");

-- CreateIndex
CREATE INDEX "StockMovement_department_idx" ON "StockMovement"("department");

-- CreateIndex
CREATE INDEX "StudentInnovation_studentId_idx" ON "StudentInnovation"("studentId");

-- CreateIndex
CREATE INDEX "StudentInnovation_status_idx" ON "StudentInnovation"("status");

-- CreateIndex
CREATE INDEX "StudentMark_questionId_idx" ON "StudentMark"("questionId");

-- CreateIndex
CREATE INDEX "StudentProfile_department_idx" ON "StudentProfile"("department");

-- CreateIndex
CREATE INDEX "StudentProfile_status_idx" ON "StudentProfile"("status");

-- CreateIndex
CREATE INDEX "StudentProfile_facultyAdvisorId_idx" ON "StudentProfile"("facultyAdvisorId");

-- CreateIndex
CREATE INDEX "ThesisSupervision_facultyId_idx" ON "ThesisSupervision"("facultyId");

-- CreateIndex
CREATE INDEX "TransportAllocation_studentId_idx" ON "TransportAllocation"("studentId");

-- CreateIndex
CREATE INDEX "TransportAllocation_routeId_idx" ON "TransportAllocation"("routeId");

-- CreateIndex
CREATE INDEX "TransportAllocation_status_idx" ON "TransportAllocation"("status");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");


-- Trigram (fuzzy substring) search acceleration for the ILIKE '%x%' /
-- contains:"insensitive" name-search endpoints (Student Directory, Faculty
-- Directory, Alumni Directory, Library catalog) - a plain btree index can't
-- accelerate a leading-wildcard search, GIN+trigram can.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS "StudentProfile_name_trgm_idx" ON "StudentProfile" USING GIN (("firstName" || ' ' || "lastName") gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "StudentProfile_prn_trgm_idx" ON "StudentProfile" USING GIN ("prn" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "FacultyProfile_name_trgm_idx" ON "FacultyProfile" USING GIN (("firstName" || ' ' || "lastName") gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "FacultyProfile_empId_trgm_idx" ON "FacultyProfile" USING GIN ("empId" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Book_title_trgm_idx" ON "Book" USING GIN ("title" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Book_author_trgm_idx" ON "Book" USING GIN ("author" gin_trgm_ops);
