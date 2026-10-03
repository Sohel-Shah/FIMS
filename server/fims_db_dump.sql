--
-- PostgreSQL database dump
--

\restrict z8mW4TKHuvgwJSXeANqQleNjBmXukoMNWrWZHn5q50ODnlUbgl8Ug7fLVb9XoAN

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;


--
-- Name: EXTENSION pg_trgm; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pg_trgm IS 'text similarity measurement and index searching based on trigrams';


--
-- Name: AssignmentRole; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."AssignmentRole" AS ENUM (
    'INCHARGE',
    'SUPPORT'
);


ALTER TYPE public."AssignmentRole" OWNER TO postgres;

--
-- Name: PortfolioCategory; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."PortfolioCategory" AS ENUM (
    'ACADEMIC',
    'ADMINISTRATIVE',
    'STUDENT_DEVELOPMENT',
    'DEPARTMENT_COORDINATOR'
);


ALTER TYPE public."PortfolioCategory" OWNER TO postgres;

--
-- Name: Role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."Role" AS ENUM (
    'ADMIN',
    'FACULTY',
    'SUPERADMIN',
    'STUDENT',
    'LIBRARIAN',
    'INFRA_STAFF'
);


ALTER TYPE public."Role" OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: AcademicAudit; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AcademicAudit" (
    id text NOT NULL,
    department text NOT NULL,
    "academicYear" text NOT NULL,
    "auditDate" timestamp(3) without time zone NOT NULL,
    auditors text,
    findings text NOT NULL,
    "actionTaken" text,
    status text DEFAULT 'Open'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."AcademicAudit" OWNER TO postgres;

--
-- Name: AdmissionApplication; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AdmissionApplication" (
    id text NOT NULL,
    "applicationNo" text NOT NULL,
    "firstName" text NOT NULL,
    "middleName" text,
    "lastName" text NOT NULL,
    gender text,
    dob timestamp(3) without time zone,
    "contactNo" text,
    "personalEmail" text,
    address text,
    "guardianName" text,
    "guardianContact" text,
    department text NOT NULL,
    program text,
    "admissionYear" text NOT NULL,
    "admissionType" text DEFAULT 'Regular'::text NOT NULL,
    quota text NOT NULL,
    category text,
    income double precision,
    "previousInstitute" text,
    "previousPercentage" double precision,
    "entranceExamName" text,
    "entranceExamScore" double precision,
    status text DEFAULT 'Submitted'::text NOT NULL,
    "verifiedById" text,
    "verifiedAt" timestamp(3) without time zone,
    "verificationRemarks" text,
    "meritScore" double precision,
    "meritRank" integer,
    "allocatedDivision" text,
    "allocatedRollNo" text,
    "admissionFeeAmount" double precision,
    "admissionFeePaid" boolean DEFAULT false NOT NULL,
    "admissionFeePaidAt" timestamp(3) without time zone,
    "confirmedStudentId" text,
    "confirmedAt" timestamp(3) without time zone,
    "cancelledAt" timestamp(3) without time zone,
    "cancellationReason" text,
    "migratedTo" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."AdmissionApplication" OWNER TO postgres;

--
-- Name: ApplicationDocument; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ApplicationDocument" (
    id text NOT NULL,
    "applicationId" text NOT NULL,
    "docType" text NOT NULL,
    url text NOT NULL,
    "uploadedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ApplicationDocument" OWNER TO postgres;

--
-- Name: AttendanceRecord; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AttendanceRecord" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    "subjectName" text NOT NULL,
    "academicYear" text NOT NULL,
    semester integer NOT NULL,
    "totalLectures" integer NOT NULL,
    "attendedLectures" integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."AttendanceRecord" OWNER TO postgres;

--
-- Name: Award; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Award" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    title text NOT NULL,
    agency text NOT NULL,
    year integer NOT NULL,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Award" OWNER TO postgres;

--
-- Name: Book; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Book" (
    id text NOT NULL,
    isbn text,
    title text NOT NULL,
    author text NOT NULL,
    publisher text,
    edition text,
    category text,
    "totalCopies" integer DEFAULT 1 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Book" OWNER TO postgres;

--
-- Name: BookIssue; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."BookIssue" (
    id text NOT NULL,
    "bookId" text NOT NULL,
    "studentId" text,
    "facultyId" text,
    "issuedById" text,
    "issueDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "dueDate" timestamp(3) without time zone NOT NULL,
    "returnDate" timestamp(3) without time zone,
    status text DEFAULT 'Issued'::text NOT NULL,
    "fineAmount" double precision DEFAULT 0 NOT NULL,
    "finePaid" boolean DEFAULT false NOT NULL,
    "finePaidAt" timestamp(3) without time zone,
    remarks text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."BookIssue" OWNER TO postgres;

--
-- Name: COPOMapping; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."COPOMapping" (
    id text NOT NULL,
    "courseOutcomeId" text NOT NULL,
    "poId" text NOT NULL,
    "correlationLevel" integer NOT NULL
);


ALTER TABLE public."COPOMapping" OWNER TO postgres;

--
-- Name: ClassAdvisor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ClassAdvisor" (
    id text NOT NULL,
    "academicYear" text NOT NULL,
    department text DEFAULT 'Mechanical Engineering'::text NOT NULL,
    "className" text NOT NULL,
    division text,
    "facultyId" text NOT NULL,
    "mobileNo" text,
    email text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ClassAdvisor" OWNER TO postgres;

--
-- Name: CoExitFeedback; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."CoExitFeedback" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    "courseOutcomeId" text NOT NULL,
    rating integer NOT NULL,
    "submittedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."CoExitFeedback" OWNER TO postgres;

--
-- Name: Course; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Course" (
    id text NOT NULL,
    "courseCode" text NOT NULL,
    "courseName" text NOT NULL,
    department text NOT NULL,
    semester integer NOT NULL,
    credits double precision DEFAULT 3 NOT NULL,
    "academicYear" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "coTargetPct" integer DEFAULT 60 NOT NULL,
    "directWeight" integer DEFAULT 80 NOT NULL,
    "facultyId" text,
    "indirectWeight" integer DEFAULT 20 NOT NULL,
    "poDirectWeight" integer DEFAULT 80 NOT NULL,
    "poIndirectWeight" integer DEFAULT 20 NOT NULL,
    division text
);


ALTER TABLE public."Course" OWNER TO postgres;

--
-- Name: CourseActivity; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."CourseActivity" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    "activityType" text NOT NULL,
    title text NOT NULL,
    description text,
    "dueDate" timestamp(3) without time zone,
    "maxMarks" double precision,
    "attachmentUrl" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."CourseActivity" OWNER TO postgres;

--
-- Name: CourseEnrollment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."CourseEnrollment" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    "courseId" text NOT NULL,
    "academicYear" text NOT NULL,
    semester integer NOT NULL,
    status text DEFAULT 'Ongoing'::text NOT NULL,
    grade text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."CourseEnrollment" OWNER TO postgres;

--
-- Name: CourseMaterial; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."CourseMaterial" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    "materialType" text NOT NULL,
    title text NOT NULL,
    url text NOT NULL,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."CourseMaterial" OWNER TO postgres;

--
-- Name: CourseOutcome; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."CourseOutcome" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    "coNumber" text NOT NULL,
    description text NOT NULL,
    "bloomLevel" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."CourseOutcome" OWNER TO postgres;

--
-- Name: CurriculumCourseEntry; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."CurriculumCourseEntry" (
    id text NOT NULL,
    "planId" text NOT NULL,
    semester integer NOT NULL,
    "courseCode" text NOT NULL,
    "courseName" text NOT NULL,
    credits double precision DEFAULT 3 NOT NULL,
    type text DEFAULT 'Core'::text NOT NULL,
    category text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."CurriculumCourseEntry" OWNER TO postgres;

--
-- Name: CurriculumPlan; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."CurriculumPlan" (
    id text NOT NULL,
    department text NOT NULL,
    "academicYear" text NOT NULL,
    status text DEFAULT 'Draft'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."CurriculumPlan" OWNER TO postgres;

--
-- Name: DepartmentProfile; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."DepartmentProfile" (
    id text NOT NULL,
    department text NOT NULL,
    vision text,
    mission text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "establishedYear" integer,
    "sanctionedIntake" integer
);


ALTER TABLE public."DepartmentProfile" OWNER TO postgres;

--
-- Name: Event; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Event" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    organizer text NOT NULL,
    "startDate" timestamp(3) without time zone NOT NULL,
    "endDate" timestamp(3) without time zone NOT NULL,
    "durationDays" integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    location text,
    role text DEFAULT 'Organizer'::text NOT NULL
);


ALTER TABLE public."Event" OWNER TO postgres;

--
-- Name: Exam; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Exam" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    title text NOT NULL,
    "examType" text NOT NULL,
    "totalMarks" integer NOT NULL,
    "examDate" timestamp(3) without time zone,
    "academicYear" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "approvedAt" timestamp(3) without time zone,
    "approvedById" text,
    "moderationRemarks" text,
    "paperUrl" text,
    status text DEFAULT 'Draft'::text NOT NULL
);


ALTER TABLE public."Exam" OWNER TO postgres;

--
-- Name: ExamQuestion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ExamQuestion" (
    id text NOT NULL,
    "examId" text NOT NULL,
    label text NOT NULL,
    "maxMarks" double precision NOT NULL,
    "courseOutcomeId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ExamQuestion" OWNER TO postgres;

--
-- Name: ExamSeatAllocation; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ExamSeatAllocation" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    "academicYear" text NOT NULL,
    semester integer NOT NULL,
    "seatNumber" text,
    "examCenter" text,
    "generatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ExamSeatAllocation" OWNER TO postgres;

--
-- Name: Experience; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Experience" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    organization text NOT NULL,
    designation text NOT NULL,
    "startDate" timestamp(3) without time zone NOT NULL,
    "endDate" timestamp(3) without time zone,
    type text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Experience" OWNER TO postgres;

--
-- Name: ExtracurricularActivity; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ExtracurricularActivity" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    title text NOT NULL,
    category text NOT NULL,
    level text,
    achievement text,
    "activityDate" timestamp(3) without time zone,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ExtracurricularActivity" OWNER TO postgres;

--
-- Name: FacultyProfile; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FacultyProfile" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "empId" text NOT NULL,
    "firstName" text NOT NULL,
    "lastName" text NOT NULL,
    address text,
    "photoUrl" text,
    department text NOT NULL,
    designation text NOT NULL,
    "dateOfJoining" timestamp(3) without time zone NOT NULL,
    status text DEFAULT 'Active'::text NOT NULL,
    "apaarId" text,
    "contractType" text,
    "dateOfLeaving" timestamp(3) without time zone,
    "designationAtJoining" text,
    "natureOfAssociation" text DEFAULT 'Regular'::text NOT NULL,
    "panNo" text,
    "currentlyAssociated" text DEFAULT 'Yes'::text NOT NULL,
    "dateDesignatedAsProfessor" timestamp(3) without time zone,
    "aadharNo" text,
    "aadharUrl" text,
    "aicteId" text,
    "areaOfSpecialization" text,
    "bloodGroup" text,
    caste text,
    "contactNo" text,
    "dateOfRetirement" timestamp(3) without time zone,
    dob timestamp(3) without time zone,
    "dteId" text,
    "epicNo" text,
    gender text,
    "gmailAccount" text,
    "gpfNo" text,
    "highestQualYear" text,
    "highestQualification" text,
    "initialDateOfJoining" timestamp(3) without time zone,
    "intercomNo" text,
    "maritalStatus" text,
    "middleName" text,
    "misNo" text,
    "motherName" text,
    "panUrl" text,
    "passportNo" text,
    "payScale" text,
    "permanentAddress" text,
    "presentAddress" text,
    "promotionDate" timestamp(3) without time zone,
    "spouseName" text,
    "universityEmail" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "isHOD" boolean DEFAULT false NOT NULL
);


ALTER TABLE public."FacultyProfile" OWNER TO postgres;

--
-- Name: FeePayment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FeePayment" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    "academicYear" text NOT NULL,
    semester integer NOT NULL,
    "receiptNo" text NOT NULL,
    amount double precision NOT NULL,
    type text DEFAULT 'Payment'::text NOT NULL,
    "paymentMode" text DEFAULT 'Cash'::text NOT NULL,
    "paymentDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    remarks text,
    "recordedById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."FeePayment" OWNER TO postgres;

--
-- Name: FeeStructure; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FeeStructure" (
    id text NOT NULL,
    department text NOT NULL,
    program text,
    "academicYear" text NOT NULL,
    semester integer NOT NULL,
    "tuitionFee" double precision DEFAULT 0 NOT NULL,
    "examFee" double precision DEFAULT 0 NOT NULL,
    "developmentFee" double precision DEFAULT 0 NOT NULL,
    "otherFee" double precision DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."FeeStructure" OWNER TO postgres;

--
-- Name: FpmsAppraisal; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FpmsAppraisal" (
    id text NOT NULL,
    "cycleId" text NOT NULL,
    "facultyId" text NOT NULL,
    cadre text NOT NULL,
    status text DEFAULT 'Draft'::text NOT NULL,
    "finalQuantScore" double precision,
    "finalQualScore" double precision,
    "finalScore" double precision,
    "finalGrade" text,
    "performanceStanding" text,
    "rptoUserId" text,
    "rptoComments" text,
    "rptoReviewedAt" timestamp(3) without time zone,
    "revoUserId" text,
    "revoJustification" text,
    "revoFinalizedAt" timestamp(3) without time zone,
    "communicatedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."FpmsAppraisal" OWNER TO postgres;

--
-- Name: FpmsCycle; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FpmsCycle" (
    id text NOT NULL,
    "appraisalPeriod" text NOT NULL,
    "startDate" timestamp(3) without time zone,
    "endDate" timestamp(3) without time zone,
    status text DEFAULT 'Open'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."FpmsCycle" OWNER TO postgres;

--
-- Name: FpmsGrievance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FpmsGrievance" (
    id text NOT NULL,
    "appraisalId" text NOT NULL,
    "submittedById" text NOT NULL,
    reason text NOT NULL,
    status text DEFAULT 'Pending'::text NOT NULL,
    "submittedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "resolvedAt" timestamp(3) without time zone,
    "resolvedById" text,
    remarks text
);


ALTER TABLE public."FpmsGrievance" OWNER TO postgres;

--
-- Name: FpmsKpiScore; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FpmsKpiScore" (
    id text NOT NULL,
    "appraisalId" text NOT NULL,
    "kpiId" text NOT NULL,
    category text NOT NULL,
    "selfClaimedPct" integer,
    "selfScore" double precision,
    "evidenceUrl" text,
    "evidenceNote" text,
    "rptoAwardedPct" integer,
    "rptoScore" double precision,
    "rptoRemark" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."FpmsKpiScore" OWNER TO postgres;

--
-- Name: FpmsQualitativeScore; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FpmsQualitativeScore" (
    id text NOT NULL,
    "appraisalId" text NOT NULL,
    "parameterId" text NOT NULL,
    "parameterName" text NOT NULL,
    "selfScore" integer,
    "selfNarrative" text,
    "rptoScore" integer,
    "rptoRemark" text,
    "revoScore" integer,
    "revoRemark" text
);


ALTER TABLE public."FpmsQualitativeScore" OWNER TO postgres;

--
-- Name: GrievanceNotification; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."GrievanceNotification" (
    id text NOT NULL,
    "grievanceId" text NOT NULL,
    type text NOT NULL,
    recipients text NOT NULL,
    success boolean DEFAULT true NOT NULL,
    "errorMessage" text,
    "sentAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."GrievanceNotification" OWNER TO postgres;

--
-- Name: IndustryCollaboration; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."IndustryCollaboration" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    title text NOT NULL,
    "companyName" text NOT NULL,
    place text,
    duration text,
    outcomes text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."IndustryCollaboration" OWNER TO postgres;

--
-- Name: InfrastructureAsset; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."InfrastructureAsset" (
    id text NOT NULL,
    name text NOT NULL,
    type text,
    building text,
    floor text,
    capacity integer,
    department text,
    status text DEFAULT 'Available'::text NOT NULL,
    remarks text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."InfrastructureAsset" OWNER TO postgres;

--
-- Name: LabAssignment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."LabAssignment" (
    id text NOT NULL,
    "labId" text NOT NULL,
    "facultyId" text,
    "nameText" text,
    role public."AssignmentRole" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."LabAssignment" OWNER TO postgres;

--
-- Name: LabEquipment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."LabEquipment" (
    id text NOT NULL,
    "labId" text NOT NULL,
    name text NOT NULL,
    category text,
    quantity integer DEFAULT 1 NOT NULL,
    status text DEFAULT 'Working'::text NOT NULL,
    "purchaseDate" timestamp(3) without time zone,
    remarks text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."LabEquipment" OWNER TO postgres;

--
-- Name: Laboratory; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Laboratory" (
    id text NOT NULL,
    name text NOT NULL,
    department text DEFAULT 'Mechanical Engineering'::text NOT NULL,
    link text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Laboratory" OWNER TO postgres;

--
-- Name: LessonPlanEntry; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."LessonPlanEntry" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    "unitTopic" text NOT NULL,
    "courseOutcomeId" text,
    "plannedDate" timestamp(3) without time zone NOT NULL,
    "actualDate" timestamp(3) without time zone,
    remarks text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."LessonPlanEntry" OWNER TO postgres;

--
-- Name: MaintenanceRequest; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."MaintenanceRequest" (
    id text NOT NULL,
    "equipmentId" text NOT NULL,
    "reportedById" text,
    "reportedByStudentId" text,
    issue text NOT NULL,
    status text DEFAULT 'Open'::text NOT NULL,
    "reportedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "resolvedAt" timestamp(3) without time zone,
    "resolutionNotes" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."MaintenanceRequest" OWNER TO postgres;

--
-- Name: Membership; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Membership" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    "societyName" text NOT NULL,
    "membershipId" text,
    type text NOT NULL,
    grade text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Membership" OWNER TO postgres;

--
-- Name: MoocRecord; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."MoocRecord" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    type text NOT NULL,
    "courseName" text NOT NULL,
    platform text,
    "offeredBy" text,
    "gradeObtained" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."MoocRecord" OWNER TO postgres;

--
-- Name: Patent; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Patent" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    "applicationNo" text NOT NULL,
    "academicYear" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "currentStatus" text NOT NULL,
    department text NOT NULL,
    details text NOT NULL,
    "facultyPI" text NOT NULL,
    "fileDate" timestamp(3) without time zone NOT NULL,
    "grantedDate" timestamp(3) without time zone,
    "grantedReference" text,
    "patentAgency" text NOT NULL,
    "patentNo" text,
    "patentTitle" text NOT NULL,
    "patentType" text NOT NULL,
    "publishedDate" timestamp(3) without time zone,
    "publishedReference" text,
    "refLink" text,
    "registrationType" text NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Patent" OWNER TO postgres;

--
-- Name: PoSurveyConfig; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."PoSurveyConfig" (
    id text NOT NULL,
    department text NOT NULL,
    "academicYear" text NOT NULL,
    scale integer DEFAULT 5 NOT NULL,
    "alumniWeight" integer DEFAULT 34 NOT NULL,
    "employerWeight" integer DEFAULT 33 NOT NULL,
    "graduateWeight" integer DEFAULT 33 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."PoSurveyConfig" OWNER TO postgres;

--
-- Name: PoSurveyResponse; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."PoSurveyResponse" (
    id text NOT NULL,
    department text NOT NULL,
    "academicYear" text NOT NULL,
    "surveyType" text NOT NULL,
    "respondentName" text,
    ratings jsonb NOT NULL,
    "submittedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."PoSurveyResponse" OWNER TO postgres;

--
-- Name: Portfolio; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Portfolio" (
    id text NOT NULL,
    "academicYear" text NOT NULL,
    department text DEFAULT 'Mechanical Engineering'::text NOT NULL,
    category public."PortfolioCategory" NOT NULL,
    name text NOT NULL,
    responsibilities text,
    link text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Portfolio" OWNER TO postgres;

--
-- Name: PortfolioAssignment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."PortfolioAssignment" (
    id text NOT NULL,
    "portfolioId" text NOT NULL,
    "facultyId" text,
    "nameText" text,
    role public."AssignmentRole" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."PortfolioAssignment" OWNER TO postgres;

--
-- Name: ProgramEducationalObjective; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ProgramEducationalObjective" (
    id text NOT NULL,
    "peoId" text NOT NULL,
    description text NOT NULL,
    department text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ProgramEducationalObjective" OWNER TO postgres;

--
-- Name: ProgramOutcome; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ProgramOutcome" (
    id text NOT NULL,
    "poId" text NOT NULL,
    description text NOT NULL,
    type text DEFAULT 'PO'::text NOT NULL,
    department text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ProgramOutcome" OWNER TO postgres;

--
-- Name: Project; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Project" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    "fundingAgency" text NOT NULL,
    amount double precision NOT NULL,
    status text NOT NULL,
    role text NOT NULL,
    "academicYear" text NOT NULL,
    "coPiFaculty" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "donorContactName" text,
    "donorDesignation" text,
    "donorEmail" text,
    "donorMobile" text,
    "durationFrom" timestamp(3) without time zone NOT NULL,
    "durationTo" timestamp(3) without time zone NOT NULL,
    "facultyIncharge" text NOT NULL,
    "firstInstallment" text,
    "hyperlinkDoc" text,
    "letterNo" text,
    "otherFaculty" text,
    photos text[],
    "projectTitle" text NOT NULL,
    "riilNo" text,
    "sanctionDate" timestamp(3) without time zone,
    "secondInstallment" text,
    "thirdInstallment" text,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "amountUtilized" double precision,
    category text DEFAULT 'Sponsored Research'::text NOT NULL,
    outcomes text
);


ALTER TABLE public."Project" OWNER TO postgres;

--
-- Name: Publication; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Publication" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    title text NOT NULL,
    indexing text NOT NULL,
    "impactFactor" double precision DEFAULT 0.0 NOT NULL,
    doi text,
    "proofUrl" text,
    "academicYear" text NOT NULL,
    "apaCitation" text,
    "coAuthors" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "dateOfPublication" timestamp(3) without time zone NOT NULL,
    "facultyName" text NOT NULL,
    "hIndex" double precision DEFAULT 0.0 NOT NULL,
    "i10Index" double precision DEFAULT 0.0 NOT NULL,
    issn text,
    issue text,
    link text,
    "mlaCitation" text,
    pages text,
    "publicationName" text NOT NULL,
    "publicationType" text NOT NULL,
    quartile text,
    "sponsoredBy" text,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    volume text,
    year integer NOT NULL
);


ALTER TABLE public."Publication" OWNER TO postgres;

--
-- Name: Qualification; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Qualification" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    degree text NOT NULL,
    university text NOT NULL,
    "yearOfPassing" integer NOT NULL,
    specialization text NOT NULL,
    "proofUrl" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Qualification" OWNER TO postgres;

--
-- Name: QuestionBankItem; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."QuestionBankItem" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    "courseOutcomeId" text,
    "questionText" text NOT NULL,
    marks double precision,
    unit text,
    difficulty text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."QuestionBankItem" OWNER TO postgres;

--
-- Name: RevaluationRequest; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."RevaluationRequest" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    "courseId" text NOT NULL,
    "examId" text,
    "academicYear" text NOT NULL,
    semester integer NOT NULL,
    reason text NOT NULL,
    status text DEFAULT 'Pending'::text NOT NULL,
    "requestedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "resolvedAt" timestamp(3) without time zone,
    "revisedMarks" double precision,
    remarks text
);


ALTER TABLE public."RevaluationRequest" OWNER TO postgres;

--
-- Name: SeatMatrix; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SeatMatrix" (
    id text NOT NULL,
    department text NOT NULL,
    "academicYear" text NOT NULL,
    program text,
    category text NOT NULL,
    quota text NOT NULL,
    "totalSeats" integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."SeatMatrix" OWNER TO postgres;

--
-- Name: SemesterResult; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SemesterResult" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    semester integer NOT NULL,
    "academicYear" text NOT NULL,
    sgpa double precision NOT NULL,
    cgpa double precision NOT NULL,
    result text DEFAULT 'Pass'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."SemesterResult" OWNER TO postgres;

--
-- Name: StudentGrievance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."StudentGrievance" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    category text NOT NULL,
    subject text NOT NULL,
    description text NOT NULL,
    status text DEFAULT 'Open'::text NOT NULL,
    deadline timestamp(3) without time zone,
    "submittedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "deadlineSetAt" timestamp(3) without time zone,
    "deadlineSetById" text,
    "resolvedAt" timestamp(3) without time zone,
    "resolutionNotes" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."StudentGrievance" OWNER TO postgres;

--
-- Name: StudentInnovation; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."StudentInnovation" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    category text,
    "academicYear" text NOT NULL,
    "mentorId" text,
    status text DEFAULT 'Submitted'::text NOT NULL,
    "reviewRemarks" text,
    "reviewedAt" timestamp(3) without time zone,
    "ipFiled" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."StudentInnovation" OWNER TO postgres;

--
-- Name: StudentMark; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."StudentMark" (
    id text NOT NULL,
    "studentId" text NOT NULL,
    "questionId" text NOT NULL,
    "marksObtained" double precision NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."StudentMark" OWNER TO postgres;

--
-- Name: StudentProfile; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."StudentProfile" (
    id text NOT NULL,
    "userId" text NOT NULL,
    prn text NOT NULL,
    "firstName" text NOT NULL,
    "middleName" text,
    "lastName" text NOT NULL,
    gender text,
    dob timestamp(3) without time zone,
    "photoUrl" text,
    "contactNo" text,
    "personalEmail" text,
    address text,
    "guardianName" text,
    "guardianContact" text,
    department text NOT NULL,
    program text,
    "admissionYear" text NOT NULL,
    "currentYear" text NOT NULL,
    division text,
    semester integer,
    "admissionType" text DEFAULT 'Regular'::text NOT NULL,
    status text DEFAULT 'Active'::text NOT NULL,
    "dateOfAdmission" timestamp(3) without time zone,
    "dateOfLeaving" timestamp(3) without time zone,
    "facultyAdvisorId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."StudentProfile" OWNER TO postgres;

--
-- Name: SyllabusUnit; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SyllabusUnit" (
    id text NOT NULL,
    "courseEntryId" text NOT NULL,
    "unitNumber" integer NOT NULL,
    title text NOT NULL,
    topics text NOT NULL,
    hours integer,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."SyllabusUnit" OWNER TO postgres;

--
-- Name: ThesisSupervision; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ThesisSupervision" (
    id text NOT NULL,
    "facultyId" text NOT NULL,
    "studentName" text NOT NULL,
    program text NOT NULL,
    status text NOT NULL,
    year integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ThesisSupervision" OWNER TO postgres;

--
-- Name: User; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."User" (
    id text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    role public."Role" DEFAULT 'FACULTY'::public."Role" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO postgres;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- Data for Name: AcademicAudit; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."AcademicAudit" (id, department, "academicYear", "auditDate", auditors, findings, "actionTaken", status, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: AdmissionApplication; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."AdmissionApplication" (id, "applicationNo", "firstName", "middleName", "lastName", gender, dob, "contactNo", "personalEmail", address, "guardianName", "guardianContact", department, program, "admissionYear", "admissionType", quota, category, income, "previousInstitute", "previousPercentage", "entranceExamName", "entranceExamScore", status, "verifiedById", "verifiedAt", "verificationRemarks", "meritScore", "meritRank", "allocatedDivision", "allocatedRollNo", "admissionFeeAmount", "admissionFeePaid", "admissionFeePaidAt", "confirmedStudentId", "confirmedAt", "cancelledAt", "cancellationReason", "migratedTo", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ApplicationDocument; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ApplicationDocument" (id, "applicationId", "docType", url, "uploadedAt") FROM stdin;
\.


--
-- Data for Name: AttendanceRecord; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."AttendanceRecord" (id, "studentId", "subjectName", "academicYear", semester, "totalLectures", "attendedLectures", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Award; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Award" (id, "facultyId", title, agency, year, description, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Book; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Book" (id, isbn, title, author, publisher, edition, category, "totalCopies", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: BookIssue; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."BookIssue" (id, "bookId", "studentId", "facultyId", "issuedById", "issueDate", "dueDate", "returnDate", status, "fineAmount", "finePaid", "finePaidAt", remarks, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: COPOMapping; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."COPOMapping" (id, "courseOutcomeId", "poId", "correlationLevel") FROM stdin;
\.


--
-- Data for Name: ClassAdvisor; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ClassAdvisor" (id, "academicYear", department, "className", division, "facultyId", "mobileNo", email, "createdAt", "updatedAt") FROM stdin;
99284bca-c1f7-47f7-9bb4-f82f367735ea	2026-27	Mechanical Engineering	S.Y. Mechanical	Div I	659695ab-cc5a-429c-9445-2cbca688b26a	9064872329	ppd1.meta.mech@coeptech.ac.in	2026-09-23 12:12:40.031	2026-09-23 12:12:40.031
046ca5e0-4d90-49bb-b1a9-f98f3745169b	2026-27	Mechanical Engineering	S.Y. Mechanical	Div II	d565c83c-d8f8-4aae-9b6c-411021a30834	8600603625	nak.mech@coeptech.ac.in	2026-09-23 12:12:40.039	2026-09-23 12:12:40.039
8403164c-01e9-4b1c-b4fd-ed268a2e4ce1	2026-27	Mechanical Engineering	T.Y. Mechanical	Div I	40fef06d-379a-420f-89ac-d636cb178880	8552040160	rsp.mech@coeptech.ac.in	2026-09-23 12:12:40.041	2026-09-23 12:12:40.041
51be59e7-815d-40fb-a6a5-3877e0cc5806	2026-27	Mechanical Engineering	T.Y. Mechanical	Div II	f07c9cd7-d933-4222-ad46-5f36c478b789	9850053758	tyn.mech@coeptech.ac.in	2026-09-23 12:12:40.044	2026-09-23 12:12:40.044
844231f2-d60e-40e5-9b24-1600d606ecdd	2026-27	Mechanical Engineering	T.Y.	RAI	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	9422148189	aaj.mech@coeptech.ac.in	2026-09-23 12:12:40.046	2026-09-23 12:12:40.046
36847fd3-ac35-48f8-bc30-6d5e6379ae03	2026-27	Mechanical Engineering	BTech. Mechanical	Div I	96382769-a79c-48cb-9fa8-a4e1ffc108d7	8971277696	dlk.mech@coeptech.ac.in	2026-09-23 12:12:40.048	2026-09-23 12:12:40.048
e6448514-8412-47e0-89da-7c87ba260570	2026-27	Mechanical Engineering	BTech. Mechanical	Div II	f95bdf56-3403-4a30-8003-38e6421aa4b2	8133932940	kumars.mech@coeptech.ac.in	2026-09-23 12:12:40.05	2026-09-23 12:12:40.05
dc7377c0-2234-4600-8158-6793658e61d5	2026-27	Mechanical Engineering	BTech.	RAI	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	7507745602	vsa.mech@coeptech.ac.in	2026-09-23 12:12:40.052	2026-09-23 12:12:40.052
\.


--
-- Data for Name: CoExitFeedback; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."CoExitFeedback" (id, "studentId", "courseOutcomeId", rating, "submittedAt") FROM stdin;
\.


--
-- Data for Name: Course; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Course" (id, "courseCode", "courseName", department, semester, credits, "academicYear", "createdAt", "updatedAt", "coTargetPct", "directWeight", "facultyId", "indirectWeight", "poDirectWeight", "poIndirectWeight", division) FROM stdin;
0ab8c601-496e-436b-8ddf-1c36ce68659a	MECH-SY-D1-SM	Solid Mechanics	Mechanical Engineering	3	3	2026-2027	2026-09-23 12:12:40.87	2026-09-23 12:12:40.87	60	80	f95bdf56-3403-4a30-8003-38e6421aa4b2	20	80	20	Div I
fb10efa2-8f79-4d69-9d26-217674504646	MECH-SY-D1-MFGTECH	Manufacturing Technology	Mechanical Engineering	3	3	2026-2027	2026-09-23 12:12:40.882	2026-09-23 12:12:40.882	60	80	f07c9cd7-d933-4222-ad46-5f36c478b789	20	80	20	Div I
a662e59e-d67b-486a-b7b2-3c0021292aa9	MECH-SY-D2-THERMO	Engineering Thermodynamics	Mechanical Engineering	3	3	2026-2027	2026-09-23 12:12:40.884	2026-09-23 12:12:40.884	60	80	888d8cfa-37e0-4321-b709-d8de316a1f69	20	80	20	Div II
8b1e2eb2-113a-4067-8dc6-3cc1f5fc191f	MECH-SY-D2-MFGTECH	Manufacturing Technology	Mechanical Engineering	3	3	2026-2027	2026-09-23 12:12:40.887	2026-09-23 12:12:40.887	60	80	96382769-a79c-48cb-9fa8-a4e1ffc108d7	20	80	20	Div II
e91bb306-37f2-4f5f-9fa8-1e4599ebfb3c	MECH-TY-D1-METRO	Metrology and Measurements	Mechanical Engineering	5	3	2026-2027	2026-09-23 12:12:40.889	2026-09-23 12:12:40.889	60	80	c2d427f8-7b06-4ff3-b8a8-6f4168d06606	20	80	20	Div I
656fae91-8c74-44bc-b83b-21ca21ea9966	MECH-TY-D1-HT	Heat Transfer	Mechanical Engineering	5	3	2026-2027	2026-09-23 12:12:40.891	2026-09-23 12:12:40.891	60	80	aeb3ef86-e9a8-4b84-9594-3cd870946c46	20	80	20	Div I
5c35b1fc-5589-4dd9-a4bd-dff7bc364bbf	MECH-TY-D1-DOM	Dynamics of Machines	Mechanical Engineering	5	3	2026-2027	2026-09-23 12:12:40.893	2026-09-23 12:12:40.893	60	80	28fb61d2-e4e9-4359-9404-c4f4d2ea4f03	20	80	20	Div I
17e34bb6-a594-4cc7-9898-7a2307d80b8c	MECH-TY-D2-METRO	Metrology and Measurements	Mechanical Engineering	5	3	2026-2027	2026-09-23 12:12:40.895	2026-09-23 12:12:40.895	60	80	96382769-a79c-48cb-9fa8-a4e1ffc108d7	20	80	20	Div II
237f4fc3-8fc6-4f57-85d4-9af27a587ae0	MECH-TY-D2-HT	Heat Transfer	Mechanical Engineering	5	3	2026-2027	2026-09-23 12:12:40.897	2026-09-23 12:12:40.897	60	80	5d1a1c12-c6da-471e-b67b-32fbef0359a4	20	80	20	Div II
64d01b4c-7c34-4ee2-ac81-867905688cdd	MECH-TY-D2-DOM	Dynamics of Machines	Mechanical Engineering	5	3	2026-2027	2026-09-23 12:12:40.899	2026-09-23 12:12:40.899	60	80	28fb61d2-e4e9-4359-9404-c4f4d2ea4f03	20	80	20	Div II
b026c675-c03a-4821-8fff-9fe4afdc576e	MECH-FY-D1-VA	Vibration and Acoustics	Mechanical Engineering	7	3	2026-2027	2026-09-23 12:12:40.901	2026-09-23 12:12:40.901	60	80	a3beb569-3f5c-4e6a-a091-927fca8a5a3d	20	80	20	Div I
786b7091-3466-4c06-8210-8ee2b1bfd002	MECH-FY-D1-RAC	Refrigeration and Air Conditioning	Mechanical Engineering	7	3	2026-2027	2026-09-23 12:12:40.903	2026-09-23 12:12:40.903	60	80	d565c83c-d8f8-4aae-9b6c-411021a30834	20	80	20	Div I
c55a2f35-013c-40b2-94a4-5a92d8344251	MECH-FY-D1-RM	Research methodology	Mechanical Engineering	7	3	2026-2027	2026-09-23 12:12:40.905	2026-09-23 12:12:40.905	60	80	dabc9fb3-4fdf-49a0-94b3-b587fcb66cc6	20	80	20	Div I
850082c9-3d6f-4e73-ad76-639252c6615e	MECH-FY-D2-VA	Vibration and Acoustics	Mechanical Engineering	7	3	2026-2027	2026-09-23 12:12:40.907	2026-09-23 12:12:40.907	60	80	f95bdf56-3403-4a30-8003-38e6421aa4b2	20	80	20	Div II
e0554e28-5509-480c-8484-7adc900984e1	MECH-FY-D2-RM	Research methodology	Mechanical Engineering	7	3	2026-2027	2026-09-23 12:12:40.909	2026-09-23 12:12:40.909	60	80	dabc9fb3-4fdf-49a0-94b3-b587fcb66cc6	20	80	20	Div II
f7c35bcc-0c96-43fd-87ca-7440eca5d063	MRAIPCC501	Artificial Intelligence & Machine Learning	Mechanical Engineering	5	4	2026-2027	2026-09-23 12:14:05.074	2026-09-23 12:14:05.074	60	80	659695ab-cc5a-429c-9445-2cbca688b26a	20	80	20	\N
341d03d0-df3b-44bd-8dfe-71212e94308e	MRAIPCC502	Robot Manipulators & Automation	Mechanical Engineering	5	3	2026-2027	2026-09-23 12:14:05.088	2026-09-23 12:14:05.088	60	80	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	20	80	20	\N
b7b6f16b-d9a9-446b-a554-2b9d72ebc319	MRAIPCC703	ROS & SLAM Laboratory	Mechanical Engineering	7	1	2026-2027	2026-09-23 12:14:05.104	2026-09-23 12:14:05.104	60	80	659695ab-cc5a-429c-9445-2cbca688b26a	20	80	20	\N
8bd88832-a69d-4027-8044-ce94ebfa12b3	MRAIPCC704	Robot operating System	Mechanical Engineering	7	3	2026-2027	2026-09-23 12:14:05.113	2026-09-23 12:14:05.113	60	80	659695ab-cc5a-429c-9445-2cbca688b26a	20	80	20	\N
017cd10e-adee-462c-ad31-78ff286a831a	MRAIRM709	Research Methodology & IPR	Mechanical Engineering	7	2	2026-2027	2026-09-23 12:14:05.122	2026-09-23 12:14:05.122	60	80	659695ab-cc5a-429c-9445-2cbca688b26a	20	80	20	\N
\.


--
-- Data for Name: CourseActivity; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."CourseActivity" (id, "courseId", "activityType", title, description, "dueDate", "maxMarks", "attachmentUrl", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: CourseEnrollment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."CourseEnrollment" (id, "studentId", "courseId", "academicYear", semester, status, grade, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: CourseMaterial; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."CourseMaterial" (id, "courseId", "materialType", title, url, description, "createdAt") FROM stdin;
\.


--
-- Data for Name: CourseOutcome; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."CourseOutcome" (id, "courseId", "coNumber", description, "bloomLevel", "createdAt", "updatedAt") FROM stdin;
a2bedbb5-f736-4f71-b95a-9215d84b41a2	f7c35bcc-0c96-43fd-87ca-7440eca5d063	CO1	Solve problems using heuristic search (e.g., A*).	\N	2026-09-23 12:14:05.077	2026-09-23 12:14:05.077
9bc4b635-38f1-40b5-a088-cacb43b9f482	f7c35bcc-0c96-43fd-87ca-7440eca5d063	CO2	Implement learning and planning algorithms (e.g., goal stacks).	\N	2026-09-23 12:14:05.081	2026-09-23 12:14:05.081
193bcdc7-963b-4996-8213-e138622d218c	f7c35bcc-0c96-43fd-87ca-7440eca5d063	CO3	Design neural networks with backpropagation for complex tasks.	\N	2026-09-23 12:14:05.082	2026-09-23 12:14:05.082
6b64f1b0-2dec-456c-85af-0f188d817378	f7c35bcc-0c96-43fd-87ca-7440eca5d063	CO4	Classify data using supervised learning (K-NN, SVM).	\N	2026-09-23 12:14:05.083	2026-09-23 12:14:05.083
08e7ecce-0c65-4bde-8ae8-d81530d4c664	f7c35bcc-0c96-43fd-87ca-7440eca5d063	CO5	Evaluate models with metrics and error correction.	\N	2026-09-23 12:14:05.084	2026-09-23 12:14:05.084
5c7f4220-0840-4795-8aa8-8efc54b834b0	341d03d0-df3b-44bd-8dfe-71212e94308e	CO1	Explain the fundamentals of robot manipulators, robot components and smart factory automation systems.	\N	2026-09-23 12:14:05.09	2026-09-23 12:14:05.09
2bd865f2-f8b9-4141-95c9-e97a69c9cbfd	341d03d0-df3b-44bd-8dfe-71212e94308e	CO2	Analyze robot manipulator kinematics using coordinate transformations, Denavit-Hartenberg convention, forward kinematics and inverse kinematics.	\N	2026-09-23 12:14:05.091	2026-09-23 12:14:05.091
d54f6f08-e6fa-4806-aa4d-ba5462b994b1	341d03d0-df3b-44bd-8dfe-71212e94308e	CO3	Understand manipulator dynamics and apply basic control strategies such as PD, PID, computed torque, force and impedance control.	\N	2026-09-23 12:14:05.092	2026-09-23 12:14:05.092
751d67a7-8d4f-4214-9d67-cfb90911dd93	341d03d0-df3b-44bd-8dfe-71212e94308e	CO4	Develop or simulate industrial robot programs for pick-and-place, material handling, assembly, trajectory planning and obstacle avoidance tasks.	\N	2026-09-23 12:14:05.092	2026-09-23 12:14:05.092
ce138699-ee28-43e0-81f4-be720b494360	341d03d0-df3b-44bd-8dfe-71212e94308e	CO5	Describe the role of PLC, SCADA, HMI, sensors, actuators, industrial communication, AGV/AMR and vision systems in automated production.	\N	2026-09-23 12:14:05.093	2026-09-23 12:14:05.093
35f59a76-b864-4b5d-bd5c-9add2df9ca0a	341d03d0-df3b-44bd-8dfe-71212e94308e	CO6	Analyze the integrated operation, workflow, safety and sequencing of smart factory workcells used in modern manufacturing.	\N	2026-09-23 12:14:05.099	2026-09-23 12:14:05.099
b426cf16-203e-41eb-8b32-c88c9b4bccce	b7b6f16b-d9a9-446b-a554-2b9d72ebc319	CO1	Understand core ROS concepts, tools, and patterns.	\N	2026-09-23 12:14:05.106	2026-09-23 12:14:05.106
b3b11717-23e2-46ff-bb6d-03172971fa6a	b7b6f16b-d9a9-446b-a554-2b9d72ebc319	CO2	Model and simulate robots in Gazebo using URDF for mobile bases and 3-DOF arms.	\N	2026-09-23 12:14:05.107	2026-09-23 12:14:05.107
cfbd9051-55b5-449a-8d05-1cb0c851153b	b7b6f16b-d9a9-446b-a554-2b9d72ebc319	CO3	Apply ROS packages for SLAM, camera integration, and OpenCV-based vision.	\N	2026-09-23 12:14:05.108	2026-09-23 12:14:05.108
b8843651-b3d7-4b90-9319-e6339293050d	b7b6f16b-d9a9-446b-a554-2b9d72ebc319	CO4	Program robots with progressively complex behaviors using ROS.	\N	2026-09-23 12:14:05.109	2026-09-23 12:14:05.109
0894eff5-71b8-4ed0-859d-e7c27ae17c3c	b7b6f16b-d9a9-446b-a554-2b9d72ebc319	CO5	Integrate custom sensors, actuators, libraries, and full robots into the ROS ecosystem.	\N	2026-09-23 12:14:05.109	2026-09-23 12:14:05.109
1386711e-71ea-4bd1-8cb3-1b6ea0371b02	8bd88832-a69d-4027-8044-ce94ebfa12b3	CO1	Understand the core concepts of ROS, including nodes, topics, messages, services, and packages.	\N	2026-09-23 12:14:05.114	2026-09-23 12:14:05.114
640ecc3d-8065-4e2c-97f4-cc92170f638b	8bd88832-a69d-4027-8044-ce94ebfa12b3	CO2	Install and configure ROS on a development machine.	\N	2026-09-23 12:14:05.115	2026-09-23 12:14:05.115
21bf2756-198e-4945-9c21-0bddbc842df3	8bd88832-a69d-4027-8044-ce94ebfa12b3	CO3	Write basic ROS nodes using a chosen programming language (e.g., Python, C++).	\N	2026-09-23 12:14:05.115	2026-09-23 12:14:05.115
e6aa8fb7-6f95-41b0-9d86-37adc7935890	8bd88832-a69d-4027-8044-ce94ebfa12b3	CO4	Utilize ROS tools for communication, visualization, debugging, and logging.	\N	2026-09-23 12:14:05.116	2026-09-23 12:14:05.116
d3cff801-9eb9-42f5-b2f5-c35d69f36635	8bd88832-a69d-4027-8044-ce94ebfa12b3	CO5	Design and implement robot applications using ROS packages and tools.	\N	2026-09-23 12:14:05.117	2026-09-23 12:14:05.117
\.


--
-- Data for Name: CurriculumCourseEntry; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."CurriculumCourseEntry" (id, "planId", semester, "courseCode", "courseName", credits, type, category, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: CurriculumPlan; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."CurriculumPlan" (id, department, "academicYear", status, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: DepartmentProfile; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."DepartmentProfile" (id, department, vision, mission, "createdAt", "updatedAt", "establishedYear", "sanctionedIntake") FROM stdin;
\.


--
-- Data for Name: Event; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Event" (id, "facultyId", name, type, organizer, "startDate", "endDate", "durationDays", "createdAt", "updatedAt", location, role) FROM stdin;
\.


--
-- Data for Name: Exam; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Exam" (id, "courseId", title, "examType", "totalMarks", "examDate", "academicYear", "createdAt", "updatedAt", "approvedAt", "approvedById", "moderationRemarks", "paperUrl", status) FROM stdin;
\.


--
-- Data for Name: ExamQuestion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ExamQuestion" (id, "examId", label, "maxMarks", "courseOutcomeId", "createdAt") FROM stdin;
\.


--
-- Data for Name: ExamSeatAllocation; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ExamSeatAllocation" (id, "studentId", "academicYear", semester, "seatNumber", "examCenter", "generatedAt") FROM stdin;
\.


--
-- Data for Name: Experience; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Experience" (id, "facultyId", organization, designation, "startDate", "endDate", type, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ExtracurricularActivity; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ExtracurricularActivity" (id, "studentId", title, category, level, achievement, "activityDate", description, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: FacultyProfile; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FacultyProfile" (id, "userId", "empId", "firstName", "lastName", address, "photoUrl", department, designation, "dateOfJoining", status, "apaarId", "contractType", "dateOfLeaving", "designationAtJoining", "natureOfAssociation", "panNo", "currentlyAssociated", "dateDesignatedAsProfessor", "aadharNo", "aadharUrl", "aicteId", "areaOfSpecialization", "bloodGroup", caste, "contactNo", "dateOfRetirement", dob, "dteId", "epicNo", gender, "gmailAccount", "gpfNo", "highestQualYear", "highestQualification", "initialDateOfJoining", "intercomNo", "maritalStatus", "middleName", "misNo", "motherName", "panUrl", "passportNo", "payScale", "permanentAddress", "presentAddress", "promotionDate", "spouseName", "universityEmail", "createdAt", "updatedAt", "isHOD") FROM stdin;
48b53583-8dc6-42a5-87f8-59bb5c615ee6	5ef18c66-04fd-4631-a982-1c46da720937	SSM	Suhas	Mohite	\N	/uploads/S_S_M_Photo_101784.jpeg	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.33	2026-09-23 12:13:58.492	f
aeb3ef86-e9a8-4b84-9594-3cd870946c46	e57306e3-d39f-458b-be93-ba16acdbeb4a	MJS	Mahendra	Sable	\N	/uploads/M_J_S_Photo_670156.png	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.482	2026-09-23 12:13:58.583	f
0c1bfa52-cd60-4fa6-a1c7-0ec4080ec5b6	d0a904b2-b212-4eca-ba7d-80fbdcaef4d5	MRN	Milankumar	Nandgaonkar	\N	/uploads/M_R_N_Photo_931147.jfif	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.555	2026-09-23 12:13:58.658	f
4ed4d51f-5ac6-4c8f-a865-2fca11df1c30	cc94fbc4-34ae-4f39-a0c8-717271516e87	UVP	Uday	Pise	\N	/uploads/U_V_P_Photo_213001.jpg	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.632	2026-09-23 12:13:58.732	f
3bc7fed4-bc98-4722-826c-c91f7aba00ec	649bc12d-6280-44fd-a61a-61759d1f4f9f	RNL	Raju	Ladhwe	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.703	2026-09-23 12:13:58.805	f
a3beb569-3f5c-4e6a-a091-927fca8a5a3d	0f25e808-2d0c-44bc-8bbd-a6f3415f6b12	APB	Ajay	Bhattu	\N	/uploads/A_P_B_Photo_917308.jpg	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.78	2026-09-23 12:13:58.877	f
cc9dd5c2-ca07-4f51-ad52-af7fa52ba7b1	fe5a69ad-f215-49ef-b52a-45e03615d197	MPK	Mohan	Khond	\N	/uploads/M_P_K_Photo_647001.jfif	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.851	2026-09-23 12:13:58.949	f
096845d1-d50c-4900-8479-c7e8a4189c12	176d9ade-6606-4221-8bf6-10d06b3926df	SSB	Shivananda	Bhavikatti	\N	/uploads/S_S_B_Photo_828766.jpg	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.924	2026-09-23 12:13:59.024	f
34d42ab6-cb6b-478a-8c1c-50b1295c7e5a	6e4f643e-7060-4bc1-99db-2d4248c0ffd0	VKH	Vikrant	Haribhakta	\N	/uploads/V_K_H_Photo_318355.jpg	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:58.997	2026-09-23 12:13:59.097	f
b4b793cc-d4a0-496e-962f-217c44871972	852e26c7-02cd-45e2-b1ea-09d7af73fcdc	SOM	Shantipal	Ohol	\N	/uploads/S_S_O_Photo_744593.jpg	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:11:59.07	2026-09-23 12:13:59.174	f
d5d868f9-5b66-4abf-bdde-fb47f99acd7b	e3e63b0a-d43c-426f-8219-59cab90462d8	NKC	Nagesh	Chougule	\N	/uploads/N_K_C_Photo_246090.png	Mechanical Engineering	Assistant Professor	2026-09-19 10:06:36.888	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-19 10:06:36.887	2026-09-23 12:13:59.246	f
e9e74f9a-00ab-499a-8ab0-e42918b07283	0e641dd4-2b4d-477f-a336-d1762fbd0104	SSP	Sujit	Pardeshi	\N	/uploads/S_S_P_Photo_869578.jpg	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:34.658	2026-09-23 12:13:59.323	f
14c94079-2a54-4f10-b2f4-802016fc1f1b	169291c8-b853-40f2-998d-4f26419dd097	SBP	Shreekant	Patil	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:34.732	2026-09-23 12:13:59.395	f
56cfa039-01f0-4fc8-a7b1-1d93e2afcbf9	df74a69f-ac34-43b0-bfed-bc5d5cdbbfbf	SVW	Santoshkumar	Wagh	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:34.804	2026-09-23 12:13:59.468	f
6cadd4f8-049f-4770-a761-cbcde2566181	f6c0f65b-8bc5-437d-8ff5-1cf003953f6d	PHS	Preetam	Selmokar	\N	/uploads/P_H_S_Photo_261301.png	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:34.876	2026-09-23 12:13:59.54	f
28fb61d2-e4e9-4359-9404-c4f4d2ea4f03	09412524-2b64-47d6-b893-4c9a33de6f8b	MYM	Manisha	Yadav	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:34.947	2026-09-23 12:13:59.612	f
a4fc2b5d-dc1e-4552-a989-6b5d19e2e2be	f14bdb4a-5505-414a-b92e-8d128313dd3c	NPD	Navneet	Dale	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.022	2026-09-23 12:13:59.686	f
89ac00c5-b5c4-4546-9cad-b108dc25f1e2	57745428-3f3e-4f00-8a79-dcc6febc3b66	NDM	Nihal	Dhote	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.096	2026-09-23 12:13:59.758	f
c2d427f8-7b06-4ff3-b8a8-6f4168d06606	edef7d8e-7ae5-4612-a55c-e8780a3ffb0b	MBB	Mohit	Bhore	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.171	2026-09-23 12:13:59.832	f
2fbe3700-374c-4a16-8393-3600b241fab1	88a72a3e-7543-4eb1-98a4-2ad8ff084960	PSS	Prakash	Shinde	\N	/uploads/P_S_S_Photo_078484.png	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.246	2026-09-23 12:13:59.906	f
ca2ab794-fd56-4560-b898-090b8b086a99	376b4c5b-afff-4fbd-82ac-2e3a4def1a02	SSM2	Sangeeta	Mundra	\N	/uploads/S_S_M_Photo_710984.jpg	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.32	2026-09-23 12:13:59.978	f
21038d41-7989-483f-b0c1-f90f9934a1f0	419c7d9d-dc35-4b4c-b9aa-994224fcb25b	HPS	Hanumant	Shinde	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.393	2026-09-23 12:14:00.064	f
01a6c9df-4630-4e68-8c35-950089edc5fd	2401139d-6093-43af-9c82-9d9604c1cafa	DKM	Devi	Saran Kumar	\N	/uploads/D_K_Photo_697458.png	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.479	2026-09-23 12:14:00.138	f
f58c61f6-be1a-4ad8-b992-f8efbba9bec9	1d84f98a-673f-44a0-b1ee-2d82d3619613	JDM	J	Doshi	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.559	2026-09-23 12:14:00.212	f
04ddf8e6-77bf-49eb-8a9e-3f0c970cee8a	2c919f0a-de35-498d-8320-c31aa3560190	KDM	Kumar	Dhananjay	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.636	2026-09-23 12:14:00.285	f
b6ea511f-0e1f-490e-b1ed-3d1fb552b315	fbf23a48-a296-411f-b519-9e05173e3699	KVM	K	C Vora	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.708	2026-09-23 12:14:00.358	f
c73ea53b-1724-47ad-8c31-129e4596ac2c	be7e557f-cf17-44e1-bdca-5cfb2fdc54a0	PRD	Pradyumna	Dhamangaonkar	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.78	2026-09-23 12:14:00.436	f
df6aeff4-5421-4277-9106-ab3d3cb89181	cb4a2d01-598e-4e8f-9859-6175cb3ccd86	RWM	Ravi	Warkhedkar	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.855	2026-09-23 12:14:00.512	f
bbba5e05-30bd-4c2b-a601-ff9bb8b2f0fb	cf49b104-414d-4dde-9e09-c4e3b27a73b9	NSM	Niyaz	Shikalgar	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:35.926	2026-09-23 12:14:00.586	f
e673ff60-2662-4d20-ad74-16ac026477be	3ed8f735-e624-42da-b303-06069ecc209b	SVL	S	Lahane	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36	2026-09-23 12:14:00.658	f
9a868b08-394e-4114-b955-3741e3229315	dee859ec-f102-4d9a-9df7-9c47c23729cc	VBM	Vishal	Bhalla	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.084	2026-09-23 12:14:00.731	f
2eb5d22e-036a-4a04-9ae4-c188aab3ba11	ee1ff9a5-058c-4983-aa41-9df7b8eb87b4	PWD	P	Deshmukh	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.229	2026-09-23 12:14:00.876	f
44719db5-1440-472b-a3d0-ff0b0081d0e6	fc561bd8-3ba5-415e-9f40-4e24cadf3292	PSM	P	P Suryawanshi	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.305	2026-09-23 12:14:00.951	f
7fa53a5c-5a57-49bb-8725-d59f43d96e32	45573343-8fa0-479c-9476-a27e879e57c7	GSM	Gawai	N M s.	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.378	2026-09-23 12:14:01.024	f
0d055c0a-1632-4cdc-ba85-ff5349653c1f	342a3a89-8230-4fb0-900c-27d804abb977	APM	Abhijit	Patange	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.455	2026-09-23 12:14:01.095	f
d2d3a878-ecd0-4a8c-b566-5b5504830d21	cea4a142-9270-4fc6-8b5d-5c5c28b2d806	STM	S	N Tapase	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.533	2026-09-23 12:14:01.172	f
f765701f-d2d2-4d1e-8b6c-a9fd433b6341	a814e286-fb7c-44cb-9110-14103f0610c3	SNS	S	N Sapali	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.607	2026-09-23 12:14:01.249	f
62950fc3-6b2c-4b59-bc0f-8ffb46d7f8d8	7d6cde4a-91e0-4ec0-b037-97b032591d7b	MKM	M	G Karnik	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.681	2026-09-23 12:14:01.324	f
a9aaeeb1-345e-48ee-b288-d61e7e3730ab	337662b7-f12c-4921-a77e-460eb0e02938	SPM	S	A Patil	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.752	2026-09-23 12:14:01.398	f
d5658b34-f591-4c1d-966b-5049a4049bb5	2c71176a-1a50-4b5f-92fb-fd65cf2267ad	KWM	K	P Wani	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.828	2026-09-23 12:14:01.471	f
96018761-4c2f-4635-bdc0-8b5a0d7c9ba2	4004f8e3-e8e3-4fe7-af13-6c17713f9579	BYM	Bhateshwar	Yogesh	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.9	2026-09-23 12:14:01.545	f
89b4f786-e30a-4d6d-af67-906f2f6e2b0e	f406e582-d40a-42e8-89d3-f132f91ceee8	NWM	Nihar	Walimbe	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.978	2026-09-23 12:14:01.618	f
f6e19411-8804-4f8a-b171-b6a99cdb3213	a5ef039c-c57e-46b0-9ff1-429f66c37830	AGM	Archana	Gupta	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.054	2026-09-23 12:14:01.692	f
6322b050-98f5-4dfe-a6a9-98dc4af24cb3	adb33000-8057-4941-a464-555db1c2b6a9	MMM	Maheshkumar	Mangnale	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.127	2026-09-23 12:14:01.766	f
7fa575da-68b0-4e64-9f90-a91225b9a57e	731659ea-5e14-4f89-a146-c310da537800	VKT	Vipin	Tripathi	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.198	2026-09-23 12:14:01.841	f
f95a6523-1578-417a-ad74-700232b19212	580e3403-3689-4f02-85da-be98f42f8c20	SDM	S	Durgam	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.272	2026-09-23 12:14:01.915	f
0e72f27f-c21b-42cb-9e0a-12688b80b373	f65f0371-0925-4e37-a3a5-70cf3b851447	SDP	Sanjay	Patil	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.417	2026-09-23 12:14:02.083	f
e23d6dc2-74b5-4a75-81ed-ad73fa81de0f	3279b75d-e848-460b-abd8-4a4be5e05b55	ASM	Abhishek	Soni	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.491	2026-09-23 12:14:02.157	f
8de30fdf-3e71-4dfb-b6ad-9cf91a8aa70f	8e2becc3-e0ff-4a52-bbc9-e5201f7efb7c	MKM2	Mahadev	Kumbhar	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.562	2026-09-23 12:14:02.24	f
c0ffbfc8-3f20-4086-9010-545eb49c845b	ac61fd05-e889-457f-a6d3-054628b1b026	MBM	Mayur	Bhoite	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.634	2026-09-23 12:14:02.393	f
3f95e63e-36d5-4dbc-96cc-f936ff9ac9ae	a100f6d4-f685-4578-9f57-de6ebdb2355d	AGM2	Amey	Gokhale	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.711	2026-09-23 12:14:02.47	f
e7e4d540-4a87-45ff-b6db-d7df0037c6c6	4fb31a3a-2410-402b-8c60-1ba76b2d7a39	AJM	Anshul	Jain	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.783	2026-09-23 12:14:02.543	f
e933b0c8-d73c-47eb-8fd1-2d33ea73154f	89660fba-5750-4cb1-b4bc-bab00b54b346	HGM	Harshad	Gaikwad	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.858	2026-09-23 12:14:02.617	f
64e2f405-da73-40f0-9618-b882fdca4433	378df3ed-fa54-4fdd-a437-7a57ee2f2e62	PJM	Paparao	Jami	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.929	2026-09-23 12:14:02.694	f
f95bdf56-3403-4a30-8003-38e6421aa4b2	2aa9b899-af98-4b6f-bca7-fa5e53940362	SKM	Santosh	Kumar	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.002	2026-09-23 12:14:02.771	f
126d571b-1039-42a1-9292-b438cb816a03	aaf090e7-0bc1-41d2-961a-d16cc4af9af6	SSM3	Swati	Sachan	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.075	2026-09-23 12:14:02.845	f
f07c9cd7-d933-4222-ad46-5f36c478b789	b05671b8-1a9d-4bab-ba41-12af385f72d4	TNM	Tejas	Naik	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.147	2026-09-23 12:14:02.916	f
4bf5935f-39c8-457a-9c0d-2aeb243d4476	eac4ec93-2cbd-44ac-8add-e5a445500be0	ADM	Akshay	Desai	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.22	2026-09-23 12:14:02.988	f
ecfd7218-11af-44e1-956a-1b9e582a764e	645c1adf-ffba-47ff-9227-579e67702440	CDM	Chinmay	Desai	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.294	2026-09-23 12:14:03.062	f
96382769-a79c-48cb-9fa8-a4e1ffc108d7	fbca0642-0c32-437c-87d3-3df3c85df688	DKM2	Devendra	Kamble	\N	/uploads/D_K_Photo_697458.png	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.366	2026-09-23 12:14:03.145	f
d565c83c-d8f8-4aae-9b6c-411021a30834	afd6e606-e388-4f2d-b56f-e05e24adf2af	NKM	Navnath	Kalel	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.438	2026-09-23 12:14:03.221	f
40fef06d-379a-420f-89ac-d636cb178880	f4bd8b6f-9d2e-43ff-bbcf-2ca30232af0e	RPM	Ravichandra	Patil	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.512	2026-09-23 12:14:03.298	f
bdf6d9c7-4105-4893-958a-c11d7e568cb4	79268843-42d8-4d1e-9fcc-e83f063c8a17	SDM2	Sanjay	Deshpande	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.583	2026-09-23 12:14:03.374	f
8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	0ef5e541-0292-43d3-8913-cee51fa3c39c	VAM	Vibhav	Ambardekar	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.66	2026-09-23 12:14:03.448	f
07de27e3-97b1-4933-82f2-85b04484a8b7	b9e39b87-f256-4b0b-ae85-f7986db72890	EMP-1790165559298-6115	Pratik	Malawe	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:12:39.369	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.368	2026-09-23 12:12:39.368	f
b522a26d-31f7-417c-b455-7f4b7a41b6ef	9363092b-a5c1-4aa1-815e-a310c19015b1	EMP-1790165559371-8532	Rupali	Sewane	\N	\N	Mechanical Engineering	Non-Teaching Staff	2026-09-23 12:12:39.441	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.44	2026-09-23 12:12:39.44	f
888d8cfa-37e0-4321-b709-d8de316a1f69	977ae26f-d0fc-400b-92a8-0c3109a64a41	EMP-1790165559443-6186	Manish	Attal	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:12:39.519	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.518	2026-09-23 12:12:39.518	f
dabc9fb3-4fdf-49a0-94b3-b587fcb66cc6	e71f952f-9d15-4c86-a774-43ae7d5e8708	EMP-1790165559522-7141	Manoj	Gokhale	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:12:39.591	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	P	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.59	2026-09-23 12:12:39.59	f
2655d9db-f3b1-4ac6-9370-d7533a61b95d	f03eee18-dd29-4d21-a5e6-addf9e5ef883	EMP-1790165559593-4376	Debasish	Mahapatra	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:12:39.664	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.664	2026-09-23 12:12:39.664	f
3245dfe7-2615-4d38-80c6-3e3ab070c4fb	63ddf5f1-9ff4-48be-9f5b-a65ab5bb7dd3	EMP-1790165559666-1268	Aniket	Shinde	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:12:39.739	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.739	2026-09-23 12:12:39.739	f
18acf18b-64d2-46d1-b804-26344fc36dcb	cc359554-959f-4008-9a3d-7cd56f2c6f7b	EMP-1790165559741-9856	Vaishnavi	Thombre	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:12:39.81	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.809	2026-09-23 12:12:39.809	f
b66a74f0-1943-4bb4-b8f8-e5fd0cad4a5e	a92462b1-3510-47f3-b8de-5c606ebb4dbf	EMP-1790165559811-9659	Vikrant	Patil	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:12:39.883	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.883	2026-09-23 12:12:39.883	f
fa30b2f6-6258-42c9-b981-fc456de5de5c	cb626ded-0621-4d0e-88e7-f2761baf2d5a	EMP-1790165559885-6999	Y	Korekar	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:12:39.957	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	A	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.957	2026-09-23 12:12:39.957	f
15da164b-65ea-4d6c-897a-b8d63d7ee07f	0be55787-12f8-4f04-bd9b-12d4b52ef4ee	EMP-1790165559959-6736	Kunal	Hotkar	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:12:40.027	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:40.027	2026-09-23 12:12:40.027	f
d5918f59-6835-4837-abac-0e5f8ffe0154	83b8fcaf-dbd3-480b-b300-6eb510a12d05	SMK	Sagar	Kadam	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:36.156	2026-09-23 12:14:00.803	f
20c47f42-834b-4606-a081-6f6b3cbeb18d	8df2f1dc-bfc3-4174-84e7-33f7339cea98	CSM	Chandrashekhar	Sewatkar	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:37.344	2026-09-23 12:14:02.007	f
5d1a1c12-c6da-471e-b67b-32fbef0359a4	3929a9fb-64b6-4a95-9981-2f677ec65ffe	VPM	Vipin	Palande	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.736	2026-09-23 12:14:03.523	f
764d2897-8f10-409a-9f7f-82a47b044b5c	dd7508cd-7c6a-4492-ab1d-2aa13864d7b5	AJM2	Alok	Joshi	\N	\N	Mechanical Engineering	Assistant Professor	2020-01-01 00:00:00	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.812	2026-09-23 12:14:03.595	f
53cca8f9-e2d8-45c2-a288-a565635ada09	c626d54a-8390-43f6-825e-9cdcf32d90c4	SA-001	Super	Admin	\N	\N	Administration	System Administrator	2026-03-04 11:04:23.689	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-04 11:04:23.682	2026-09-23 12:14:03.672	f
19fdb675-ac31-48ae-83c0-85804876c56f	a503a02b-057d-4bc1-aea4-04cfc936b8ee	LIB-001	Library	Staff	\N	\N	Library Services	Librarian	2026-09-23 12:12:38.962	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:38.963	2026-09-23 12:14:03.747	f
848d3916-97f4-45d5-9bab-f6212d364998	0a3178c8-4f51-48eb-8ddb-3f093923252f	INFRA-001	Estate & Infra	Staff	\N	\N	Estate Office	Infrastructure Manager	2026-09-23 12:12:39.039	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:12:39.04	2026-09-23 12:14:03.82	f
b35672cc-8d8e-4963-88e7-6ba35aa0cbcf	8d5369de-4e38-4016-9c72-406b79ec5b42	EMP-1790165643965-1592	Pratik	Malawe	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:14:04.05	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.05	2026-09-23 12:14:04.05	f
94368cfc-5bc3-4b98-b030-d27628adbe56	5cdfafd0-3c84-4a5b-b4e6-522b1fe4bc87	EMP-1790165644056-9055	Rupali	Sewane	\N	\N	Mechanical Engineering	Non-Teaching Staff	2026-09-23 12:14:04.124	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.124	2026-09-23 12:14:04.124	f
021aa083-3009-4302-b898-d6086b9dc6d9	5d37acad-11c7-41e6-a9bc-07096c4cf610	EMP-1790165644126-1313	Manish	Attal	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:14:04.196	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.196	2026-09-23 12:14:04.196	f
f8e74322-4428-4a60-86ce-ce21c5789d29	af605be6-7f87-4d6e-aee5-659cad611e65	EMP-1790165644197-3667	Manoj	Gokhale	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:14:04.268	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	P	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.268	2026-09-23 12:14:04.268	f
2f717b24-37fd-4a06-92b9-1fa11dd735ef	03b42fe2-bd74-402a-87f8-241a4a710741	EMP-1790165644269-9685	Debasish	Mahapatra	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:14:04.338	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.338	2026-09-23 12:14:04.338	f
50c50248-402f-4ec2-9143-d10b0090849b	875cab11-b175-4a2c-926f-3c91facadead	EMP-1790165644339-8732	Aniket	Shinde	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:14:04.407	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.408	2026-09-23 12:14:04.408	f
2596753c-63ec-44a1-b2ea-fb42c2533aab	e54f53da-1513-456b-be80-91c762b859f3	EMP-1790165644410-4614	Vaishnavi	Thombre	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:14:04.482	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.482	2026-09-23 12:14:04.482	f
4d95078b-63ee-45c7-8d62-210cc9d4a9fe	948174ac-6e90-4cb0-bdcc-46d53e46ac3c	EMP-1790165644484-7188	Vikrant	Patil	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:14:04.555	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.556	2026-09-23 12:14:04.556	f
8c4efcc5-15d1-45d8-a676-1f586102d6fa	9f348b55-a833-4a58-83a9-c28e0a5dd1a2	EMP-1790165644557-9853	Y	Korekar	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:14:04.626	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	A	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.626	2026-09-23 12:14:04.626	f
c289ab7b-5bb7-4120-b112-b09e77b7305e	003290b5-2fbc-403f-862e-6596c4b24207	EMP-1790165644627-5694	Kunal	Hotkar	\N	\N	Mechanical Engineering	Lab Assistant	2026-09-23 12:14:04.699	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-09-23 12:14:04.699	2026-09-23 12:14:04.699	f
659695ab-cc5a-429c-9445-2cbca688b26a	6d6de3fc-b298-4f48-ae35-6082eb396abc	EMP-1790165559141-8121	Prathmesh	Deshpande	\N	\N	Mechanical Engineering	Assistant Professor	2026-09-23 12:12:39.288	Active	\N	\N	\N	\N	Regular	\N	Yes	\N	\N	\N	\N	\N	\N	\N	enc:v1:M69OWFhbjBTe35DAXlkDz94zub2g/BF78OegVrK96He4e1/1EFo=	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	ppd1.meta.mech@coeptech.ac.in	2026-09-23 12:12:39.279	2026-09-23 12:12:39.279	f
\.


--
-- Data for Name: FeePayment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FeePayment" (id, "studentId", "academicYear", semester, "receiptNo", amount, type, "paymentMode", "paymentDate", remarks, "recordedById", "createdAt") FROM stdin;
\.


--
-- Data for Name: FeeStructure; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FeeStructure" (id, department, program, "academicYear", semester, "tuitionFee", "examFee", "developmentFee", "otherFee", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: FpmsAppraisal; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FpmsAppraisal" (id, "cycleId", "facultyId", cadre, status, "finalQuantScore", "finalQualScore", "finalScore", "finalGrade", "performanceStanding", "rptoUserId", "rptoComments", "rptoReviewedAt", "revoUserId", "revoJustification", "revoFinalizedAt", "communicatedAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: FpmsCycle; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FpmsCycle" (id, "appraisalPeriod", "startDate", "endDate", status, "createdAt") FROM stdin;
\.


--
-- Data for Name: FpmsGrievance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FpmsGrievance" (id, "appraisalId", "submittedById", reason, status, "submittedAt", "resolvedAt", "resolvedById", remarks) FROM stdin;
\.


--
-- Data for Name: FpmsKpiScore; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FpmsKpiScore" (id, "appraisalId", "kpiId", category, "selfClaimedPct", "selfScore", "evidenceUrl", "evidenceNote", "rptoAwardedPct", "rptoScore", "rptoRemark", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: FpmsQualitativeScore; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FpmsQualitativeScore" (id, "appraisalId", "parameterId", "parameterName", "selfScore", "selfNarrative", "rptoScore", "rptoRemark", "revoScore", "revoRemark") FROM stdin;
\.


--
-- Data for Name: GrievanceNotification; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."GrievanceNotification" (id, "grievanceId", type, recipients, success, "errorMessage", "sentAt") FROM stdin;
\.


--
-- Data for Name: IndustryCollaboration; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."IndustryCollaboration" (id, "facultyId", title, "companyName", place, duration, outcomes, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: InfrastructureAsset; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."InfrastructureAsset" (id, name, type, building, floor, capacity, department, status, remarks, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: LabAssignment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."LabAssignment" (id, "labId", "facultyId", "nameText", role, "createdAt") FROM stdin;
1cdf9dfc-37bb-424a-ae5c-5089cba78243	a64d2080-a5c6-46d7-9a2f-781a2f93fd0f	40fef06d-379a-420f-89ac-d636cb178880	\N	INCHARGE	2026-09-23 12:12:40.17
679e5d61-7960-4f82-a42f-78b18fcc697d	a64d2080-a5c6-46d7-9a2f-781a2f93fd0f	d565c83c-d8f8-4aae-9b6c-411021a30834	\N	SUPPORT	2026-09-23 12:12:40.175
71a322f1-5119-4206-9b11-e9af5be3bd1e	a64d2080-a5c6-46d7-9a2f-781a2f93fd0f	18acf18b-64d2-46d1-b804-26344fc36dcb	\N	SUPPORT	2026-09-23 12:12:40.176
e8c113f6-2852-4269-9b76-71ea12d74d40	c6cebcd2-4e2c-4e6e-acdf-394f62c97908	aeb3ef86-e9a8-4b84-9594-3cd870946c46	\N	INCHARGE	2026-09-23 12:12:40.177
4ec1f929-7f1c-4d92-bf11-b2db79c06a89	c6cebcd2-4e2c-4e6e-acdf-394f62c97908	3f95e63e-36d5-4dbc-96cc-f936ff9ac9ae	\N	SUPPORT	2026-09-23 12:12:40.179
bd87f9fd-5482-4c56-95d2-840ac52b7e1e	c6cebcd2-4e2c-4e6e-acdf-394f62c97908	18acf18b-64d2-46d1-b804-26344fc36dcb	\N	SUPPORT	2026-09-23 12:12:40.18
43e14e69-9c18-40a4-925a-946c05fd4d96	50948f17-a093-4335-9f95-624738291ff5	0c1bfa52-cd60-4fa6-a1c7-0ec4080ec5b6	\N	INCHARGE	2026-09-23 12:12:40.181
8dac23ed-243c-4971-8f60-148898c39b0f	50948f17-a093-4335-9f95-624738291ff5	dabc9fb3-4fdf-49a0-94b3-b587fcb66cc6	\N	SUPPORT	2026-09-23 12:12:40.181
7e8d7374-b89b-4570-b17f-e5a4b25491d7	50948f17-a093-4335-9f95-624738291ff5	3245dfe7-2615-4d38-80c6-3e3ab070c4fb	\N	SUPPORT	2026-09-23 12:12:40.182
4a3886db-b39b-4ed4-affa-570869272049	04d28861-f7a0-438f-b13f-d80d7503fe72	0c1bfa52-cd60-4fa6-a1c7-0ec4080ec5b6	\N	INCHARGE	2026-09-23 12:12:40.183
27e7883f-9812-4853-8f8c-50f07da64a36	04d28861-f7a0-438f-b13f-d80d7503fe72	ecfd7218-11af-44e1-956a-1b9e582a764e	\N	SUPPORT	2026-09-23 12:12:40.184
eb41117c-ff3f-4218-a465-d8f11d48b4f5	04d28861-f7a0-438f-b13f-d80d7503fe72	3245dfe7-2615-4d38-80c6-3e3ab070c4fb	\N	SUPPORT	2026-09-23 12:12:40.185
37f706ff-7a1e-4891-9ab7-e59f4ef5e005	45f41d1e-fad9-455b-a8f8-a5e44bb7b302	4ed4d51f-5ac6-4c8f-a865-2fca11df1c30	\N	INCHARGE	2026-09-23 12:12:40.187
3fec4f72-7d34-4396-845e-20e94280f519	45f41d1e-fad9-455b-a8f8-a5e44bb7b302	15da164b-65ea-4d6c-897a-b8d63d7ee07f	\N	SUPPORT	2026-09-23 12:12:40.188
0fed58df-d3ad-4b91-a28e-d5fbb2b6f687	a5029467-6313-4410-9d67-e3564ca85008	a3beb569-3f5c-4e6a-a091-927fca8a5a3d	\N	INCHARGE	2026-09-23 12:12:40.189
faf35826-cac6-4760-b933-4720860552b2	a5029467-6313-4410-9d67-e3564ca85008	f95bdf56-3403-4a30-8003-38e6421aa4b2	\N	SUPPORT	2026-09-23 12:12:40.19
7a58aa17-efd4-4a33-8473-d085cbf54753	a5029467-6313-4410-9d67-e3564ca85008	3245dfe7-2615-4d38-80c6-3e3ab070c4fb	\N	SUPPORT	2026-09-23 12:12:40.19
25a3e58f-d2ff-4a9a-9e74-fb987a4cc8ba	03376728-fec5-4a47-bf3b-c6e79ea22250	34d42ab6-cb6b-478a-8c1c-50b1295c7e5a	\N	INCHARGE	2026-09-23 12:12:40.191
9cda474d-f18a-4920-babf-744dbf259a9b	03376728-fec5-4a47-bf3b-c6e79ea22250	d565c83c-d8f8-4aae-9b6c-411021a30834	\N	SUPPORT	2026-09-23 12:12:40.192
854f8244-3df5-4280-85e3-4eaadf8e3755	03376728-fec5-4a47-bf3b-c6e79ea22250	18acf18b-64d2-46d1-b804-26344fc36dcb	\N	SUPPORT	2026-09-23 12:12:40.192
3b06b9d8-c712-468a-9e39-f47b68e09abb	658b6a63-67d8-4096-8e9d-45eaed236f45	f95bdf56-3403-4a30-8003-38e6421aa4b2	\N	INCHARGE	2026-09-23 12:12:40.193
3b0602aa-677a-44d4-8e02-a8d38dbca361	658b6a63-67d8-4096-8e9d-45eaed236f45	b66a74f0-1943-4bb4-b8f8-e5fd0cad4a5e	\N	SUPPORT	2026-09-23 12:12:40.194
0720d0d0-acf9-468f-9fca-31b5efae5288	2c0d03df-c314-4317-88f7-c592eba91c28	34d42ab6-cb6b-478a-8c1c-50b1295c7e5a	\N	INCHARGE	2026-09-23 12:12:40.195
09b8ab4d-415f-40e8-9666-ba6602d50a27	2c0d03df-c314-4317-88f7-c592eba91c28	659695ab-cc5a-429c-9445-2cbca688b26a	\N	SUPPORT	2026-09-23 12:12:40.195
030bd832-da2a-4817-b462-1bde488fee24	c215a13a-a153-432c-aba2-6bfb090d711a	b4b793cc-d4a0-496e-962f-217c44871972	\N	INCHARGE	2026-09-23 12:12:40.196
e053f2ec-b7b3-4923-b119-e116dce70503	c215a13a-a153-432c-aba2-6bfb090d711a	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	\N	SUPPORT	2026-09-23 12:12:40.197
02e95a6f-aa74-4652-b6ac-23ddeb3c8a6d	9f57d3c0-9067-46c0-a0e5-49f62ecffa61	e9e74f9a-00ab-499a-8ab0-e42918b07283	\N	INCHARGE	2026-09-23 12:12:40.198
50e579d3-1152-48c3-a6bc-5b940bc51447	9f57d3c0-9067-46c0-a0e5-49f62ecffa61	96382769-a79c-48cb-9fa8-a4e1ffc108d7	\N	SUPPORT	2026-09-23 12:12:40.199
99fcfa18-1296-461e-ac72-7eddc0de15fe	9f57d3c0-9067-46c0-a0e5-49f62ecffa61	fa30b2f6-6258-42c9-b981-fc456de5de5c	\N	SUPPORT	2026-09-23 12:12:40.199
79a62f06-5290-41c6-a315-603356d4746d	40b88797-a7c6-4527-9922-a8662d961453	e9e74f9a-00ab-499a-8ab0-e42918b07283	\N	INCHARGE	2026-09-23 12:12:40.2
55e8648f-a3d4-4543-86ef-8d008b37c09a	40b88797-a7c6-4527-9922-a8662d961453	96382769-a79c-48cb-9fa8-a4e1ffc108d7	\N	SUPPORT	2026-09-23 12:12:40.201
9b0574b6-7741-44f2-899d-33d2ce164fd2	40b88797-a7c6-4527-9922-a8662d961453	b66a74f0-1943-4bb4-b8f8-e5fd0cad4a5e	\N	SUPPORT	2026-09-23 12:12:40.201
3f9d1e97-b2dc-4cf9-8eb6-ed965bfe7644	2147a1d3-2467-44a2-a71c-30879e0cd07e	d5d868f9-5b66-4abf-bdde-fb47f99acd7b	\N	INCHARGE	2026-09-23 12:12:40.203
fdf76235-cbf8-4430-9fd8-0adfd38ce45b	2147a1d3-2467-44a2-a71c-30879e0cd07e	bdf6d9c7-4105-4893-958a-c11d7e568cb4	\N	SUPPORT	2026-09-23 12:12:40.204
01260ecd-ec3c-4555-ab27-19e0b9429dfb	7fc44fd1-d705-4a0f-97a5-46e016a2c375	28fb61d2-e4e9-4359-9404-c4f4d2ea4f03	\N	INCHARGE	2026-09-23 12:12:40.205
408dbebd-28b6-49d4-a9c9-112678c4bcc7	7fc44fd1-d705-4a0f-97a5-46e016a2c375	126d571b-1039-42a1-9292-b438cb816a03	\N	SUPPORT	2026-09-23 12:12:40.206
f8d3e8fe-f99e-44eb-acbf-cbd2edd6d5ac	7fc44fd1-d705-4a0f-97a5-46e016a2c375	b66a74f0-1943-4bb4-b8f8-e5fd0cad4a5e	\N	SUPPORT	2026-09-23 12:12:40.207
8cdb1849-ed45-4571-953f-788d10d350b3	752087d2-9a86-4bc8-a15d-ce04ffb2468a	89ac00c5-b5c4-4546-9cad-b108dc25f1e2	\N	INCHARGE	2026-09-23 12:12:40.208
1748296d-6985-4490-96d7-3f9e7c23cd1c	752087d2-9a86-4bc8-a15d-ce04ffb2468a	f07c9cd7-d933-4222-ad46-5f36c478b789	\N	SUPPORT	2026-09-23 12:12:40.209
40f8e0a2-3b57-4b06-8b42-4625d78bf84d	752087d2-9a86-4bc8-a15d-ce04ffb2468a	fa30b2f6-6258-42c9-b981-fc456de5de5c	\N	SUPPORT	2026-09-23 12:12:40.209
5e13887e-d023-4a56-a45d-f8f669aa9adf	e62b2027-381b-4cef-b112-6d84524a5266	2fbe3700-374c-4a16-8393-3600b241fab1	\N	INCHARGE	2026-09-23 12:12:40.21
64b77882-59cf-43aa-9146-b3091d51822b	e62b2027-381b-4cef-b112-6d84524a5266	21038d41-7989-483f-b0c1-f90f9934a1f0	\N	SUPPORT	2026-09-23 12:12:40.211
376f7131-f0f3-4d9d-9e3d-8fa50c576826	e62b2027-381b-4cef-b112-6d84524a5266	b66a74f0-1943-4bb4-b8f8-e5fd0cad4a5e	\N	SUPPORT	2026-09-23 12:12:40.211
9fefd015-acbe-4f07-9ff3-a5295bb950e9	da9abb8d-d943-48bb-a581-cc21dd4d89d8	d5d868f9-5b66-4abf-bdde-fb47f99acd7b	\N	INCHARGE	2026-09-23 12:12:40.212
da25f7fe-8370-4b6e-9dae-a79570224e02	da9abb8d-d943-48bb-a581-cc21dd4d89d8	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	\N	SUPPORT	2026-09-23 12:12:40.213
5406fe5b-c463-48fd-ac15-ae3ce85ada68	da9abb8d-d943-48bb-a581-cc21dd4d89d8	fa30b2f6-6258-42c9-b981-fc456de5de5c	\N	SUPPORT	2026-09-23 12:12:40.213
fb33a9a0-9fde-4dd9-b663-4bd1185e9f9f	2492beee-07d9-4b97-b289-1df98eb7da7a	e9e74f9a-00ab-499a-8ab0-e42918b07283	\N	INCHARGE	2026-09-23 12:12:40.214
658e09de-7a53-491f-ab5f-5a8ba413d74d	2492beee-07d9-4b97-b289-1df98eb7da7a	ca2ab794-fd56-4560-b898-090b8b086a99	\N	SUPPORT	2026-09-23 12:12:40.215
\.


--
-- Data for Name: LabEquipment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."LabEquipment" (id, "labId", name, category, quantity, status, "purchaseDate", remarks, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Laboratory; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Laboratory" (id, name, department, link, "createdAt", "updatedAt") FROM stdin;
a64d2080-a5c6-46d7-9a2f-781a2f93fd0f	Danfoss RAC Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.168	2026-09-23 12:12:40.168
c6cebcd2-4e2c-4e6e-acdf-394f62c97908	Heat Transfer Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.177	2026-09-23 12:12:40.177
50948f17-a093-4335-9f95-624738291ff5	IC Engine & Fuel Testing Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.18	2026-09-23 12:12:40.18
04d28861-f7a0-438f-b13f-d80d7503fe72	Fiat Electric Vehicle CoE	Mechanical Engineering	\N	2026-09-23 12:12:40.182	2026-09-23 12:12:40.182
45f41d1e-fad9-455b-a8f8-a5e44bb7b302	DOL & Additive Manufacturing Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.186	2026-09-23 12:12:40.186
a5029467-6313-4410-9d67-e3564ca85008	Drawing Hall	Mechanical Engineering	\N	2026-09-23 12:12:40.189	2026-09-23 12:12:40.189
03376728-fec5-4a47-bf3b-c6e79ea22250	Eaton Fluid Power & Machines Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.191	2026-09-23 12:12:40.191
658b6a63-67d8-4096-8e9d-45eaed236f45	TOM-DOM Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.193	2026-09-23 12:12:40.193
2c0d03df-c314-4317-88f7-c592eba91c28	Amphenol Computational Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.194	2026-09-23 12:12:40.194
c215a13a-a153-432c-aba2-6bfb090d711a	Robotics Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.196	2026-09-23 12:12:40.196
9f57d3c0-9067-46c0-a0e5-49f62ecffa61	House of Club	Mechanical Engineering	\N	2026-09-23 12:12:40.198	2026-09-23 12:12:40.198
40b88797-a7c6-4527-9922-a8662d961453	Micro System Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.2	2026-09-23 12:12:40.2
2147a1d3-2467-44a2-a71c-30879e0cd07e	Renewable Energy Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.202	2026-09-23 12:12:40.202
7fc44fd1-d705-4a0f-97a5-46e016a2c375	Vibration & Acoustic Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.204	2026-09-23 12:12:40.204
752087d2-9a86-4bc8-a15d-ce04ffb2468a	Forb Marshall Steam Technology Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.208	2026-09-23 12:12:40.208
e62b2027-381b-4cef-b112-6d84524a5266	Stress Analysis Laboratory	Mechanical Engineering	\N	2026-09-23 12:12:40.21	2026-09-23 12:12:40.21
da9abb8d-d943-48bb-a581-cc21dd4d89d8	Siemens Smart Factory	Mechanical Engineering	\N	2026-09-23 12:12:40.212	2026-09-23 12:12:40.212
2492beee-07d9-4b97-b289-1df98eb7da7a	AR/VR Lab	Mechanical Engineering	\N	2026-09-23 12:12:40.214	2026-09-23 12:12:40.214
\.


--
-- Data for Name: LessonPlanEntry; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."LessonPlanEntry" (id, "courseId", "unitTopic", "courseOutcomeId", "plannedDate", "actualDate", remarks, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: MaintenanceRequest; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."MaintenanceRequest" (id, "equipmentId", "reportedById", "reportedByStudentId", issue, status, "reportedAt", "resolvedAt", "resolutionNotes", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Membership; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Membership" (id, "facultyId", "societyName", "membershipId", type, grade, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: MoocRecord; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."MoocRecord" (id, "facultyId", type, "courseName", platform, "offeredBy", "gradeObtained", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Patent; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Patent" (id, "facultyId", "applicationNo", "academicYear", "createdAt", "currentStatus", department, details, "facultyPI", "fileDate", "grantedDate", "grantedReference", "patentAgency", "patentNo", "patentTitle", "patentType", "publishedDate", "publishedReference", "refLink", "registrationType", "updatedAt") FROM stdin;
\.


--
-- Data for Name: PoSurveyConfig; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."PoSurveyConfig" (id, department, "academicYear", scale, "alumniWeight", "employerWeight", "graduateWeight", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: PoSurveyResponse; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."PoSurveyResponse" (id, department, "academicYear", "surveyType", "respondentName", ratings, "submittedAt") FROM stdin;
\.


--
-- Data for Name: Portfolio; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Portfolio" (id, "academicYear", department, category, name, responsibilities, link, "createdAt", "updatedAt") FROM stdin;
9b74b311-10b0-4fe8-9f2a-ec52f4190cee	2026-27	Mechanical Engineering	ACADEMIC	Timetable & Academic Calendar	Coordinate with all divisions, finalize and publish timetables.	\N	2026-09-23 12:12:40.054	2026-09-23 12:12:40.054
1727bdc7-75b4-476c-bb38-26ace3c26c30	2026-27	Mechanical Engineering	ACADEMIC	Curriculum & Syllabus Revision	Syllabus upgradation to align with educational goals, industry trends.	\N	2026-09-23 12:12:40.062	2026-09-23 12:12:40.062
226604c7-8538-4c28-8b3d-aa761497af4b	2026-27	Mechanical Engineering	ACADEMIC	NBA Accredation	\N	\N	2026-09-23 12:12:40.067	2026-09-23 12:12:40.067
b97df9fc-0b24-4124-b701-121083335739	2026-27	Mechanical Engineering	ACADEMIC	IQAC - NIRF, AICTE, Quarterly Report, Annual Report	Prepare SAR, maintain records, coordinate with institute level NAAC/NBA/AICTE tasks.	\N	2026-09-23 12:12:40.072	2026-09-23 12:12:40.072
d4747b57-5c0d-4fc4-b4c0-79d41afca991	2026-27	Mechanical Engineering	ACADEMIC	Academic Audit	Conduct internal & external academic audit, prepare audit reports, ensure corrective actions.	\N	2026-09-23 12:12:40.076	2026-09-23 12:12:40.076
1f9e659d-c11b-4bea-9bde-bc5af3e084ac	2026-27	Mechanical Engineering	ACADEMIC	Department Controller of Exam	Manage exam schedules, ensure smooth conduction of internal assessments, paper moderation.	\N	2026-09-23 12:12:40.079	2026-09-23 12:12:40.079
e0bc3693-abd8-4b52-9440-49dab77d0076	2026-27	Mechanical Engineering	ACADEMIC	UG Project Coordinator	Allocate project guides, monitor progress, organize presentations and evaluations.	\N	2026-09-23 12:12:40.081	2026-09-23 12:12:40.081
ddb78b13-696f-4dab-8936-ef60dac3ddd6	2026-27	Mechanical Engineering	ACADEMIC	Expert Lecture & Coteaching	Plan guest lectures, coordinate co-teaching programs, maintain records.	\N	2026-09-23 12:12:40.086	2026-09-23 12:12:40.086
d9246ab1-2c41-4f3b-9e71-6aa3d91713de	2026-27	Mechanical Engineering	ACADEMIC	OBE-CO-PO Attainment Coordinator	Map course outcomes, evaluate PO attainment, submit analysis reports.	\N	2026-09-23 12:12:40.09	2026-09-23 12:12:40.09
71dc5ac0-ab53-452e-9232-74cf65fce157	2026-27	Mechanical Engineering	ACADEMIC	MIS Admin	Update faculty/students data on MIS, assist in data reporting.	\N	2026-09-23 12:12:40.092	2026-09-23 12:12:40.092
63f361ef-6d43-4109-8c96-102ac69acc3b	2026-27	Mechanical Engineering	ACADEMIC	Visiting Faculty, POP	Identify and invite Professors of Practice, finalize teaching assignments.	\N	2026-09-23 12:12:40.095	2026-09-23 12:12:40.095
1641ea3e-02f9-47e7-ac1d-d18a23624971	2026-27	Mechanical Engineering	ACADEMIC	Classroom Facility Management	Ensure cleanliness, availability of AV aids, chalks, furniture maintenance.	\N	2026-09-23 12:12:40.096	2026-09-23 12:12:40.096
5cc84400-8bd5-4a1d-9684-1fbcd659a7a5	2026-27	Mechanical Engineering	ADMINISTRATIVE	Attendance Record Coordinator	Monitor student attendance, generate monthly reports, coordinate with advisors.	\N	2026-09-23 12:12:40.099	2026-09-23 12:12:40.099
382e8718-2a55-4b97-aaa0-672e5560804c	2026-27	Mechanical Engineering	ADMINISTRATIVE	Purchase	Evaluate and process purchase needs, maintain asset register, recommend write-off.	\N	2026-09-23 12:12:40.103	2026-09-23 12:12:40.103
f6cf6819-b1c0-4fa6-be73-3983b7b553fc	2026-27	Mechanical Engineering	ADMINISTRATIVE	Writeoff Committee	\N	\N	2026-09-23 12:12:40.11	2026-09-23 12:12:40.11
da16a074-e163-4dc9-bfcc-c9e40764f351	2026-27	Mechanical Engineering	ADMINISTRATIVE	Website	Update departmental website regularly, upload event news and achievements.	\N	2026-09-23 12:12:40.113	2026-09-23 12:12:40.113
08c59900-cbee-42b8-b746-0bccfdb8b4ac	2026-27	Mechanical Engineering	ADMINISTRATIVE	Recording Studio	Manage e-content recording, studio schedule, upload lectures.	\N	2026-09-23 12:12:40.114	2026-09-23 12:12:40.114
fe41dea0-89a5-47a0-ad2e-cb960d0f098e	2026-27	Mechanical Engineering	ADMINISTRATIVE	Alumni Relations	Maintain an alumni database, coordinate alumni meets, gather feedback.	\N	2026-09-23 12:12:40.119	2026-09-23 12:12:40.119
d97f0a62-98be-4a3c-96d7-221bc23254cc	2026-27	Mechanical Engineering	ADMINISTRATIVE	Central Library Member & Department Library Incharge	Update book requirements, coordinate with the central library, and maintain the library.	\N	2026-09-23 12:12:40.131	2026-09-23 12:12:40.131
963d95c8-0889-459c-8c23-671625a94fa1	2026-27	Mechanical Engineering	ADMINISTRATIVE	Civil, Electric Works and Maintenance	Coordinate repair/maintenance of labs and classrooms.	\N	2026-09-23 12:12:40.132	2026-09-23 12:12:40.132
4d5197e7-c558-42d8-a94d-6953d4698816	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	Placement and Internship Coordinator (Dept TPO)	Coordinate with the central TPO, schedule placement drives, maintain internship data.	\N	2026-09-23 12:12:40.134	2026-09-23 12:12:40.134
a98c793d-2a87-48ae-a6a4-5d750fbd3262	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	Student Activity Cell (SAE, ISHRAE, etc.)	Guide student chapters (SAE, ISHRAE), oversee events, approve budgets.	\N	2026-09-23 12:12:40.137	2026-09-23 12:12:40.137
931b6a2b-3238-4e67-9950-413d64ecbfb4	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	Students Scholarships & Earn Learn Schemes	Guide students on scholarship application, process Earn and Learn enrollments.	\N	2026-09-23 12:12:40.14	2026-09-23 12:12:40.14
a6332a53-1e30-439c-92c1-170480903128	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	Social Internship Coordinator	Finalize internship agencies, ensure evaluation and reports.	\N	2026-09-23 12:12:40.142	2026-09-23 12:12:40.142
3d80a98f-bc0d-4c12-b830-843f41916c89	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	Students Achievements and Higher Studies	Track and showcase student achievements and higher studies admissions.	\N	2026-09-23 12:12:40.144	2026-09-23 12:12:40.144
03a4f774-06fc-4a03-a6aa-835a73a7bdbd	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	Industrial Visit Coordinator, Industry-Institute Interaction	Plan and execute industrial visits, get permissions, establish MoUs, arrange industry talks, industry person collaboration.	\N	2026-09-23 12:12:40.145	2026-09-23 12:12:40.145
a0f2ba60-19f1-4d79-b96a-6f2695ba0a4a	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	MOOCs NPTEL Coordinator	Promote course enrollment, monitor progress and certification & record keeping.	\N	2026-09-23 12:12:40.147	2026-09-23 12:12:40.147
bd82d828-f286-470d-8716-a00c7e1658d0	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	Special Case Registration Coordination	Coordinate with the exam section for special cases like backlog exams.	\N	2026-09-23 12:12:40.149	2026-09-23 12:12:40.149
9406b777-1992-4ccd-979b-b34733e5530e	2026-27	Mechanical Engineering	STUDENT_DEVELOPMENT	BOS	Organize BOS meetings, prepare agendas, share minutes.	\N	2026-09-23 12:12:40.15	2026-09-23 12:12:40.15
c4af6e06-3f68-4774-921a-3f7b87fdd83c	2026-27	Mechanical Engineering	DEPARTMENT_COORDINATOR	PG Coordinator - Thermal Engineering	\N	\N	2026-09-23 12:12:40.151	2026-09-23 12:12:40.151
4e476629-8466-45b6-8071-198cc0d78ee4	2026-27	Mechanical Engineering	DEPARTMENT_COORDINATOR	PG Coordinator - Design Engineering	\N	\N	2026-09-23 12:12:40.153	2026-09-23 12:12:40.153
6de899fe-5811-48aa-a5c8-0dc57f491f74	2026-27	Mechanical Engineering	DEPARTMENT_COORDINATOR	PG Coordinator - Automotive Technology	\N	\N	2026-09-23 12:12:40.156	2026-09-23 12:12:40.156
cd44ff92-b294-4fd5-beb3-00bbaeb9bc57	2026-27	Mechanical Engineering	DEPARTMENT_COORDINATOR	BTech Robotics & AI Coordinator	\N	\N	2026-09-23 12:12:40.159	2026-09-23 12:12:40.159
b8b9064c-05fa-4f94-b2ca-4bec19cdb40a	2026-27	Mechanical Engineering	DEPARTMENT_COORDINATOR	PGD PLM Coordinator	\N	\N	2026-09-23 12:12:40.16	2026-09-23 12:12:40.16
2e070c33-94f0-4c63-a513-be78bdc4983f	2026-27	Mechanical Engineering	DEPARTMENT_COORDINATOR	Dept. Ph.D Coordinator	\N	\N	2026-09-23 12:12:40.163	2026-09-23 12:12:40.163
9f7a0eb0-c7ce-4435-bd29-534b04697f49	2026-27	Mechanical Engineering	DEPARTMENT_COORDINATOR	B.Tech Working Professional Coordinator	\N	\N	2026-09-23 12:12:40.166	2026-09-23 12:12:40.166
\.


--
-- Data for Name: PortfolioAssignment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."PortfolioAssignment" (id, "portfolioId", "facultyId", "nameText", role, "createdAt") FROM stdin;
4ad82b09-8e6c-415f-ab73-259ba58a5485	9b74b311-10b0-4fe8-9f2a-ec52f4190cee	a4fc2b5d-dc1e-4552-a989-6b5d19e2e2be	\N	INCHARGE	2026-09-23 12:12:40.057
2a61602e-1229-48c4-be44-9479ac58e52f	1727bdc7-75b4-476c-bb38-26ace3c26c30	c2d427f8-7b06-4ff3-b8a8-6f4168d06606	\N	INCHARGE	2026-09-23 12:12:40.064
5737422b-6140-46b5-8ebe-d1d9713f0fba	1727bdc7-75b4-476c-bb38-26ace3c26c30	4bf5935f-39c8-457a-9c0d-2aeb243d4476	\N	SUPPORT	2026-09-23 12:12:40.065
2cc87f06-9157-48c4-891f-e07081c9ef07	1727bdc7-75b4-476c-bb38-26ace3c26c30	96382769-a79c-48cb-9fa8-a4e1ffc108d7	\N	SUPPORT	2026-09-23 12:12:40.066
cc962e87-f454-426e-9dc1-805439f3f63c	226604c7-8538-4c28-8b3d-aa761497af4b	0c1bfa52-cd60-4fa6-a1c7-0ec4080ec5b6	\N	INCHARGE	2026-09-23 12:12:40.069
6fa6030a-d93f-4da9-89fa-eb53d02eaa8e	226604c7-8538-4c28-8b3d-aa761497af4b	\N	All Faculty members	SUPPORT	2026-09-23 12:12:40.071
e281b289-f0a3-4ea2-9937-623d837fb11b	b97df9fc-0b24-4124-b701-121083335739	b4b793cc-d4a0-496e-962f-217c44871972	\N	INCHARGE	2026-09-23 12:12:40.074
be631a8e-563e-4a7b-8da9-b18c9e1e20af	b97df9fc-0b24-4124-b701-121083335739	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	\N	SUPPORT	2026-09-23 12:12:40.075
da1513c4-c82b-45bd-be2c-8bf36e2859a2	b97df9fc-0b24-4124-b701-121083335739	07de27e3-97b1-4933-82f2-85b04484a8b7	\N	SUPPORT	2026-09-23 12:12:40.075
a5a6bf81-ae6e-4201-9884-42c17df5dc49	b97df9fc-0b24-4124-b701-121083335739	b522a26d-31f7-417c-b455-7f4b7a41b6ef	\N	SUPPORT	2026-09-23 12:12:40.076
4b0f476d-f77e-4500-9e36-f5c17f263ba5	d4747b57-5c0d-4fc4-b4c0-79d41afca991	aeb3ef86-e9a8-4b84-9594-3cd870946c46	\N	INCHARGE	2026-09-23 12:12:40.078
da26b98e-bafc-4a45-bb6e-e41fde608894	d4747b57-5c0d-4fc4-b4c0-79d41afca991	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	\N	SUPPORT	2026-09-23 12:12:40.079
215bb94c-07d5-4628-9449-ebcf712bf391	1f9e659d-c11b-4bea-9bde-bc5af3e084ac	c2d427f8-7b06-4ff3-b8a8-6f4168d06606	\N	INCHARGE	2026-09-23 12:12:40.08
249dbd3c-a516-4daf-a3ea-735268788c7a	1f9e659d-c11b-4bea-9bde-bc5af3e084ac	4bf5935f-39c8-457a-9c0d-2aeb243d4476	\N	SUPPORT	2026-09-23 12:12:40.08
74a026d6-1085-4eb2-ae0e-a47a7531eb16	1f9e659d-c11b-4bea-9bde-bc5af3e084ac	96382769-a79c-48cb-9fa8-a4e1ffc108d7	\N	SUPPORT	2026-09-23 12:12:40.081
b472a788-bc6a-473b-b582-a98843417ade	e0bc3693-abd8-4b52-9440-49dab77d0076	ca2ab794-fd56-4560-b898-090b8b086a99	\N	INCHARGE	2026-09-23 12:12:40.083
19a4054f-f0e7-4d66-928e-18c346f02ab8	e0bc3693-abd8-4b52-9440-49dab77d0076	5d1a1c12-c6da-471e-b67b-32fbef0359a4	\N	SUPPORT	2026-09-23 12:12:40.085
7275d283-7990-4c0e-a3d2-53f89cb0522d	ddb78b13-696f-4dab-8936-ef60dac3ddd6	6cadd4f8-049f-4770-a761-cbcde2566181	\N	INCHARGE	2026-09-23 12:12:40.088
2c1d7edd-dee6-44f2-b8bb-b61921cff0f2	ddb78b13-696f-4dab-8936-ef60dac3ddd6	f95bdf56-3403-4a30-8003-38e6421aa4b2	\N	SUPPORT	2026-09-23 12:12:40.089
e5cb5a19-e02a-428c-a7de-424fb4b79f85	d9246ab1-2c41-4f3b-9e71-6aa3d91713de	ca2ab794-fd56-4560-b898-090b8b086a99	\N	INCHARGE	2026-09-23 12:12:40.09
84eab36d-257c-4ccb-9e00-93baade39a61	d9246ab1-2c41-4f3b-9e71-6aa3d91713de	b522a26d-31f7-417c-b455-7f4b7a41b6ef	\N	SUPPORT	2026-09-23 12:12:40.091
cf076554-2205-4a8e-a2a3-8d84bc7c8d7d	d9246ab1-2c41-4f3b-9e71-6aa3d91713de	888d8cfa-37e0-4321-b709-d8de316a1f69	\N	SUPPORT	2026-09-23 12:12:40.091
05bdf398-33a4-467c-8dfb-eb932f345de2	71dc5ac0-ab53-452e-9232-74cf65fce157	2fbe3700-374c-4a16-8393-3600b241fab1	\N	INCHARGE	2026-09-23 12:12:40.093
9c48529f-fc76-4788-9c90-fe43dd01aa5e	71dc5ac0-ab53-452e-9232-74cf65fce157	d565c83c-d8f8-4aae-9b6c-411021a30834	\N	SUPPORT	2026-09-23 12:12:40.094
7f601bca-5715-4d57-ad71-1b60058ed954	63f361ef-6d43-4109-8c96-102ac69acc3b	a4fc2b5d-dc1e-4552-a989-6b5d19e2e2be	\N	INCHARGE	2026-09-23 12:12:40.096
8b5ca8fe-ea86-4691-a298-a4c7f4f45522	1641ea3e-02f9-47e7-ac1d-d18a23624971	21038d41-7989-483f-b0c1-f90f9934a1f0	\N	INCHARGE	2026-09-23 12:12:40.098
2fb8fefd-6b5b-40f7-9168-4ae7db1f14d3	1641ea3e-02f9-47e7-ac1d-d18a23624971	659695ab-cc5a-429c-9445-2cbca688b26a	\N	SUPPORT	2026-09-23 12:12:40.098
81f167fe-d70e-464d-818c-712d53a5ab30	5cc84400-8bd5-4a1d-9684-1fbcd659a7a5	56cfa039-01f0-4fc8-a7b1-1d93e2afcbf9	\N	INCHARGE	2026-09-23 12:12:40.1
71ed67b7-006f-4a2d-ace3-b9ec21d13309	5cc84400-8bd5-4a1d-9684-1fbcd659a7a5	dabc9fb3-4fdf-49a0-94b3-b587fcb66cc6	\N	INCHARGE	2026-09-23 12:12:40.101
ce12758e-a7fc-4313-a57d-807d9abb2c25	5cc84400-8bd5-4a1d-9684-1fbcd659a7a5	\N	All Faculty Advisors	SUPPORT	2026-09-23 12:12:40.102
0bab91f5-25eb-4dc0-891a-c9d8238a7ff3	382e8718-2a55-4b97-aaa0-672e5560804c	14c94079-2a54-4f10-b2f4-802016fc1f1b	\N	INCHARGE	2026-09-23 12:12:40.105
b59d0755-0923-4f40-bfed-b270e0bf9d45	382e8718-2a55-4b97-aaa0-672e5560804c	b4b793cc-d4a0-496e-962f-217c44871972	\N	INCHARGE	2026-09-23 12:12:40.106
026702ef-d9ea-41a6-9449-d85ec2a166a9	382e8718-2a55-4b97-aaa0-672e5560804c	34d42ab6-cb6b-478a-8c1c-50b1295c7e5a	\N	INCHARGE	2026-09-23 12:12:40.107
69748d96-8e52-4576-b04f-52b571742f2c	382e8718-2a55-4b97-aaa0-672e5560804c	a3beb569-3f5c-4e6a-a091-927fca8a5a3d	\N	INCHARGE	2026-09-23 12:12:40.109
4a404994-ef2e-4b79-a086-b613700b2ccd	f6cf6819-b1c0-4fa6-be73-3983b7b553fc	14c94079-2a54-4f10-b2f4-802016fc1f1b	\N	INCHARGE	2026-09-23 12:12:40.11
6d87465a-176e-4fda-bbea-82a198cd9ea3	f6cf6819-b1c0-4fa6-be73-3983b7b553fc	89ac00c5-b5c4-4546-9cad-b108dc25f1e2	\N	INCHARGE	2026-09-23 12:12:40.111
0ca5c625-c3b7-4f3a-8f21-48c535f1166a	f6cf6819-b1c0-4fa6-be73-3983b7b553fc	\N	All Lab Assistant	SUPPORT	2026-09-23 12:12:40.112
856764e1-39c7-457a-b165-1c866b4b904b	da16a074-e163-4dc9-bfcc-c9e40764f351	a3beb569-3f5c-4e6a-a091-927fca8a5a3d	\N	INCHARGE	2026-09-23 12:12:40.113
5ccd3ffa-7138-4654-8a08-298019a77c0e	da16a074-e163-4dc9-bfcc-c9e40764f351	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	\N	SUPPORT	2026-09-23 12:12:40.114
cb8aff87-a27c-4521-b274-828c1cb4b36e	08c59900-cbee-42b8-b746-0bccfdb8b4ac	e9e74f9a-00ab-499a-8ab0-e42918b07283	\N	INCHARGE	2026-09-23 12:12:40.116
187b0460-1616-49f9-a35a-f804dcd44fb5	08c59900-cbee-42b8-b746-0bccfdb8b4ac	bdf6d9c7-4105-4893-958a-c11d7e568cb4	\N	SUPPORT	2026-09-23 12:12:40.117
3ba58c30-9565-4a89-9626-3e5575150427	08c59900-cbee-42b8-b746-0bccfdb8b4ac	40fef06d-379a-420f-89ac-d636cb178880	\N	SUPPORT	2026-09-23 12:12:40.118
9a88ecf6-b715-4218-b5f5-909c1a11892a	fe41dea0-89a5-47a0-ad2e-cb960d0f098e	e9e74f9a-00ab-499a-8ab0-e42918b07283	\N	INCHARGE	2026-09-23 12:12:40.12
13df6a8a-105b-4ebe-9b88-e421f9c7ae36	fe41dea0-89a5-47a0-ad2e-cb960d0f098e	4ed4d51f-5ac6-4c8f-a865-2fca11df1c30	\N	INCHARGE	2026-09-23 12:12:40.122
b1e248da-0c64-485d-8552-608e6a0f8fb2	d97f0a62-98be-4a3c-96d7-221bc23254cc	ca2ab794-fd56-4560-b898-090b8b086a99	\N	INCHARGE	2026-09-23 12:12:40.131
32fc0ce4-e370-4cdd-bb85-60582d717a15	963d95c8-0889-459c-8c23-671625a94fa1	21038d41-7989-483f-b0c1-f90f9934a1f0	\N	INCHARGE	2026-09-23 12:12:40.133
7ab7a647-1167-4218-8eb8-042f06d19145	963d95c8-0889-459c-8c23-671625a94fa1	96382769-a79c-48cb-9fa8-a4e1ffc108d7	\N	SUPPORT	2026-09-23 12:12:40.133
dfe4333d-166c-406c-9c0c-ce1900afa665	4d5197e7-c558-42d8-a94d-6953d4698816	89ac00c5-b5c4-4546-9cad-b108dc25f1e2	\N	INCHARGE	2026-09-23 12:12:40.134
8c21ac34-8c6e-424f-87ad-acc5b4c0b7e1	4d5197e7-c558-42d8-a94d-6953d4698816	f07c9cd7-d933-4222-ad46-5f36c478b789	\N	SUPPORT	2026-09-23 12:12:40.135
ef88ae82-36a4-4f03-beab-2676fadf1de3	4d5197e7-c558-42d8-a94d-6953d4698816	dabc9fb3-4fdf-49a0-94b3-b587fcb66cc6	\N	SUPPORT	2026-09-23 12:12:40.136
f3881e9d-019c-4a29-8a77-82049258f774	a98c793d-2a87-48ae-a6a4-5d750fbd3262	40fef06d-379a-420f-89ac-d636cb178880	\N	INCHARGE	2026-09-23 12:12:40.137
c79d118d-08aa-4ab4-8fc9-935ae0a28a86	a98c793d-2a87-48ae-a6a4-5d750fbd3262	96382769-a79c-48cb-9fa8-a4e1ffc108d7	\N	SUPPORT	2026-09-23 12:12:40.138
386777b0-508a-40f2-979f-5881b7cd964a	a98c793d-2a87-48ae-a6a4-5d750fbd3262	659695ab-cc5a-429c-9445-2cbca688b26a	\N	SUPPORT	2026-09-23 12:12:40.139
6d8f11b9-6820-47a8-9034-28e2b5ab5b86	931b6a2b-3238-4e67-9950-413d64ecbfb4	56cfa039-01f0-4fc8-a7b1-1d93e2afcbf9	\N	INCHARGE	2026-09-23 12:12:40.141
b6b3cb2c-dc2e-46cd-9945-7a0cc0f9b375	931b6a2b-3238-4e67-9950-413d64ecbfb4	\N	All Faculty Advisors	SUPPORT	2026-09-23 12:12:40.142
ae60989e-ed56-4d5e-b820-43eb8c11524c	a6332a53-1e30-439c-92c1-170480903128	56cfa039-01f0-4fc8-a7b1-1d93e2afcbf9	\N	INCHARGE	2026-09-23 12:12:40.143
8f63031b-6b5d-45bb-8088-b61c4c4b0abb	a6332a53-1e30-439c-92c1-170480903128	5d1a1c12-c6da-471e-b67b-32fbef0359a4	\N	SUPPORT	2026-09-23 12:12:40.143
1b67e6ff-341b-4b3d-8a90-3fd38cc0b70f	3d80a98f-bc0d-4c12-b830-843f41916c89	d565c83c-d8f8-4aae-9b6c-411021a30834	\N	INCHARGE	2026-09-23 12:12:40.144
14e7d44d-aad8-4212-950c-b4ec84e9581e	3d80a98f-bc0d-4c12-b830-843f41916c89	40fef06d-379a-420f-89ac-d636cb178880	\N	SUPPORT	2026-09-23 12:12:40.145
9295f35a-0c59-41f1-968b-80b850a9f080	03a4f774-06fc-4a03-a6aa-835a73a7bdbd	dabc9fb3-4fdf-49a0-94b3-b587fcb66cc6	\N	INCHARGE	2026-09-23 12:12:40.146
d0e1d6c3-1ba2-4c4c-87bc-436020a301a9	03a4f774-06fc-4a03-a6aa-835a73a7bdbd	bdf6d9c7-4105-4893-958a-c11d7e568cb4	\N	INCHARGE	2026-09-23 12:12:40.146
6147f865-df3c-49ce-b08e-fa8d2d58d091	a0f2ba60-19f1-4d79-b96a-6f2695ba0a4a	6cadd4f8-049f-4770-a761-cbcde2566181	\N	INCHARGE	2026-09-23 12:12:40.147
39e89944-d9db-4b87-af3c-68352c46e10b	a0f2ba60-19f1-4d79-b96a-6f2695ba0a4a	2655d9db-f3b1-4ac6-9370-d7533a61b95d	\N	SUPPORT	2026-09-23 12:12:40.148
032bd129-77fa-444e-b694-395f063a272d	bd82d828-f286-470d-8716-a00c7e1658d0	a4fc2b5d-dc1e-4552-a989-6b5d19e2e2be	\N	INCHARGE	2026-09-23 12:12:40.149
c766ada7-e640-40f1-a19d-4771f01cf4f7	9406b777-1992-4ccd-979b-b34733e5530e	4ed4d51f-5ac6-4c8f-a865-2fca11df1c30	\N	INCHARGE	2026-09-23 12:12:40.15
4c5d314f-f53f-4409-8e39-fcaabed7d32b	9406b777-1992-4ccd-979b-b34733e5530e	f07c9cd7-d933-4222-ad46-5f36c478b789	\N	SUPPORT	2026-09-23 12:12:40.151
aa825cc3-54a3-4447-8b9f-2b7dd9e324b1	c4af6e06-3f68-4774-921a-3f7b87fdd83c	aeb3ef86-e9a8-4b84-9594-3cd870946c46	\N	INCHARGE	2026-09-23 12:12:40.152
369801ce-879b-47a4-9a10-0e1ef68f1f17	c4af6e06-3f68-4774-921a-3f7b87fdd83c	3245dfe7-2615-4d38-80c6-3e3ab070c4fb	\N	SUPPORT	2026-09-23 12:12:40.152
5f209584-d3fd-45ed-a79c-fae115604ff2	4e476629-8466-45b6-8071-198cc0d78ee4	b4b793cc-d4a0-496e-962f-217c44871972	\N	INCHARGE	2026-09-23 12:12:40.154
3213f4a0-1b52-4ac8-92e7-ac3ecc28c00d	4e476629-8466-45b6-8071-198cc0d78ee4	3245dfe7-2615-4d38-80c6-3e3ab070c4fb	\N	SUPPORT	2026-09-23 12:12:40.155
a217ddfa-9e2d-444b-ba35-cc5c1c36336a	6de899fe-5811-48aa-a5c8-0dc57f491f74	34d42ab6-cb6b-478a-8c1c-50b1295c7e5a	\N	INCHARGE	2026-09-23 12:12:40.156
96f10f05-3f30-4ad4-bde7-c258e789ca77	6de899fe-5811-48aa-a5c8-0dc57f491f74	2fbe3700-374c-4a16-8393-3600b241fab1	\N	SUPPORT	2026-09-23 12:12:40.157
b7d0451a-4e6f-4afe-a89d-e8800b8c2054	6de899fe-5811-48aa-a5c8-0dc57f491f74	18acf18b-64d2-46d1-b804-26344fc36dcb	\N	SUPPORT	2026-09-23 12:12:40.157
4d878c8a-2faa-4543-b575-7d8bf40abbf7	cd44ff92-b294-4fd5-beb3-00bbaeb9bc57	b4b793cc-d4a0-496e-962f-217c44871972	\N	INCHARGE	2026-09-23 12:12:40.159
8f15b440-be5a-4a3c-932e-ef317afa7b80	cd44ff92-b294-4fd5-beb3-00bbaeb9bc57	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	\N	SUPPORT	2026-09-23 12:12:40.16
8cdd6e67-5f79-4bd3-a2e1-40257201791b	b8b9064c-05fa-4f94-b2ca-4bec19cdb40a	d5d868f9-5b66-4abf-bdde-fb47f99acd7b	\N	INCHARGE	2026-09-23 12:12:40.162
f539c0e7-5600-4859-a7bf-6de058f87478	b8b9064c-05fa-4f94-b2ca-4bec19cdb40a	4bf5935f-39c8-457a-9c0d-2aeb243d4476	\N	SUPPORT	2026-09-23 12:12:40.163
d72002f3-9df2-47c3-9a40-d2fb5dc25adc	2e070c33-94f0-4c63-a513-be78bdc4983f	28fb61d2-e4e9-4359-9404-c4f4d2ea4f03	\N	INCHARGE	2026-09-23 12:12:40.165
fe215569-60b0-4984-8873-e3ce1621b6b7	2e070c33-94f0-4c63-a513-be78bdc4983f	d565c83c-d8f8-4aae-9b6c-411021a30834	\N	SUPPORT	2026-09-23 12:12:40.165
079ccc44-d473-4db3-a0b8-35b10a025856	9f7a0eb0-c7ce-4435-bd29-534b04697f49	2fbe3700-374c-4a16-8393-3600b241fab1	\N	INCHARGE	2026-09-23 12:12:40.166
fdbf1bd7-f5b8-41a0-b3cc-e2d7eb90479e	9f7a0eb0-c7ce-4435-bd29-534b04697f49	5d1a1c12-c6da-471e-b67b-32fbef0359a4	\N	SUPPORT	2026-09-23 12:12:40.167
\.


--
-- Data for Name: ProgramEducationalObjective; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ProgramEducationalObjective" (id, "peoId", description, department, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ProgramOutcome; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ProgramOutcome" (id, "poId", description, type, department, "createdAt", "updatedAt") FROM stdin;
53307dca-0e80-4bc3-a161-81d60a1fc8c9	PO1	Engineering knowledge: Apply the knowledge of mathematics, science, engineering fundamentals, and an engineering specialization to the solution of complex engineering problems.	PO	\N	2026-09-23 12:12:40.396	2026-09-23 12:12:40.396
74efc319-2f38-40b2-8b41-86fed59ff603	PO2	Problem analysis: Identify, formulate, review research literature, and analyze complex engineering problems reaching substantiated conclusions using first principles of mathematics, natural sciences, and engineering sciences.	PO	\N	2026-09-23 12:12:40.399	2026-09-23 12:12:40.399
3f7c3a84-90a3-418f-ba74-9dba3071c6c7	PO3	Design/development of solutions: Design solutions for complex engineering problems and design system components or processes that meet the specified needs with appropriate consideration for public health and safety, and cultural, societal, and environmental considerations.	PO	\N	2026-09-23 12:12:40.4	2026-09-23 12:12:40.4
8b694acd-9c04-4e35-909e-b5a0f9930b79	PO4	Conduct investigations of complex problems: Use research-based knowledge and research methods including design of experiments, analysis and interpretation of data, and synthesis of the information to provide valid conclusions.	PO	\N	2026-09-23 12:12:40.401	2026-09-23 12:12:40.401
c7d31bab-414e-4212-9bb1-834928e30d0a	PO5	Modern tool usage: Create, select, and apply appropriate techniques, resources, and modern engineering and IT tools including prediction and modeling to complex engineering activities with an understanding of the limitations.	PO	\N	2026-09-23 12:12:40.403	2026-09-23 12:12:40.403
32a060dd-5be4-4f88-b13b-30ae8fdc7492	PO6	The engineer and society: Apply reasoning informed by the contextual knowledge to assess societal, health, safety, legal, and cultural issues and the consequent responsibilities relevant to the professional engineering practice.	PO	\N	2026-09-23 12:12:40.405	2026-09-23 12:12:40.405
bde74218-01d0-4ed5-8e92-1f515ab4b0ae	PO7	Environment and sustainability: Understand the impact of the professional engineering solutions in societal and environmental contexts, and demonstrate the knowledge of, and need for sustainable development.	PO	\N	2026-09-23 12:12:40.406	2026-09-23 12:12:40.406
5368f3dc-77fa-4335-89a7-057e90c0398d	PO8	Ethics: Apply ethical principles and commit to professional ethics and responsibilities and norms of the engineering practice.	PO	\N	2026-09-23 12:12:40.407	2026-09-23 12:12:40.407
a6ddc6ae-aae0-4d40-8d13-fcc4362758b1	PO9	Individual and team work: Function effectively as an individual, and as a member or leader in diverse teams, and in multidisciplinary settings.	PO	\N	2026-09-23 12:12:40.41	2026-09-23 12:12:40.41
3bff0dac-1d8a-4dc6-818a-739939fa1449	PO10	Communication: Communicate effectively on complex engineering activities with the engineering community and with society at large.	PO	\N	2026-09-23 12:12:40.411	2026-09-23 12:12:40.411
9ab274bd-b10b-444c-a1d2-0f5af432a817	PO11	Project management and finance: Demonstrate knowledge and understanding of the engineering and management principles and apply these to one's own work, as a member and leader in a team, to manage projects and in multidisciplinary environments.	PO	\N	2026-09-23 12:12:40.412	2026-09-23 12:12:40.412
be1f62f2-139e-41ee-90bc-f38b34bc20b2	PO12	Life-long learning: Recognize the need for, and have the preparation and ability to engage in independent and life-long learning in the broadest context of technological change.	PO	\N	2026-09-23 12:12:40.412	2026-09-23 12:12:40.412
7a122b59-f9a2-4169-843b-8f5e0f69dc7c	PSO1	Design and Development: The ability to design and develop the products as per the need of the customers in the field of Mechanical and Allied Engineering Industries.	PSO	Mechanical Engineering	2026-09-23 12:12:40.675	2026-09-23 12:12:40.675
7cd90df5-1f93-452b-bb36-21475b592ae2	PSO2	Engineering Analysis and optimization: The ability to analyze and optimize the Mechanical systems/processes using various computational tools.	PSO	Mechanical Engineering	2026-09-23 12:12:40.677	2026-09-23 12:12:40.677
df763168-56b5-4398-b062-b9366810b919	PSO3	Society: To strengthen Mechanical Engineering graduates who would value professional and ethical responsibilities while solving societal problems.	PSO	Mechanical Engineering	2026-09-23 12:12:40.679	2026-09-23 12:12:40.679
\.


--
-- Data for Name: Project; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Project" (id, "facultyId", "fundingAgency", amount, status, role, "academicYear", "coPiFaculty", "createdAt", "donorContactName", "donorDesignation", "donorEmail", "donorMobile", "durationFrom", "durationTo", "facultyIncharge", "firstInstallment", "hyperlinkDoc", "letterNo", "otherFaculty", photos, "projectTitle", "riilNo", "sanctionDate", "secondInstallment", "thirdInstallment", "updatedAt", "amountUtilized", category, outcomes) FROM stdin;
\.


--
-- Data for Name: Publication; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Publication" (id, "facultyId", title, indexing, "impactFactor", doi, "proofUrl", "academicYear", "apaCitation", "coAuthors", "createdAt", "dateOfPublication", "facultyName", "hIndex", "i10Index", issn, issue, link, "mlaCitation", pages, "publicationName", "publicationType", quartile, "sponsoredBy", "updatedAt", volume, year) FROM stdin;
\.


--
-- Data for Name: Qualification; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Qualification" (id, "facultyId", degree, university, "yearOfPassing", specialization, "proofUrl", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: QuestionBankItem; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."QuestionBankItem" (id, "courseId", "courseOutcomeId", "questionText", marks, unit, difficulty, "createdAt") FROM stdin;
\.


--
-- Data for Name: RevaluationRequest; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."RevaluationRequest" (id, "studentId", "courseId", "examId", "academicYear", semester, reason, status, "requestedAt", "resolvedAt", "revisedMarks", remarks) FROM stdin;
\.


--
-- Data for Name: SeatMatrix; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."SeatMatrix" (id, department, "academicYear", program, category, quota, "totalSeats", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: SemesterResult; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."SemesterResult" (id, "studentId", semester, "academicYear", sgpa, cgpa, result, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: StudentGrievance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."StudentGrievance" (id, "studentId", category, subject, description, status, deadline, "submittedAt", "deadlineSetAt", "deadlineSetById", "resolvedAt", "resolutionNotes", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: StudentInnovation; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."StudentInnovation" (id, "studentId", title, description, category, "academicYear", "mentorId", status, "reviewRemarks", "reviewedAt", "ipFiled", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: StudentMark; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."StudentMark" (id, "studentId", "questionId", "marksObtained", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: StudentProfile; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."StudentProfile" (id, "userId", prn, "firstName", "middleName", "lastName", gender, dob, "photoUrl", "contactNo", "personalEmail", address, "guardianName", "guardianContact", department, program, "admissionYear", "currentYear", division, semester, "admissionType", status, "dateOfAdmission", "dateOfLeaving", "facultyAdvisorId", "createdAt", "updatedAt") FROM stdin;
110f2ff4-ed54-4a39-b7ac-1e29eaefc27a	6070ed95-1119-4825-9a8b-0e8131521129	411717366	Sohel	Shabbir	Shah	Male	\N	\N			\N	\N	\N	Mechanical Engineering	BTech Mechanical	2026-2027	Final Year	A	7	Regular	Active	2000-07-13 00:00:00	\N	d5d868f9-5b66-4abf-bdde-fb47f99acd7b	2026-09-21 05:27:46.101	2026-09-21 05:27:46.101
98a08ec7-e487-4e1e-8ec8-3efac3cd5bd9	087ccbb6-363a-4190-b3d4-6c9c70a0a251	612310002	SACHIN	KAILAJE	ADITYA	Male	\N	\N	enc:v1:+YWhBP2yPkJ9eQzON1wZg1965VZX2Q5jcWAvKkdLIsczG89hBt4=	enc:v1:X7hbKNTxN0924GnAXTJPa53Nhcp6SiMVhKzfSHPK0I/B2pK8QhlnhFaxdvXBWg8JORRSQSDQX0fjvA==	enc:v1:WqGDJsGML/QjkOiWTpboWgVZ7CbI7wo+70upG4D/MAjs66+f60o98i1l45uRu7oHwQ9/o99Vi1Bf7NnOKOK9zw==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.39	2026-09-23 12:12:41.39
e59f1bc4-d85d-47ef-abee-da5aec7b048c	b88ca5c6-2889-4b05-b9fb-62399b82403b	612310004	ADITYA	PARSHURAM	AGAWANE	Male	\N	\N	enc:v1:zlSsJ4cLcThlruKgWkU6RWeohKmtTwDECWBcGzsfaYZEyWq/SEQ=	enc:v1:5OubOqiDDhfs7b/FbxfhcZ6AanI1RfDB1FpGA9Tgy6luo2sdzZ4tyJOCFkIb9XGYQ2wMp0fS87EWDoo=	enc:v1:oWTWw+ZKIBb7fzO426kv9Ezn8Eg2/+3yQKxyWC7675ICWCqtGS40axto1Og6K1Hzd/4g8TG3dbDlPNHCrOFp4RC6SAfRVjMZ	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.54	2026-09-23 12:12:41.54
4bd2534e-833f-42c0-82ec-dc8310a397c7	22ab2e8a-ef28-48dc-ac75-9b08fb9ef447	612310005	AMIT	SHEGUNSHI	AMEY	Male	\N	\N	enc:v1:mDFZ4NCKBbL3YBRoIfMsBAKQ0QvnT6pbea/vRsPp0/PXcXio4jY=	enc:v1:KN3xDsomCI6qit0yx7Rpx7yifAtJ2obKgUYxa0Q1jUcV8kLa2ckXOdyIDdvRlv0W3/0rJSmTQ0Y=	enc:v1:se9RYrFnFe+noHdaUNiyK7d7Wg/cA5EqQ237LfithWTkRVs4wBy5xHNb6os+tbjS+TBq9+vPTZvCUl0z3KI5Mac3aL4HYcZZsM7GOWC2z0a8IdBNIA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.614	2026-09-23 12:12:41.614
23f3d956-551b-4d93-9815-df82e06389b2	63554610-965d-4979-bf31-fa85af5522d4	612310007	ANIL	PHULPAGAR	ANANYA	Female	\N	\N	enc:v1:rwHKBnFz7sOW0nf1tGpi9O28h84AnqrSHdPe/oYaVWjC1WqNdEQ=	enc:v1:T60aNt6Jy+LDsxdwZZNLDkfCA5jII0QLfAJi6VvWjQv8ciT+4eucWjms/a4dU5qF5B+fnU2Fwv2xTw==	enc:v1:xcG5fWSgF0sonq1HX99iwS9oe+AmcY9jbtE2VQhmqJfcUsOjt30Y4/eJdL8+bvgC3qeGAltKD8UL+g06nurZx9l0i+lyrEzsC1PKvI8i687CRe24+Q==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.854	2026-09-23 12:12:41.854
ca6b2f29-d4fe-41b2-8934-549afba8e8eb	fb261dfd-fd5b-4ffb-b101-0fa9e419f41a	612310008	CHAITANYA	RAJURKAR	ANANYA	Female	\N	\N	enc:v1:lVTDVT9AL2U5LCbYKJLMNCuM43zV6IvIwgJyYbQMbeUubwVGPJg=	enc:v1:xQEt/I/bEYq+xoV6iAkNBRJ9kGaSA7JFI28gax66p3mBmaZfiegAy9pn6TgweSarwM7Ldmenpp+a1Q==	enc:v1:REaAdjbnWU506HzqBdPEr/J3G7IAZs6Rq/08FeOZlK3OJk1nm7ifNxrgXzVhknY0BBaUZfvugx31yH6nl66g3iqWG7siAZE89MwHd0A5u28tsPXYDSyxEJmVQ+/j/6YEUaijuFA7XwbasQQo57wWQXzn6kBt8eqU8/0w	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.925	2026-09-23 12:12:41.925
e7862ddc-f65e-45d3-8586-d2aac6ffdd6a	e3b061f6-0261-4d05-b794-3d9e6e6f5c85	612310010	HANUMAN	SANTOSH	ANDIL	Male	\N	\N	enc:v1:B3Cjsz6kYSaqeVP+H1EAsEnR2x7atZCPUq7BojfoLzpuBn7rbsI=	enc:v1:8ehnOo1Wf3oI9e09oT7EdBC+exWv6PbK0CB5MeYmF9NFDT1F6Y6/GeEzAM1PCGRmCCw1yuclZFg6	enc:v1:r9dRmNy2SyvT16YNPI1Hysjm1OwpyMc394FcncDLIYX5MzsPytAEaCWF0n+bY7bVTQTJES7PW/YmNI/tu6AjK1xXGPghxkD9XnjapKd0	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.074	2026-09-23 12:12:42.074
4d43cae7-d868-426d-b6e9-d67f83e8bcd0	05b82893-4d64-4bd4-aa97-bcc8d0fe4372	612310011	SIRVEE	\N	ANWESHA	Female	\N	\N	enc:v1:glNn3e9M67vuJOiJI3DLed+hnh0mQVJ2ZsZr9Rz88nwV73v20mY=	enc:v1:mVFBJwPMzC+maPx5aapg93CYdExy9RjFwPqmWDTS85Lk3V2m33ueFJlsuDcRkjWCk1Z+IWWKnVdTTA==	enc:v1:Y1Ac7+rM3TpekSy5A2J1ScC6zae1ySYKcK40g7v7LhYHMG/mFlBHmhTKiSRLqKjfwe+L+cDMwljpNnrr+uKS1k45K75sBvcaiS8nRF2DXYrE62wjsZRHZten9dY=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.145	2026-09-23 12:12:42.145
3d711773-b406-49f6-93c2-00636c129e8d	f66fe9f2-2dfc-423c-8ca2-0d9e34bb1b6a	612310012	YASHWANT	BODKE	ARNAV	Male	\N	\N	enc:v1:yuzrpEDbysPSrgLErgaeFlwWzqJuG0Zd0K8JBhElJ2tLe81D5zo=	enc:v1:dMyqHqR6TTZcQW1tH83MOu97sD5rT7cJrDGSFrZoxlw+F6SejmPBcKVPzdmwn8YOLAGCoqwAwJlT	enc:v1:fGiF1Mj51HlKz+26BHJgvvZbBItA1UHgr2ESTBREUloqnGNnWaXR0IDqcJjN+Zx2TJDQ4qlODIHTyAK1akZUcxPSFjbO0ZJHNwmY9Q==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.221	2026-09-23 12:12:42.221
9722b45a-a8f7-4b90-bb9a-53965c7b86ac	172790cb-77d6-4529-9d0b-36cfa2199040	612310014	APOORV	AMOL	BAMISHTE	Male	\N	\N	enc:v1:YWU6rynUC3zQk9ZvSOUG6JrcaebMbVYzZNk4PirKXiSnEtalRN4=	enc:v1:bfV7uYOb/WkBCE9SJb80750UisvysTGD1vH3UW4pAQ2ZC9rQfQCaR2lYombY/UXzUnoewt5621gJh0Qz	enc:v1:v6sArRv5Qz65b7f9Dwq0nG+M5gy8ogJbROVxm3l8JtTzwJj0i3jmp8Fmm1S3um3eUsdRRopqOIl47yrGAZpSlomy3nqCQunl4cdpNOCgTQRNSLbU9uSvxg15	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.364	2026-09-23 12:12:42.364
20b51e13-86cb-4038-8503-ca247f147add	186e6ae6-3c29-4b98-b470-eabb74d94472	612310015	SHIVDAS	KAILAS	BANKAR	Male	\N	\N	enc:v1:as4OK6RkSHzROQBIuvUoSXCT05WS7lxHq2yfk0682YSLDAFIHkU=	enc:v1:gMSZlmANHOqcjm8rEe094harSsEl/DFmzYrn7yMi0JRMbFFoH88n1AJDxCqZmMxmQiPn7oK+irs9cg==	enc:v1:y8Tz2LK5mrDAl4EvKThHLo51JgjGg0gsDYMd5mRYAU0jTKIJSEwdzWcLr7VuQ00QQQLyX/uozb/cksH1CGAaSQcDW6gaRD8Nal95dSFfqucr	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.434	2026-09-23 12:12:42.434
2f0e6cf7-f7b5-4195-9959-e066526fa7c5	bed20b7b-7996-4354-879e-85e609c5ec70	612310017	SWARAJ	BALASO	BHAGAT	Male	\N	\N	enc:v1:EjCjQPsg/bnatvPScK6pYDKC+8oppuWvaCF7kJGpS6InfwEGFF8=	enc:v1:7+U3YLdQktJDjhIGVIvnN6XjLRX9RgdbWV5gJdaVC3iolNBhdC6u/og0G6GKRweRI4Q2buwquDdeMg==	enc:v1:CCcZr5Jq9YjuUnTMf/6OpzcL+LQ9CfL1ELtRf9olKNfLgx0PMchRINIAIbFS9ToKkjByqpaogJoCpthdomPCdx1MhkLZzfX17kr0qC4aggIUHA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.584	2026-09-23 12:12:42.584
4e4e2db7-5b40-4fec-8bb7-f420b32c757b	32507b5e-eacd-4a43-a51e-7ba34adebd0d	612310018	KAPURE	\N	BHAVESH	Male	\N	\N	enc:v1:pFG9cHpD+Dn7g67mpzB4KZNuNZJRq+XLL1lIir43WzN1+zig+OY=	enc:v1:josAgAeGW32WQpoUQgDuugkUycH9S6n+Wwd9Jbj8GuxSpC2hmgopxvzc52Sh/FTBR3g1fe1kW6q3eg==	enc:v1:uox93xDxObuSWLAt10ehrUjHTWu8HVvLs/tLPKhpRmSwWqDVjqsr2Se6UWA20Djm5gtGiuwglnD1+1Yr2mT9EJHAyOoiBP3HoVxpFjesIMJuni26cIDTcfTu8prh1U8=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.656	2026-09-23 12:12:42.656
8de91ce1-a200-48c2-92e4-55115cd945c6	a5ee98ca-1629-42ee-b254-70e9fc1dfc36	612310019	SUYOG	GUNDA	BHOKARE	Male	\N	\N	enc:v1:SgKwFmnQXb8t4l8pSDMxNvMrpSpqH45OwONP1H8JOoRbHkOFf18=	enc:v1:da/mKBvBGzNByvnUwc7o/ew8GZ8mv90dy4m6KaDyc0wGL+TG6gx1hVbjJixXBq+juJU4lPOLHhS96Rs=	enc:v1:koDV6A4CtlSTVr+o/7OPOwOr7gLw1Fgm+s8Wn92AnPw23lAWNoZIfV7H2b8LCwFarqtKDFrGvfgKHMyfgch+piwsQVX+np4=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.728	2026-09-23 12:12:42.728
5b10a1b3-3a55-4c5a-8d35-fdea06d68557	d6303e5d-3de2-43c7-b677-25230182e02a	612310022	KARAN	GIRISH	BONDE	Male	\N	\N	enc:v1:kHytPG7lrcyDeHPXrfwS9YshwLwnmH2ex3WFdXVeUqoaFCBhp9Y=	enc:v1:PXjeBZlKDCHUIdG8st4ULtb68MK9VC07tm8BMS10mAv076CsR70ijMleNEjRMjhjSt03Zp1vhaeE	enc:v1:cMfWLbKXCmW55CuunYSyxConAz5EPiA0kF9eBNrWN/x7M385GM+Luy92iKI1rW8mA+Z74HLik0x31HQNlJn4J6Z0yvxj4nOZFS5oCW+s/aVV7RmMdB+r+xsV	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.947	2026-09-23 12:12:42.947
f429d1b8-692d-4603-a877-65b89259976a	9c552db3-9b10-4b6d-88dd-6b4926670e66	612310023	SOMENDRA	DEVIDAS	CHAFALE	Male	\N	\N	enc:v1:89P+LXJpjjvsoe0ff6Tn8/5uaLni9zhWp9+vfJ2V5rK7iy1DlNM=	enc:v1:eKAeIbMEhkQNnjp9q96fhVLLKlQ9TPjVtPg7oHbX8EdUjl7h3vU5AMEj3Jkp4WT5/yjX7CeUlns69Pc=	enc:v1:KaPMhtXDM5G2vIRZjc48zs6eJIyHD0aKIG25q9WSWuA5cHHkCXRlDbxqbHfymCXm+FnV	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.023	2026-09-23 12:12:43.023
3f5c4134-965f-44c4-a175-efb7140d04bf	8d702578-ef70-46d8-bde1-02dcd0e4c941	612310025	BHAVESH	TUSHAR	CHAUDHARI	Male	\N	\N	enc:v1:YWsGnDDHCIuo/CotyBq2y65SWugVFHvfXq442n9wlfnN3aK0Vo0=	enc:v1:nWfDLZIm+lUOYA0m4oTE0nWlxCJioXMoGBWDvO3gm97tW0QFG5pv9opaNUSxl72g7o5WTF3T2mVKcSEdog==	enc:v1:R2+ic1iZCJJXY5V6kCP/XUPztUL5SPwPTmqG1Teugf6QGF2dTbAeXclQLXCXFE0IwaAqA1LIA3qjV4deddA9g1yyHa7NuR2QXNTvDhK1y+j/n2stO92xPX7pnzs=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.164	2026-09-23 12:12:43.164
08f91cbc-cc2a-4398-a623-a9910b2a4baf	ea81eaba-b35e-4ae1-b4da-ea3610536da9	612310026	VINIT	VISHWANATH	CHAUDHARI	Male	\N	\N	enc:v1:dMsi0fFLJsHh4Iz/qQxwoBZUqBIInrFOfqfmLZApl4jf51hFgdo=	enc:v1:MSyqUSsYh/z4rFY4Ftv+OAGIPfwGZM3Ir32MoVMNSF4G7iz75q+OAUAhhCY1TyFYDsk1+3Z2cUyq7VoeCg==	enc:v1:kHhvj7FZX9xar1pMOd/NB4dNKLdyoInGeODUUwyDOuHMTiTp92617q0SvD/keUs0XVOlFiTOkd28uzvLNIhyV3vFipNaLi76y4e70hWEMH1HIp4=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.238	2026-09-23 12:12:43.238
d95b642c-a7c7-4fcc-8a63-67d730217768	21453397-fa4f-4aa2-9517-7cd7019f11a0	612310028	HRITIK	VIJAY	CHAVAN	Male	\N	\N	enc:v1:wljD6ksYDZG6pQxG6cAgdPcWeTy71dR2pD6BW+Y3IUfyyE/pm+c=	enc:v1:Vfr5w1YmdqpFoztzdJUYG2FwxptHTMGZiz6g7z3EG/ZLjOCUmXd58IudoCsiCENsNKWjtfja7lnTvw==	enc:v1:X1ax/5SZXId11DO8ApVqoVdFkr3JYrbA8DWoC2dFljWvabL44tiaPNZNSzHZ2s3T9I9TxglZHtrsPzTr/g2GmakA9m8VewC6/Pl9Rq0jcThXZN1nemP9ODoEiedDF/BaJUHCNgPJKLel1xafXmMNfiY9QbW5e3A0Iln3K5g=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.378	2026-09-23 12:12:43.378
7638445b-560d-4900-bc0b-148631fc1109	444b7c85-570c-4529-adaa-bc32e89c9094	612310029	SUYASH	VIJAY	DABHADE	Male	\N	\N	enc:v1:t6Gk1Zoli6UB175BnwqIFHN+XOAtuvnXlH0ailr4cUg3XEKM2F0=	enc:v1:+tJqkD7vWQmXqBlwKKI3UaQSpVj7PQqgmJNjA21Lb5x20Ipqn8fmFX6AAD4NhYD4dYowhiLVE5wRRqY=	enc:v1:BZt68rGkM5g+q36BAaChiev32uOu3KGFVgrQF6a/45FpZg4nIVj2siR4EAE71w0Kcz6imA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.458	2026-09-23 12:12:43.458
84a96e7a-4bff-4728-afb4-854dc246ffa7	6b0aa3b5-3541-4ce8-89aa-08a02f797bc8	612310030	ANISH	SHYAM	DANDE	Male	\N	\N	enc:v1:kbv5xizgiPTR7X/eotTL9wWolQ3Q/8+WbK9PSNkzTtlRxdRfCxU=	enc:v1:7b1O98ztATDoBANBuqtH9bIX1X6GmX11BwBxs9op6hw2YoL2DIiZk125TOeqH6vmUQA5KFKQ9ovo	enc:v1:o6x9lfWyU6nUOd+ohtMu8WwZinki+G5YnG2j4RjGFz5hNBPVfp55hJKlo6CCTq7QR/JOv8QprF0+iSXC5eds9zpInS/25zrLUr4=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.533	2026-09-23 12:12:43.533
85b14f87-f343-4cf6-a2be-b4a0470962ef	11a4da0e-1408-4d06-bab5-cd606f74de0a	612310032	PRANAV	SANTOSH	DESHMUKH	Male	\N	\N	enc:v1:fUkixDscJrGhDj/a4AYGYz2zocVDdxQSdUjGt6w5L2S5UnmT0xo=	enc:v1:KfDY73bpGB/u8wk0Sa3csh6AK1N2KH8TWR8hNONLVvwAVGZfFbFQtmbab+woz8DHkO7m5pGUsqdzqPM=	enc:v1:4cpzpKlmmmcLbBuFzwTH79OGv6pcs3TXUbpANzuNRXVtFzL0eFZovphTjlss2f0x6VFQNZmiSuYTltR1q6ybMV+BI2Prp5yQw7lHj9UgkUnbapg=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.678	2026-09-23 12:12:43.678
868ad835-bdeb-429f-8faa-1f6b58c735e1	590d8c77-7f21-4bad-9d34-070430b38a8e	612310033	OJAS	SHRINIWAS	DESHPANDE	Male	\N	\N	enc:v1:alEeWpOAyZX4dLSDZcPuu5BMPoDksb0mYugv3G/w69RkPykSdS8=	enc:v1:6yB71xqGE8D7A1MN6Rp2+hDbCPx/0r/C82HLhocL0wjBOTBLXwN4PhN3ibVVlIsyeNV/ATGyGvNM8SiD3A==	enc:v1:mW7ZpAbmuPKTqoCnfvkgGMVlw9dlkSt+9GRAgJMwCeWKtPUm6MjOhFhBnzIgX+sdGuPQcwNf3LorC54=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.752	2026-09-23 12:12:43.752
cb592437-f13d-40e9-980c-9abca11a7578	7c6fad59-fd7e-4478-9730-7b87a40c9089	612310035	PRASANNA	GODBOLE	DEVANG	Male	\N	\N	enc:v1:4tnVXD96j+ID8GqfxTgOA+msZYUcpM572HYHD2ZvCgRtgjiiQ0Q=	enc:v1:TGd5GunzO5BjTMtJamDdmzEi5+jQZiRj1wkRrUOgpBh2huK1OOCsao5UUqMVJP4wUpnkwotHyreoVQ==	enc:v1:cxdnuiYGs1IpBh1PsePBEgwkmrQfaShZ7RAPHlTAsimS7XTWP8Z4RXgJTWH9UgoxxaEyrzsCN46aAficSNB9TJDXaNz4ApxbLeGIn8jVOeX8MA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.894	2026-09-23 12:12:43.894
4a59ee55-3586-418a-b23f-4b3694472782	c8b29010-8658-4ddb-bbff-48585123e9ce	612310036	DHRUV	VISHAL	DHAKALKAR	Male	\N	\N	enc:v1:JbEykwxxFtZbGu7R+T5gMtoeHLoxAsiH2k0NZG78JAWdDUCPtik=	enc:v1:w/z62gTXUOkxsL2YvXggLn9n896tJZS++nAqIXLi49nvF98PFqiMjdJFKL2QgGGZBswKVXGpOSlHHc9NXw==	enc:v1:PkLD51hEEjS0JSTBYS8ssHxgG24sBvjuc9Sm2PoXtFIsZ/ZUgsSla6lA2UR3uo6Qk0HtIDdL9ATUOOgMKClY/S93FLc=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.967	2026-09-23 12:12:43.967
d1e6b061-8f40-43fd-a7d1-1908408d2e8c	e27d5a7b-5c17-4b06-bc5d-089468642f7e	612310038	ATHARV	SUHAS	DIVEKAR	Male	\N	\N	enc:v1:kFwft9TNZzbew9trs3yP82KHzrJdu7EwfoetYG9EeABNuEL7u04=	enc:v1:Oi1lCpLBsrWXsjMcsNWwWfOFVXX+NV67z7suWBbxKlFAmu3Y5gydHV+DlY5lL63chiUF9YTgkTk=	enc:v1:aWXtIbCAzIYntvtE8dgMVvNSqiv05R5/3MJCOBSUnyGAZhu/Be3tWpNg6YAQEg+Wi2CPwfkvD4e/ZSiZmWzWndLd3ar9bmtv7crrZapKpxUIioBtgV3yBSYPm8RwRqMacAekoPw2SU/aRU9eVJyqI+ixhWBJREaORJzmB15YZs7imyKovvPYwxLJCP/cWMu1c5rAE16bti0X5pU=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.114	2026-09-23 12:12:44.114
3d27ec63-a78d-4ea8-aa0b-d9e8f86d9ff9	f3ec731e-84cb-4b1c-ab10-f09f2848af79	612310039	SHRIRAM	RATHOD	DIVYANSH	Male	\N	\N	enc:v1:xahZ+SVZgmxHM/Mp9Zk8GqUn1bAype/wm4DV5dRzvSxsdJl6uMQ=	enc:v1:RHtA+//enRGENhdagSG3L98VLs92RkjROodaLeos57qVmOICz5kZrZWSIVYkQMzVWlqfW68fCUJosWRL	enc:v1:NGUS85UrFi79OPyOlNqSjYQT/XznKV7sX32rVPpBHF72ZWpXkSj9LHAPSOGOZoGINCmf7oNqOepwXodm6EG6SfSDpT8DRMV4Yf1zqr6BCKFALiYnmzq4niQFI1wpNFdh/nZvW48D4IpA	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.186	2026-09-23 12:12:44.186
cce10164-b3a4-4883-af5b-30e9d1a32840	a787a877-4aa2-4388-82ef-8ef748b02aea	612310042	ROMIT	ROSHAN	DUSANE	Male	\N	\N	enc:v1:AkvsbmoKgv0EGkkZEl6fue4tMazG/sf2OgIg2cOGWxFLlqftBZw=	enc:v1:3keppodt6mJub9F90zIBjf+NZrkqtzvJrWqDKFlUElti5FbjyRYL/b6mEs0T4oBNAM2P+xElajIuQw==	enc:v1:Mykeb6RPA4DgcxCvX2OjFGeCj3VLpiCP5/RxLdU/wIVhLdGD9wVARzN4zmXFCvQSYxkZnTdvWqRhG96v9wG7wLq7ykNqAKYn6Z7Qytn3WZ1xu7GNz6D29VDP	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.406	2026-09-23 12:12:44.406
ddca969c-4fec-44c9-8ef8-6f12d755f35e	d1a46440-4a90-44d6-9aef-300be3768788	612310043	BHUSHAN	ARUNRAO	FULE	Male	\N	\N	enc:v1:U28O/rPbZAx5hP1IYuAoxnD6vPJI1AlptG/oY10ZbnksyFTKjMg=	enc:v1:X0t62K7IiUrPJsvXkZ5KYhKfHdrOHKw4bL5Zk9bgtg6Khpk4gvg0dkTt2da3H2rZd6dafYw5BcY=	enc:v1:bTOe7Fug3RTH+S4yyhmPRRe57Lf+RVBK1CceickAiLyu9X+HkOIJUGYcO97B4G1+3hW+uArG2Ejz5byPqKLu0kJy2Vk=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.481	2026-09-23 12:12:44.481
1861e118-90a8-43f0-b514-1843b88d94d5	804636d2-8bc2-47cf-9da7-6a99b4655db5	612310045	PUSHKARAJ	VISHAL	GAIKWAD	Male	\N	\N	enc:v1:Cnd++psqfbQqrfQ/4TMV3tIqdkJdVJrrsyanvqX826PdgALgyqU=	enc:v1:LN5Dd81HAM2EFjPVynCRgwvjvF4aMDCBGYHfCD6H6uKO4wa/H5W2EYMnQJY03UrYOewxXNpzsPUPgsE=	enc:v1:z0Ya/9i8/w3jSeCT4ImdQ2RtxWkvxO29xw+JYHfKQVgDN12Sn+VkYY0OGutVTYoBXu/8IPH4xBZx2iE5Vucun1PHYxStjRFC5ZnGsH/3iDllT628aIzI	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.626	2026-09-23 12:12:44.626
8278ae0a-13a7-48c0-b78f-90383c204767	73b0231c-585b-45ae-9555-8c4f4b729282	612310046	SHREYAS	BHARAT	GAIKWAD	Male	\N	\N	enc:v1:BHu7S9KUJCaULCxeitMzIZMrKMWOqxUI5B2XQhXhKh7v9Hf+wKE=	enc:v1:Rkh4k1XR/FwEEfAb4AVT725hkEmkLXJzEygNR9ZHe/qJhDDmbHGyS25Br9PXKJloFk99w1FkJPbHeR0=	enc:v1:aqpnkTgmPbbExSyjoJ8ziJqemLpEmtfkx7B2sytJRJNKd5s8ad9hhsjhPim0d8XBMqlNorr/5Hl8LrF/180vA/tDTicTiV1cLSRTTZNTSzpYizvdbGK1YPjArhgMIAJZvJwMbcKpc84ZPlcKIRHQncTd0YL1LSMhz/M=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.703	2026-09-23 12:12:44.703
1b9528a2-aeff-47cb-8509-11a63609b668	d4633969-a954-4dae-bae8-33e93edbe917	612310047	TANAY	NITIN	GANDHI	Male	\N	\N	enc:v1:8cz4ihyVF+N/yBc68XIzyZqQgJ63TIbaDEifXezTtpbl3m2XS5k=	enc:v1:KPlLAzXbiCb20iT2mbz9wVIy93BLMQbJM/Xh48X6wYfAy5TEaEieGoEAmqzmqqXkGlDj5Q4W48BBng==	enc:v1:JKYTehrSy6VYXrYE8yQ72RoTSQo37NwFw2a/dLvvj8DK/00l0FeiBJY9eGfkMdGwQiSv1eCpCwDxTIn0K/h0A0+iZILeQNc1F0SXQlEDp3T2C5f3usqcanX00tuiSrDIAA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.777	2026-09-23 12:12:44.777
eddf25eb-508d-4cd1-b959-0e40b8a340f0	126c889c-f653-4749-ae64-8ed350b0a9d5	612310049	YOGIRAJ	DEEPAK	GHODE	Male	\N	\N	enc:v1:IuDMZQhXibp+ijj0SIfP6tL6aQWe9bwWoebTTOA/tDI7CcXz4wI=	enc:v1:OBwciTOtnI22BXzzGH9Jmb9rQ/LRY/tK5AHfSPva7ec0HhvlQg4Gvg8L4cyjdy5GoFT0gMTVD6Nw	enc:v1:xCEr/d5qxvsggzlTO24Oswy6i/St7iruwmc+8YE6pCazNKT6OAoj0JXsJpEAZ29Fw53hBBgV12MKAYLrfQ6rUOZIex3i2XGgA6PbVcxfQsx7XxyW0onJI+oUZ3u+1ss=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.921	2026-09-23 12:12:44.921
56390594-1bcf-4374-b5f8-981f2a4b7100	35b546c3-6dd3-4480-ae57-cad03f93fad3	612310050	RAVIRAJ	RAMCHANDRA	GHUGARE	Male	\N	\N	enc:v1:enYz2u6tLqUSybiXZdOY+8vM8cmK6SdfuW0xX+siiadf8+NwfA8=	enc:v1:LGFlWIJ2SmbpP/fdnw6ZepyWDilpaDkRg3FgAcaRB4IjQRXvO7RtA25WOL4bqpNXdmaOuen0L8Op3gg=	enc:v1:5SeorzbLrPsoznkxR/AvWdrpTYihd/JbniZnQZVdvdqbungJUOnAgZZ1/k0u4IieV1AfhxkNROBuP+bpPP8SobutIblZsLz4149u	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.993	2026-09-23 12:12:44.993
cf1d915c-bbff-4e4f-8cef-dbe911b34343	2fe866b5-db4e-45f6-b204-a799980c3f9b	612310051	PRASHANT	AJINATH	GOPALGHARE	Male	\N	\N	enc:v1:mnechpq80cnpD+2tjgtDJ9MmMYEYW7GsfyAFX1X/JMvMoPkzVB0=	enc:v1:PLWCt0ekvi0ueuj5RxNG9cwxoeUF9GgPlj4UoPTxbiVOX2/8wW7GD4uz9KZymRaGSOjcerKXUdimIDRwdBM=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.063	2026-09-23 12:12:45.063
921a75ca-ef73-467a-afed-8b2520bd057f	4e0897e8-51ea-44d9-9b6f-640a2bdb2eda	612310053	SAHIL	AKSHAY	GUJRATHI	Male	\N	\N	enc:v1:Xos0ffCW+I4J5zqp+ngcBAlOA1R4s9JvxuHvjmpDV/ao0f7Boj4=	enc:v1:F6ErQN3jYqVDJgkhjWiMvBQRYgdGtibt5AZIuh/F3JbsVJlxTH0s2kjY4qytuIUGv5IZqBNlNwfMq3G7	enc:v1:ALzYbZ/SfrGnbPxJypl2ZiszidJBQSwpMjEHPvIDrUT39j/fAMSRk5BmdaCQj+qz74jAxoSxBrKf5+mmyBPPL1DdYLPIhZhyZocppo/ExV71t6LwmTi5JDAe20ntV38iSw==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.225	2026-09-23 12:12:45.225
7e0944e6-5eb3-4594-9f0c-17e77233e34c	e8d34888-5fc2-4ff8-bb4e-589d2185ab56	612310055	ATHARVA	GAJANAN	GURAV	Male	\N	\N	enc:v1:wjzW0NGC8jljTvAv2nuujcrz7ZH5vNrx0Fx86dDJKr6qQ3U7epk=	enc:v1:cls0TT+Uup1hslADtP2sIFt/lLrCqFCMVO4y09FEEUDk+Pf7Dlz/NzVpIQw0dLhSiKYm+GAlsB3J	enc:v1:O8DrPIuiv9wf5qm+9pxFHoCesqFInWsdxqoJnXGlHv4To8pWCBNWQHlJshYVH09ipIUQLSXy6BfvzA+c8sBo3zDe90xdxQg=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.373	2026-09-23 12:12:45.373
5f3a3a7c-f0ed-4f67-a092-ed29d338a2ea	806b2e27-bf5a-41c5-8bdc-f86c9951f3c1	612310056	SAKSHI	NIVRUTTI	GURAV	Female	\N	\N	enc:v1:veQhTYPhNq1wiqyAA6nPewYXXqrOaRjiqX/bO8Ri1erRexaD4bA=	enc:v1:EXt8LoWq98YGgGrZOTarRyXxlJNAZBXk0fDQ3EFxwlTLvYGTTkQPecTq2el/wEIRG0Mqdu/zJS2l	enc:v1:nyfMCr31JgQJBUw4TVknTMlA6YulFfvpGb0l87UEnKMgGEBElg4CWMTztBJA0xw1gYxHYkuYpuV7W0I9SFG3JQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.442	2026-09-23 12:12:45.442
74b9dbda-0ba3-4788-abc8-b8b079796ef2	f1b98559-afe8-4d9e-8757-340048301fb8	612310057	SHARAYU	RAJENDRA	GURAV	Female	\N	\N	enc:v1:SHquQpl+qt2h2oO5ED98FkcyPDQTTIxHDF+7SJo7953CCoDr5bw=	enc:v1:GMVYaGwkvrThAQlyycB8IGXKLTtTv6kKRkUhUqbBYZV5+4UdG/S45N/dvcVsrbUHsejcR3EhiCvJ	enc:v1:fT147H186aNnb/YXrZSMoBAz3OyfBk3ylPI4Kyh9yeslTRNb9CaKE1xBzzTA02zQ0AyuRWANIizHWXXBkjQfUzgZukxnG+NmQpi7h+sW377AlJ72UEuz0tVIIMiyC9roEcI6dfJ+hSQ=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.516	2026-09-23 12:12:45.516
9e63a233-52ca-4790-a3a9-b32162388dd8	f6d17669-55e9-46fc-b1c0-f49507699ab4	612310059	ADVAY	BALASAHEB	HARDE	Male	\N	\N	enc:v1:FwFfyTejabVSq35hnYcaVkoU2ss43XpuAyBZoqXiPnBhGzUGKfI=	enc:v1:Sf1eyeU6suDJG7jMFUiTBF4d9n5bEzMScezpV662rpc5CJEg0E3Hh+w584NjI8gZBfcnm1ZgMJ8C	enc:v1:1vXo8sIRFOxOdJ/6I70yeP4Cbxwxlfrry7QiC7JGCG9jejLbRL5GVfrm7KB0eYJNkxUkqUIQh8TmG6vVHpdt3jYhemq1+cdkhWPAsng6Xni878bj7i5/uK/F8917S6962G4yDKwyFhnMxfn8AV0E27MqH2xALStwHeIe	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.66	2026-09-23 12:12:45.66
5cfa5ca8-6033-4fa7-8fd5-8e4814f3731d	31e5565b-c311-46e1-94eb-e3e56149547e	612310071	SARTHAK	SANTOSH	KANKAWAD	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.531	2026-09-23 12:12:46.531
9c4cffbb-bf42-4792-b36f-110bd38ad93b	ee51ced9-a7fc-4057-aa37-e9dc515db14b	612310062	HARSHVARDHAN	AJIT	JADHAV	Male	\N	\N	enc:v1:VdxNc2sQs0o0MSMrsn6/nxEO+goMkeG+ZSQ4MHup6ULLatSguFk=	enc:v1:LDy8Ob/Xx4I++3PKa5hmi+qhze7SbcYUTZRY7ZncRM5I4EJQKebXLDnQJn3mSk+zLk5hgr4t94YrKA==	enc:v1:bB8oA+BpIN8DmLNxah1ELiiVpNM8U8CFsnaiazE44FeyB2wbuql04usp7umTpJuY4CzCuguYOTus+MCgbwucE2Gp7ZU=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.877	2026-09-23 12:12:45.877
6c3cb9a4-5ba6-4366-9e2f-fdc5f2491afc	0497ef62-b8c9-4d20-95ee-865ad0e9588a	612310063	SANCHIT	PRATAPSINGH	JADHAV	Male	\N	\N	enc:v1:D7qhnB9tgmWcmZtcSq08bUpohCQb+prQw33L8f2uYU8TBpOJIgE=	enc:v1:tXqrnQJveuRIpYf7te6VkQHmSvkuI/0xxq+1KpVASLL08Umxo/gXaqUG4Wkpelyvpb7cm7cXPifHmA==	enc:v1:M0Lav+scncsERMq8V7pz3ErkURAEEpj93hZtRfR9y1AJ113ALujcwtWCeVMycfLVeMG05fGWG5UhyCxZdMvysW1q4e3pJp86NMEHtVTc9rXo8Kpt96IQ	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.949	2026-09-23 12:12:45.949
5356b3b1-9d8e-42c6-8bbd-5c2031e1fe47	b3beba11-1b43-48a4-8b39-faea8a51dfb2	612310065	NATHAN	LIONEL	JORDAN	Male	\N	\N	enc:v1:bKaTb11N3wdqfrHkfDqt0ZdZr/L0kgZu39Q/iwMBDtKawkLyEKI=	enc:v1:zhwMCiKXMd9FPtL4ARSZNbJRa4F60ue8Yz+zDkbKTtAWRG3NUwOOkntKe5/ZOdISgFJoNWVwp9QX9g==	enc:v1:Q0ufpysuOvSCW5bbNu9hIuGIne2GtIXSoFhMHl4FLHFA4xWydyvpkM4llv0eA65j9PVEMMbcRY9lmnZo4NRSGC2hfwHXn0lQmxXYw+y0kBmkcVqHIZaZIg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.093	2026-09-23 12:12:46.093
8548cb11-0064-4ce7-b173-13ea39e0f7a7	1fac96df-399f-487e-b257-e092d35c50af	612310066	SIDDHARTH	ADITYA	JOSHI	Male	\N	\N	enc:v1:7u9/LI7a9xGcoNHkjXZuqnz2wICRl1dtIBttJNmeiEJkyQtx210=	enc:v1:DruWddWmHexJO9jDcfJBBrbqwrgFOwturDKHGycPzlQRSr8A13bdYvaYLN1lOekABuGn14btx3Of	enc:v1:E+9N1ig2CWvWKyt1FebstU9H9/yjI3BxFzhV+vckpzHTju4O6iRtzv27SPBjmRrxZxZk8Xgg4T+glJTBw8tWcCueyBdZyuwgZz7qevzAKGtzn20=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.167	2026-09-23 12:12:46.167
3cac38c9-c4b3-48a1-bf28-8628bd8e07ee	c9d4b879-d00a-4671-9e56-ca2b4425c329	612310068	ABHINAV	RAMESH	KADAM	Male	\N	\N	enc:v1:LVh0eG7D4wxnghijADPlu27TliVbwOoiLCcxxsRMR8yDSabK45g=	enc:v1:PpUIOGgT43OTsmArNcJy/a1EFvxN10fnYfvi+8J/r0pAhVg+sNz/yV2CHxAK1Obz1uUhhrA1GiHD	enc:v1:yCmae5MDd/JCxNxf+zpUOADH4NuKdOG6YA5C8hTi2F4UKd3e0RHuTNmoq5QBYLMWS5L41+7VKz0en3igrl9+HjhaOHs4	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.311	2026-09-23 12:12:46.311
2ab75883-4374-4baf-a767-e38d65e09d85	7325537f-3cd6-4286-abca-d28d546aaabf	612310069	UNNATI	RAKESH	KALAL	Female	\N	\N	enc:v1:6mTjC35tn7prD9qCwvZ7CLnKxyg+NVXYuh81iLOFh+o20MRbaTc=	enc:v1:cEIssiOVU4+p5LbTCb5VkygHm/ckzFEMpJtLaToeoP3XPIdSVqIVTR8jhvpBewrcFcQALnsFxEkz	enc:v1:5+ELbFm50SJ9xO+bPca+WTEOwygV4bRtbZv2B0iGl13VVod7+1SkTBMF5WeYsiVmJi0S8J7KxvzCgL5BhDJ0YR7U	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.382	2026-09-23 12:12:46.382
59dd6296-2c27-4b53-b00b-4c6205674396	239ed8af-7754-47db-a65b-fbe3629ee98d	612310072	SWARNIKA	DHANANJAY	KARALE	Female	\N	\N	enc:v1:D3igReyekz4XPN6gYpwqP8NK/aSkKcyMUYKDvT75t+D1oiMWmss=	enc:v1:95kLvjZgnPk5ENINxtNDvbcgRrGLGE08CwiZKSpYrw3QH42/a+RAUeVQSdXM5oQnE5fqjlQMOv89xA==	enc:v1:HTx4Lrt0W/GwsnQtJ9fCGsuim9gMIGgOpwvI87STBaOwXmCmkT1Zp4bLSdPxx2RCz+ohARcgyQVlVH4Kuip+quUe9kT1uHGyTQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.602	2026-09-23 12:12:46.602
a52f9231-11df-4ae2-b872-282c99c44e86	5033252b-5941-4b3b-ab6d-8a7d4c34b70c	612310073	SINGH	VIJ	KARANPREET	Male	\N	\N	enc:v1:rXGZUkpqAxfuZ3UvN+xOyj0z23fsRdwrRoElgdNHiHo5sUULM5o=	enc:v1:ctnTh3QXxaePr4N7v1pl0uBVQqu2OzzG51GDB+p0P5Rds4gEm7qBSYrQdWix3eXg/BZh4NIUoe7NSfaZpHU=	enc:v1:0KaYbVCxsYWBSWPqgJUAvnPjd/TMtRKQJnFhw9eMUnFf/YbHdojsl2tseDxTeFgztrrtqSm3x489mzsnO00hyzz4dPtwLg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.674	2026-09-23 12:12:46.674
857ac1f2-3b16-4623-af8d-b733b1ea2d3e	0fab3843-6367-427c-99b8-f9b67ae044a9	612310074	AJAY	SAYANNA	KARHADE	Male	\N	\N	enc:v1:D3lPAZ9OyknUHiCsgQvRPAEGn3saPGUGmk9hyTSaSoDyW0ByRKE=	enc:v1:klNa508klkIDq93iNAXrdwEvvr0JFpCzSpr91wGr3HFgXlawTO/iLAD0VExZrMB0dxxGbxCQxbrdOYc=	enc:v1:hhvq95itkhfT9CGsEIGWOgDvYIf+ZMR3eEKu8WhPYHoZhsB36JWal6o+fi6HC1CietRN16sOzZlDhqNuVGaylX/Am8I+6/le16Uc5IiRMdtBRN3iT2Z6sfuInNWrMVbchgMf	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.753	2026-09-23 12:12:46.753
a48cf022-3247-480b-b26f-f42631fdad91	daa00832-9e94-4e10-9db4-3c4860ec3039	612310076	SNEHIT	MANOJ	KEKADE	Male	\N	\N	enc:v1:NVTdg99HlgnMdpF/Z5qY6ftL0xs9gqldSI9ZQXCuhoLtyN/5xFo=	enc:v1:fqdt3VEFVoup4IpPDH3rQ2RqFvxOSjktQnxnuQlijR7BKkBJsxYV3hhcFwB2FKE5y0zrYuxN6VZAPg==	enc:v1:sPRXJjwzprb2OoOl1IH3tC222KXLo0KHuOcMklLlq5djcMmOkmMQQeGWTa9Hzxe2AQwFWEoLrliLZkaQH5DBvY5UtEFrmD4Sb2dLQOrf+1SNlT42mhl7W4Rt1Q==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.912	2026-09-23 12:12:46.912
bf6b49e8-95ac-440d-8a2e-e3b4f5c59c19	69dcc06f-dfd8-4307-b5b5-a44ac5e4ac59	612310077	SHANTANU	ARUN	KELE	Male	\N	\N	enc:v1:A9eTB5nVEzAoy7MfEgMjMIgQCLI4781TYPlUBeULLjqbhFrRUs8=	enc:v1:iJl27ZaQ0RwStyhZJ07Sk0wKDdsq+VOR7CDFpdajCilopVXhemSrNtm6WEVH5IZAszJm14YyYvk=	enc:v1:APLpcHvQRCMnILHf8OGee5P+XFTGlliAxAkNOpY6nNbEM2YMHvBQ/qmilYL6dGXJJb4yu9qnXKCkc+gYNIJoaFXuNvw=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.99	2026-09-23 12:12:46.99
f378fa29-0c7c-4d77-b562-a4423385ad56	a0a0221d-28b7-4dc5-9603-fedada3d5823	612310079	KARAN	MAHENDRA	KHAIRNAR	Male	\N	\N	enc:v1:0UfZmS0ekGRvNCjzrOxUR75Ci5v8HLlKGLcO6UxMSX4vkGaptno=	enc:v1:TxPj29MSzV+mRP3Mc8cLJBt0TF993lQ0pE2hLrbfFH9vb27ssQSv0JoFkNdgnd72DvFgqxrDxtV80/R9	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.161	2026-09-23 12:12:47.161
f0d4121a-0967-4df5-bba4-9e94453ecd7c	f4dff119-6438-4d2c-810e-4718551fe50d	612510005	ADITYA	ABHAY	PASTE	\N	2007-06-03 00:00:00	\N	enc:v1:cKJEXksscpW9me4GvAcXadKxx0kxPmRSQalbtY2kBJ4CZElEefE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.053	2026-09-23 12:14:07.053
2aa60a85-427f-45be-b888-709eb2a3fc93	82f21f1f-0b15-4815-8c46-31162aac8453	612310091	SUNIL	HARI	LACHAKE	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:48.044	2026-09-23 12:12:48.044
52a9a824-14f8-4692-8349-0bc6ad3b9410	6c2cc50a-3969-4c62-9dd8-78c5a9062169	612310081	HARSH	ANILKUMAR	KHANDARE	Male	\N	\N	enc:v1:l5ZbgZQfhAuzzCRbfROr3puvN/N6X5CmzY7KUeGuE0sr0FNMyCA=	enc:v1:okjeRu+EcRWZjYLjizLxuClDvM9KpD7RSId8BMSDeI3UJNVngyNIHendMpHOOnxQ30c1XR7Vvw3bhcZf	enc:v1:OmICmxOBAjc7EGLxWKZN+xrpPTHjRYdOgkkm2BdvUlK79oihVR3A4+NX3P7g7cPYaGJd8znEEqVxgisSCj1bUtDaE4sKnbiyPVTgje//G+vo4XZTT6UZYKGXvqWZ5sskNKiZPg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.308	2026-09-23 12:12:47.308
20b762bf-37a5-46a7-8e35-a39d9be683c2	8a822b83-7ca3-4b30-bc09-b0dc71cfc0a8	612310083	PARTH	MANISH	KHARCHE	Male	\N	\N	enc:v1:FY3zfZdwMcfq4yVKzjIMHwNty21P5wyROJk/XzV4aEeVYC1PCPM=	enc:v1:8DVrDnl76IYcA7ZxaniyWOk+TTpf3qeVoPMqfp7tdr9Ta/AAe0k+vXj2v1sosbaQqG5qr5+mBkNXVUY=	enc:v1:wBhu52ja/Ad1qHevcFU/61sdEBrjNtVO1iGkUjzq8157Oq7BxxfgAVnV7KwZ8yKIshPvN17FHsS7TxBRMNciUGg14mG/TTci	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.454	2026-09-23 12:12:47.454
8ee05c1e-08bb-433a-b12e-cbae5df63921	18fec033-e7d4-436d-8e92-566d5c9a59d1	612310084	ARPIT	PRABHAKAR	KHOLE	Male	\N	\N	enc:v1:0SfeH+IBkte7++Uf/uogLKHzoYECgshoZcyWzEd3Ebn0TKB8vqA=	enc:v1:z37S9sbNFQGiKnAIJtP3PE7p7qKdCyAEUgCuFwJqGjVBOJVSzZXMv3aFKzwHjn3KhMDvKhaAF8jG	enc:v1:3tRSfUx7Tk1ylYxMNykQvoKiYSGVxXtLQpIMpiFEq8XaMyKJj5w6VyJweBO+OCuHPxPng0dYkVpWGcyMh5zM+KwgXK+ubw4+b15XybXpOUOTAj04e6NibMMYLZ6xZpxTJ8p8iiwfdpqxopZc0IOvAoGdzj7Tv7hoESc=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.527	2026-09-23 12:12:47.527
3cb503f1-de24-4b79-81a0-54dbff37d4f0	5c0ea174-8164-44c6-8416-306807b5a45a	612310085	SAEE	SACHIN	KOKARE	Female	\N	\N	enc:v1:HWOGKm1tUAFFk2S+4xP/OCoGDMM0ZVqa+5cQofnvPfDAX3DEVzQ=	enc:v1:EYrfTYFidRkBpsqOlnrQYaY8cE/Nqhdn92AKY9V+1lhd98VCoqPvobYEqy3+T2+xiw4ucNaOq0+/EQ==	enc:v1:lsbWPH1xdIXWSrCP6KDbI7bFhXerul6/AtXcl1Yi5G/9YO0js7w+bCOfDrJ9+X0SLQ+JRF8aGSFb3klb94E=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.603	2026-09-23 12:12:47.603
cf190a31-9ea5-41dc-a34c-f736f3a2b6e1	4777d3ff-e846-4fc6-aba5-3b3d6c41dfd4	612310087	RUTU	PRADYUMNA	KULKARNI	Male	\N	\N	enc:v1:k4o+8Xv0FGmz0N1YzBPv0YsIFBRWqYN1VnDUsEx0jhNnlkW5HqU=	enc:v1:t6MVbwu3lrpRjQXKJV5Qe1fOik+LjqxdWhf0HlDYaZeNfdOFQ5vdkpH/WwsJUtRVFo1F25k59mijKdOb	enc:v1:6ZBN1UTvxCH6QAL6JGEu2K9e6t9RaKyhA94KM0Jo6L5KNPZpCAFAmbhm1tKz48R5OkGKk8fLwSnaiZ+4N1k46Dgok7jTE0wOlhAtU0Y74kzW5y2drUswcp7O62jjPaqcelRz7EKz9PTRFBXjPck4FS1U	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.757	2026-09-23 12:12:47.757
99606e71-3f8b-4fe4-84cd-a7fec14a102f	8bd7ae57-bc33-415b-b2cc-337c319a4fd8	612310088	SHAUNAK	SANTOSH	KULKARNI	Male	\N	\N	enc:v1:+UU4vlJY7LbEnk5+KzNMT/VPKJeZMDMwfZj8bQSRPNz13oyN+Vw=	enc:v1:89yq7xognASJjjY4HjVNe4peogx89h9m3GyUbKz92rsXYYX/W67ojhdLqeQSOFtaLoiujri2kfB4Ejtw	enc:v1:kwc6Zj3cHNQuMxSCOYZ+zoWfkFFqf2kwVNLfuF1/1IwrTCm66CGHukUDr77HT2U+b8q3/GLoLDVfgyf/1QlWZ0JEOorkwg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.83	2026-09-23 12:12:47.83
1dced9ef-ecd3-4bc3-9060-d582ad288f58	0a9f8b75-1ec3-4dad-b222-baebd64f3d87	612310090	UTKARSH	KANTILAL	KUWAR	Male	\N	\N	enc:v1:KoGPlV8TULe60SQ9dc4c/zefnN7yqcDTmT8q196eWUmWqJpBmsc=	enc:v1:mMgaH36cux0i9izQy0a53LdQSzTVD6V/uP9KHH7uE73ilW0wC1xwGTqd4ng7WI7xlydgL7TN1C8P	enc:v1:MrwrNNJT6USkrFGaXPeCS3JmSCLasGDQB9fZmYupCeDsTYGDaZtKyT+GYgxcGIzLYoqyKi6CYoj/dmxM+Tmj5Wjs4bTAiQ316l+RGOKlPTmJArLS	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.973	2026-09-23 12:12:47.973
bf7e28b7-3df8-41ff-85ea-0d5265c7646a	61310f5e-fc90-4ead-8c8e-f2eddd2e3f86	612310092	PREM	VIJAY	LOKHANDE	Male	\N	\N	enc:v1:Pyp2wIuCg9cGbjIRH41g1DLocghLNPezPKX3H14ZJWSHrTikeUk=	enc:v1:wFd8ZB3Fug2ArK9eiQAFBi5Cdjy7V4XEUT+eCOa1gnsW6LMfXbJ1vK/3gVp6df+M42yugasUN0TNiaOx	enc:v1:1BrQKNaDi9uIKadHg5y7IeWrG7IXf8D8Dc0+g/3uWoJcOXJplBVho2lKKL8aFHjEArszUvBrOrLKI7Ri+2RgWCJ64/JJA8ZXYbmTWBE8Tvnz7vyFxBUS7Q==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:48.117	2026-09-23 12:12:48.117
9a0c0a14-443d-459d-8537-7e269a9ef887	d014ee61-958d-4a97-a056-12765ae2e250	612310094	MAYURI	SOPAN	MANDALE	Female	\N	\N	enc:v1:3cDVqPWXmME7qEkJqc0WV9OaO4XrVDm4oN3Csc54RypZYktlJSY=	enc:v1:FE3Bbpy+TPOReBHWBcp1pxp4D2+v3qC+UWhqMlhhMrDngGQoncJNPhwcIZ8usdPjzbFjIJ8HVWiSe/E=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:48.259	2026-09-23 12:12:48.259
d2ff037b-4e15-489d-bb64-959a09259978	e5c41d57-e08c-45dc-a49d-3dae168d502f	612310095	MITALI	DAGDU	MEHTRE	Female	\N	\N	enc:v1:yyWJ0EMzqjmGIC0QXRfDVAVOW7fbNPMwhxVQY1rg7OrCPKpklRs=	enc:v1:S7XFcUFB7gFyVV/d7U1c9KCP9LoENZqqKpgwxzxXnINC7IYi1GELOnVbyfdcbxCG1tNj72Gyr5IQ0Q==	enc:v1:+MxfLsOmAhbalY//vlu0kX0iDTAdTBoLfqtF8oBd2q7RMZrgB1M/2IXh0jEX4mdnNnW5LPp3DM5mGlSFNN061mHfizB3OBC/nFZVJulyvmbHPFiQwe+y2lwXD6+AhV5hOa3k	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:48.331	2026-09-23 12:12:48.331
b8b1aebb-077c-463e-9204-2afec831a282	b73e1784-d4fc-4ef9-8f12-53e91e5fdb50	612310096	SANSKRUTI	SAGAR	MISAL	Female	\N	\N	enc:v1:+3bUw7J9MI2tT8gAtC38bEqTipobASPdInmEfDm2IsQkx9Ca+fA=	enc:v1:Al7WvvkF4cukNcGTsH26jQ2MIRmT0pzebybRx6ciTJK5y1/BC2pOkq9HwwlgFPasUAq+RgM3nd+q	enc:v1:si7fqmKHjCT8mhJsyHgA5vjp2VoWBIpwoXf2A1MvcAzCKLKkyunlTTk5oHMcIzT89Pg+/cvHRhm2IY6OUe8dF8SyyVqi6EY=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:48.403	2026-09-23 12:12:48.403
0a22fcfb-a7c5-44c5-9f69-1a9342675f0b	de76dc83-ce3a-4b13-a1c4-4dba9b7b2856	612310098	KAIS	ANWAR WANWARE	MOHAMMED	Male	\N	\N	enc:v1:d5bWGoqwTC97CiJ0kdruEXqKEwHgw4qn91vlFxQg1XmTxE26ECg=	enc:v1:xLfotApDDs9a1LmezCwG1PzKcboLm4ecBdxf+j1txPPOjbkkIcHWqGdMUpwpUshQ5RYJTJ/6BZhJef7b	enc:v1:bpxGk8T4uG/QaZ38Gj8rTJL2+OPnhA3EZH1Moi/a8LieUn8PfTMHvOZdZ2t6STU2yttil97jqahP9wM4k1ZxgDMhuMBMAE1wno2a2MWQZziBVGVd/EsAsHhcifvPepLebgeW1xLXm0bsqFw5CRKCt0+EE90=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:48.548	2026-09-23 12:12:48.548
bb8f9ebf-a08d-40a8-a3a6-bbb76278a154	0d848c05-9eb7-4653-8632-187c71997450	612310099	SHRADDHA	MANOJKUMAR	MORE	Male	\N	\N	enc:v1:034Esp8sQVqmMF21TpKWH8Bc/kyF6k07iJ7UZ2/SA9XYEb4hwD0=	enc:v1:ILv/1tnN+azf8j8LDfD2QYtD/elFiPKCP0Cv3HtXvrbgTYbzrpCM4BFbpzpxYCWn7Ry52ku3Xqo=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:48.618	2026-09-23 12:12:48.618
33558480-b600-4081-96f2-694f8f15abea	cfe4fb8d-9a56-4c4c-adc4-57f5b3186cf4	612310101	SHREYA	PRASHANT	MULEY	Female	\N	\N	enc:v1:ZDzuXuzQd8BNzeWzUN7TriV+iann/GbjXHqX3oSXEZqdOV57t7M=	enc:v1:XE5ughfNs2+exCoph0ifBm1BfTkCqGiw4fMVmJHQ7zf4k05BWIaVQ+7oFhMQxiF+vuF70JaJ6FqY	enc:v1:FhZC5eEnpc8uveL64C+CtB7Ft5HD4hYd1FHRiCbP9HEm+7s+FKWZwgD1+4lnOUKi8PQeOR3w3DkjNbp1cdefrJNl2f1x2+8Irb9RfLBXITqzUTdQLVVmRw8+sPerZJlNhjkuHj8=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:48.76	2026-09-23 12:12:48.76
6bac7bab-dc1a-49c1-9843-3d24ac8d953f	50f329f1-e4ed-4d4e-9209-bb5e01d0f02c	612310103	SALEEL	SANDEEP	MUTALIK	Male	\N	\N	enc:v1:qb9SDj/DqrCIs217K8qwVYfzqDnqeis2PTIHKInF1PkzRBA4ofQ=	enc:v1:6O6Imr3E8NSBLZK70CR0TjdqGWHh6zWp2L6cqT33RblJMRrLahn1uEuRZBAKXmWktuuE5kWZZY201M8=	enc:v1:JTNWrEV9JfM3q6eQNRJHgA9znUGy4LOzx6FKuM1khE15h6+LBuoG0TqsFpYaTONZgzryTXRYK4DphVUtwe9Ad7iZRUIrYijZDm6KUjSWXF10RF68qrNCX9F9IUQ9NUyiVj6O/LXJcETOKlo8HAW6/5YpYg0=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:48.907	2026-09-23 12:12:48.907
b3acde93-2053-424a-84a9-89ba8a4c76df	3130b4c5-cb98-4604-a474-ccecc98fe0fc	612310104	SHREYA	SANTOSH	MUTANGE	Female	\N	\N	enc:v1:z/Hl5Kt4HEYrEaedJORPL/KxrCvws6biS+QHFeIlNCpqXTHtHR4=	enc:v1:Mvs/DoiY/7NufP8tAvICbs7JaqMfY1oI9je0t6GAaUnKZgdBgFpJV23RCgMFM67Vw04rc0MX3Gsy6vI=	enc:v1:fZUDfkgJEABzY26+2jNI4jcIq9WV/DBBP2D9naZ17HyFLpFUL0p7eH/ATt6TO0A/XYm8ZMBtuZjH8+GxhWfal0/dmZbE0yXZzuMQyoa5MC0=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:48.979	2026-09-23 12:12:48.979
ca867cff-f8b6-4669-9e8c-c86cfb020c72	fe7b7e4a-03cc-43d9-96ad-686a861c6dc0	612310105	RAMIJ	MANSUR	NAIKWADI	Male	\N	\N	enc:v1:MrwZjINBK2PwFoKvnwIAos4/Szhad8lPL50iXm9Df8hE3U9AhA4=	enc:v1:e623a/MHueysV+hHm8cmFE0H1EKK4JxHW3N+mNNQinOE5tAz+9iuAXvIwLJUlvKeiEW23IPjXO3iaOL3	enc:v1:ns3t71DR+FVLRLUUye3lc/jPR/s83m8hOfzn5ZJY14bw7UsNx5WFmo7npLvkJOgWewopgIBt2DYd	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.051	2026-09-23 12:12:49.051
84b1b333-f77a-4ec3-93dd-5a31ebc09089	cd223451-01ab-406a-90ae-546ddd000f8b	612310107	YADNESH	JAYWANT	NANDGAONKAR	Male	\N	\N	enc:v1:U3effIB1fh5AvPHZXDfxN6b4GvyV3bO72OkCQIdD++Adb0d+2ik=	enc:v1:NAnP+NbcKGxBTuiirfq2MWIWnsXs0pQHHRjHdhmrwFYM19SjUdvjK+D4o02CfIfR/EcW1RIOpp5p2XK5kO0N	enc:v1:UviAurvSSWfyzz104ay/HhLWbQM9mkmbABZlVY4AhmI8+c20YTklRdheTaJdRT2MYFpx7AW9B3RTzuDZ4vuuNjt9bxQUaiERpB5D3K9bV/vxsxezBFqM1z/jSgGkFmDWizcgng==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.196	2026-09-23 12:12:49.196
a3bb244b-feed-403b-9ccf-8ad651c6532b	a549a80e-d8ae-4d0f-9ae5-51b2ec53547b	612310108	GANJU	\N	NEIL	Male	\N	\N	enc:v1:GRzydAfYNZAIVCGCsJsdBli+BF8ZWdigofQEIOasSQchkWdlHZs=	enc:v1:BcsMe4/XVMjTGs514iI94yHURkLfN0lTM73rAwNxqWkbwIbVB9zCWDaPd2zXbburJn8ffXHANQ==	enc:v1:dB1pizM8wwzzhUqL6/nE97w0L6q9tutfkRNYJevOkamzMtY33Sd+7GLTp7v1F0Ukt+xjZrbSZoL9FBiNtHz+NahskZyh15mEs27dggXKRxDsFdgKtYgs	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.266	2026-09-23 12:12:49.266
53fd514d-a276-4b0e-aa98-4aeb18ea2e83	e31df998-2907-4bc5-b3f5-f6d790730dd4	612310110	ATUL	THAKARE	NINAD	Male	\N	\N	enc:v1:3wYy6q6WVex7CPR0TEshF26viOO8tu8b6fHtjdH4gkbkgAEc7LM=	enc:v1:9IxTJMxA4fxnuTz8oaxfti6OQNcqU8/lCybOOxWEWovROqu5oHxkI405+aCFcHVSy4JzuV+pzGDy	enc:v1:0rbwKcvnd86cEGMMIsUw6wgyyoUbg9Zzz7JabePHn33wFUaI4q5GH1ej68zoPxmjR/MUx/80MrfibfAW0PFxwg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.567	2026-09-23 12:12:49.567
0ce18e24-5df3-46a6-8154-173152fc908f	7a5f0876-22c4-4407-a15c-25ee6b7acba0	612310111	AVANEESH	DEEPAK	PALAV	Male	\N	\N	enc:v1:ZAlwnWBUtbm6q9UDxGmVmzotRfS+bcWf0jxDRq+VJPTSyyzSH5k=	enc:v1:Jw0V2kzsrjuYik8YI7+nRALSGIrKEeDyPeyNycziaHfI+wIkkEyRCNyBStWRrkFaDYFkW/Vcxc2G	enc:v1:vzK0VOgdORnSC+tICQkEL4GXUTuc4qjTEMl4pgPyeDbjanMCWV9V918aSZ/ouKSbKnEQC6vXiMTL0kXDlD7cdCsQK8IVNxJXA5gONCpcatjK5Gzeu5A4ntW6Fi058A==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.639	2026-09-23 12:12:49.639
d53e272e-7ee8-4276-83fb-57713a7b6e78	d28c0236-82d5-4a03-8768-2696227f693f	612310113	HIMANSHU	MANDAR	PARANJAPE	Male	\N	\N	enc:v1:6C0D/PQuwrJMUBcgUQaAw2c0JgbzDEXfbRwkg3hxia425+YB4gI=	enc:v1:veb7MhAkDWw8Ni2bpnwCl3OBPWopAJgzwxVAFFsGfzWRf+oggnbjvmVU9f6RBGa7ewib2zNeBGrmga7VWg==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.781	2026-09-23 12:12:49.781
2ca05705-d86b-4a4d-a695-904306136d6b	5c6d6e85-00d5-420e-b820-c55ecfdce007	612310114	AKASH	UMESH	PARGAONKAR	Male	\N	\N	enc:v1:ADrJWAWF9YhrGb+F+6c3hsQNkHVMr0Dly9RNfo79NbUGhM2Mt7s=	enc:v1:NzpSEBYiKC83oTKC6Mwn5vzzxjS9QLEPTDmxOsZwCwx1y3C/jjZB/Q5RBO7fffcTL+BZ6noHVF9JUqSnIcw=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.881	2026-09-23 12:12:49.881
3337cb55-1894-4acf-9335-004bacb7eae3	01811253-5093-410e-af28-910dd72d9be6	612310115	PRITISH	PRASHANT	PARMAR	Male	\N	\N	enc:v1:j/4Sn86eoRs0dcKGxcV5JP4IA3RVGnXD/r46jyUh3yX1OpljAs4=	enc:v1:RFUHuuP8Q7L7gM32K9wlHDvz6+5IlT2DUTM2FGt6wu1j750VDI+YhOBk8qrcKIa6u2PcUDgAxwCakw==	enc:v1:D7+tVRlwPtkGzqBtXLxKvwtsiYAdztdFQfPuUWHS61W8FqheywEHRNxMQ+V6+t6jsf8oxfK1mDHWosUeGCOshg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.952	2026-09-23 12:12:49.952
d7671f3e-00f6-41b8-b05e-f94cf53d50f1	923b9e74-c4ed-4ea7-8fd8-275da35b7ec5	612310117	CHETAN	KRISHNA	PATHADE	Male	\N	\N	enc:v1:MZgJcXXIdIGzBxBpQdINz37scHa6u5NDtcIoRyNZ30tHAbXjS9Y=	enc:v1:nzndqecFLCXdfHaus+9/AXODEPN0wRp9jMODsGUw0hFkdtlf+Sq09Dxa4b0UD3WoF1HXbPzQqCjhLoc=	enc:v1:89/8ummDiT/VWFTnjkyWT3wEaamG0pX9RY99Z/sbIRtriErdNGxa13TyViWv06Uf4KznkOnFoCm4mLkIGDfpo6Jxc3iFhytx95jBJfexXIQf932cMWQ=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.094	2026-09-23 12:12:50.094
1c746118-dd52-4fbc-a3bc-d1d3e4b35a27	ae685a7c-45fd-4a31-93c8-9ab19fcc9360	612310118	AADITYA	NANDKUMAR	PATIL	Male	\N	\N	enc:v1:BAFSnmhKHJ3uEYXLmeiAE1XsbaLBZUz8V7w1d3s9ZldTvYBW2v4=	enc:v1:6NVOOElTsRKy5YV2oAtmpCCb75BgsDfJg8hoRnGpDmeRdnBMDTf460oUOfNGfFm8OFvcdrYL	enc:v1:4+2MLr/91KLfTXE2Dn3PkF9lAd1t4ML2xTER/RW4HSJi1tOp7KCjVGKdg3cyV506Tq0dC0w2jtv5vjgHxZwU4U+wub9AjjA7QK/PDkOq2DTLccaZxxp1QkxeFMEFcfXaLMyt+8ZpBMEn9FoywKrZin4jHyX7E2OV7+GMIw0LbGuV+Q4Imt8=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.164	2026-09-23 12:12:50.164
40f447bb-8c59-428c-8f8f-df2c38433080	bd1bada4-f195-4996-904b-47f7dadf8b2c	612310119	ATHARVA	SUHAS	PATIL	Male	\N	\N	enc:v1:eP5m6dkFre5inAQicDfhfUfGCYduXiYBC4t/BElX7ZT02dYE3f4=	enc:v1:/hZmfLmcvOSIffc8xfEXTZSxoKqd6p1uEHCOdPVgqXyu4//OiZSZ1fFoj8SPrrqopA5VSmDefPY0	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.234	2026-09-23 12:12:50.234
7747f2af-462d-4d95-982d-0f19d10a11d1	f0f2f7aa-d6bc-4daf-90be-24dacf1e757c	612310128	MALHAR	TUSHAR	PATWARDHAN	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.889	2026-09-23 12:12:50.889
762d2065-3eb9-4afe-8190-2c57b8e66a6b	55c7cbd3-db0d-487b-b5ff-3feafc60652e	612310131	RAJAS	ABHAY	POTDAR	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.142	2026-09-23 12:12:51.142
10a085df-2cd7-4c02-8823-718b0c60a52e	4ebf32f2-47b2-447a-b718-21a0decc7602	612310122	NIKHIL	VINAYAK	PATIL	Male	\N	\N	enc:v1:7vzVBQQWYjungZ219aaoAQl0bNKzUkw9L8/tTSjUPsuANSMaYdM=	enc:v1:Ki0hn+hi+r0OemfLIr7VkAIEjxzXMCP8K5xL0I+IV16q9m+jcmFi1qgGwQLBG32gWtRhPiL5+Dqn	enc:v1:4Ub3s4TYKPO30z9TgIem4QEJEpbcGX1sVEuHoywoyzlr+VHxheYMCaf7NHn/5BIrilTf7HiYD6MIGukXNvYf0y62aExEVY1M	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.449	2026-09-23 12:12:50.449
5d1998f3-48dc-4b19-8ab8-5fb1f05a2821	35436640-bdff-4600-898b-454a02699e13	612310123	OM	ARUN	PATIL	Male	\N	\N	enc:v1:3LZH8+bXLrJ0YrMc6D0B0tkq3pWSKZo3Jk5ynyebgEE3t1Fch58=	enc:v1:optRT6B90OLeKdQIJfGaNfHfEpVWNo3vbcub7CJGkckwh+ovBH/ayAHF8OSbZH/2nHsqnGj9ScZE	enc:v1:wkz2Y76NHStU6RE4q/MWp4VY5X1oJf4/Y+JJv0fl07uPtKKTmsdCb1oslN0ssFnfHx2OsQAgKg2a3Qk3j75hshrWwJ8tn8jQc1vB	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.525	2026-09-23 12:12:50.525
776c7226-c11a-40a4-9345-005973db856d	b8ac1207-0f05-4885-bd7c-0e5b522c6fc2	612310125	RUSHIKESH	NAVNATH	PATIL	Male	\N	\N	enc:v1:njRQdtANC1cv7L1aie0kDSFA2tVFK0nyaEhHJmjkoskt4ynTZ4Q=	enc:v1:Igi+5q8hQD8/ZryvnDnlXO++OR92sqQAVNqbbunIE9rHTA4lOQVP+vTofpv62nMEsZrcBc38NPeL	enc:v1:+PRmKCIAZk0fIW9uWgpzazXEnWCXezzqX0ICa0woT+sMY99m5TbnwS5hBsCY6Bi945YxL6FnmJMjZ8pkvkyTozpqGbuXRk49pMXFdCXClw92aNMbuDLe5lpJnzaHshie3MFOKZFs	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.674	2026-09-23 12:12:50.674
eebf40b2-d0eb-4871-91f1-2f3bcd4e71fd	6e6566f2-0b04-4e8b-bfe1-ed56b6f0ba3e	612310126	SANGRAMSINH	HANMANT	PATIL	Male	\N	\N	enc:v1:C9VD7uBl/CfUj3SqLyLF7MtWrGfL+3+l3sJ30FCuw6JAAYjQ/bg=	enc:v1:CGT7SuWyzpLtemXlpAw3lCLPzZBuH2hPNYbXvcaeASTDsP95T/Tsv6MAR3vK4LNTUx6hWbwLWZY4	enc:v1:mbxnf9k1oaNSUfKHqVQ/aHTAy8tl//scNc596Vc+/9ZNcNugUWtWD/pr/p9XN0YYK1Fiberi9/GpU1d2mr52nG0OPO0MTsVapVg6KFawZPh1mA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.744	2026-09-23 12:12:50.744
c88c1c3d-ecb1-48fd-a4e6-0388bab1c968	9fd30c98-e435-43e1-8c18-70f4106125c7	612310129	RUHI	LAXMESH	PEDNEKAR	Female	\N	\N	enc:v1:yTkez69cEEhorD7SlFMP+1bBo8KqRjk7nbVIK5/kLTeG1PeVQmA=	enc:v1:FLI1EDjx8MtKsmo41L+X+DolDB55JN/f8cRYmVaUBDhJ6qbTRi54IdlJI1tAKCYY0/Gt6KA3MCSbed51	enc:v1:PIrYikTPYQmZFHskyVGwyPH/7cQ4gGzsGIV5voFE/cFqEucU9m7M7mW5j1Zr2+QSPjwWhpwHsdgOZNoiCinEQS9eMUrnyqFEZ95ANgAQbnilR8/DOlPw	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.961	2026-09-23 12:12:50.961
d0f9f49e-f359-48c4-a08b-fdea12f8b870	f40acc39-bb60-4a1c-afa5-013f4c159373	612310130	SOHAM	SAMEER	POKARNA	Male	\N	\N	enc:v1:tC+Eu8eLUCNgPULaMb4uxVLBid2slwqoiE8ymrWqpw6pJt7R5LA=	enc:v1:Wo/dAK9cjPS5lfwOrfdZJcfcenl2/HOIl2hl9Z/jGzJfhsR7y/VsXBa5IhAwaSr8tepkrwAYnKUpr9I=	enc:v1:us4KaeEd92CT/VQOFhIWNgRbvjj7HxyhoYI7rGKu+XJ/hBDAPdfyuwI8gBOvAN/wgaxG9SeElUbgngowxTemiXFR8O9nxe4xfqx9xHsYzkxI5XIxLH4MHqWMhQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.044	2026-09-23 12:12:51.044
04e751bf-8db8-4d5e-83da-072b4991bbd6	44ce760e-2300-48ee-b2b7-bddeed031cae	612310132	MANOJKUMAR	SHAH	PRERAK	Male	\N	\N	enc:v1:AueZVKXcQIluT6IpBzwx2aKhluhoDPx56vbE5c3+JNcu7TKz94Q=	enc:v1:E25pY+RV8jaShmnVMyDrVy/Xf55oLzQXPZQFD8EBIaUsAbMKMBl+nbsfEi2v+wcOlYSYXZs5GT7hpg==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.213	2026-09-23 12:12:51.213
200d9408-548e-41a1-8274-acfd6e6684c8	9f0b56b9-2a9a-4486-a597-e528aefc8382	612310134	ABHIJEET	JAWALE	PRUTHVIRAJ	Male	\N	\N	enc:v1:38T2+dVTcnoX7i798mbSLCcRLIFtp4C2uM5qDC60tGUcR05C0EU=	enc:v1:F0BLQ0sf5dpygh3lWq3WN1fB/G7b3kdPMiwh3z0gquMhsYLP/MbDpPvHrkDF/82Ujn+zixH9eO5/OouS2dA=	enc:v1:xWTZshdjKvcCMRxLa6+dOOWeQCYSeMQFitzwyPEHU0WqOsELSy2xe6KOyQwSTPnS6rO41qPe0lFgW8dDLxD7s0NKYFvZ2xdqsHLa9U4fF3X2x11quNthBzqOHs62bUh3sq7YRw==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.355	2026-09-23 12:12:51.355
aa8986d1-f34c-4f5d-80d9-41b0f0b325df	693423f6-b4bc-46d8-ace8-d86c4716b72a	612310136	PRASAD	RAMDASI	RAGHAV	Male	\N	\N	enc:v1:gTgFxD5nVyQ1ExnJ/cGiIUKQ9aG85IaUoI7Wdc3LvHSvby/OdO8=	enc:v1:6/iorLdVzmQD31Vf3iVMeu/So+gn5ACcd5Rj0fpZIT8oPtYVc/Th92Wj06rqnpIvtm0sUDRVY+ahKg==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.506	2026-09-23 12:12:51.506
15e5e7b7-b0a6-40e4-8d2c-b433f6bced50	e7392227-afe8-4957-b0e7-8abffd34e22d	612310137	PARTH	ABHIJIT	RAJE	Male	\N	\N	enc:v1:CW7c/kVxLpyw5dqn1AoOrrWyZ0/UVES4n1u6jzJIKHmhF0YywcE=	enc:v1:5xvyVkTaZMoPLhRhlbLxYiS65kzkDzfN0X+IO+o7lByUyl9Mi2a1Pc8o3HaZhAROR2k+vhQxrAU=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.576	2026-09-23 12:12:51.576
cafd8993-b9ea-44f1-9b09-73264f2029e1	869280e9-23de-4bba-9776-43380dc9ef2b	612310138	AMISHA	BABAN	RANE	Female	\N	\N	enc:v1:oKMlR3/1zvbUHjKCiD7QHnQWmeN4VJbtzfd3osc2/Gp8AeURtJA=	enc:v1:CewQ42r4/ymFS0SEhVrJxSsydVYo/TbIInFjZQKFNhFs82ACNl6Fndgui5zuYHpZfvpqzhQ4EhQ=	enc:v1:I7ce7iR0ww35oSaP2VC9/rT1BeprNpfjeLS7UF05ziF8moGjE7OnxI4emYEwb3uRnrpkudgjLm0R50GwTA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.648	2026-09-23 12:12:51.648
c9f2fd69-d47e-475c-942c-a1bde1e653ac	b3ce4692-de01-4cc7-9953-02602cc2758e	612310139	GANDHAR	JITENDRA	RAO	Male	\N	\N	enc:v1:IurID0lHZDnpndySEtB/okhS5dkL6gO+Xc5OWJka55HRT3CoYIE=	enc:v1:/GCTkpjR0plMDjdvuafRf8jCzh4lIZA9OBY7a2i2xLeHEBjMwiaKCJColcJd6sevNYx5BmImKw==	enc:v1:sSINk9JnQepA81Eg366syTmiMRMADjK0r1ntACdYvQiL9C+6aD5YIKhLYwL9pACgYLZ7LB1VEP+07g0gDRx47f8Owu0=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.717	2026-09-23 12:12:51.717
57c1af34-181c-43b6-867e-bca235945fac	5b1e76f4-d96f-4eb9-949f-54bf430758c0	612510006	ADITYA	DILIP	KHARAT	\N	2007-12-02 00:00:00	\N	enc:v1:Ml+y0lYPrBl48pE+GaXk+zL/PouY0I3wZk1QQ9i+xu5m7JPEGcY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.125	2026-09-23 12:14:07.125
50e43b3e-3177-4a28-bb0a-22a71f6c73d1	ea002621-6f9d-4aeb-92c1-19a4a6f1c639	612310143	ABHIJEET	SADASHIV	RUIGHARE	Male	\N	\N	enc:v1:34K2/H+FDqMMxRdV/sP2lZF1DOYl3rzDbiMMOgilQbX1Pfjn0XU=	enc:v1:+OrHQXJKm4nntTyHGFsMrnhEkOgcSyZyk0Yq3b4ZDlLlascdU9Gb9txqtzLh6eiSrmezC3gflR9jTGDY	enc:v1:VpHa+T+1sxA9pmlO15D+x+Ywyc8Ry3+JQouvYPBmK+MzQ+kX6uUjofKvgYbxONUcKnwkCHDzDOvnD15Gbw==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52	2026-09-23 12:12:52
7846c69e-9926-40e6-b536-84b0c29a8c17	8a6f0ce8-cea4-499f-89d0-c8210b4c61a0	612310144	ARJUN	HEMANT	SALGAOKAR	Male	\N	\N	enc:v1:F4OJllCQmcb7dKISeqe7GaexmnSYUtaolJLjIsuwRN3pX5PyiXI=	enc:v1:SOKRxOUkOwFx7GqmMYyRHu8q3ZP4hoRLyO4qm/UCoB7CFR9WcYIZgwCBN/DzBlabEcxyW3sJ+PjqnpJYKw==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.073	2026-09-23 12:12:52.073
53a5717b-93be-4553-8449-1daa15d508a8	40993209-70f6-48fb-a3a2-44e3d8ce8f06	612310146	SHARVIN	KAUSTUBH	SAMAK	Male	\N	\N	enc:v1:Oti38q1FTmyBeo05ItLtaeEB0RsLb/m2b764rQMphuGk0ivF+ho=	enc:v1:qSfUAc31tzBJu/Ab2MgxoWDMlr85JEClMtygKu2sgt6VBoO7tde8+jkPzsfAqMIo1m8kC/byKhqt	enc:v1:lF0hTz4MXIC0tYZgLF5L1RN6+83YSslBCEkANApdh2POE7s8d/6dRHEUZEh/BsPj/3kFGh8DO2+eiMtT/dqZJwtqnc3JS9Bdcn2m/N6DEjbxlTszTAV7JBxqrNCNUOkVRkqB/vxT2AO/s/oMEQJpPLsJ6eIXKplEXwH4F9hd	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.217	2026-09-23 12:12:52.217
17f80a1e-3315-4a0d-80c5-728a82987731	1d8e9916-3bbc-4b6f-b53b-e68e0b870440	612310147	MRUNMAYI	SAHEBRAO	SANGLE	Female	\N	\N	enc:v1:4YRbMcWQnzOGDFIUgJ7qugm2lWjQvPR8Lt+Les4w6hNFAGDBIoU=	enc:v1:bUvWE5Cfdz4xGp/VW5grqMaIaFjQIyuLq/vtm1gQDj8vdN7JQlfLcT2gbd7FonRHZ8ix+uf8lZqC2w==	enc:v1:/lQTJ+l1QNFzwd7qATurngzX+zJzdAt7s3LFu16AAIVjxOIQVsncbQBRNKsigi2cZarlTCbCTEJMXrL2HEOtmKr3s3byHjKHGVPPaR2aHNnE4027e1GQIycQ	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.288	2026-09-23 12:12:52.288
3ce4745d-23f5-4444-ae71-2990f791becd	eac8c5a8-9854-4d80-b212-16c267725afb	612310148	NIHAR	SHAH	SANJANA	Female	\N	\N	enc:v1:2wakAddheqqBf7nZktTQXcUhD4t1wFTr+2ynzA0+Dk6syr2I6RM=	enc:v1:JBox3g4qlShw4dp8EjH4DgqXyw1sEoQxuU+HpNoqs62fAvpX9/eEYbQrNnZLY8JJQFtFUa3Dqnat618=	enc:v1:0ETXx2vOJ4jDQMmShPApwkQGHb19mYZb+1/nfE/JiDxTS8JUd67oozODrcwqxlOYtMs4yLofqBdAYReSEMEJQmRzgA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.359	2026-09-23 12:12:52.359
9ef7ee59-29f8-4e73-b96b-092667825e85	483253bb-ec2c-450b-9dfb-208512e7cc6a	612310150	SUHAS	DODE	SARTHAK	Male	\N	\N	enc:v1:jtDm5fpy0o5MnJ1RgSPN3Clgk1bLfAOVqyxRKmkHIwx/IZie1aw=	enc:v1:Zi3Yf2b36VMYIqGBfmTP8nWmNJpKtAZMKvPhCuTfeYkvVgOfZZ52t0RCBncl/cyVEhKyFPrnGLOShAI=	enc:v1:dDcXSJMKdca3Ly1TQruYWGrXl6dN6xZVXP/5RIcegE2OMTfSWb8xmBh7c2FrgFPCZE3e0IkdT3CHDn/HsGIOiF6fJivk	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.5	2026-09-23 12:12:52.5
619593cc-c9f0-40f4-8c69-a55f275bb409	41a56fc4-4efc-4729-b7d4-7219b129520c	612310152	AYUSH	TEJAS	SHAH	Male	\N	\N	enc:v1:swfsqxxPO8oGHeCc4zTdVz8lOrXnxr34xrvgfnj440TLUVEntw0=	enc:v1:EmnoEYxifuzojc5CaKZ/EhiCswpy88mQ4KI6zBvP7+pGUIogRkGp39x4RGvnmfmlGVmp53/G1FA=	enc:v1:mZu/DbS1L/A/WognFCNn12+g9c+CHVS6TlJhV87PvzSloyGTYPuqBB3X1V3J0+ZC5lOaK/w2LRdj5lhNYQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.642	2026-09-23 12:12:52.642
2675298a-d7b7-452e-8e04-5d43fad58a09	13d50e08-411d-4a5f-9bcc-e6a9931fc4b2	612310153	MOHOMMAD	ZAIM PARVEJ	SHEIKH	Male	\N	\N	enc:v1:Np/1dNOd1Dr0mHTW72r1Lw09YH1kFzzKNxMfKvXwRL2E9d3ElRs=	enc:v1:pnlEx0Ps6GZhYInFsX2AztoJiuLPPsVqa6kWqCwLY0gYBsk6xvjkOoiBI4r9JGuEwuwRie8+	enc:v1:q0Kf6vwaB0nStcrzFoi+ebSCfRquGkFb0wb8IpOmmCZwEjoXBvJCRey5dfluIHa1vcTXJCg=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.711	2026-09-23 12:12:52.711
22dd96f1-fce4-449f-a883-29f0c756e5f3	b8cdd91f-3e1d-4e1a-bd65-65daf9608284	612310154	HARSHADA	MAHADEO	SHELAR	Female	\N	\N	enc:v1:S0mXX/GELEb/LHlzUdEYB39CWjJ93U3zGhq7vu/Hf8EcSsga7iQ=	enc:v1:JvzjxyZahVNgkGUn5ESMQUmGFGDH02cf6CZN3xFuynAxMcVxVAdgjjOxrxyJb1sBqcimIO2tIRn2zg==	enc:v1:86eKI+LLy7IvXiqghQhgxfPaLrP379untoyFlmyFf+nA+lr3KvFf4EE5vsyOjS/IHFGaGUZusl24Z01TTMk2lrs=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.782	2026-09-23 12:12:52.782
e87f4756-ca0f-4143-b563-cfa6b8ae6407	5982290b-a6b5-4c25-bf33-2aed1c5aef2c	612310156	AAYUSH	SUBHASH	SHINDE	Male	\N	\N	enc:v1:iuql2LNhFNFXAIbBawJeMLK7ZEDly3xzuLjkiLU2xcUh36hL+Wk=	enc:v1:nXGAReJN0ubL5UypQluamF1S1XMh/q8x7HSvHQgXtdoAQ/dyGvCCd5AfF0CVgzh0Kha2QjiU	enc:v1:rktHNfisp5gtFtNVHVWvEqKIy9qcLskplmhdBi6idbU3TZHNf/GMeMdLFA4RChPuNY3awlSHmkUfRN8NjjFsI4DoWtxylDpBPj1A	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.928	2026-09-23 12:12:52.928
a72005ee-38ae-4121-a6bd-35df4a3dadd6	ce85a917-0754-4edc-8a76-831c20436fca	612310157	ATHARVA	DEELIP	SHINDE	Male	\N	\N	enc:v1:YmnULQqVj2rNCjBzv7OiHY4ofAstEu28HT8z6qI64m1vv8fmMMQ=	enc:v1:YPMZCJ2zQ9xcE1xggysLUrP4mHJU3NbNmMH1AH6I6U3fCXxX4k3SmzBCJ//4zXzJplzxpMnPLb+CNg==	enc:v1:qux+QKWfpYgcpdTbqwN56N1VNDiXrioOLwlw3JP8fatTZnRXnpeasp9lYvBmLFyIc3erDsBWAK0eQS2Z1251KBF1GIf8	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53	2026-09-23 12:12:53
b40001d4-add9-4fca-b5ef-69466f52e24f	a85bb150-b8e9-41f9-ac01-e0f5197f9892	612310159	PARTHA	RAHUL	SHINDE	Male	\N	\N	enc:v1:u9xIHZrqyJ19uCcevASAu+WaKWtILaOFvxZdiBjauiRSLrrQx3c=	enc:v1:49hFjB15lny1lvuec6XwVax5MnoRN6zLcTs1GwZe1Hg5yX9JYstmRtC+sIUDepcymamvMkaIq54I9w==	enc:v1:miTP6W//uGGArSRbXqOVin7cXkSIhpfrFdlAQH7w/VJQebyzEL//g/3PjWJSLFMPrv1DbX0dPkqBAPdCZo1bvbN2sJr9efih	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.146	2026-09-23 12:12:53.146
edc8f708-7353-49f4-a39b-a6cecb222db7	11b61313-b2ef-4f96-8294-51d3b4a29905	612310160	RUTUJA	SAMADHAN	SHINGNE	Female	\N	\N	enc:v1:+tZQ29OdSfkosnKJ62vfsDUvO3fzza8TFndpQ8HRDcHcYgEr/XE=	enc:v1:k+FLnxcg3O9M9CNajYS2821v/hoJSrzsDsVPm7IBnv9EeIpYWti/vYIREkOhiGBTf92YN+R00M/1F0g=	enc:v1:0oX44q9yEkCUGd6N8bV6zDc+tDzLOmcnsw25CD4+TYoVjJy43T531rpTQh40dCWlxHxCPRPXPqRNmMz9qRt5j+NGDLmsSfzSqInYKm7I3qp+SvE7GRuk	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.219	2026-09-23 12:12:53.219
d2182b19-fd59-47c6-9c0e-3f454bff071b	39aaf15c-2197-40c2-a9ed-1dcfea2fab50	612310173	ADITYA	PRASHANT	THUBE	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.15	2026-09-23 12:12:54.15
b1871aa1-865b-428e-85ce-6d4f2a85cf75	121b27fe-c927-4d63-81ec-0584cf51e935	612310176	JAIN	\N	VEDANTHA	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.364	2026-09-23 12:12:54.364
0f5ec3c4-ad80-45b1-8bb8-cf09322ba9e7	33ae652c-bdaa-417a-aa0d-954892040336	612310164	KARISHMA	SATYAPAL	SIDAM	Female	\N	\N	enc:v1:E7y2N2jZYAf4HhjOX7E3I1G0TtMpUMxOq18blWat8B1X/lYQpMw=	enc:v1:PpMSZVUHfmfRL9PElxc1vSrelRUtcnkXd+YXmzaL54ojLPLznt8dscSfZXrxSWbXphPio5CIqyWV	enc:v1:5a7ODkVS+aNQ85e+fUWwh7Uho4E+hl3vHH1DYFzjjSNk2LEVB6hDzTRNGTdbUM/82h+1dVpHcMXei5fbWmxTlSxU6JYzK9KjfPgm3qIWsg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.509	2026-09-23 12:12:53.509
f3f09c5b-e285-471c-93e8-da5ee1c95315	5dc012f7-0f60-4964-891c-25182f1d2414	612310165	SHREYA	RAJESH	SINGH	Female	\N	\N	enc:v1:iBmt6+z6j3KDlPHS3ryJ6eGPQZaTebp4evHOhuLlZrJl7ge45zc=	enc:v1:yYjMU2K7FFQ07+j6tivVVu7vFAcI9SfWQFfc1Czzlq9yowCMrodGV9sh0Jj77fYc70yOMBZbzoWy	enc:v1:0V75h2wBmR9y2L5s9I0xUyC7zFgEi9epJTDNkWCmSGfuomy0bGD+GKO81lQ/4MvbjNqNFZXDVMW49j+F8XXqnV3LF+qMclaWiylmU+VRJyTFaYY4tCOw3WF0cV5Qmi9GYXtARuNIa1zGiA1/2IHmeDzkaGBL	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.579	2026-09-23 12:12:53.579
e6f878f6-6196-4f99-ad8e-fd75256046e3	3013b4cd-1230-44db-a526-fc5102f06d58	612310166	AARYA	KISHOR	SONTAKKE	Female	\N	\N	enc:v1:h6jKdb0dH2iEioxLK92wC+NE8FpL8cVul3C5SL1UfY5Fzklzfz0=	enc:v1:/ZRSyQI7eG0tQma6y/ph/dbLzgp7yUWOBsXC/NpfzIL1bzNQTrFoT1Ow+uYxACfNuaQyaAIqPq1Nqvdp	enc:v1:PyytLC9bwdrPQtpRD97uOQ/zGPm0au1jyHJ4noh5H+Npr2XnMx4aB4bNqItfdWrM1pZzjZe2u7yY0FMpxBJmHemo/r5aRDKJXN8v	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.649	2026-09-23 12:12:53.649
41dc7e0f-2783-4092-b6c2-23fe8f96bd57	f68e0a95-d110-41a5-8186-a8f0aaac98c6	612310168	ABHINAV	ASHISH	SURYAVANSHI	Male	\N	\N	enc:v1:4GkHUehW/oHB4HSzgP9LVOm3CoO1tBKq36Y2CZGmtsWti68UzXw=	enc:v1:1tiXr5y2N2OKBmVh2An3sMaBcYIGU9oliJjE6U2FnZ9usvAUozVQk6kLHB4dz+kcBRg3Ir23qo7LGV1wBbCc	enc:v1:gopznLAJ4AbmmYAWuX8+EoNPKsXicq0S8QY00sjPSFB5hLeJ0Pvn1LqfA23HWdGIMNXBvuYp/gZISqH1Kr1WWJ30TcwZqtBmGdA4I2vznSDOVhEpOctEeaw=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.792	2026-09-23 12:12:53.792
365753c2-a4d7-490f-90f5-7ced0ce64dff	ea152779-2c41-4b4a-b224-882c3939f33e	612310169	VEDANT	VIPUL	TEHERE	Male	\N	\N	enc:v1:tO5aQaxp+scw2/Nd/Mfx9PRaW4fqNPJH3Phz2jA51EVWe1hjyvY=	enc:v1:HhNHd3yPolxVXJg+ryOzGK5LwSjQxNxStWcAMIFrKwmdc0S6a4B2U8B+qFx3TKme1oEbelIeFwaISQ==	enc:v1:bclq2IvNtt8ea7HF7x8rJezue6nTudmeQoRpUo1vXTCY9TKkhFk4KobqfANBaD6W30qRg000Gmsv71W3k1KvHnqQGw3QUEcAlGWhOST65rC2rQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.862	2026-09-23 12:12:53.862
3ef77da0-2f2a-46a7-8f3d-af1811ee48fc	48b6ed2c-1734-4e9e-8b73-293ceb9bef6f	612310170	PREM	PRAVIN	THAKARE	Male	\N	\N	enc:v1:flVq7l5ftlhI2P7Nyk8XLP+1/khyrKVt1s+GcDc1Sqwv8k5Aoow=	enc:v1:4AbkTl6ZP1TN6oQW88OH9UhZSAbfL329Vb2W3W7bH5eEG7n/ac34UULItDxiltnMTosTw3m1lFovgB4=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.936	2026-09-23 12:12:53.936
24cf760e-5940-4f03-a96c-db753eb2f244	7e446567-2e58-4fed-b8a3-c4c0bb6918ab	612310172	SURAJ	SHAILESH	THAKUR	Male	\N	\N	enc:v1:k9r5Va8Afw8+1euTnb4xyCZeywmJAYhm3WWXAnubEFjKqLhmIHI=	enc:v1:wCkAIRNFfnnfToI4OxSa4D+2FqfMRQLTbEaihbSrr+IZkJU8fhCXGI4tgBiKfqxjUjlqHQcXMrvSeQ==	enc:v1:P3t66ZjK9z2dp6bTu9eS2ckuU08HvJ/FRxCc8DNbtB+rg9nUNbs3/4NS76RgAhElP3Dv4s77Ere1W+V5iyWVojJG	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.078	2026-09-23 12:12:54.078
4b07e687-38a8-4cbb-afd0-05d70b2516ea	9debd1f1-ddeb-4630-b2cf-9d3ef53d77ac	612310174	VARAD	VAIBHAV	UMARDAND	Male	\N	\N	enc:v1:/A1fxbsmXKyilW2RsLXB6MjwBCcqur2rDICk0XEQpzUB0L0nSHs=	enc:v1:qYU3SY1qs9Qd6helMA3R3BqtogpO8X1XHS7RML9Es+5KIqNcOCDlgnEEuzpycoalkXcBWfifEy/kec0t	enc:v1:JBfpYvvyWGRxkoGShP3aj2wuvvxCBEhkkuDGnwcE1ItRnz5Me3BpOIHrV4Q9YhUITdXgJue8YKyK9h10ps7cDQ1oK9NQ9g64jz6LOp9b	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.221	2026-09-23 12:12:54.221
be1f30cb-a2b4-436e-ae04-6ca4f0513d60	c612b3bc-7dfc-413b-bf7d-78665b08277a	612310177	PRADEEP	DESHPANDE	VIPUL	Male	\N	\N	enc:v1:nt3ktF5ZZADXyLRhFwGE1T/rJ2+NymagM3SgYd1e+T7Qu7P4MuA=	enc:v1:vo+7sJy2ciYdbWviyBMcKBrN7bHHoCqwKTG+YyqcBtbk38KZNKrys2/kRtN5K7wjKEn122bzJZPU	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.435	2026-09-23 12:12:54.435
7499ca7b-1a44-4880-b524-6f76a8a6e690	c124b4d0-b340-4625-a03c-81a2f79ac231	612310178	DHIRAJ	HAIBATI	VIRKAR	Male	\N	\N	enc:v1:z3rhgH8HdlHk6LX+PVibLHUSjGryPoFAVx3Ax1Ve6K8SBt+TLz4=	enc:v1:4beoD53w2oSPZLxF3HIyjgPkZ/HAisqqa6pdYR06J7Q3idYFWLmPVHSDlis6fUFbzx6Dw64399C4ug==	enc:v1:itY4Pp9xDpW5PqXpUK4vgRax/9LgShn6V6PTzWV7N96kalzwGQ6aqRTtCiStQGAyjXCWaHAdNShjx6BKOUlk0j6PMVBFGrmppg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.506	2026-09-23 12:12:54.506
88a449da-8703-4a08-ab7d-5d3cf361b6a8	83d22517-9a90-482d-80a0-d905118e9d8a	612310179	UTKARSH	JITENDRA	WASADE	Male	\N	\N	enc:v1:tS6tZB183Pp0gKEgTq1duwMAnh9yFgEH+vIGQ5Bkn7AgPcidNwk=	enc:v1:PENsEXVkl8T1PZBt5CzwCmbcaqF1RdW96ofvh1RxeLF+KAJe+pkId1+YAMQ6FYYcX4TbElsWli13yw==	enc:v1:q3Sxaq8/1UQS0gufQ075D1AVJEEG4Z43HGsfn8/Q9+JNXNO3AdpNjLIHsZ3WSHpXabmWVLp67kMs4ug2d5Biu0inAMzj1W7RF4r20A==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.581	2026-09-23 12:12:54.581
85799168-1414-4957-b8f6-2c645f69b4e7	334fd159-a343-45de-9c90-91d36b96b69e	612310181	ANIL	WANKHEDE	YASH	Male	\N	\N	enc:v1:4T4lnpHMqJzxnX35aKpAPoUUYRvyi5V8SlWoA8/qIKK0FJfst7Q=	enc:v1:LjmVMLDjmD93rGlY9WIhKDng4ABKg9je1Rt95rZtmkRr4V5p/VdLls4et6ytj/wv+VbH/NEo+A8=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.727	2026-09-23 12:12:54.727
6eeb4349-3bd0-49d4-82f9-6b426b6f7679	e42ee997-441a-430b-aa05-312ea4e32955	612310182	CHITALE	\N	YASH	Male	\N	\N	enc:v1:3aLLuD+6238jb6Gcz8L10aOSLOiuMrfuzRYAASmXMoFJ+3mtErE=	enc:v1:Y95IL1R+Foii9Y7372+k4oFFWwlMLer/XgHrhBYpeit1UeSwVkWMQGO8V8FyULPtUJBn/HeyiQ==	enc:v1:mY8GO4AmavpC0tK8X/s4oOfQWHRaM7tXBysbFFD60pnu5EeqPM6r3DJixcXsfNT0ttSRJdv3HzUKnbnK/1e/mSE8T9fDkzh9rMQ5Eg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.798	2026-09-23 12:12:54.798
58c122de-c05d-4ac3-af3f-79ddfec81073	c2ae959c-ddb3-4d75-b091-549e362ee804	642410007	NIKUNJ	SOHAN	CHOBE	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.723	2026-09-23 12:12:55.723
99653928-52e2-46c1-a620-4e9bb3d11472	a0cde490-bbb4-48d3-ba04-b213fc93a671	642410011	SAVITRA	SANGRAM	GHODKE	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.013	2026-09-23 12:12:56.013
39096b2b-b9de-48f1-85db-d68086b2c171	b6df33a8-4c6b-4312-b3ca-267c97f6d120	612310185	SNEHAL	VINOD	YENGANDUL	Female	\N	\N	enc:v1:f1knTd1dxVSpx1dfGfVdwVdhgQlhvdHqOY4qoEVAtV8+9ho/kl8=	enc:v1:MvDwYK8y4DzFE/Wwkd1Tbix1duPwl5z4S37FQkCabfNJK3smZuDpxKS1WlTMHmsQ2AhwWACPo71++4nHbw==	enc:v1:1M+f5/ItyAdNiLBZUzfexQhwyWRcJWKVBh782sIY90+vs89AHoFd7XgZ4lhHF73EZwdsuSgAjyoN6RIRSWHE6XeIZdybMaIo8oCQXOZXGMAfihFEpaDWl25Uv+bOse6KhFPE+IC1Ixs=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.011	2026-09-23 12:12:55.011
05c8d156-343b-44b5-8d7a-a141466621b6	56c3c549-9e23-4fe3-b40c-2eb7a971af48	612310186	AMAR	BHAGAWAT	ZAWARE	Male	\N	\N	enc:v1:5rYl2xu7uSAiBUpTyLhHU9owmDSMLRWAN3eSYZP824B0GJVAej0=	enc:v1:CUqwhzWxYnmLVdxVS3NVNEK8yAgwF6auCJDFCR8EMYtHl3Q0mH2AujSCvhuMpDKMtrh0WQlgZJEbCg==	enc:v1:pe7AQPE9/nRA59CdYVzjKVp3mlzfJRDvJgeZXAmPwtjfoueF2+Qmc7z6Bf7/bODSfmgicJAFJFwPG6XoBX2XSYXvGCOlQ16TFAQu09JT	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.095	2026-09-23 12:12:55.095
61f41bc9-0adc-4ecc-80da-8a5978a18255	5812d3ea-159b-4f83-a088-1c58d6b2b1f6	612310187	YASH	VAIBHAV	ZILMAR	Male	\N	\N	enc:v1:ep5REqH9VXYYbBq35IKmQ81HiaM11gDFOBBrGN9bK0T9gRfUvzM=	enc:v1:7vKzcmV8tR2EvYBpbngdnkH51lUJVpXwT4e8+xaUBOPMUhwYa99ULl+ljQflepULCA+MByMmh/SJJA==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.17	2026-09-23 12:12:55.17
31251664-c996-40ba-ac2e-6802d85b753d	ec20ed8c-f0e2-4a60-a760-1b0e754ffc67	642410002	SHARAD	RANE	ANAY	Male	\N	\N	enc:v1:UuroU2CwjTza1EXhpHnhaGLmPC3+lrWRJ6vTVEj0N6NnH6YoHms=	enc:v1:GY7WAgwZbk2MEOb5PngEHeGVRtLfgmvk24mE3EQZ7fDeMvv+JBbCdzyKuND0Z99M++68nm2eiSA=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.313	2026-09-23 12:12:55.313
75cf20e7-5aee-4320-838e-695edc0e5e3f	c77f3592-eca3-4a9f-8118-8e0b3e828562	642410003	POONAM	SADASHIV	BHAGURE	Female	\N	\N	enc:v1:vFPjBwI3Ox6ROEIymobdrV50hwQ1rQxsHVfTBCrJJvVE+pVQwMU=	enc:v1:PvXgkXTRiad1WjHxMRYexiTka+vufgmLCi50YDYAgu7zeGVyJ/2AqrVTKUWcOtVYEZnOiDU19lpJutQ=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.383	2026-09-23 12:12:55.383
65382e9b-ed30-408d-9a4d-f28b9b50a125	260c5905-21d7-4c20-b6d7-d33dedac5d5a	642410004	ABHISHEK	YADORAO	BOPCHE	Male	\N	\N	enc:v1:gl9aW6nInGXR+ehOaU4f0x7EpuL8JP7O+lyvaBYo2McptkMq25w=	enc:v1:CQ2oeRcSNMv7EI5oDNrJa1SLTan0U1vKkV3bywg5jklfY+edzB/4QV3NgFd1ikQ9A78j1iYRjCEYdA==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.501	2026-09-23 12:12:55.501
d757360b-decc-46fe-aa0d-80eb6875f7c9	6c1da6f1-e488-4be1-86f8-444865eae46c	642410006	SANJANA	GHANSHAM	CHANDAR	Female	\N	\N	enc:v1:lESVDEnnBxuh/PUHCL/MNSFdYHJfTkvxaA6edKDUH9Lu0FHlHyw=	enc:v1:xcifQ6nh2rccZl/D3A0yIZS5Q7DtRGYyZkby6dJq3mFZEb8PEqX9z8zC/wFq0fIHtj9oQYcrXAuRQyk=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.652	2026-09-23 12:12:55.652
df2713d1-8540-4593-820c-ad7792cf4c6b	484de8e6-9011-41db-84a3-11cd013f241f	642410008	SUJAL	TUSHAR	DESHMUKH	Male	\N	\N	enc:v1:L/wJrTtAECSO2mFcJvMFAnJnlmi6EdgyCv8D/Qq8SAfljvvEy/U=	enc:v1:lLvgDZjvyD8HhZI8MT3JWyWNnJkjsgSb+1mveMowY10CxilwPHLekjIBt7x7Wp9X0TCvKcpZMxKiah/4	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.793	2026-09-23 12:12:55.793
67bc56e8-aba1-4ac2-953e-afd649d15e2d	c224b241-dc25-44e5-8371-1fb66fbe352e	642410009	MANDAR	PURUSHOTTAM	GADDAM	Male	\N	\N	enc:v1:otKYvCsKSUIBDaoM0/hG/H+oquEI0EVYA2kUjU4pfbERElDn/RQ=	enc:v1:75NKJEhR+c2BR1lacP439jQEYyMdyCed7LPdhSIS8OFYbcPWtoaK1Z/oGAQCIK4kzUJHs7ftlux5Eg==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.865	2026-09-23 12:12:55.865
8f59ead9-fad8-49eb-af4b-c5960f53f6f8	6e73c42a-2565-41bd-8c23-c92b464fdabc	642410012	DHAMMARATNA	BHIMRAO	INGALE	Male	\N	\N	enc:v1:Egp8Fz45wfpM195pA4AXSddQFvQtS3R4aRZzLLpnYxCmnFipVdk=	enc:v1:Rlz2yfdPtix0Vz4Mnucb8gL5yviM6zI+VrmG0p96wnBMGuT3IN7m+3+o6/A3t72BEVqK/eGeUfxnAw==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.083	2026-09-23 12:12:56.083
9aeb9a63-884a-4f55-a260-9f96b6719a4a	8104fb8c-5a68-4975-9a55-43c26ba9aa88	642410013	HARSH	PANDIT	INGLE	Male	\N	\N	enc:v1:nPkAiYMJuK9JGN7S1L62OnS/WZtjZLWt/Z/6EQTvmmXOc/ZkfII=	enc:v1:hliIWIjhqCTwUB7EUa12aM0d6kj6AAS7zVAUGX/EmILvibbLQNUnK66KCc0Y7wolMpCUd4P8ovD6	enc:v1:9VvyV8/mjlwaYExIiaBBOuf/qE+1ig4cr87AKo8pjupdv6eZ2ddUJtxyBQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.153	2026-09-23 12:12:56.153
2dab2528-5b1f-40d3-971d-0ccbeca42f43	b21bbfb6-8518-4134-a507-c4aaa77235a7	642410014	ARYAN	SAKHARAM	JANGLE	Male	\N	\N	enc:v1:fo4SGFrrjopRkKBYpj1PE8iM8kTrx2MU8PBSgCZpYCT/094l9Q0=	enc:v1:em2btPXNy2jz7DrXDlHBCRZYLueUB9evttTspiTYuRICK2kbeTQIEfnMShpzRyc/KT7uLFqpC7njPg==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.223	2026-09-23 12:12:56.223
d3e265dc-5f86-47e5-b017-fdf2cad395ec	6b2af62f-3dee-411b-85d9-9e7d4b1046d9	642410016	SHAILENDRA	VIJAYKUMAR	KHODAKE	Male	\N	\N	enc:v1:BkGgqrPaJIRWF5j3C+IzQ5aqAqa1ox6YAjgqEtbGNTHur0Mktm0=	enc:v1:3ivXZvCMiW6v4XY7OBwpqU/AG7AB1wSLdB+2uCxadfR7SmlbdaIOWhDn+AayX9yAA07rtn9a99JIiFI=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.365	2026-09-23 12:12:56.365
eba2cbec-8822-49c2-be0b-919e0b1c602e	f3f694ed-f90e-4c09-b828-1c2a5d48e5c5	642410017	CHAITANYA	SAMADHAN	KULKARNI	Male	\N	\N	enc:v1:OTD2AzdyH6DDdBG1NrO/uGSIBUC32T9oCi8uFq/NoJ4AgLcY7rg=	enc:v1:dpECKsKryH0Vg7MAD7RBjbMb7B3Or50MpCyCTZwRJacBDYCfQnNhjheY4aOg7XIKSWgzlFsb9odPDGvB	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.435	2026-09-23 12:12:56.435
43ed7359-028e-4d46-845b-edbba807a843	6c63dc8c-ce37-4ea7-8743-387a9b77485b	612510007	ADITYA	VITTHAL	SHINDE	\N	2007-08-29 00:00:00	\N	enc:v1:QWdYzHcsIyCIkXdAs1R7M1aP59QrHVwMfTBsHed11eCZMfnUcJg=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.198	2026-09-23 12:14:07.198
e7ede4ed-dd89-4294-a9a2-4a137259820c	3e975b4b-ac7b-4d68-8e39-0b12a135b3f1	612210111	Patil	\N	Atharv	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2022-2023	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:57.29	2026-09-23 12:12:57.29
df5c928b-fe24-4d06-a32a-5923757a09f1	6bcc1a41-e578-485c-971a-be94067b8f19	642410020	VEDANT	MADHAV	POTEPATIL	Male	\N	\N	enc:v1:cRwhNFHTK4rddJ8HysDdPL2SaVU1fkURL5y2uEyS/Zm2HtZsjMY=	enc:v1:SsbuuZZUqYcrnZxz2A5rf/aAcLKtGILHOmnFvakU0eazLLd58n+CTRcKIP7dbYouV7cOlNjsWqydJ7VrFw==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.649	2026-09-23 12:12:56.649
aaef69a0-cb31-481a-963f-2aa75a8d7627	c53e0192-60be-45fc-b9e1-44c9485ad99c	642410021	ASMITA	ATMARAM	RANSHOOR	Female	\N	\N	enc:v1:5hw79vTIdBv3y/OHbz/qxeePTNQsBMAOdLg0rAcukv239chBijk=	enc:v1:lumPES50fYJfVW4g/yKFvmUFmksbLz4S4ngWFrQWW6RRv1drTdTge3tXyG4gOcBh/PWZZiCjiw5IPVFI	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.724	2026-09-23 12:12:56.724
99888a1b-5b8f-41d7-bf70-230c17d345e3	7df95e14-e7c9-4f17-aa16-0fb97c0f740f	642410022	PAVAN	JIVANRAO	SATALE	Male	\N	\N	enc:v1:Mw9EvwLVt3vnvyRegwALbcYKBpAsMrtapltlNZ7m10B9y/N0y0Q=	enc:v1:TUqJmK76s7QS+m23sY2mYHH4VPEi4t8IGvj9MhDLpwh5SfenIwXQ2Xnd/ndbqsY8NLn3i4R6v/MNXg==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.795	2026-09-23 12:12:56.795
636b5d01-5b0c-49df-91d4-4f5f82e1a3d4	40783a87-d161-46f2-be37-a18121d72460	642410024	SHASHIKANT	BHANDWALKAR	SUHANI	Female	\N	\N	enc:v1:NkUQYc9N7364yp4QYKvAuHjnt5d3ytrxLMSp7jxXd8mBJ10SfP4=	enc:v1:Ng1G9k49QeMXRk2bmugQ169QELqcALRGZzB48jT+vuPxN5ajMfLQlafxVTZCKwHzz81K0OBgTtclnQ==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.934	2026-09-23 12:12:56.934
f405234c-8f3a-4436-b3bc-9257e5b62b8f	ae7f72fe-de93-4bd9-a704-596b4ac3e673	642410025	AADITYA	VASUDEO	TAMHANKAR	Male	\N	\N	enc:v1:wONXo9jWHlXq/fnEq57OLO8y5H1dW3fovbQJg11+uu2nrJU0lF0=	enc:v1:DHLKyiN5tMxy+fpdBIfbADh3UhnvvbpyEhVrENbQC+TjqNbxLQxdsfu7qMcFzLP6WkHl2Psq8YHMWMZ9mQ==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:57.007	2026-09-23 12:12:57.007
688fae97-0c19-4c40-98f1-fced3c74b2ed	f36e108e-8811-4292-9fda-64420ed4746d	642410026	MUKHTAR	\N	IMRAN	Male	\N	\N	enc:v1:SOmI2btzGUIgFcbJzYYo0ra9thwM18ZtW9WWdE27EkZxSLvonTg=	enc:v1:zyHeGxE5ZqLP423uiI6Bm1vv+gO+q8eJtf33M6Br58+OcnhEO+KAEu0m6Z+K4DayQWGUfXSxPr/qLQ==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:57.078	2026-09-23 12:12:57.078
fc3aa264-b00a-4681-8aa3-eec59979b568	01380050-e36a-4bdd-8fe6-2d33f9ec8d27	642410027	NABI	\N	JUNAID	Male	\N	\N	enc:v1:KChfnnI5xpFm2FERfBGRVduL4bc6QyBDs24LUUaOP/5A+9+XkxQ=	enc:v1:rhCM1H+eRTWo4S+LFE12hrGPouedeXWTngDQkEcFmU/uHkUT3oUKzRG1+GuvJZjzjNvqsGb75A==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:57.148	2026-09-23 12:12:57.148
82ac8dc4-dc48-4f40-b241-938a70a758d5	0b7bf2db-275d-47b5-ae24-94c3c09cca03	612410001	AADARSH	ASHISH	RATHI	Male	\N	\N	enc:v1:8a8bRmUCCzztVBq+nO5/u6kcS0qBXBk2zKuS7t1MXxjqm1QH8u8=	enc:v1:YXFR26qAU9M7x6X6yX6X0ZZkDwko2oJRIvDcsE2si6CsGAowYOKCiHnRC4rbBVav1Rge	enc:v1:rTAbIWaAzWdJjODyFGukGC9bXdWjhOf5X4LPomuIwsWYnQowiY3aLwjhvKaZBjn06hK9P2PXJsaV/UtG8gKpgs6oenJTOYg+KIyuAHd89OCSiUt/7XyYIuGyvIlOrOhtltMcDhrJHkDqLnm+4UEOWcs=	\N	enc:v1:izrYBlDms9MrcLqUbnI8MRWoxkkvH2pYzVYpPoz7t3RwM8z00uM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:57.587	2026-09-23 12:12:57.587
5e992258-e16c-4b37-97aa-d3854c43d066	cec9f1f7-341e-44c9-b325-ba1eace44d0f	612410003	AADYA	\N	MOHANTY	Female	\N	\N	enc:v1:u7KsSTRlOwYmecMK7jBe24cjaS5sBu4iu6vgo+amiYs7XY5IpVM=	enc:v1:HXMmXHTtSKa2V6SVW+VHPtHVIrXvoLdsBRqRz8q7dEvJpEtognSZB3SWQnRM8BbZKrQ=	enc:v1:TcHa4F5Pv+b+++32eofpK8W7nnFaaYmO7x7G+8Pol8BFlEXcOQbjorbJGw4EETAyikLIk9JrWRR2ADCrLwhatZ2ZjZo9TXKT7CCNM9MklaTuIMMJwgdFW9QmqFYhRjOmd8rTtEh/AaVQTQa5VCdR61sUSINeoYkCmSxXtVGsrfimyw==	\N	enc:v1:p/cO561Lu/DbDVpP+jSzAwwRSZFwLQBdG3Iu7/oJd9e9uCfWQPI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:57.745	2026-09-23 12:12:57.745
82c5a72b-a3dc-4294-95b6-85582bea7b69	3f31ab7b-c156-4299-a231-f17718aaf893	612410004	AARUSH	\N	CHAWHAN	Male	\N	\N	enc:v1:OQRbfPC8c2K+2hEfLtSMTEjYcD+GpJpNkzGcBrxaXkZsn1TF/6A=	enc:v1:CzPRGkSNxyWHaF8mBai5ygvdOW5AvvVRhJNx0O3+oP3arulH015LlgO6SzTitmqanA==	enc:v1:TDSKtFtgx2ueQN99pEQB+5UXYzZiv7V3PRmzASiS+5LwhZdPm+EuRixzsEhMEKyyb0gzL9vmF8SWHA2Bbbppzt4QLrflgk+p8QtUq0O026fF56sHqe8PKLM7jG+MDKAOvKnyYurcBrHhC0YG9aL2/ZW81Jb8cVeNW7LeqXex8w==	\N	enc:v1:oDLVmvxJrevsn3M5hf22exHMI+GT9cpxUhUPw8L/Zxcm/TE+xmo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:57.82	2026-09-23 12:12:57.82
f7c1b025-9e67-4716-a7fc-b51dba677c8a	77e9d490-436d-477b-964d-2289234463f4	612410006	ADHISH	JAIDEEP	BHOSALE	Male	\N	\N	enc:v1:1EMfQkHm9tK/QSCf0anhTyRZ3ZC7aNbGz2TIBcyH9/GuAXSR7vk=	enc:v1:kLioNhMdrei1NNvpmPDm8BNwNr5IYaCHNvueF3B5hM8dWB8HFoyMlQLa9iKUtwMh/Tte	enc:v1:k6W+Ni40lgzHZwBDRQDCgdLgBdHXolnu3iG/UFNX5y7gczORnrDKWhdHYRH7GYte5ejVQQAXYLvrqzthaUFaglJS7c9ilh2senRZDnVJOG9POD56kHpiuITZTxdARvEltr59uEJAqCX1S1EK9aBUs8f0WCxGI1aPLx6vtbpEf6eZDTZqhQ==	\N	enc:v1:he5Gq2cj1lIn1FNnUOmozJUul2tocTFcaZEJ6132r6wdi8/f7eM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:57.965	2026-09-23 12:12:57.965
47354916-ea28-4093-a2b7-ae0ba8e7aa51	cb05fa4c-48e9-4739-99da-c75811c1ee40	612410007	ALOK	RAMESH	KADAM	Male	\N	\N	enc:v1:mSuYTRlUy7XFUTRQmBgMGeN0auVrbijtkk+M5lkJ5zFuYx8U/TM=	enc:v1:ksqkluEhVy7FbQCpbgBKeM7NSiaeUkxqLCmLcCyHHlhfP1S92mLnu21OA3Wjm5RZfonu	enc:v1:7WMKdNQ7q4LRMcCpUFM+cV1zfhO/XdcOEDJzW3qfPnLLkl1Jyqo2WkiFYbUElC0xZ8TE72yp3AKgAt1s6uNa4HuQBReXlVedSeA6015wqj8+1aFZoL5N5wtJobpqyhKUYBIrlqgDZktQ+gOqH3aBf17qkzDWV0SvHq3foppRLI6JPVB2j/Y=	\N	enc:v1:G/Zu9eR4tYwyfQUyBGJXvD4riN6QVHiVrXt7Barix3fukBEHmAg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.046	2026-09-23 12:12:58.046
e56b2773-5a0a-4293-aca9-2ae87e476117	11621c02-21dc-4955-931f-39709df28cd8	612302016	ANJALI	VIRENDRA	GANGOTRI	\N	\N	\N	enc:v1:isY6kyxEg8+j1f7p4+lnTB5AvefeMZP7kF9O11vNcQ4jxIQTjZI=	enc:v1:WkJc/7YOX/euEIxJKK7xIXtttqAl7noderI16VuK6TwjvyK+EO0CaM/MNNtMgQrCW1LHM76r5E8J97k=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.066	2026-09-23 12:13:14.066
129a1c61-27e0-41e9-b763-194b1d918a94	43fac96c-619e-42aa-bb47-6fefb664e2c8	612410011	ANUSHKA	MANOJKUMAR	PAWAR	Female	\N	\N	enc:v1:XZPwj9in1HltEU65Ktfss/a8SW2Fr6Zy8Mkg2NtykZ+3hO3tKPI=	enc:v1:HGb0jZMWkIH0iWbFwXY7sVtX5krgZm1/4zQx4JwjnmbVlpPuJuYjYjBsB4gCPejrD9apTZUZ98Ni	enc:v1:rkrpgIBJOoxlMh4vBxH5d9NynEmLKif1rsQRI2i++Qs1hYbnB7WxRwoBT2NnIximN3vOCWzlpgGXT/XMBRNEN0eRtEjLOHeLSRkvO+qV9nimuDB6dvHNv4fLuskmrsu2rjtNExzJ3SrQf7tr9kk8Xz4V3LHGPbzuxxVimTbux0Y9AAolf2Fp	\N	enc:v1:rXdWZKUd56BGSvkYftMLSu5GxYYFkEmdft2l+Z9j1y9EfMO1eHk=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.353	2026-09-23 12:12:58.353
21097a0f-d5bf-4142-b500-46d84f9f1321	9dc73ed4-72b4-4f68-bb7f-f1e5e8e3d2a3	612410012	ARJUN	ATHARV	SATISH	Male	\N	\N	enc:v1:DJ+OCapUHUOSOcqRdwcNqe0iz+UB/7vFyV8KqRieJV9vYafL4I4=	enc:v1:epu6Ae06SjiaNXtSSZgzqggSGz6AQha4FyuS+Fgky9kTsX9raJLpFztuYbd6/G1Gm/jy	enc:v1:Wr/kDWVswglkb7P3RNcRVtaJ7dlvOIeWsoq7lVbYyc+/FLV/pjN12PT1EDxOweJs9HmqGip6UEkdOChiud05imaHx/MTO8qmFWdR9p6XpTP7SM+nnXi9/mya4RHbPXgE5v8ePWiYlr5xgAAb9Kde1kAcwEBzL1H/eQA=	\N	enc:v1:w7TT31a+y7vNZ9N56TPq9athbh3RURjx6fcD+9PTDH05CCnh35o=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.426	2026-09-23 12:12:58.426
3a54a55b-7f80-4256-833b-947cce65942a	a9d303f1-f019-466a-b566-9d077ed056d5	612410014	ASHISH	MOHAN	WABLE	Male	\N	\N	enc:v1:Rpy2x7ZZtxjBuRr33NSsF+bqI/cTdqHl0ECwBXUEjh5cVpn++8E=	enc:v1:FSvDFdjYaMGLVQZovCQThFGgjDgj6v265qFtXe/eMj5tXWO3QtDIgy8EvLAaRaJDvZQl	enc:v1:7Rpq0iy4emhdNjbOuoSuXVpmMaT2ODIvTT6PuxrEY4TSHVG02oJkEuXXRNdmIz7P9bPCXLmPCm2RUQf1SDKn69Ijp4rOjPRBiiMjWUF5YsIQBaRyM1w5ztlvsPyKdhBMMKv6NLXwBP7sLaxX2Lw0qnJMyA==	\N	enc:v1:I2D5epv9GXof0YTqf9JAOVfcrn0MqA5HfLroD9L60pib3eMyPOQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.579	2026-09-23 12:12:58.579
054da6d8-9708-4422-95a9-9330284aaea8	ebbc9fd3-1fdd-4ac8-9ec6-886945726bec	612410015	ASKHEDKAR	ARNAV	AMLESH	Male	\N	\N	enc:v1:h+S3oO84MQmrli4sIdgQ6SDrzbfIRap2u+1gPdCzbIdjXodjLwQ=	enc:v1:ATZsqxh5/wHzKGDLxlfaIKq9hxUUKfS4Nx+aBTXAKotkK79i2D4qAeJF4yadr+veuZBfWg==	enc:v1:vKYWLaykTndDeSnvdvzgWifa/BnXTHUWiaKhjL52JLt6HQQH+k49UDAXpV/tbnmxKtRLjPrvO5U7F29hJcRhLTfxWf5m5KBHetL3D8HpMjwODChzF/zYpfwRCW0LmwotGqKp5QKBUOWC9HU4v+IAHUcS	\N	enc:v1:oz4+qYNp68YTFucauDMSDmWL0KPhijpIfe8S2uQ7i/v9RAwBX2w=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.651	2026-09-23 12:12:58.651
ca91b85b-fbb4-4ea9-9663-447d41aecf01	dfc5227d-fa93-4a50-b1fd-b7b6db6c0bb8	612410017	ATHARVA	SANJAY	VYAS	Male	\N	\N	enc:v1:g2RJUbddsUTsWmRhGdI1OjnzaEG4kBcmz0a1M9ZsMdLpV/4cAN8=	enc:v1:g+NLbWJJrHuj0a+jb5GEfqalwL0K65mgaj5uXdA0KB2pcL9tTL6BX+ljM2Flv90f+g==	enc:v1:CxUARqb52oZvuyWkliWK5WOaWDGFjikAlv2ZalSwkQJUScIkzlHxs2YBIuGOLFj4tn4/z8NLbJM2tN1pV+eAfM4m78rpTSS4kDqLL60A9zLtHOsGU1xdQaW7N8PvD8lOVFd6gL2Z7W6GSi4=	\N	enc:v1:PLRCC7tYbCo781kpZ5a+zNRXr3QphQGaV1RVcicDa3ibq75RmJM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.794	2026-09-23 12:12:58.794
f6c66030-2257-420a-9d53-a2fbc4f066ec	1ebd18bd-8127-41a1-8257-006c3ce6b63f	612410018	AWACHAT	BHOOMIKA	SHAILESH	Female	\N	\N	enc:v1:eoCEiUZIpb5nMvVDYRKZ/n5oUrxXexpTadbbkYGPjy9W02m4i3Y=	enc:v1:tbwltEM40sJLUF5Vvlm9u9cbcSvLMV+0TIDVfbGyNnK4hXzEgB8mMnU4MJYlZO6QKEPhv4N/	enc:v1:4bdlflgHT4+6nV6l49/unF+uFO/VSbF7Fv6GPNNTa6uZb+VWS+HLFN7OvVXsYqysnAdauQPsH+gcF0B5vKVptfvFWXVlllW//YnrEwfM2OLRFpm0FJzrvf/k00cKWiUSzm5w8IOs1WiO4pzFEPLPG9gA8Vk=	\N	enc:v1:2zoJisREysCIgoLaSZvfl5S1mSDpDgBc/s1HUCrvxcyo5T+rHq4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.864	2026-09-23 12:12:58.864
78b1adc9-30f0-436b-bd59-0c29bae5f709	98632976-97f0-4020-a017-2f6464343f0a	612410020	AYUSH	\N	DEOLE	Male	\N	\N	enc:v1:YCmzFgZN9hOj8xIiicSPS5Rn4uB7GdjSEIuZxwCSCd802+MquQQ=	enc:v1:IRmO0uNPG4kWCUsmUQazY8enr7fMuy241jGe/ardo/EL46lEOVw/NuDQk2P6lWr/7A==	enc:v1:Ht4C57Q+Fowd+fotOcsTFDTJ0hmM8AKxbRI4ptiWa9Q8yOMc5Cs/lNCa7sb6KB56Ks/rO4aHEN3VE45QAxbpSYXfXIjiInc15OFhf12V5gQ7/2vXn7WxAxrWfW6qZ2rWsBAJhq/kbQ0mWhyh1DLs0P3x4w==	\N	enc:v1:wTjjXkRrbyrwWwDu7gf79j3m5L/dtjuoEQ6ss3fHqkdiIek8VwY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.005	2026-09-23 12:12:59.005
192f4422-130c-4a91-b448-a27f6d342706	7370db92-e384-447f-9c13-54b88612f6bc	612410021	BAFNA	SIDDHANT	LALIT	Male	\N	\N	enc:v1:gl33Kekj7f2e3mGlt1cxPMDcO6T/sBj+vmYEzE1otgjfeKzqnG8=	enc:v1:BmDbW3ji1yhvbplFS6wYHuNnuDAoYCdAt9SGLxDuk25IggLPrDgHttIzABCtcXX47PlNhNcpUQ==	enc:v1:mhHEtLOrUinpIttwBACpXi9ghA3hDux8JF1fJtRBRMc4zipLxJ07gcIIXTiWu3Hhk59gNcIWeeysekbZlsNdEl2I5DdaplOUaF5GURlQ8wVd8TD0cGxT5owECts2cjMU4mdH/3g1g4+GT3A84LtmIg==	\N	enc:v1:ZERsvcK8Ar7yUaMhN0ycTXco/jK0svSdEguA1QxH0pwhLn5OPFQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.078	2026-09-23 12:12:59.078
e30fbc91-6fca-4606-9c48-ed1b4aea7336	013f6288-5710-41a9-b269-6ed93578f84b	612410023	BARTAKKE	UPASANA	RAJESH	Female	\N	\N	enc:v1:uMWH+V0o2kh8QCEm+UOUFdbQoPeCPpsAQQ/Z0jz0+VQ5MiYKjHI=	enc:v1:6yiucGWDGNXTPTZrSE+lHihUTdfEv3W+iOLnt9LnbammCyWoCr9f27MLubNuOeh94jgo0M0=	enc:v1:Z/3BBJcTL77+IlhkGwsu6sOMAiM4/pDJYOrxhPOcrVtWekzMVUPof+OIztEwogGfFRui8QShsZp5zP6+nrQ4isR3epLL4eMziPAkRgqgM/y0Qyb0W53CLIMau5vVoJERP63XQUi2NeTVkjWLbncd8eaSw3mTuFgKI5c=	\N	enc:v1:dETDeRh/9iSYN8C6QAZolwz+eKB9PDX+PbU6Q72A8Dol02RZN+g=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.224	2026-09-23 12:12:59.224
7e207170-e9cc-407d-a412-4f2e8b90ae7e	8539fa23-3272-4906-8d61-21c712b62a4c	612410025	BHURKE	AACHAL	GAJAJAN	Female	\N	\N	enc:v1:xBU8UcoIHFTlv/7WbIKmAklEX31Y+ORSeYJlH4PjOkzYdjiglVY=	enc:v1:3sfe8gZT22gjSfDE5CewOlqG8mqkHctsTJ8rQ4hUoQkXnc+66gUzSNvlkdYnCv1NfNS/E+HL	enc:v1:zgVV6MWbJOKmWhvEDpCiXlfuu6RhR504iKVJeXVRTRuTtg8P0oCl/q4EV3QtcVt7A/s1vWD4v29juSbf/JNOUYjyH8GYoo1TFDGnSvZGKl0wguLx0YtnB6YDTYq9FNZxaPzKm8b5hh/NvL44g4U=	\N	enc:v1:4EXZgrYEs6lhG1WSPup9eiZWoOO3O/GKn7jAd5f5tiB5divR1OI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.368	2026-09-23 12:12:59.368
395a89ea-bce1-4bcb-95df-73bc2cedcc71	0ffbf4f2-59de-4a0c-8b41-715f9329e8ff	612410026	CHAKRADEO	MIHIR	BHUSHAN	Male	\N	\N	enc:v1:g2s4w9ci4W2kKaqHYuQTsA0yq2q4FW+hvUIAzudvakfTaCUVmZs=	enc:v1:sbGlPoOdiWaNpJ8V5oY2uS78qrPpE1HDWRcnJgdMYDNktLJSc+bo2QMxCWgjYhM=	enc:v1:eqz6ciqcIhvPfFv/2FdvNeLV1wjERZmAHFTpMA388BKwsNJVdyIfsoWxsmKrZ/zzMeaDYHNTPq8Zn3Im4zFTxn+kw5Fw7l92pjhn14uVJbRQA8zH6ro6Qby3l9NAItRJy0GCrqrnBOAy0Sn73vcDMfWVNtq3yd5QI9KglY1SBETvYoVpr+yb/BXVGd9P0URCnOQmhYl3hpQ=	\N	enc:v1:9hkxRHJcos7XxlhwasK5hAZD0bZYBkuKkrvYKTQiSdRWG5E5FVM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.439	2026-09-23 12:12:59.439
d318371a-7c1e-4486-ac23-eeb5e9f739c5	079d9387-4c2f-4536-b366-ccc010743483	612410029	DABHADKAR	ADITYA	KISHOR	Male	\N	\N	enc:v1:50WsL4FiUcK3OFVAZl9AV+7PQYt1cYcG8XcGYDgdeBXXmvTGuxU=	enc:v1:G9oUStQTcfH1Culo2xwetPoEqIeq8VOkFHIiVEDWO5ZGSL9Cju2y1D1gu9OQfPDQUuxzUV4=	enc:v1:wPQ596rv64K7fzQjzL3MdFODq9UVBBw/aggn5vAzAwziMTpSNphdzBN0J8JgD/xmXZbE3uJCZBgT5sGAoVvXtn1DzLaRC0r2CmA686R2poz2zhwzI9AqUYLZzqEVrBmgCV290lSddg==	\N	enc:v1:dJm5yaWbXuTO36JeW0YuRlxZTpIFR7DUCka7VqhwolnDHMeZ0ws=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.655	2026-09-23 12:12:59.655
cf78fbc8-b61f-43cc-9502-11ad2bcb1960	e992569c-6314-4c6b-9e51-b77a678d0788	612410030	DATE	ANANYA	RAVINDRA	Female	\N	\N	enc:v1:D+8Zim5Pk8eokIIzY6RMNIxHRdpABSzO/x9HAa2+cp14CWK4+Hg=	enc:v1:64JZwCkEIy10T6XZYC46gqBtjqjd2WU+dryGr1Cf7jrHCGcLDAtGmzKwreEAfixdUtU=	enc:v1:GTMlOo6RPdDuRtGRlGlyyn8xIhhn9ZWjZWfsG+bHvm+yj2wkamEonYS1qqJvjPdorxI+2sSg5LCMePDz4SThIBk527tEY44qDK7xejox+xvqvLvumfYCELQVqpngon5rucRNH00QsLENi+0FwMu+hAM8sbbwwwNqE6ISpQ==	\N	enc:v1:CRzGXXz/DnjmCZ4dZwulHEdbo//W3pAviuHtKntOCJOP+cJY8Hw=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.725	2026-09-23 12:12:59.725
665fb41a-d263-40d2-91b1-c32ee310cfd4	972dc405-2599-4104-88db-b4e17fc66641	612410031	DEOKAR	SAKSHI	AMIT	Female	\N	\N	enc:v1:ft1jSPvlyrz1dhXhEN9I92Ovk6QvfFed5DtvTNJc1CzvUq8NNDs=	enc:v1:mu4KlVb+ICx5LXJ2CLMaEQquFxw7R2G3u0SyzB5cjtEsbLuZis86NeVowM0K92R2UTPK	enc:v1:NbI/yCMHYpKS6RKEcdxwSoREXvOCKvZDjzeSHiM75sUoU3bVTT+o1yS+/8U4RJNXTGQkTs4SLSzGC9ya1yL9j/AbfGoxEGzXZBRGR0hAc7zwNLtWQg==	\N	enc:v1:GKCHNhUjekk85S5NfU+1wIzHfVBxf6J6dkLE1ZrFAwO5Q4zeIi8=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.796	2026-09-23 12:12:59.796
b3e67cc4-066e-4b5b-9fa6-26cd2cb559c2	0c2a3490-54df-48a9-8796-18b1495a6bd2	612410033	DESHMUKH	SIDDHESH	YOGESH	Male	\N	\N	enc:v1:muXF4b25ObaQgOQPVnQEpFRl2VwqHYEghDYxEsw9t439313L45w=	enc:v1:7px0OHr0oWmnFZrNmiYuSRNQtTe1ieblClHpPlJyS3WPaan/u1qXcReb3oEVt3KA	enc:v1:vdNvHuYoWiMSrfDF6jMBv10rpRSYevWZYZxKWtDk08XDI2FRpzYSVp0TXyk7pc/itxWIq3F9IS9iZwSN/Z/2/nS+Dy+wEu2/e0nIg9rtfYyE5Lp/x0E/KvWG9qcVIQffvKLJJLESSZE9HFH73usYB5F5LdTBTpH1/9S5JlzGpH09aqeTnsX+ztBuzTJqFl9nhGsTIi7gzHsIrPxBGAT0Vds6SYIVp8RbbcY+qDqkW0w63r2VBA==	\N	enc:v1:qlwC+q17xOLVxSWEOnlYV7zvQZdboC5QFDboyvdKXSsXNdLUR4U=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.935	2026-09-23 12:12:59.935
d1bf0a11-40b0-4c22-bcbf-b83163800d41	894d8248-ed02-4842-bf00-109be5307a92	612410034	DETHE	RIYA	SANTOSH	Female	\N	\N	enc:v1:7RhdCxrgA42Yh5ome/Rm3xI9sk9ky/pqtrg/Wyy89Y6ezLQg/y4=	enc:v1:7kmUBAj5t0nCMMRNNGvRGDNTspV14+rp9yQ1XOiY9qpnkah9MAduU5i1MRONPi6n4i5VLg==	enc:v1:78YtHoWk0lb5rcZRqv5zBxycG9ZpYUTqg2qQfNfEP9C5XRdsNcRBPNeU19DZyDb12LPBnrobC6tkZjR83DkvE+mzrcxJExbgu2owkQTvduy159zvFlSz1MpcrASVdIBvgN9pNyl3hJY+NzGfSJA=	\N	enc:v1:8jU+NMjomfg/HNbiZKm49fjwgPdlpuL6wQPIwDrU9U3Hih1XueU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.008	2026-09-23 12:13:00.008
5bb918f5-3ac4-4a1b-9be1-45fbd7367671	5a17b6fb-c20d-484c-98c3-69cdcb57e695	612410036	DHUMAL	SHARVIL	SHAHAJI	Male	\N	\N	enc:v1:yP9BuZ77er1ydHuc2sJNTtxMddrhDKyd0SsXSVcFbgj3Ww8c3mU=	enc:v1:34a3HF6ZT9yuGPoDevnAh134HPdJipV9xVz+9BzC+UOQCoYWqQOjaEKpleeyfmCyGdZo6g==	enc:v1:V7iSMvxvrG7uwr2yvyjsAhQhRZ0lhQbtJgo6jjwdpvoVb6GZxRyc8h50jk/rTPipKde7TF/8hcuvIYq0OzQf74w9QQmr4VqFjbeIO/JSrNbh+kpFhSr5OYqmOvl3y1G7XwcvCVk95HoB4aq2WCDWa7PDXKh9	\N	enc:v1:SE7z6GQh6kcTiVDKXF9w9wIdIWG6sKbfEeETyR/Wg++Er3pgBUs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.152	2026-09-23 12:13:00.152
6969fe75-3005-4257-af5b-696bf628e9f1	ff653375-2a0c-46df-a3e1-422475a23097	612410038	DIYA	SANTOSH	KALE	Female	\N	\N	enc:v1:tPzIkUglQH1ZLEx9XvKoD5LHBXjVrPaVmNM0FSV+yyyMVPmTIvY=	enc:v1:+m1K70rPmdlcfV7JRKn6qCXXwyWbFNHElg61k2XbEzMq7FAfr3GO0/Jlhs/3e6Mm	enc:v1:Itm4NcMmONclFJtvrDd6MbUA6fxL6nFo9N9dyNXMQuTZpdtaKMvuvf2UPXxLzULBbr5vGSjxoFe2hNP2FuENOHdNhUMueQ8Y6ivGva+Z0vS/Ivb20VPl6buEHHCoPb5u1ksujAfVMjTpxVNpYFBq	\N	enc:v1:KH+W55f1BsGBdmZQK9h2jGo5NDJRg1/G2Yp6tpfJ674LF7VU1yU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.295	2026-09-23 12:13:00.295
15086d30-3191-4324-b1b2-38daa4ef61c4	12e0b29e-9bda-4187-a447-c6fae7dc6643	612410039	FEBRICK	\N	LYNGDOH	Male	\N	\N	enc:v1:ob38+APCxVochdHqCGi/UYa/YRBnSZ5Fz3iHRGoIftQzjJ1OL4c=	enc:v1:OCC13ftZiHC6maVVl5/HCXDKsZFoYJbwEC2Por53NMoQ5II2zzkLE/tIlhzL1/F5	enc:v1:ewTtHRoJkslswpusADGkPaBOqgmFCra6fPn3nOwDFUN7FMIUqi/Y1jLwxzNEL3K8ROWZXj/WWi5LKrlYvLne6DJsye0S+mlwldq4pJito2DrEIIH5WUHFjBx2wPloorVcMl84+xRwclKaULhat2xFdvtV/sHA+ltgWdgfkSkduO++9UDJhYQ	\N	enc:v1:M2XPR2zP8IchSgoMx0QrEzXeBivJge7+K/vr4lb+VekmzZBX8cQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.371	2026-09-23 12:13:00.371
df61e9cc-7bcc-497b-b222-507240adb03b	f86a8a74-b3b6-4151-b9ff-a424acf54e11	612410041	GADIKAR	ATHARVA	AMOD	Male	\N	\N	enc:v1:k0jfvflSip/HoKPJwIl+6vPazPYEv4r4JOTDK2J0LVYpFRpyRP8=	enc:v1:1CZHmK6vEGS1WsXaVIawlBxYrOL1/mBON9VPzB+zcdQY1xSxFe3iEvzTbQwQ8jpg4lRE/Q==	enc:v1:9FkCQj9S7dK3WAnXhcmKiRTNDDAbKhGyZv4G13PWjw3gz+3HeXxubRwuQdLHhkMD0UaG1oUrM/E5jH0EahH5NdnmRAwz3k4JsaD5H41/Fcz8Ovv0DExyB+2LXPIuWqtPcOmZDe3DP+CzhfnucD4hB6RKwE0i8V05cSwpZYfS7y3mN/nXfAbWzK20	\N	enc:v1:ZbXBGjkZtGnf60DoagFgoTWhb3BWNKEcyny3DC0qgPS4Hf2/0Es=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.511	2026-09-23 12:13:00.511
f383235c-14e8-4bdf-8cec-683c815abbf5	f01b011d-2ac8-45ff-a454-77ea3ba0ed05	612410042	GAIKWAD	ANIKET	SOMNATH	Male	\N	\N	enc:v1:6aANymr+7nOZRUQfEs6Zz6mve22E98+HCl3iAuXsQJXZvtdisyI=	enc:v1:jBwTD1+AvJmYNI84bLb7bmpT7iduxzlNYBHELk+9nACLkJyj1UNC+iJxwQfvZ66MFw==	enc:v1:izeQb72E8UiPgLDNedX7f16Rv2HAfrCVO3A1nVpQfrwSz0LaHtASNABvuK5rrDGa9PJLFCjSKWIqO2Z7rH6SBuXomHzPTmJ+xDOUsuEmoRqwqchKRQ==	\N	enc:v1:gU9Fe5D5pZBiZePzoHunG2LrkADvKAxP2YKU/Lyck9fMdsJvdKQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.582	2026-09-23 12:13:00.582
e03768ce-ae7c-4838-9053-846543035eb1	6dd1a4c0-f812-4a51-9757-c740cf91880a	612410044	GATTANI	MANSI	NITIN	Female	\N	\N	enc:v1:U9e2jpj2IexXCtkTvSedJNfUAAQyWYnurPfZuJbZojrHGH4f6OY=	enc:v1:88WteDN0IIcRdW1S03TfEtM4nmLLYo4QJmC9eMZFPvGqhcmQjLSHhPRAtS/ZWG3rnfRQWA==	enc:v1:na2FJGprXFlr2HlofXZiKRUR2VL4//MkinbHNr5zH6/bdTaAjX7fdsvQaqv5CP3mvmPFa9gPCKycU+8nRWlMi7eOY/2sZwwkq/VeE1XCHyFl1uP92EXTRB7aa+X9N3f/pfIOL6Fl83oNbsetVRc7kPZ7379j	\N	enc:v1:77cGlieyLIXXNu/f3uJQqhEPhk7xbyR7y0VH4120HabfibxECmU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.728	2026-09-23 12:13:00.728
5dcffa7f-14a1-4c31-a5ff-8866d9e36dfa	263e6659-b786-4103-8e80-91fc124684cb	612410047	GHATIKAR	OM	SHEKAR	Male	\N	\N	enc:v1:jb8MsGIS7RmFafz0w9YjoQlG1S67QyKgW62te7UmNhV9R5h8aNI=	enc:v1:KeNEQKpwIRX7eXjIgrlMoQ2p9WQ9O15zWAvSu9sHj0RtyQsVkuEwKK9Zja8W/Nyd	enc:v1:kO5JDg1yUgN4agClAQhjxjszzJPOUEPMF7IdpJe2FiSMrlmIHwyv7M0nkaRkmHORLAjkeFtA5wgYWfBtOh9ZhZVsSE1gmsU45mG4fEaC5c8bBWIZOCkKEP+Fq7DS5Q1WaM7249+4XObyhtPl7fKBpfnBw6jzDgrD3YLC2kWQrNB+ZYQ5V50t	\N	enc:v1:BxGWWpj0u8eksc2BcM24x/DI1f2I8+d2I3s9WJQFl46PYjqSHgI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.942	2026-09-23 12:13:00.942
d310e72e-7abb-460a-beed-41a93e984947	2ec06393-8029-4893-9264-cb92e1d57239	612410048	GHODAM	GAURAV	BHAURAO	Male	\N	\N	enc:v1:iXwI6Q2F+V+iYVAEbCuFRt+TzeA3nlQRReHv4VklJKpHcndQIaQ=	enc:v1:Y3su+6NVYsrzXnylhXptmZUqODAdn6sDvkrO3Y0PyVE1KWvqEuj5Pm3KmS7Kyyq0QCpXUOU=	enc:v1:Io6Ln+nEIwyGL+yAh/Grqr0LWiT9l7OIKib9IrdDnAENQ9fvLQ25a9+jmhiHSjRqqYA6klGzij7lz3rwcCdCwHL+q+P1MuK9PgiN6ZchVNX/mPl1ZXQ22sa8uyV+ufCrF0Sneq8VeR5Yj4cakpi93VFJs6EgzUWrJ1rONomEUBrG6gs=	\N	enc:v1:b7iS4AACdRVafvF2Hrc+EuHPmfbqq2LUzhCTGTPbCLEr3wrEAFM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.013	2026-09-23 12:13:01.013
01f1d483-57d8-432a-8585-9583e9faf391	434c242c-69fa-4f8b-94fe-a404b4a33b34	612410050	GHUGE	AYUSH	SATISH	Male	\N	\N	enc:v1:pik/kSKOnScLnSMr8rbWnk3SZOaNxWRJzq8Mp2VQWqOAqFPXlwU=	enc:v1:xsx5iRpJsYLecujrnV30Q2DM/K5cYZnhazqKeUL0limNBtXnXA4mbJ3A7fIeJtp4AfxkFg==	enc:v1:stGYvmV1Qahar9zpQHUZFwTgWl0Yo8YHvfdNXRE3yhLOCAjLZkJ40RYba2q6U2KQE6sUJ1zNsUgBHgcUjihpT/nYZDW9QlIiAPj/DZPRFo/8nng/gZRHxv0WrgHG/S+V+rPMN5XggpmsMO9mb5OrprAY36v+bc/9mWsPT6p5jy3XWozW39x0YU0nC0KYFffVn4J/yHX/QCBaJMtG/qOCOIPKZtI9L4PaJEr+5ICcJvqjogzV5CELXWu72Nk=	\N	enc:v1:T4sTrSgkTcjwuwl3HK6wsWJHT8MPQRk3VTTgF9ywJe7vkvHUOaY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.156	2026-09-23 12:13:01.156
c54c3df2-4758-45de-a614-5e299f5e83f0	0e65de7a-f36e-47e4-b868-541b45b74249	612410051	GODBOLE	ADITYA	SANJAY	Male	\N	\N	enc:v1:8a0PXGR96UXDcMcXWl9khFFyonLf7TNEDPsGRIjJY7AflA57u1c=	enc:v1:VC649fkP0h2kXAlEaq0m1QK1JWSZll/1nSDuT9hY3f0r/BuIR5PHv4YsorEjf70QR9IbXA==	enc:v1:NQDfsGbBu37Xe0SQHAJC8uoIpNPxcoT2jiJqmIlfk6l7l0NI3M6TyyxjYdvbbPjqmZA0N9+nw0NYgPDmxRRvUD2VBr6hOaEy7v7kfXokFGn7klEkywvO4skFRGzS8ICU+A35v9GtPPZwUWc3kw==	\N	enc:v1:J1CKNh/y+xJYVg8hnnc0/rpXXGLWAViR3NuSWmbHuTxRHQBnjG0=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.229	2026-09-23 12:13:01.229
ed424281-eff1-456e-8264-b8ced20ad1ca	35ff05d8-10ad-4bee-8579-24c2b92fb41d	612410053	GOSAVI	PRERANA	NITIN	Female	\N	\N	enc:v1:rS+/qI7oQZkyqOqhgMAeOfnr5ltk31xJRmMN1Y1EPcYhT1Cfs5k=	enc:v1:h+DmGlutODEgYNj8HlYGG9b1Ubko/ch32/wGewnHqmq0T/7+nSkOPeNzYO4fWvSUPNt/U5g=	enc:v1:fedI5Cryo+AWIxLyP0Giu5R6vJMohO1xGzGLji5er7O9ar7RXfwDOgtjj0yEiGx1zmp4eDsIHWAjXdbnsL8R5Z7blDkT0eWuWynuM6LesNaWZnLs+j5owZ1qnLNe6TQkEWsfSDTEa393VtoiG9tdpbhkF1E5V+Bbzui6oIPpekhCuXw=	\N	enc:v1:j+MM2jqruLsFAVd9lQGy9KZ3WN4tx+Iz2rx91VnYShvS4Bc5bKw=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.377	2026-09-23 12:13:01.377
1fd8d483-c01b-44df-85e7-eea9ab8f4369	ca077771-b537-4df8-bb84-50b44dc77fa1	612410054	HANWATE	VIKRAM	VINOBA	Male	\N	\N	enc:v1:bwhNtXGpILk0H/lnuwNigCxikJ+WgUJ2oblIi2Xt6F0PFpaH61s=	enc:v1:LV21eU58ESVcCZ9TK/VykiU3GX+qhOOP+QtIpf3rDnXc19FurogKK/dt7cQbkrLGkpai	enc:v1:WWls7gPM6RzVbXSLGOZRoc5cmZM4k+Ks75ay2aoT3uChquHtfw1CGsdCH4CMfGHwpw/zes0BeZcYWnwwTLAtGebOxuShxxoTAqcakSX7FH0krRHV/33BMVouw0SC39xqqrfMrn26Le1hkg==	\N	enc:v1:drROxO1u39BSWNjA11/v0Fcgq8ndAZ0UfG6FHktF4ewGnFmitvI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.449	2026-09-23 12:13:01.449
a1b8736f-e20b-4c88-a35a-afb065cb7deb	830b36c5-ea3d-4e0d-9cd7-e5ae2367aa5e	612410056	HIMANSHU	\N	SURYAWANSHI	Male	\N	\N	enc:v1:lAF/J7/2eUuVDRW1A3K7Mk6j8WayQmCA4vwJRuaRmZ/78N/On1A=	enc:v1:P+d/1BVkA8CESOQI8Pyamx782KKksYt/1zWvH9AzV4zM8r5yyFqTRZ/zg2JMiw==	enc:v1:rg9mH/cV26Kl/MOzPBeSp4QfzlSoihmvcgmFFKS3a14sZvCLcVvemSZfIgM4zuZOd/HgvC12DHPUVTbxw3y9+3DjTGpP2Q5gYq+BsBEbbmJAWP44NLWIUKasrBzFTqC2SxAbxm2X4HhV4u/EJtb4UT82O3kRW3jN	\N	enc:v1:9Cm7Roy2JBCvhiamhvimCfGt/wimotHYwBJRztL+vIg6nTKr84o=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.596	2026-09-23 12:13:01.596
7da06826-1f25-4849-8d0e-25aa62a8efc1	86d564ad-279d-4bc5-81b8-ee13b9101615	612410057	INAMDAR	AKSHAJ	VRUSHAL	Male	\N	\N	enc:v1:6MSEWSjdkNuGwMN6oj2IwKV+9zeE/RnI53Sh3IU16HkvA4BFLXM=	enc:v1:1AYcapaC8IPs7OhjIWYbdxfjFjVcOCqWhPwW5cvFT9Lf8u7MpyXDosTRzI6AagBf5bR4a1+U8w==	enc:v1:E1YZ2yNTJu/0ZnblNu8NNW/J5184kesY2QRBqYzAcmN/s3rDWXxy8DQG/Z9QuB36XjuzwvTMhO757nsxQUZyUrSVC+swkHv6N5iLq4hHQ2TZAWB6jUMu/V0j7uhmBQ==	\N	enc:v1:9B6UXfQLha12yxENc3y8Hh04LIZlbAf/js5NHKWfErsVfkGCJlg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.672	2026-09-23 12:13:01.672
6ba218ac-4690-4aa0-a99c-fed869e1aa5a	24b4279a-8afd-490d-954d-ee597e1c9370	612410059	ISHAQ	HAMID	RUMANE	Male	\N	\N	enc:v1:p6C4gZUqnLMbL3QbbPJM0UVGrbD2rY6mBQlMtvwZLTrLJKrreFo=	enc:v1:xfMHFRp8m0Mlx21/clRcL8TWu1mk+byCp+LXdEXu9qZ99L7F38lbEGVxGdAAosxePkPA/CiQ	enc:v1:6TQuO7Hsp6PK7pl3wyQ/IG9NYVNyc0H3EeuiQBYfGWa2wpsPKyn7IZaf99+Yykyv6WajjuAolC81wslDJQtpXAlX8+i0WgCB2Aq48hMk0fyDnf9A2KpPp4pFPjxqV17sXEZbVoN9YRGJmSWvmwMpiuuJxOcXxXDoLGAR	\N	enc:v1:skWwLWMdtd44TpgMu6f2uk/ysttKPuYszhf42kDSJjzqskcJvUc=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.828	2026-09-23 12:13:01.828
8ba982fb-c084-4cd0-8b19-c57a7009c4d9	4e62a510-2f60-4177-a894-93f944e25c48	612410060	ISMAIL	FAISAL	KAZI	Male	\N	\N	enc:v1:eZE9WMwRdgV8ardlV0iP+A+flJ6EN08WaUt1J2CxGU9F5LQGt+E=	enc:v1:jLG6vv950xiHBz2eH11MwMQalv6edsG0p9Jfwmf2cIur49+z3Qzj+tqJHjTqRxcCfUk=	enc:v1:4ID0QsYbH3+Ocd6cb8ZvUh/hqx3hJYYi++pxHmQOjqp4xegn1AXnaLwcn+pe9JEgKURntuNZJbgQUSTGgd0jrCRsoy6iE+tjV8azVuAQV54Tbky8vDIn0RK8kksEt39ufLBiRHboESrO8wAxjhIx27knum3+0T4G0/kYALpGAHNt	\N	enc:v1:rbjSgdk72cFRzHP3+wyyUFrT7M3ALCAHkriFvMnHaX+mp8T8xVo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.899	2026-09-23 12:13:01.899
75a2a615-ed9f-4f38-9a70-e03b445224e0	3971ada7-6299-4b86-bba5-cae6b2978545	612410062	JAGDALE	DIGVIJAY	DHANANJAY	Male	\N	\N	enc:v1:o+ILZ5FY8gnXzOfKtzYkz+v/bzV4VIbwuk9esF2A3d+0/f6OPqE=	enc:v1:y0KsyNVLUbWuffOkARX5l95HBpCJYQjnwuOyhAvbjX0y1PVT+lBkJ5JGCmEeqUTVGt7VLpoOyTI=	enc:v1:5j17XUJTz3ZyhRcYjZrzFYb0uafxQ9ywazYT6/pcwcpD9ogUBw/va+YD4Q0Arm7RdID1AY8wd7iq0aKLTXQbhiokVhRggvkaTCfv+xLtx49ZFRMj1uieYA==	\N	enc:v1:24xmXQ56KIowzV13BvqWTr1FPEsx+VQsDYHleZp+GQc/jEkdJlI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.05	2026-09-23 12:13:02.05
f5aa775a-0886-4ae8-bbef-4b1140c08b45	c815c3e5-0dc4-48a6-8c3e-802e243e38d3	612410065	JANGAWALI	VISHWESH	MARUTI	Male	\N	\N	enc:v1:zAEj+Her5GhyamPGiDiZakrHea27Fn54RExEc3Mh/DwvNXlMQTQ=	enc:v1:OGXrD8BdbDIYDQVJbd0YTeKdFAfbrqOH8xGXoSMDapvgBFGt9DUFefiRTGdrCxTmY4Sn28iqdQ==	enc:v1:ZtdY3KrR/AH/uls6iNvqWOz6lkll5MyRuvQIl/3cJPlmMwTaO2XCKn/qkC4qUDuR7RF5nfScz8RS3h6H40+DONKMlTqr+jv2VR+xKohNnE12zu/KmvL3iqhMqxe7fdFBqUjXZHfl/Q==	\N	enc:v1:lhPkbtYLUAx1E0pBlfuHXJIAdv7ukc56fRhrE3OrljSqSDi+I9E=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.282	2026-09-23 12:13:02.282
a1d7a7a1-ca35-4773-bcb7-7f4669d4229b	d585907c-9de1-4f3d-91dc-1a29533a952e	612410066	JILTE	SWARIT	RAVINDRA	Male	\N	\N	enc:v1:2MhSTnnKqyATsz/MbrDen+qjGYwxHuqQhrbH6ANUbl4gpIRY1Uk=	enc:v1:ZcRAuhuxIG+l6vCcVrcKC6lcWpCnURpCGahjGdTQ0gGUwKC1c+zx/mEtYwrjFlEj1fU=	enc:v1:rYZzp/oXiv3fxptc8d1yCCudQ9OaKESk6b5MOLJyfxofMOQIIYJhQG6yPS7+G/9CpLomb17wcN4zksgPhvyCABEaivZgd45SaiiAGOucAsDAhsOmeCVQDS2JIEg8GzTFN4v6hcjZC8StNA==	\N	enc:v1:nz2vLJDOP5PyWuFI+F0U9CHJCgHi0hWBArf+3iT48ByCvtg/K2o=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.359	2026-09-23 12:13:02.359
17e833af-ec59-4c39-83e6-0f6c67c5a723	fc0c118a-27ab-4e43-81af-28397ff0b6df	612410068	JOSHI	ACHINTYA	RAGHAVENDRA	Male	\N	\N	enc:v1:SbOGOnkvarsbLIgIy3fbBZtlFbf1VjFJaUoomI46zYDgdC2NuQ0=	enc:v1:UR5ibT1gz3oxZ87ttpUB8PRhiJuAdxvrRMR5uNvYMuvuKhiVuUfcfeTxcDsQ83ul1A==	enc:v1:WCtVmr0nG3R8u6E2P/C8Cc6L9dQF8NZ1TXfQ0IzrN10RVT6ur2z1cJlqDw105lMKo3ujAC9L5LGHLJGxNTfTWG0QwjsDPh7aR8lVMSv3SfiCY0AIOnLuT5E/JTTC7gOZelCFPh9TyReZ1Iovw1GzX/MEdmFDTgX4UWwIkRmE53IyQrepGiCVXw9YYrpefqXYrz9IBuc3FQjHoxiOkJZ802l8bBCgjn5sd9DhNSQ=	\N	enc:v1:coLSpupmaFwfqOU8K6mo+hiiYd7VJYMzXVDz33UDbfxffM/B+oY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.508	2026-09-23 12:13:02.508
91392fa4-24dc-4655-b4fb-700840d1cf6d	6812d1f7-ee89-411c-b9a5-8d60a35cc87f	612410070	JOSHI	MITALI	MANDAR	Female	\N	\N	enc:v1:HJy56pRpYDme/RBDtngcwV6uoDCJrnpolfrRY9ioKuuRi//HeCM=	enc:v1:kWv9EBHp/fa9yt4yc2cTJncrCm+zL/YblyKDNI1L+srjfP15LGShoqyX7SqWp0XQWrk=	enc:v1:5ZXYRzxPVM1hDJizBRoZbtzSM4HL9ZivzSjMzqMvpT4OPEIUntwVrjnh/d8IxNvR/eysmDuGYs5CEddyv7LtHXwyNrh/GP86fbXrW5fqq8qm8lnvDHzHEv56Faj7KboG7AxOLbHq5616dLGt	\N	enc:v1:gGsyBrOHFnZOQQjkjpX8VBILqWGivrqYbKJJf8mHYXSTRHpffAQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.656	2026-09-23 12:13:02.656
3c4431ae-e8a9-40b8-b6ac-99e55d885dfc	91e99ad0-c928-477b-9376-fa9f7b33649b	612410071	JOSHI	RHUCHA	RENUKADAS	Female	\N	\N	enc:v1:c9maeNLw/qhfIvHn8EyKzrZ2RTXPpVAKUHKAD5aZFDgE5YS/wSE=	enc:v1:+LWPxTI0A8nSzmr84wqYVAVqexgq7WiiayKYjDDHnEf4IWopwj0dV6AkHCqi	enc:v1:5++sNhcywY4VCO00rcXhLc4c9ahE41FxRu56bGvBv+Aee8TZBSoouu/etf9WpfqG/G0KPIHY7vV03fFwyQk2hj2fjw16c5hE8jVUhXrRbE60Pb+1P2+i	\N	enc:v1:XEY1q2+ey/vRv4KfbedWaoVKLMJO41H5oFQhvR25zJj/2sfAURU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.731	2026-09-23 12:13:02.731
769ffe39-25ef-496c-85f6-b10a0191008f	87cea751-2f3c-4c18-b02b-7e16844b79a1	612410073	KAHATE	SANGRAM	PUNAMCHAND	Male	\N	\N	enc:v1:muGuYEEFGYqHxAl/AT0dBsW/QceZjHLLe2bh35lownVfOZDAWaY=	enc:v1:vSadB2OTKSyugeCsIdLiodcW2yqa0NudKXwHS5MToszqoOyvdV70689ItE8NUgb3xDAQR4A=	enc:v1:+FiYWlNSSB5/zpv216KS7MEU3xrVaJxOyEwL1tOuM0lMz5SSe1MwIbCFeK5nlvF2ThK7wVH1q9+pvyuytOmqN0WtY9nQnlYQpTTOoc2F4HWj2WEgA/O5JRTQrgjR9kDfHRav1qSMUiayEHA8CBWPJEuyl+spceo6SuI=	\N	enc:v1:dSvho9tDb4DOsmYNMUHM07cprROEa9PlVtC1oYLbwO0vx2VQ4Bo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.88	2026-09-23 12:13:02.88
8ab50fa6-55b4-470e-a51a-d612b989e4ff	a4118e49-8c7f-40b5-8a4b-93925fef83bb	612410074	KAKDE	ATUL	SITARAM	Male	\N	\N	enc:v1:33KR7dK+YR7fr0hCrhGVNCT/alX1QweT6tKRFVCO/L1+ErpaXIs=	enc:v1:G4q0SvJOkshYMEFBeyh5sHBeDXwOJ7DKDpnk5uKKMGLVb9vmQDfQZrgpbaV2g0vqOfE=	enc:v1:LIWMIbEITCnZJ2gV5bQFSYfjfsC7D+Q1KMa53nQ3Zl4+cUe/bpeOunOF0rAwLHaM1VV654SexNaXazkQEF5DiyLvBIJkevFDrY8NPnnNnxLUCVeYZNVTEvxu8iWSQDqg9Crrd4yeNvuoBpm++SENJ1tcpNnD8isO53lzNn3DY4Fixg==	\N	enc:v1:U2WuG1SB09FHtSIfkC3iAe1Z+58CFCggYk4uzsPUgb3jqQlcWeA=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.951	2026-09-23 12:13:02.951
09d4ec49-84f8-4a8b-876f-4aea91c25b6a	8e4f4d2f-fdc4-40a0-8c50-de3ec3be5962	612410076	KAMBLE	VAIBHAV	BHARAT	Male	\N	\N	enc:v1:wugYbIcaywMqMHNtmVT5nMRjCf19TVn6Dm6DvRjie8zWUEabOiY=	enc:v1:bF/x9oMSFBMWpSwrfvoH0hPf1+cG2RCkfwZIRdoxt3Q6AIJMlcO1J7N+DSUbOTtBS1p4tVPl3jA=	enc:v1:BsaGpd9S2HH2fDACF+rHe+Zw9KV8ZHNRTH7Tg2ffIp1J72ImHPJMgGddRfKGfPIt8RMHPv0D+lhYw67goXB99+UP2y5XFKi0cs99OrKJMs/8qe+MfW5kbfs5	\N	enc:v1:RZwXAfkCqGyT2Q3XblCBcSWLeOCvIqDMEStJz+kXWugVcVWwtGI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.098	2026-09-23 12:13:03.098
fbab9a0a-0c97-45ed-a7b1-da80ac1f7d00	f66430f7-7129-42fe-b959-f6bc2e0cc70d	612410077	KAPSE	ANIKET	NITIN	Male	\N	\N	enc:v1:NpmlzFpItDJqVC6zf7ZXn+X6W9eIplDmjcWfgkEtWSSdlsd/NcA=	enc:v1:wi5PcMKaNYAEA+gz93f6Xl2ZZiX0i1mqgQrHb5qQWVgTE4xC5R1dXzaJ0NeX	enc:v1:71tj70Bbgw7OrDBJ5ixrGK4gi8jO2ODNudJ/44eKaEIaswsC5bxd8zCn4yzGprZhHVhPW20JSkAPGvx8bvB0MrpX0BiieY1ysLpcIPa+n9EIRyuoT+6sRIQGAqApXSe2/DaSCCXo/cC4CG61n2TqpFyTZ6lsC7duxGauMcqhLr0B9Bqz4i2T	\N	enc:v1:pnosAG5PdBXFIBdSFmsicqniB/6Hu3Ox8PKQPfxN0NbCd7Okpxo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.172	2026-09-23 12:13:03.172
b6fa7574-68a7-4379-b78f-b3df764fe10e	456a3570-9a11-481b-909c-98ab95536ce6	612410079	KATKAR	KARTIKEYA	HARI	Male	\N	\N	enc:v1:megkB/3w20LfrBjFsL1RN/1Y6txnmRW9njtXv7nkzzxZhts71RU=	enc:v1:Ay5Ulfxjhkg9+fKJ+yKESfT2NQUYac30QK6JWlVUoY+TmCjuAN7JVSMUg5z7Kv2DcqJC+w==	enc:v1:LqIzuO/KdPRej9EDDLF8WdVOhLESxjAxKc3pqOPWw+n7qd0DB0tNPf5grna4ScHrJOI6HIUB2IBzIkq7+D2S5pUrwuvcXsi7oJL4LZMNiWGRnsBucRkCXddqUE+YywUMKTeOvg==	\N	enc:v1:4Ik5yluyAbPwDdzOY6j79aywhmVBDOVQtqN4Qp5eBhO1dR1Q5Ts=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.332	2026-09-23 12:13:03.332
b857b331-c68a-49a0-b47b-f31ab5b28fac	1f5de294-da56-488a-8efe-35ec8b15d546	612410080	KAUSHIK	MEET	SHREEHARI	Male	\N	\N	enc:v1:XMWbfGxLgcRN2Tj8mOgCY/14DRaP3Tbh6JLt4KhOmwVzV9oOIIw=	enc:v1:6cPuCgBPeYt4BDxAHZV6/+kso38ZAZ4bFoZw/ArjlbaJ5EnsGrbE2OuqZ/zcxQTobSh7	enc:v1:gra5VBkeqU0sbq8ydZwrJwwuc6e+nhE0hiyqmf2skbC3DAkGBWrdQtDQP7Vsa9V2UpqgM7zLtD2TNKFdIAt01N4LkPz1jftS3jutVgIwe32hhquctpxfdnvS/YKYncZoJuz5LKs3aVfo9FwhSxUvGvaPhgKWhdUK4OqxmoE3mXa3mje97A==	\N	enc:v1:SutaBmU62G4cq73BSpksjMqqd85WLNlivmrIv+4J2r+AsF9w1+8=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.405	2026-09-23 12:13:03.405
ee1fe7d0-6a9a-403d-bd4a-babc4e8bd05c	bd3fbd6b-a182-43c8-9f8d-ace07ecdee1c	612410083	KEDAR	SANIKA	SHIVAJI	Female	\N	\N	enc:v1:PKYC1w3x7FlZdpAJwghfJLy2WG61m3MZq15xSmKE4jb1tSoqejg=	enc:v1:ttoq2w3C3HtgzBCa2D8UiWnH39m1c7S6bUpOUWuyMYool+9rM5cN2bBHE03IOw0=	enc:v1:nXV6ICYEZ4uHtzctsC9TD5pXW404GiM3XAjtAgETOs2JxDrvnB3qxcw1n2SHYz0rg89fXgurpH+kmlPdN38GgxaAOTf049+BaRBpVCAf6CkgSvqXMpqmhgHkw4EyEFPQE/RvolWR7Q==	\N	enc:v1:fZLROxmwYNFphBQbnW4uwiTZqHWnHJiKbNQsjeocufUI/d+eq0A=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.632	2026-09-23 12:13:03.632
b108c6d0-2fc5-45cd-acc0-936a131061bb	b873edda-930f-4e3f-86eb-8ead7f6aa44f	612410084	KHAN	MOHAMMED AFFAN ADIL	HASAN	Male	\N	\N	enc:v1:lO94MiRjFiqTYFMpjTCrResfpB+mtoEpsuf7HHiLk3iS8I91SiY=	enc:v1:zKg/m6j/FsHtEJPkna13I7fFWg0WRxem5uq0jjZa/dF6oHq+d4ekhDnKtRJfduNq2yPdUgc=	enc:v1:qJjGw98Q+z8Wflp3rQbWp1yWl2fH7nrQBJVbFMJA09xX88y+yhMaaHfe16XaPplZiba4hdm44MBChX87/3+AyrslRqWO+2j8IHDdwiI5jOg5NopMyxy8SXJiQXSpd08ZY9G+3i3dX/ia9FId2EIgiQJmDDOUF08K	\N	enc:v1:aarkYT34Wo/aVL9ptyo+f137UB1MHoUakM28+Xlax/r9U0l5YVc=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.706	2026-09-23 12:13:03.706
dfcdcc89-08cc-4ea3-9dea-936027d30338	0c29ba6b-d7de-41f2-b893-a8eb9845e8d2	612410086	KHILARE	PRANITA	KISHOR	Female	\N	\N	enc:v1:BBM6yCLUMtR5uunV93adcAq5vzYIUpvWNj63sCLlBl0eGDTGpko=	enc:v1:+Z8LqjNJnnGtlZbXWeOy0VQJVZoGaFOfMU+X4I6gIxt5ERd/ry8PW7qY7jlSYGCGDZ/jgQ==	enc:v1:1flXUSwPNBFsla0Mu/1KNfcnvWwTl3FEgXYHnHfk39KibdH/I/ASPSX+41zEnWanvt77OLK6DGKrTU6Xo76MnWxVJlaw11Om3VBsfL2DIBN8Vx7bkSPdFIed8y8yY6ghGHkpZfI7i1bp	\N	enc:v1:HjqmGaq2+N+Pii92HFCc1u5d6/vT6Klsm+wvhJOlgiRdTb/sLlM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.85	2026-09-23 12:13:03.85
367e7798-a9b0-42a1-8340-d27d766ec59f	c410fe0b-093e-4576-865a-e87be571e16a	612410087	KHOPE	SHANTANU	YOGRAJ	Male	\N	\N	enc:v1:zvmZ5FYU+Z4PBSG1BPYJDX9iahcbOvTAHDrI2pYSIrSe1rWWPt8=	enc:v1:vwe87DTBmB3lfT+amqpsV3X3bHABOg5ROgEY3vDOkmu1CHll+on98BVqH+jYFhfBeSqxkg==	enc:v1:c9eelXa6HoZwGft5ElwxPjU5G+oZjlfIeI4KNb6lqjl6mOyduEWaOZp7TQ4xohfl+CiLeJTZGEmc0kc/DSo50jq3NrljKAHidJgVGLtjgSkXCDod9cOtZplf0vi7wlZJsWx/+Ki3oAIvx3Pu7KwxFWDC/g==	\N	enc:v1:5OCHfr/PU75ZvX3INIae+i04W1LA50q/BX039rkN6PiQTX1/dT8=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.923	2026-09-23 12:13:03.923
716c4235-06c0-4059-9c1c-9af542a42034	27e1c567-ea56-4125-afdb-817239bdf6b2	612410089	KHURJEKAR	ARUSH	PARIMAL	Male	\N	\N	enc:v1:1c1nej0c2Ic6VVoQWWKgS2yWCKcnNoc1JvcsuAxCNuRER/xB9N0=	enc:v1:ThBQCMIOIwvA5rCC9va7UvtBjZB+WiiWVHPriw+C7W4goxkxA+N7CU5N+qKv4Ag=	enc:v1:dPNRcUgpcD+tJniaPkec09UX1BAr1/rv77OVYPSTVya1/fPtfF7C2Z8YW4NZXaRVolvhbIOp9hrBh9ba+0UDSxU/G/lSHMqCjypFZ8NJRyEecBDQUPxCqRdlvCNKESNIRMaq2iOz/Esg0YkIoPSLwth95vnlwd8IwQs6CP9Rwjf5BzuKF1DFB6oZ0yunj5jieg==	\N	enc:v1:EVp/nMgBrIv21dCnxbJoUCfuXdaoR8Q67u01be9Vze4R99e+pFo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.067	2026-09-23 12:13:04.067
f50a9187-654b-4e03-a926-71136bbe7d8f	07343392-3527-4da3-9852-64ea025ec571	612410090	KOLAPKAR	AMRUTRAJ	SANTOSH	Male	\N	\N	enc:v1:hXWwriUZCeNHGuuELjonOhUnGg5S/jJmfLhytVIlPWsEGb53yn4=	enc:v1:1BWW+CDWYQFmY2/FasEd6mJQ1ZHQ7izcIqBA33fb51g2gf+sNiZtwgPF5aKGMjf0+lXTMI6IsDI=	enc:v1:VrileqFZfFG1bxbY3eB9Grjvayf1rZJ450DLcDpIjPnA99OK86CEXNxCEHYFL9maTFU+CZSs+DeuJzYB5tYofuIgYcfeD1hez3EmQUON6bOHb6kP9ry6n1Fd5HqcSubfRIyx1FSYzVjAChon+NFzJLGHjYn7w7GxLwd9W+Bbt2k=	\N	enc:v1:cQESpoMBMXaiOyFfxB6EWw9GMuV49fqVxhIG2vB8GyX+mpYtCm0=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.14	2026-09-23 12:13:04.14
b1936cdb-b27a-4776-8729-7fc80b16b5ed	a297bd82-bc37-41ec-9c82-110227019959	612410092	KSHITIJ	SHIRISH	TALKERI	Male	\N	\N	enc:v1:/sx1mgfL19Z3Z9DfaFiCrP+TP0Tut7FV7KsJL8VYYN2QaeA4E/U=	enc:v1:HS5D506YlZlrUBnpmQjxIOEqxGyHrh5kg/Toa/mrdzUOF/Dt3no1AhX991UKnKQg4gziTm2WsLk=	enc:v1:cgkJ/2g3xrGGqv/XqOhptA7kWpZctv9boWayA7F7hPanqoJcQcQc6huvrkMl8sCFk4b7ZbhWq8AL1QEVWSVJtDgnZWGZt6sP1iQCto5yWVeGkkPrFwlk/Qzo4n9UgUr+PgLCTKcuwTrB9d6xh/QKIRu5qzsuyeqY4JNdcMLi	\N	enc:v1:I0OoDnjx1kLad60EbFaByvm+KgaJK7BAlap3pkAiI3d1fpZsdsA=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.294	2026-09-23 12:13:04.294
ae279016-3a4e-4d25-afc2-c2c67d3a5649	8b795771-4fe4-4691-b89a-285490a3d229	612410093	KULKARNI	AMEY	RAM	Male	\N	\N	enc:v1:MMMruBb4hEq22j8upODK47dKdsChj6j63iw2wZaKMn1cjVlIaTA=	enc:v1:MHNbm3nGPNGLz1TIqO3BBYm+SVzfREHKWG17XkMDtG4ytlZY+Nu9KHWtNb0kPnaOz4zmfco=	enc:v1:TWysD5b3FMFdCZas+IpyrdXW/ifXqJSjUlVT/TCnBZQvAu/xwfSLiR0REi5JczSiY9ehIP9QrzBn2pEm4hAHNzXR8/qkxPLWNEqAyrFr+enxEEuNkIK2pP3WA6jitXFGK43wC0WHkeT7Fl0rX4rpNtVekETbtPov/FermhiXtfSmyXqG2M9/XFfvHusmZfSTyg==	\N	enc:v1:9RCtc+r1hQN6x7z/cYQgSraVi1gLZFW46ctTvgXrnZcnga3D90g=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.377	2026-09-23 12:13:04.377
dbcf2da9-53ab-4384-a71d-aed51d942384	62f9bcaa-4ce5-4cef-b1ad-c4afe877999e	612410095	KULKARNI	SOHAM	RAVINDRA	Male	\N	\N	enc:v1:Gje9tAdCajlWkNnSFfux/GEuu3gbyBrZVaOpJty+XHPcIB961Vw=	enc:v1:e0Tf6gL8vTZWyOPXPBylxge6f+FK+JYGAqZ9LzqVGb++2H93VwNrkqecvXVKKgj+0Q==	enc:v1:X3oaSrwCNHd0JbTKQLAQ87cSBQ0z6zuupSgpwPtX1ghBF2n6wW8qId7LD/cuPMvb+k6Kp4FF3Vv6DREYcHX1qA3ZsfvGslZ4p4tdWXx4qWnQ3A21ITQ3YZahb45q//Kn84kIgLKyEhWCPV4z9J9Qst3yIxlxpA==	\N	enc:v1:M9mZxD74WAtWm5TcVYjLPozIStgD2lEpTt2LT9usBtaWCEyDH+4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.527	2026-09-23 12:13:04.527
f1ed4fd4-f609-4242-b9b1-525e42f689c5	eeee6da0-44d4-4968-8c53-abfc63e10451	612410097	LENDE	DARSHAN	PRAMOD	Male	\N	\N	enc:v1:gDu62R8XogFvQD0ipae5Merln5cyj2oh+UJEYSkHRo7lIFlk0Lc=	enc:v1:3q0bRCfF99GmUDA5axeJQaRbjsWbc5WVRlf4IFbrk/+jkdLrPCrGsuLGPcV3Ff1faffh	enc:v1:fcC4I/Zveu6VpHwlFZb/3qEMWOD0wUkvkSMzag2bgb7lLpYZ2FBw+bj3jd54utJQJJOGOf3xL3RLjrHae+B/jqDOZRMv/+DKY9dC25I6L5eiCxUaTeoElO1uA0Gy7wuW/allj7Q+Lt8Tlqvb0k/73rxNbrFAU27YW7C/JgTZxKm/FHr4NmAbGS+nIcWZ4Hj2/je+sp8=	\N	enc:v1:Q7ePb2v/9InGxZs7AA1hiDhuSfVd2LIOXVJgAl+ebGsUNBiszSM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.677	2026-09-23 12:13:04.677
e148be96-3052-4bbe-975b-84d9eb48dae1	695f502e-5740-4e96-b3fd-a6ccd868a040	612410098	LOTAKE	JEET	RAMESH	Male	\N	\N	enc:v1:uP5ej6nVHTtqvafJLXtc5ycC0lJ/tUSOjEHbJv3OwVtOgOTXksM=	enc:v1:cZxwW1Qx8w4ZWVqfbx1sBnXk/0Sb8PpE5l8rouU7TYqhjuIK6lvAR8r9tgfucafr6A==	enc:v1:HjaoWo2hyPneJZ1GO2QnfBz+XnnVBRivg7gltoyqlEdSr5EUvhNnDwp405yHz1EP5+mSpQR+DqWeFeDWraMvdHU9+7n81PJ0gIgFdg6DbYWNOKnNEfdFxCgviGzV3flXKg==	\N	enc:v1:/9vy0PrC3oAb/w0mIpdmgfmyUEk3i0bsvv315DWSr4f1i4egt+w=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.753	2026-09-23 12:13:04.753
d280bcc1-b034-4472-bb6e-326e878998ff	013c0d56-0470-40a5-ab00-4ce6740bf16c	612410101	MEMANE	DIKSHA	SACHIN	Female	\N	\N	enc:v1:+zjJ1kyERLk3UCMeX1YtWI+AwKjPiKL25xttXnAN/G9BkL3RgyY=	enc:v1:GEhhmnMMjV3tk1Yv1w2q+dDqxfLUtWk3zOPskHoJv9jHbTgmcKWHOk0war/EUo5OfS0g8GT1	enc:v1:14lYriom6l1AmaSGHU9K32AzfRmZ9KpYS3eqXg9AbbU5sM5O5rp2Q1Mx8eyM18FJJr/OaC2yaYvwEz3kBeaBdoyLUKHDdj+iCpM4oha2ru7Bnf0GHHsCSBMWjvTx165axL2hEIllpMZF8xjME44roC/lMnE=	\N	enc:v1:QxCQ774tLhYaKLVL4jiQzja3759eY+BVj+nQzyTD2QnUiSiIfF8=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.977	2026-09-23 12:13:04.977
de08d056-0cc2-4af2-9514-80a4b4dc3506	738f68f1-cae3-44a1-b192-17ba4ecb0286	612410102	MOHAMMED	IBRAHIM	MAHUWALA	Male	\N	\N	enc:v1:bnddUQlPi9kMYozrktQ3r2GQy585alP1JBP79kRzah8dwxoVW4A=	enc:v1:zd4/ZvxAmcl07IBUpB1XOi8ZQYiO3mJP2kZmE379AN0V6bl8XrfT9D/JIgY+Rlnzvg4=	enc:v1:bzlKJLQkucWdMfmfACaNtY5xpG3OpKW2vhHL+kue9aVoW6OrOh13AeaDuqJ153Idnw9PmywN3cCkPXHUpaQhpkXNsZFsnXpIQWP0xZZxPJiBi++HqV6LmKtZvOnXU/lhxDaOWOj/Mi2kbaVI56Wq/2GS33/rFV5TwtBTsnwDi/k9Kt0yDvA3+1DC9Pp+Vyk5t4lQamOivhhc98Dsi6JCUb5i4sm4FwqO	\N	enc:v1:j/WdB32JPMrTAoldQrq+Gft3sdYawHn+TWZ3ipO5X2dDABdPJjM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.052	2026-09-23 12:13:05.052
482d8358-8353-458f-94a9-0cee851c6a0c	d03523cc-183e-4f52-8c32-2679c302ec56	612410104	MOHITE	SAMARTH	PRASHANT	Male	\N	\N	enc:v1:cZe+18lf3TXIPii9Z4Owe0aWiv0XrNnI+TLwgwgREvipn+HvgSY=	enc:v1:cUMS8X1cHXV1rUHRPjKoTEb6cp0di35VZBfaoDqnuOcMjdM2dQtb9+Lhs2Ns8dludl8XYeuFnQ==	enc:v1:HqFLt1CPPGtluTBRB4vhYsUOM/5d0LeOyXJb/BB077H0CZFmqaIfi8TshCMn/ugs6C86Xlqyh6DIrPfLp3vpbumTgtFaWVVz1yFigEjZVb2T9NgSAX0vIhFrEIq2pAi/wK699Xn/gO3GRpw=	\N	enc:v1:VgsFr0ofdy932kQgjLKImnmZN6PHK/zuT99NwqDGM7qCan/+Rsg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.203	2026-09-23 12:13:05.203
afb90f40-b2e2-4b9a-b1f1-0fd435fa58ce	36085a43-1110-456d-b9c7-37b3e4ee8346	612410105	MOHITE	SIDDHARTH	PANDURANG	Male	\N	\N	enc:v1:oNcPHN7N+Dn/uFQXRb4739T5ygpG3VuCVSx+JG+iiCo2Skzdi+k=	enc:v1:G4KSAI3K8PScp1qSfGVUb5Q4SC8SF6CBA2xkBY4G0XLHZIUWP6hv3jRjw9+2s2L3qrLVaqI8+Q==	enc:v1:ZmjbZIYs05A9zG894wn70Q3B1IDozf+ncoxFH2RNt2bw9j/tbzd8M2wVt8VOtOJ/i5ZAm6azU+U+N8Lyxv9m8pNcTqX9jLRY8AyY9GVNYvN7yrk883jBqHieqmEofz71WQlLzD+m3gUetkGjyom3FjdfApMfo7Z9KyjmDsYDaJAfCHQZZ6M=	\N	enc:v1:8WWiOhaYWsdJFgw0R6oTKowOxWqm52rHv+OaOh2bySLceWl7mTU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.276	2026-09-23 12:13:05.276
c2444cbc-bf6e-4f52-b1d1-16401fab2353	b9d4d4da-ef4e-4641-bf2c-9acdec6630ff	612410107	MORE	PATIL PARI	GAJANAN	Female	\N	\N	enc:v1:25U2zH2p9ep99ZKTBklc/ElAGznqTxzTiq/gcQt2glmEwmx7SrQ=	enc:v1:JdGV1tV7D73WDeA2d5/QM7hxCz8gLjPCa78LKwnbFPXRW03WowSu0c55rnR4db28z/Si	enc:v1:iu/YHmcm5SnyM0OZDCRYaB8QWTjMVSdPbxe1P6hX8GosNGC8cuST2FADnj74mXb86aipLfgxWEblm3jQ4n4t899jHjk6QcJV4DJ4M5cU2K61s3ZPoNbKlSwUM5ozkzAGgJnCYneQhE6RZtrlvx1Lu3AyDykSMEGBZQ+ivwL7N5A6Dvo8Ttk=	\N	enc:v1:OJSNNbtOGV0mZ56FKPMPz8/tllTPmGVk4z2n3o8XccV5FQ+V1L4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.484	2026-09-23 12:13:05.484
1894dd80-e7c7-4f42-a786-1bcfae39ef3d	273cf5f9-9d40-4dc8-82e3-c7f90154456e	612410108	MORE	VINAY	RATNAPAL	Male	\N	\N	enc:v1:DOwF2RqubhxAsFnX6ep9RM3y+JEbC/qaNYgR8ZP3eSLZ1oyWuLA=	enc:v1:/H+XpqMfOmSn26RwYU+1lAWiowFPCoaqaa+0HVjtJZYQ/P3PEWKkzlZE9GA5IG1I	enc:v1:1Rm4oU0+so3c6jzMpU7/ZcyZ1NZlNUMg6TomAJp/z8GhUfjTeZ8kXMgPP+ylVHua3q5p0FKAYhbS+fKRCg5B4uoc6Bswqe6FXY785r2DMNB/DFzgbZZQPN77Tglq0ZgK4YQhWWKT	\N	enc:v1:boEj9pZoq73SyFBiBEk78Eq/asgXbz3It2OY7+9BnSPZKVanAeY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.561	2026-09-23 12:13:05.561
9c005b51-34f3-4bf3-a278-d2aef100fb0b	29407ad2-48ae-4477-8f7e-62c703f700d9	612410110	MULAY	RISHI	RAHUL	Male	\N	\N	enc:v1:SkgBrDvNWxl94nDzmngVo8pDvMXUbGAvTlFXV41dXM1P/JMBETI=	enc:v1:MwcDv07Oy9jPi/jsTh60cxSNka3PXONnjahLkt5TyRTGq4KqjVU6eg0akS9wE1bGCrw=	enc:v1:hIAY8TLMOmOTQqwNVYl4p52wIKnqdYpCka+pq4IE7cXtz86MQrOoQQzGJw7z5dpWCAgn5l68uumL0OdMF0Ens6lULSAMSzZDMA6X9qCcnMrpSf/AAbSgqkqUnBAE5iDsr1XJ4zUiApJFTiqAEwP5BcrVb5BHbLvj4UlTuY0L	\N	enc:v1:+PGMclEBKN0p9gr1Vx8+JGYgWYtBkvWKZx56do4+v7GVu1HRxFI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.71	2026-09-23 12:13:05.71
05630cab-8b2b-4c87-8b74-4eaccb4366b4	6ad18a82-7062-44e1-8eb3-bd30c885d31b	612410112	NARADE	SHREYAS	MAHADEV	Male	\N	\N	enc:v1:4oRRjsre3bb2JYmW78V9SwesLuf5/29GS4/hICE7+GrHSQGcHO0=	enc:v1:2ATZVssvSXi9eqHiwT5INHc8emesJjSbgvzoeIaSLSqo+5wg0XGopPd7vglGHHhyEme48P12WQ==	enc:v1:XKXFHDK5WX9WnQdLTyZ7hTBAZdfpPNQxWaw5TSzIsOZG7lbdDsi3CjvGTH2dNq+Yx6YkXFSJlLNu7ErEhQKKHhQJsTzgzrpe2sSP6qKIgDaHVuzj	\N	enc:v1:JP5ytatPD9wuoTsGAN8Ui6POTXVi0JEp7ZWDIi43qhPlSEYZ7V4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.851	2026-09-23 12:13:05.851
df38ca04-6e3a-466a-a3c9-efb246e097cc	daef8cfa-1d97-4f96-abf7-71fc55af056b	612410113	NARKE	INDIRA	SUNIL	Female	\N	\N	enc:v1:CbQjU24kglOJDeY1r+xLMeRlnGC/zsIIoEgyK/9wjyu6Vw5S4lg=	enc:v1:cO5Hf7ziMFQuW66BX04bCZQKAEIbGRX3z3UzCR7j14PUPt5WAITpqWowI3o6rm+wGXs=	enc:v1:z6G4uTn8pRPl8wCiVLDJaWQwvR9tQxlg5HlSVzaF0nOHCrmRSmaFjv4UivWih8+MM2L4BkQvTWQTS0jqI8TkhK/BY3qhS8V7WRZ+pM3bmCaVHyTlfNO6sukHSc0G0+SUZeyyQ4/jyBqX56nWUmSiaPcMbBO2	\N	enc:v1:6b3fNvqntTZ9JOqtWToy89pRcVZPWwSqwLLLc3G0zHI7tQRPK4M=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:05.924	2026-09-23 12:13:05.924
43733835-946a-42ea-b56d-16fa6d379a0a	9fc95c6b-1be7-426b-86c1-75db8c9d2f59	612410114	NAYAKAWADI	SWARAJ	AZAD	Male	\N	\N	enc:v1:TeWTNDTq3raY0fyoSVwA1acuAhSj0ybd92GvfrVrhV/Jkwz1HKU=	enc:v1:7S+WGPPMg2E+BMgsOrY7qFR1kbyenm7TQCYbKV36WCf/mI6YOtTYBdiBE95RloXiBBdeEQ==	enc:v1:Kaj2lePNsR6pG1+9Xr4cePi+N2vWOJij4OWqV0tCHAsRknsn1vsQLCGQGXNpqs1kGENLXWJpmMgSKz8ksEI1pI4PS/f2zN9G7b652yWHul+9U9TEymsxirUCFLzbiIBVJmlvRqguX7IkVHt6zEKtcO4bRZbw32VS5+3TGzFLDeoFR9ZfqSQQsowaPsvXg7gzPA==	\N	enc:v1:vyT8vuZ5QNrEitK5RP9nPaNq6TJaFJAjm43bamaxOl+0lHj6qnQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:05.996	2026-09-23 12:13:05.996
c818df3c-3e8a-4a86-8463-329d3ad9d452	804d1257-e21c-4c02-bfdf-b318b3448842	612410116	NIKALJE	SHREYASH	SANTOSH	Male	\N	\N	enc:v1:hdgChSW8/ltRczeNvVk+83R5I5ljCyAjz5mSiK+/iYY1d9q0RVo=	enc:v1:+XH7rTtFs0SMTk/nyNxDm1h1TFpz+e4v+XGNcYKZX7zPvkZN4j9vr8nYN2UO3WhCBqYIW9JT	enc:v1:VGpRmARBshW1a+1AUYHAqTnb3+La86VDO8hSy5zD94BqR7SMoJR08bdkr+8LvoPkS+0sEuYZceuYf3jlAaqIpMMVcSn6gL0kJpDjrDmKEkRi6tYONzm5aZMYxI1hWTqbFeUuquxBO3ji	\N	enc:v1:OdrirRDh3ViB+1lMSNQ53ZCAgGSwMfNWmWMkWImWE7Z46f3QuQA=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.142	2026-09-23 12:13:06.142
7611fde2-3299-4128-8746-9c3bf9d8883a	a3df8a0b-72f8-4d28-a7f3-c4f6349f2e38	612410119	OMITA	RAVINDRA	ZINGARE	Female	\N	\N	enc:v1:PmVVmCj6cmvDgBuHwfj770oDFmH9xH/ipBvGTjFSJNb7GTYN0NI=	enc:v1:7ckSrGMkWaMAhYuf+aV3mCwxTGOKlF5EpayzjddAxV+nCsFHzBKBotn5CenIMImkU4Y=	enc:v1:6rZtJ9Iw9IlUrzJopJFZggjh1O/SBkMUp1pAWtP9qQQTH89Yg5yEQmz784kEyDj0QYdVBBPIVaKpDkB3Km6rebVSh+oHa9kFyd//dInJy9xvw5WIMvWm9SnwMcckQy+W	\N	enc:v1:e0kAutnRhB4oBVZKcydF2mvekVuF3W7655x2koOExTgVRF9D3y8=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.359	2026-09-23 12:13:06.359
c08dcbac-dfe0-4c00-b9e1-373ca388c574	2d703d17-bfce-4b45-9470-70544864b8e9	612410120	PANDIVADE	VAIBHAV	MAHADEV	Male	\N	\N	enc:v1:dz/hccykq/EAQ5lWrHrmv26J5A+MgphddjvhatdwPN0exXx/1Zo=	enc:v1:94XyvfVLDLNq5vBZ+6XNRAfwxF3P9OCcLSQUBmuPWfFovUR1HgQ0U2BPMSQPce1VI4xCNj3PDtL0Sg==	enc:v1:WJtJvVUeS5DZ1af7lvjJVGwbWRl/ZxAkOSEZ+PjXq6OyWztcPWlkQpJSrFPt+h/LPze5g53FXpZBtJJOLgokRqc4e4J2qPTaayczPiKX6E0aDYSGkA==	\N	enc:v1:iD/6iPXFxOI4vYVPckBs15q5eKfqtCNJyJETZS7WK37E+ck9nUw=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.437	2026-09-23 12:13:06.437
301eaed0-eedf-4806-b538-5d4f47349ec6	89399334-f526-4420-93d6-de11872981cf	612410122	PARTH	ASHOK	BHARDE	Male	\N	\N	enc:v1:hVKnK7VEUPVbOe+rwMKto7gZmYw7/T/oL5yI3R8HnSTmCuy3G/s=	enc:v1:3MRBwhwcvIdrHU0/Xe0lVdRCAc3471NojXcb1f3hO5CQe98hOeR5FaN0rvme+6+aEIs=	enc:v1:4raD2ZJwz9YXekIUghePx+FJgAd5pHHDJ3k6rroMYDBTNI8tDkfGIxhzPRaLZhex4DFNdxqnv1lL4A+xhfN6GINguaLxy1SRoZmKR+smUtGaySV3z22z6dgS+aANplgeiB6VU562k9a3Bog01LZamQNLtN3FuTuQv/c+z6JdL67CCT4sgPALxNcTr7UovhXaK/E=	\N	enc:v1:hKpVcXyzHFFn335LIj+OX+qBbSIEcPWgxMdV/G88MZPUjFTFBjE=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.587	2026-09-23 12:13:06.587
3f22d0a7-e3f9-4e00-9d2f-dc3f4d138fbc	e0941365-65ae-4472-8df9-3a306ccd6e27	612410123	PASARE	SHRAVANI	DATTATRAY	Female	\N	\N	enc:v1:tGCUmKJQJPJ8B7JbTG4JP6JYdDRF6E0mCfK4r/SFBGfDYMtTOe4=	enc:v1:pC2zZVPTMlLFx4kArV6Z+QppNnebNTuA1oW0+FFI82elrpLPnn3A9IKaqB6lGpZ7qXAa1Ve0	enc:v1:+K5Zm4/P7n8ujOgNFcogBUWE8mkDvGsn4JHQsFqu+9L9gI/GeCD3i+D8LKrzpzYaDS6ldeH+35v1sp1IJZYPYC8ZLrSFSQl9OS3NUjT8vbhWypp3rpbmwApgv/q7m2MsDKs2JfInbMhXWXJ+oGF5FWgq7PcMTzMu0oTTVqUDDSkV9e3ZBtceT3RexcFeKzd4+XwHT5haDLaC3psg1gPKeGdv4kNCPYOEFGo=	\N	enc:v1:MO2/qzixbEa5IcEgW3HiHbSTts0PiHGJNm9g3qj6CU8+/AdSwGo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.663	2026-09-23 12:13:06.663
d7cbc6c7-ec8b-4bf4-ba17-5879915adaec	80368f14-ace7-440c-83ac-42a06deed2e7	612410125	PATIL	PRATHMESH	SANDIP	Male	\N	\N	enc:v1:86/MffObXd/0ZUkJac5mrB7RTLGgh8IyFWEPOj5MhtIhNo+18EA=	enc:v1:WBm9CG7aXP/Y/8yWtT2xneyMyp511OFtTMf5jNP9ejhcvAkvSqfB8zP2R78EGy3jw1prEg==	enc:v1:gvOav48qSwSSnaqean/dv6JBfdo0ufAnbSXECf7PuxU/ZPoXfwEyfhzEuSPKcl5mH+mk30PCa0JQ0ZfrLSjPZDDfl7dhs9l9sBlc/EDCz9kPI+gbgGvKBqtTbM3l67gEEw1GjIG3J3KoczoNUnppRIHcp8qdpd/RZDVX6sLpA4R+WKhWMU+qLpVxnOuKVxTwUmHHFigiaQYt	\N	enc:v1:YksjJdijC99YDaXVg2AR3nQrGwXJOGRMQzaNAPK/q39c8LQqYes=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.818	2026-09-23 12:13:06.818
fc8e7fb4-e8da-487d-b5b6-88f4fb5ea47b	eebb96c8-2456-49e9-a6b2-11ba559f23ac	612410126	PATIL	RAMAN	HRISHIKESH	Female	\N	\N	enc:v1:Vma4S1F4JU/VYvzuJp0valj76QcOeCkblkw5QuryrYoF22NQC5E=	enc:v1:XNmHPcfKtgqNFGysNODvCDncZzZ8g0qhQgR3uXTwF98EpWGBnX0rk1s2bkPhTWMNUxSJaQ==	enc:v1:Y4/IqqTcR0a5Zpjm1VWHzdcpBYmunGisk4c5tv8Cfvx2iwaAIkMHfbvIztUNp6FroJnfQdVtJYwWGZWpciQ4jA7kkHKLfhuRBUBR/y8fFwwkO7LjahY7eUQTgHBGdKhtggXPWNZedZJLToVAHAY0vk4FPh7hZBoTJoPX1xE6m90roc9r7SA6Fz5rW5YxdFzqv/2UhFs=	\N	enc:v1:hGLQNVJTlL1YwJ9KmqVPeOqhTxJsqQW2c+Qa7b/LR5NmrwLkv+Q=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.891	2026-09-23 12:13:06.891
d005e408-e454-47c1-851e-d16e34a2bc1f	a9284740-c406-4307-b0e4-8d3be3244963	612410129	PATIL	SANSKAR	MOHAN	Male	\N	\N	enc:v1:AvaPuz5uE5wGYeEuWVV6GMPMv+ZNVhAaXRd/u9YjUOVkQckbFe4=	enc:v1:sXVZBDHyDTo3sWFE1IWO3P1UGzexl+sqcoP4rzccLLv4EucrZLUiJeGBPuu6EwgoJ5FGOQC7	enc:v1:ssBZ18305v7xrrfH550YrMaVuAqdoH8p77zK+pJ62lPdDa0xPDD0GzU7tlTbw7CMCfonMY+lR7bjCOHZShIPwqKaNx+WBdyBDC7VkXuSiiMSm6eYj1I7fL8szuOZq4SnW8oZvwMHEKi3KalP	\N	enc:v1:P84C9Ot255ctLvGD6hudu4wJqjalmxmhtTPyK/fceqMjQB1qe7A=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.044	2026-09-23 12:13:07.044
d968d248-1f82-4a77-9548-df5572c6382d	a18a387a-a498-4366-8ede-a82a985dbda7	612410131	PATIL	SUPARSHV	AJITKUMAR	Male	\N	\N	enc:v1:8Y+DpbiQ+pbCre9KIs+V9v6T4kileQDCsqea+y5kcg4LinY/GOM=	enc:v1:W2k38wTAt3nlGxQp7Pbw3Pj3mMSrvE4dfTK3VHkogR8wwEFQ209PsRpy+7cwutPTpo8x	enc:v1:5+IV9azUX7BG7AaXZC2gGfzQMFN71OufrUbL0+QGn5EfSUoxLyMFeYVxqBa+6uFBEMW2Tx6AOr6YN6fXTjE2fvmaAGiTeRYlM72mGejFmnbHBDc8eVg+MAek	\N	enc:v1:idx9Rsocb++m/8ERqmQ1dnYOFLrX5BrJClQ+f//Rv+YPlQ2e9yw=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.193	2026-09-23 12:13:07.193
4958a648-5a91-42ab-ab42-1769c85e5165	85cf2ae0-87d6-4654-9db6-731d9fe81eb4	612410132	PATIL	VARAD	KRISHNAT	Male	\N	\N	enc:v1:Si9kRN+5fOUhKOfGJ7cdZHbTLLsEbXJnntzXuYgldmrPTnD0Mfw=	enc:v1:KkmHCyaZEFmZu6SlG8C/X+mkBEKSoQNoj0MlNvgT4q6zsGj05gWd2NRzykrpNznLtHpO	enc:v1:TubO1S+Xnmp2YkUft0CyIfXU9He8eCv4I+eVywcfoUfvqaRHgmcoW9ZYvl9iYJ3jcZ1B/Pz9zotcGcvliaxBUQdrBd2Po9EqU2xZmX7bR1HxElCvMhZijj8+diPglmWxQsWfCFxj/MY=	\N	enc:v1:1B7ITW5N1t9WZDWS0umdkxm6kbFX6v3ofx8T3VviTgKTvW+XNqY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.268	2026-09-23 12:13:07.268
36d50e92-4385-40c5-88df-80cd56553215	5f3d1c78-2206-4fb2-bb0b-a0277bc39fb6	612410134	PATWARDHAN	SIDDHANT	SAMEER	Male	\N	\N	enc:v1:oCRCrBVFuODL6H3sV6DRGuBPKol5NYq8HuzU4Rzc+wtp1V9CAz0=	enc:v1:peSgR8VXEO5exF65jxiIN3fWbq3pnsX73/Na9YmH/vPjBP4nj1Ck5XBy0ijLYMHvq1DLA2E=	enc:v1:pNAs4/dRrhwEmugSYGWmUuGTFUAYc7l3VZO14Evc8wh8zzUEcvtF+Wl7N9SE/Xx5hQyJZXN9HjTKbkgjdsBOQI+IRvKfAHB7ep0sW3f+owqb5cZogB0ujGfi/BvoOyDUqLBG3Bu1z4+zyJ/N5EQXShSRh6nLmGKjCoe3tsk5k/AlhEBpI+U2WzOMYDtjgQFl	\N	enc:v1:6bQFTfpKVwZKY6dOYofn/It5+fuuRUWnKyFLlDxKpRphg81oyrM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.415	2026-09-23 12:13:07.415
0d32a67a-cddb-4b47-b607-8261070dfeff	041c7c03-a34b-4a21-829d-884be020a912	612410135	PAWAR	BHAVIK	VISHNU	Male	\N	\N	enc:v1:sAvYN3buNpjgGaScXd17weRlA/h9fu1SDnC0a+uGgc3dXoIW1D0=	enc:v1:x20Gb4wQ6JAUpat6bu8hpI35WCE+1O7RAc0lbW+u93kLlG7/DUNEi3WcbVPxqOqxzS6bxg==	enc:v1:9C3qviDszF64MOeWUJWcOYJ1NVrVwCOguZxadbnRKpq8vPlX7h8yejDY3QC74kZqoCC/8OiNfWpTq5LpFi/2/5TkYpgVp41Zd7oRL2k9ZovfYUS4anAnNz61ec2dorFQQK9k1scx6hfUbPfuxwya	\N	enc:v1:CSvaQkboSx4eQLJfp9m9Vioevqi4aJJADMGbbDfaSaSF102HO30=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.488	2026-09-23 12:13:07.488
0af3dade-7550-41c7-9d51-3acbf27a1469	8c89e355-9340-41b8-b56e-5de2c17d77a8	612410137	PAWAR	PRANAV	NAMADEV	Male	\N	\N	enc:v1:E5Uvan/fV07SjgObchzlyZnpPqi78J+e+4/JJY1YmvNnzGWeu80=	enc:v1:i+YdnIw2UnD9Yy9vwnIIlpVimEV9bdJ91bYkxC0nytDrc6KUiIk4Q8sAAGStOe1NdQro8w5p	enc:v1:0hX6Xr/111flyURKmvJ48tRR314UF74htgopmYvzmWfFVXygmO+ptUyJZ9l5t820FE3f6yI6tsjOdfShMzDZeCdgZyXRf+bM85aP0vuvid9zNwTF2uwYQtkAL5IdS0D1aIXUSkZgTHObisVNbAHHtbSMeDwfkkY=	\N	enc:v1:X1zheVSOEIVvsLss3PKiHQ2e9qZ8gL2URkBPFb7jnhkZh5dCt80=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.632	2026-09-23 12:13:07.632
95f60ebe-24f5-41f4-ba18-e48d338499d5	9c1b4127-2bb6-4f81-9e34-fb35c4cc29e7	612410139	PHADKE	TANVI	MAKARAND	Female	\N	\N	enc:v1:i7he9jIviDQqXxApn0lSss/1b55oFEsNC6jVM6qtWkih18UiRlE=	enc:v1:YsKTxnAZRTiIq7hoMjb9zmYohJZW4lwXCq2Qp7nZVMJhaDMFmnrNLW3knW2MRcNnOlFNkWY=	enc:v1:6190igIa33k2SSjwkQIQSDfTNWE1OmzdwsTUUvncaVNUF5HUtBnHqZFNdPkPkR6fIv/jph1d5+LmfmmeJTzA8pF+FoLVGKz9P43ZzK5UMJZtzjrDRx3aSsnKg4LsKA11dnRta0UPV1C41CcpRrTH4LyKqi0WDja4BXAO8SONPOqGOmxxjCU=	\N	enc:v1:exj//JgEs5Lh0N1U5XOdExd8u0mWbjTY4gGy++VGlhC2yC8R1fM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.809	2026-09-23 12:13:07.809
f0a74d19-d533-4c6c-87c2-7379bff112d4	97396849-7b81-4328-8166-404e04f4d474	612410141	PRANAV	\N	RAY	Male	\N	\N	enc:v1:yOHR6WkM3TFj9RTjpVXmwETiuoJDLj4UeejHqQ2F2DRb4kHtsBw=	enc:v1:OEJwGT3Jyy6E1FVaAlSGMoenxG1eWQN3CmWWATrj9sqNb6MC81ho49kTXK2W0WP5pkM=	enc:v1:amGKY3Zi4XFUWZOu5ISmDNM7Qv+zdBrBbKZwbt03VQ/rT2owqEZVXpler2qWS7IPKlIwsdFtVwYzcZqnmzpe+HNPLmS56DeVQjL8OF7HrJF58nkG7apeoj/gybXfvIeqaM85jrXMr9Sipw==	\N	enc:v1:Vbtjc4xjfsEKEIi0bQZTh/xH3hQWfa1fBoDBlsjc6oNctPVISZE=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.966	2026-09-23 12:13:07.966
37ee0d78-50bb-400c-a7cd-fb544038212d	5e697474-a651-4732-8a0a-e507392ddbdf	612410142	RAGHAV	\N	MEHTA	Male	\N	\N	enc:v1:7A4BrfT4vGdZuUg0K3i6JeNgNnC00kSA0bjXvWDmju9NPAY4+yE=	enc:v1:XlseoOusLEgGWrsHtXOmSRJwzSTZ0AJ08rqf84F9jtThhXDEs3CFYok1acIGWw==	enc:v1:hmzWU4oITXYqebpQUGYeRyhiv7kwx1KgyeePhnzE8mYii6+A9+B6inNgsVEWQE2dMlJCGstbo69wuxSB1pUgcPJZb8M5EFud7Nj/DrTWKax2RLAW6FRzEOvGtlhe+FehX5WJ38AOvg==	\N	enc:v1:cG9kMGfH57XMw+OwXcZKKJ6KzoGF59QdlF51Hv4TIc4I5bWaWOk=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.044	2026-09-23 12:13:08.044
5e4f2bb5-8f76-443b-aa1d-01a48e533aac	606f8299-1baa-404d-91f0-9ba326ab2510	612410144	RAJ	\N	SARANGPURE	Male	\N	\N	enc:v1:eApHFKhMLuaWZVe48zDNoHlWkVoEsVklcLWKf/cmLFy24W6lCxo=	enc:v1:bY/XSVp5AuHu9DAuwL3MZ5q7rwAWZihaILf7kUIFzb8012iJAZy7EKQDb6sNJQb5OzIGb5iJ	enc:v1:LgX09TChE0lcRQbmaC+253aTuW9TRXdNwXPLLICad3iglpBpbpnLYh2IyWGq1Xs6kn8sc5wSeGXHiFTyE40WD1k0j9KADTN1XRESR72/w/cGDgjQ5AdzwD2LHH5C16DIs/OsfZxcSe+KjB/l2j+AbDRFlPvGVmDn57IUAeez/h098yRv1EWKjA==	\N	enc:v1:LQ33TZLrZhEfMteHYeI1Txzju8vBKFj0IccATjPMHXwH3KESZeo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.194	2026-09-23 12:13:08.194
0e367684-3318-407f-a434-7824ba12620d	2c7e11ba-5b20-41ac-b6b7-c3abc9193cff	612410145	RANADE	ADWAAY	RAJESH	Male	\N	\N	enc:v1:gevRVh45f2tQgbu/sSt6o4tNQx9Y+mRC7j3Z9kGD50xugUvdBGQ=	enc:v1:tVmjH6nXaLtDfzV4O0kkXH2LiwYvJDgNgUczFSuWRT/O6a2y92G6j8DI365yqVfNVvnF	enc:v1:XUJXcxDN+1NoOw7tejQFPCWgBqi87rYPB2We81HwiQq676LM+4OWrY3pZUFxC8oz6wAcJZ7ucxnAofJn1I6u++7hCMDg+xTB6zd+JkrEesh3s3B4Dkck78Dte42NhxXddjbgSz6nMANXkOAnVIy7AA==	\N	enc:v1:kgCrnYaAR9/1NmCVRg7QSKkL3lzdapWBLf9wPHS2mCtW6b9NZTs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.267	2026-09-23 12:13:08.267
086d9711-25b8-470c-bd22-0dfaef92a016	bee233e2-f99c-43c9-8b45-d86a94ed5edb	612410146	RANE	PARITOSH	SANTOSH	Male	\N	\N	enc:v1:5DLHZ/9+PBJpZkTyXeC1rsS6WB/SeMdrpZoxC8A43637mLp2TTI=	enc:v1:dGBn5nGPN6dJN8OwDCZQOObgTFjir2Rh+/Rbt2zY01+wAgOPKfJ9PHOyM1c+KpFS7xzmlg==	enc:v1:CA0JXjK9tEA4EQHVkPmKoNOcmdE5VlmR5FaV2qnhYYFL5K5IppVcc4avSqzAEeN+pgUZhVbop9yEu83m+FelaIW9LV8y3W0FDxjnQ76Cnyfy793rkNgyZOex2VzxmPiCUpHY5ol5wpshxyBDJ8Rb	\N	enc:v1:bQ662h6J3FSKLIui5ufPtKLQrgxqLlF+gke10MzlDOgNs2uQW/k=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.348	2026-09-23 12:13:08.348
b639dab4-1f5b-4da5-9d07-172397c34628	20d858d0-ff86-4047-b0b7-f9fc3059a6c9	612410148	RATHIN	PRASAD	PANCHAWATIKAR	Male	\N	\N	enc:v1:fvvy4tPLenqXnaOM/e7ogwnNVq8sJF1K5g5VWzMM/B69yluh0Ak=	enc:v1:ca/oXfoyK5ZojIIkp5lMuUqqjVM+1C6qog5HMYKeeQQKWSUyT6bnNkkyYXYfaviPZQ==	enc:v1:vMjoOax7YuapeQn/gC5DVyyNhrxpaASjmSeYx575mUAsPMbGlJVa+xHDDqPn8x9wT1G/M4i10b1e2iX3UxQFKfrXOAqnNkhwJCwC+hbwDJXbiWz/WdKl0WvtAeFpBbrxbZT7z1JwYcW0TivSFNw0JgcXTXOxyFl0NA==	\N	enc:v1:1IvLO8uXJ7E/QFnc4Qjgs2XKUkmXHfmljpJNcLE2dKYVS1lV29g=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.494	2026-09-23 12:13:08.494
db9e2f57-9783-4def-b295-c56e54685b7e	a74eac0e-247f-4bc5-b9f3-4f6c72966060	612410149	RIYA	RAHUL	KANGO	Female	\N	\N	enc:v1:irwP7SFQQgOlYbmMkLRhyo+KuzOyNZnSJGWpmGqO2L7902R7SqE=	enc:v1:p/JRFqRpNMTw8aS94OcxmUQ24sQsA11/9JvH42BeiZBCsio2q7/bpkeNwHA2kMTnkWs=	enc:v1:NdklNV3FqoUvEeIiuxNdxW7v8v09P2on6URLv4w9HBLDy+eEWoIKZiYaBQvVVW9+L8EBIv+fMfHO41QRs41cvxInHIDsVVvjg7rlaj3puMPmFV3NPezKJ0j8khFy6dk=	\N	enc:v1:yefvRzB1EU4DhqK/HYpXHnVO7XTukgXAk2zrWBKhwGavf8HNDDs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.567	2026-09-23 12:13:08.567
c3f70e3a-61ea-4253-b4b2-f477babb73d3	4821a126-280e-44dd-8dfd-3977a2395ced	612410151	RUSHIKESH	MOTICHAND	KAMBLE	Male	\N	\N	enc:v1:wT6jVH9YgIGxD7YL4oljFYb5oJ/eXh+xTPUqt+99QWfEsyyRCic=	enc:v1:MIrHbpUQCT3x3JbQwIJ1/X1fwhvfwUhwYHpn4Ro0xlM4cfFSxkTCiGj1DhgdOF8klcOjaA==	enc:v1:G3KfKHc3o9etQrWboYqcS0nATjJRR5hIoerXLYo+RgMRPtuz8tq58joXZ6qALgsVA8/+LVs5VyqXpdX0OYzP4DGXXs3tK3MJwD1ZtdjoU+Bzf8ehuoaHjGnBrJAqpuHsD2QlGW6/w28quPdQkAyqEamNiwxw3+2AdBuFMzEC2/Es9JM=	\N	enc:v1:HbyGhWLlpHcGOEIzYNes4FQIK/SGS0+BEtYHkn2lHelD3ZkL7/c=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.716	2026-09-23 12:13:08.716
8686e115-1fff-44db-9604-bea0841a6468	73c25b86-7791-4d61-b908-b7a8c8e1e54d	612410153	S	N	SUBHASHREE	Female	\N	\N	enc:v1:Nm7gxKpTHgvSeFHR35xXo6SxUREN9mIFWkvobzXkRPFh2OM/Qxw=	enc:v1:LTZizx2g3O1oM1MSOuZuFICHzsVlSab2rD4+hiSCe4f6ORm1QKCkoX8zWKnUcCt0Esaivw==	enc:v1:9U/8h3ZjXlTO2W3uAzAB7KH8n8/sXTudA3o++06a9Y+qU9gFbR+8p7okoSAT6q+nZlIEmFwbVw8e9D0uQxfMqMCpZBaRTtNkZOsTdmOqP4QTVt1BYQys6cqhYk6BsikrY8v9cw6x5b9PrwyFmbBt	\N	enc:v1:fSxlonLUxVwiVdVBpZ5ouW5UYMYs33ljaAaPHfvpjL/t9aclr8I=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.86	2026-09-23 12:13:08.86
0d5d8a42-fe1c-45e2-8a54-1fe5fdbeb435	3ad69a14-c2c2-43a6-83dc-ed572d13e597	612410155	SALUNKE	ANIKET	EKNATH	Male	\N	\N	enc:v1:dUImmWDrfsUKkIyo6qcWobaYjJCPcNVNdsHjvUdVIz9eF/lHGaY=	enc:v1:mSn5j+V5XgE5fiHxNwkZzWj/QzxzziURvQ8WHeq3m8yaEwu2bGvMPWaVmoefGCZcjAPCTZF+	enc:v1:4glKvuif1sYt9DsMTPEXCu2P60DQXOzgar2C3Fbnb8ZfserJDScFXSiXsd+5C+04niyQxwjUoa/3WT4FRnTkqFXj8mEzhVyTBR27opwuaKwI4ioxxtbRTkmWm+DWmnQ=	\N	enc:v1:XDAzLWSaz8QPKkY/CQVGt8HRXqLqriwcOKZejIIpeKyW3BdAMb8=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.003	2026-09-23 12:13:09.003
40fa28ca-acc3-4634-adf8-a3d469543e41	f19fd52f-a87e-4652-892b-f4840f685d21	612410157	SANKET	SANTOSH	KHEDKAR	Male	\N	\N	enc:v1:J8Xfwor97bW9AIJfuIXeK609vYfiqgQgOEbhjRYmdWXDd7J1p10=	enc:v1:nyVXw8n9/9swbIcWC6SmZlDqoxSfMA8BvwOL41GDiI3arU8iYnDdgGOYI/i1QggSqgU+WCovQA==	enc:v1:TVUNnS58PouVRbYY3pChfdHrlacSGL73AJAo3LxilLfsOCh6o4khECz4Vin62j+VW6x9dZ4eMfWXfKkPnkHnKaA9t3cSuXrqheDT/sEIhbbJyIW5VNRnMH24UQybPo/LnxXf/2nLisqZEVNDLawrGbtHuh+5gcUT3cTV	\N	enc:v1:8NouBE1AuxPlUg7jqAiCTNOnv5uam0IchJ8lf5O2Ue4EDlq+S2M=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.15	2026-09-23 12:13:09.15
2f291f08-75d7-42f5-8269-448394f58558	70c1f3ca-6030-4236-849f-3288d214051c	612410158	SANSKRITI	SUJIT	HEGADE	Female	\N	\N	enc:v1:hv45XF+SrFUK1/AOPapmilm/oT+AellCvPOX0ub4SDPIU7+zYAo=	enc:v1:up1zuyNsWZu/eHGqBUlSfuPAWNiudoMRO/4jbHmBCjmHeTHzCV8NKMEadta6HUt7HiSVPpzmn14K	enc:v1:aBBPBmvd0ux6iskTk5WyhTiXEP1ukTuetV7CdVpgd6Uh6iMBxIXlAsqguXBBMC83wbTMbYLxezyGd/p0XItj4HQg+jHTVwUQKxDfQV+Wc3hR3967S2qLx7tBJ/g=	\N	enc:v1:/rs3S6lmC583jvB8RdGJOExg3LymRTMwtNmsNZwtLgp4gp99zEI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.229	2026-09-23 12:13:09.229
da77882a-cd27-4355-a1f9-aec738196264	2ee8dba4-17a0-428e-a882-ae5ee63b5637	612410160	SARDE	ADITYA	ASHOKRAO	Male	\N	\N	enc:v1:KkI2/Bf+dExQMe5xkNzDydcNWHs8bYR7Gb/pRHbe9JoN4vwfWsc=	enc:v1:YFTwJZPoH/LCkdVI6lQp2nolVT+s3TyLnO5ONdKavGYtjhRZ31CopfxH1X35QA==	enc:v1:t2zNfhqwYKye7DDlN7ZVss5nQru5mbbQmouYYm5s3Ej/ofXHmxYotwJUDLR/yKhS77mEMMP5esNFcARzPnixTff0DcE2S5s26HWUpLhXZxUxSLafNubq561mIdFJTWDOo2usM5Mow1/6Zb0Y3H6SJ95mYA05bodIIQqXTL6lvw8=	\N	enc:v1:afVSdLFhlReKY+mzcosI9U2aYgFNNbgF7GK+yx0/8sGH+asHMXI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.372	2026-09-23 12:13:09.372
cf650100-babc-4537-bfdd-101ac8df54dd	019fa87d-e2c2-4828-a1b3-1b5252650653	612410162	SAURAV	\N	SAURAV	Male	\N	\N	enc:v1:atjRNyVrDLmUw/U9zaGiibcg3nuSjEnFVJC1Gf9CZv6YvtPn1To=	enc:v1:SKEAu3k3q30XhXmO3osE4NHd+shCy5d/5gC+1IZtaJzyP1vY4rHtPTDqUfM=	enc:v1:tdFKmMDmZ+0iycu1ac9ERLIVTmLQf4qbFSwW0o8NDCd5SGAM0VHOE//1CgOZBtJ+F9mi0p2zjNGorhM+xtXjlF45e50KT+SmrDcaXgQ1jP6LzWg7uJtqji/AWpzjj4yGWvybvvsjZKqOU6zYz7jBQBoJVogC3ZF6wVbl5rbN74ELU8Z7A4WlIcKLXldvtti0Y5eXmCw=	\N	enc:v1:8KhsFRoISC0APEGVjQJiCFlgjcARfpYCsMUYHhEpFZGEUjHIoCY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.519	2026-09-23 12:13:09.519
edb4edf8-c967-4906-912d-ccb2bf50ff1e	ef65699c-2721-4916-8346-0e7a67b4f479	612410163	SAYAAN	\N	SUDHAKARAN	Male	\N	\N	enc:v1:cl5j0hiqKYwKWSYsEscJLaYU/A2hCIVL9mW8jSTAFOrxcXFwWAI=	enc:v1:wvWisBIvWcfrBfHYZAxwSkVSMoMiBcqOvu9zbqNkdn/PQEAXvbU3e79v45B3goFq	enc:v1:5bt6re+G/70PK3gJcgsx3RSPKfijLgtEsToY6YhOLRYxr5LF5ybX6msGOvMgFeNGJct8/a+Yhsk8cr6U/gZGignNg+37jtl7lNIREvpCJT6b+0aDN+sgfcSdY4RxVgiR2Bg6Q1pKWM8dIx+n2bsYbgrE8vgODIvUguzXw1g=	\N	enc:v1:Lq4c1CK/9FgxshA/j/D7fpVVXYTMyCIkIqArYXgsh8qED7WPJzg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.59	2026-09-23 12:13:09.59
5b356e3a-337e-4951-b6d8-d51f7b8f9302	de1b1b0e-4453-4fca-85d9-cafd4fd5ddd0	612410165	SHAIKH	SAKIB	JUBER	Male	\N	\N	enc:v1:bCBRIXmYyZZaGvmtrRKwi/kmQihdSnmKkZs19U+wDp+VdOBbvFM=	enc:v1:/gX1+c/xADh1b3MJH/jUHrtpDzjIT0Bm39HiQxNHXPhlORi+51RB/41UcZKWprfS+9/7HBmN	enc:v1:VqKVR2sntvYa4G+n/FZe5WvxcSecVam1m/2adcTeTuJYzseIoC5RwcyUvfc1aYdcsM5P+HZsjjWZSdaw+h2Ke7X9D+k1RuNYvVbFwatGQwdou5ip3PM8H8g4WR/LdkDdd1/30rkyyUB4eMnUww4vyzcWGeYD+hUc2zCErfE0XBVkerj4L66uCnl1J/i9EKLtX6/yks+J	\N	enc:v1:FWsMJpP7m33FQxsHLSQTSFSwqxFRu5crvzC8F7C463afHLaI3Q4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.734	2026-09-23 12:13:09.734
9f6871f1-7b7d-472c-902c-b978af8ee06c	effd9a56-0155-441c-9b8b-2181f553e0ea	612410166	SHINDE	OMKAR	DASHARATH	Male	\N	\N	enc:v1:GFMArzJwoShuIfUq4RtgSYk8Qw0V/b0SsrE65xCuVKcAY6qZqUA=	enc:v1:LK393/mdworhz1PYjaAoHgCKepAjxbOCFJ1NXoxAxlkvvQfELMmkRNkFeQU8G+bW/+tN	enc:v1:Vc7uRh++qF76ceYKpQ0CJBwo28gKBTUKhnVJ5YlZ8utrjhHTX11FnPlT3Tmo86uD79Nx559dAbDquBbH2j1H5fYc+KBGe/1Y2Uw1FCblN6zg9pkIH+U4XHU2ZBpiudXfHJXLpvQ3IWImWtcNesSJiJvKrSJI	\N	enc:v1:I3imczNE2A+x8VijSrFHU0t1ui0dzuKc08Gb/2JOe79Svm+3Xw4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.806	2026-09-23 12:13:09.806
99787640-9fe0-41f6-8791-2b8331fd379d	b8bdf5e1-77e6-4f8a-b272-9c94be08d6fb	612410168	SHINDE	SOHAM	HANMANT	Male	\N	\N	enc:v1:Pck4ElkeAKnAOno5eG3oIjZN5M1jwJnf47v5Tdcuu3U+8Q9Kavs=	enc:v1:DR+uql1Ze0FfwzLqi+oA78DLo61PDJ6WJEaGniSpkYeitqARlrIPFCiGlctAn4cTWyN7F3E=	enc:v1:zzL3Iv0vJJCjWTwRqCov0GqGbLfdmL5K7astkQd6bYf3VcBhviRxu6V0U30S5M8ff7BCwgDfDYl64cww+iv7Xxi68+zUM6u7kwkjwg/dBuDmHo/qC1Rfz4KtiKKl	\N	enc:v1:az5HY+iBWhSuD0sRW/mhEHo/ruuVnF+fr4F1Iz99uVelyOd4gTk=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.95	2026-09-23 12:13:09.95
1f67a506-7c1f-473e-8911-e76acd90c0c2	bfda10ab-2e59-4902-adf3-25ad15436fdd	612410169	SHIRSAT	SHREY	RAHUL	Male	\N	\N	enc:v1:o76nd2Z2i4QV+YKaOyTWQcitvZJakVFQOeOWb3Q2iDZa9Yg5Iog=	enc:v1:RGo5Ow84Zoj8k6c5g2jYkhUGH3S7FsTxE70w0WUnVLOGlfFO4DC86N3Q5yWS1GVH0AJKuytahiw=	enc:v1:t19mEsQBb14WY1kS1sRLFnqBFu1tdVqRwRh5kymHsWKEJsYteVnkkBjNLeQQS9dUiBnKtT4jx5gPP4r7ANV7f8e8T79O0YnOHzcvJlIW5neNLUB9evXOY8CkCa/DppS2PGFyMGYSgy5x	\N	enc:v1:aTpANiSDMr98t1WcLtRdrCm6N55QQ2X14UJYglNHx1PmwJTIxsM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:10.024	2026-09-23 12:13:10.024
fd6bfc83-e640-46d6-9f04-4f885bfb2475	af7ac75a-eb9d-45a0-8002-30a7d56de034	612410171	SHREYAS	YOGESH	PANSARE	Male	\N	\N	enc:v1:YzBHMxvC51HH7JhJI1nSZP0A7MBw3wcsofE/fudYHHa2RwQ53/o=	enc:v1:6FWSYpVnEmzFzIYAF8GuC8qN22fTwkBZNIz4bBmLfd4gJvLG1YB70PkAY0+SUhFQ9ypb	enc:v1:PruHrOKLf3Gk+73iTEOdZ+MUjSr7c83Fix2t1TIImj+6IQDgWndmP6/lJcg3wJwhYGyiSz8ojHFGxcASBhvXlvBm+0nLDfABfIPHK1ni+p5HXpoU5yksudFz3UPmX9OlPZQxNnaPcbWybxG0JKNsGk7nbg==	\N	enc:v1:SEGuPcJnkJXmvyk4sQjiEMUKHADW+jVwyG+G+yp1YmlegCPFCO4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:10.168	2026-09-23 12:13:10.168
5b9ce68e-d0d3-447a-9ea6-6183ebdb8ce6	c69d4849-4007-4051-af03-14a18d818508	612410174	SINGH	ADITI	KRISHNAKUMAR	Female	\N	\N	enc:v1:wQuzNb0GUy3jLpXp21tIbSiFllNiyycMPlaBUd+9wxJGKwFz4hw=	enc:v1:/kmqZfBsWGj5+1VG3dFee4P9QjFZF3zljkiA8baukldiP81zlE3dQ/fzwpbe9tYsFQdxKk/0	enc:v1:MDO8SQPB6Q0gAV+CXClgksBxk2bVzOb2jQZEAcn949ltUMiPj4Hd9kbQKSNV9ijDIU9b0ERrl0+zLIZjNvOwQNF8PjBDT9rOaloxttmqRs+Zpz5TciUHkHSNnvoLoFh6F/kVnWo=	\N	enc:v1:MHxAr+myd6Rmpl5fJFCzL8b0vHVZiaqb6Z3/5bOcxduFNGez1Zs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:10.884	2026-09-23 12:13:10.884
ca6fc1aa-5c83-4430-9a3c-8822041bee22	dd4126f0-ecf4-4446-b17c-6f6fad1c13d3	612410175	SOMANI	DEV	SATISH	Male	\N	\N	enc:v1:ufOcR/Yc0vDPlLubUMbLkF527mEdqEdbd6bN6A1eJORP+vAJi90=	enc:v1:UQAdQFFN70QMyV+Od+PyF9Gd/ovgdAroAdTb0NG7vyN91DxJwQ44bGbQ6/tkoiwTKsLfaSU=	enc:v1:LgStHgEMJetVVwYT7K2hMz+obV+Jz97uwa0nOGXcrzrScHvXOE/9C5fIT+UVAhbSeWl3dAjh14cYWtEy56kGpd+CUVWdfjfaSke39Hf+/STpXjuOxk7uouVKnIUwsp4DAI8=	\N	enc:v1:wmHcvxrJxQHifVLTahZpc4+dXvB5rcZYqZ3FpUk2aUXpxhLafo4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:10.959	2026-09-23 12:13:10.959
994d483e-0f37-440e-99df-12fa4e16d050	b14a703f-e26e-4038-a39d-1c3d5f339ce1	612410177	SWARALI	RAGUVEER	SHINDIKAR	Female	\N	\N	enc:v1:bpihrtMPG9FwOyfiinkCy2rmsFhp6DRgCsOjsjzM/F0VaGOtiFg=	enc:v1:JuivAevSuo6qcheZ06P8+uowxEpkKQ/tBNP6j4KWbDCd3roCVf3sdaTefTBItdwOZw==	enc:v1:LErwuyg317ed/CnzJ0Iyb9MfgxsRklPXaWA9e0dnb1d4Igp3lUKwr5iCaX0ssalHBZI95W5LXJX47CvjQ6WsVVL3YzIWgOtkJy/16kzu5LkR1qsXA/NFuRw1w3tddqH18cd9ChaEutKVo5KHTfGWFTTd1Ny7w7TiglRITvrPPrOI4MaNy1C0lbICzmVI048AwZGMG1y/ywNt2xig1ypC	\N	enc:v1:d7elmcM2spwkcf+0ozCHMpHSxz1Qcscw/r71WgyyYzWkfQwmy9g=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.105	2026-09-23 12:13:11.105
3b4e50d1-c3f7-451b-b555-3a96df9c4363	7eee7b69-b1f3-492b-9673-1da69f6535fa	612410178	TARE	SUSHANT	SITARAM	Male	\N	\N	enc:v1:BDm/gHmELIedom39+MBKbio4GaYtRvhK3951/uy6Y1+vFsRSZ68=	enc:v1:aKZFtbX12KlGjtEN7DFExaxBqLU7sMySc31IAJxYl33VLSS27YIPnuSlx1i2JkQau1c=	enc:v1:haxtlzpis2I4pkY/zAh+cr3tQ+wW8SNyi/K1pf0tDq044278w/AywmPPLBq4HxYX87TF6CW6LUlLOR0mOnJ4UcwYsuaKuyWTgxkWGAlOExk=	\N	enc:v1:aq7rWxs5BLbYOBJtAffqfn7lrdzr9quvluruoGwrBA+CAXeETBg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.177	2026-09-23 12:13:11.177
c4464918-2dac-4022-ba6c-d316b3131ba9	679fb184-1637-4c4c-aeb7-632562d48166	612410180	THAKUR	PUSHKAR	SANJAY	Male	\N	\N	enc:v1:3cW4QsOLTNZjIznak1MStg7oux/7cf9p0SvA87RYehJUJYlnJYo=	enc:v1:VGmy4vnd2TNtJw23A/YXgX//J62eJqNy+XUzyfuhx5k33S28wnTuqhVXp5+ZkjVXwQ==	enc:v1:oZQFPYFpcgASllWCf3v85Zm07x+wbHp8MFEXXjd9xSTvS5fh+vDWiPIGcca9IT4dluTW//+a+yHWHvNMd6FdWLoITPC1IpUomcPgP0jLl8QDhFEO4rlMgmlPYYim7kk0vU4+h70hrlD61Cw3AK3czws4pOxNbbckkRZ/HkwaD3v0LeYM/kb2fgSbZAnU26qxFIQ=	\N	enc:v1:Wi1W2lBCxK3aHnZ800O8+T3Lm2qx34XQejzYPW2yM7hB6hw+m6g=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.325	2026-09-23 12:13:11.325
6ca8d91f-31fc-4010-a947-d88f19a70ae1	4bcf3539-99ce-458b-9d45-df31bf179e04	612410182	THOMAKE	SHRADDHA	SUNIL	Female	\N	\N	enc:v1:4QzTnSZMmWVEXKj9+BpIwhIMQj96Dmo0GQ/WUb017xERZmgZeus=	enc:v1:RHhqLjhQEFWRDMNKfnz3kGmI+geWjwAX7OKElZCeIhuUAAro7yli2H+9kmz3mlvqLwe7	enc:v1:86NVXMKH9RongS9zG6ddsyg3HAw9k5f8+XPy4QAyQukkUhwX1G/2FAgqWctH2Qf+OeBOlKmWeNnSd3aI0ISNO2J+kV06fth/E5cAcS71/wSIstZYMmqQGypiEPQQ08tOgmej	\N	enc:v1:BRwwiTo+I+MpLvGJc6L0GzyEk8alswGdTTd3RNPOJLdJVFr6LzI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.47	2026-09-23 12:13:11.47
569ba26b-7fa0-4791-821c-b5d306b425d3	7f78936d-fcf2-4906-811e-8114dbd83869	612410183	THORAT	ANIKET	SATISH	Male	\N	\N	enc:v1:syt+WpwhLCjhDrwzRxbUKy+A4aLaKhhqBklgx6WxGg62OOV1qcI=	enc:v1:Ym3HQ05toriHu0XwfnRGgHTOAfqd09obwN/U5LYSSG3mGCnoFpGH40HM+CoS2RmMnAk=	enc:v1:4mgQ8bQdVfK6OBdM19aanEmVwJ8byj5mww9P9H5B2o4w/ca54Y+LUU+W6rtP5kjt2/b2l3EBn0shCKVy1Tu4Fk98PsjVx+UMWzjKlU0AJIuYcvN0j+fnzm/8XDoExELSnzg0DMnxxY9aQwB9BXHgSURLOMXr+nJ+UdxlmMXnmt7oVpTC6ICD6ws73OpYiO5Mz1MBA609DOnSHXs95XRa51yb/6N2F0wDw4hY22VuuS0nJAXtA61pvX7f6DXO	\N	enc:v1:GH4v8Ih12bj/OFtEoyOxK0tUaz9J31tLsy+s7fAfCE2b1iHzzh4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.541	2026-09-23 12:13:11.541
8eaf87a4-03ea-4195-aad3-d199f015406c	afb0d15e-8e69-47f0-b013-a47e0b5512a5	612410185	TWISHA	\N	SHAH	Female	\N	\N	enc:v1:ikptjGBOrWl/dRKIoTMWH9s4pFQc3be5nlJbyQfiJxaJxmeShuc=	enc:v1:cWnTWIi5dfN8nzBCd9kvBer3KUFFNc2AwE/tARKBFCUMNETS7Se99OiC3knXvriF	enc:v1:0UTLHLxgcgaFZcBfR60rn7mUW/yWhbrr8VZkzbYDd1QFF/IwwKFEAdGbPJWxAKAHSvpBpnaWcxjOMOLhctECvmVIUZ3T6vY2Ob+s7Sn7cjuZv2LJPvrj	\N	enc:v1:iRbEnd3+9HFOq6Vx8Xp9L4CfMVMIPfK4Ak4RhejYAB6tN5coikA=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.691	2026-09-23 12:13:11.691
6d756aac-eeac-4d92-ac07-3eada44b7378	89854a40-f3f7-4cdd-8d01-2268950239f7	612410186	UIKEY	ADITYA	SATISH	Male	\N	\N	enc:v1:5Krnf6Z/+gxYxNgVNCd6giMJSNe2YLwNNRI9krg332MT/zn6zk8=	enc:v1:G7Z8gVUolXvKAacRAewmcnPU27+EaCDmest6yiHYgkmipcDL5jcaNUCpguqamx3hALufTG8=	enc:v1:yS9P5BQc2wnAopWL6gy2yd9KFGRjewep7QVJJa/w+RWoNbLXbMzlQkzAYT+mUP+IgYMFpDxiCKcdefD/NmXW3S5tnRQf01YhPI5ut+XPUq0hSVGML3G84MORGyOVLGNYJuvdUIejzQ==	\N	enc:v1:f+sN5Mj3l6LcM0X5nFoITDSlmMj7eutKVcmK5I/yKi3KtH/RmhI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.769	2026-09-23 12:13:11.769
9698d177-13be-46f0-8b8d-4474dabd153d	3679f51a-2aa2-40f2-b188-e856b205d059	612410188	VARANGAONKAR	SHALAKA	VINAY	Female	\N	\N	enc:v1:NmYomQM9o8FWxtG75c+pYaEJm5+topqnHcjTauAzAQeYVhuwO9Y=	enc:v1:HQu8gs6ERWZ65DAV3e+FY967Rz/z6b0BNcn0nBYSEYtJ2DoA949B5tplXQIuTao2eVb6hClwcshS	enc:v1:sstm8kW5BYi5x8A9bHkg3ixhoEmU1UcloPfdB5UdD9cJJNxL0VnxHuJPDEccJKq14qW1bHGyKlelqrCaJUOSyXVxlIUj8xDHVwPh6Z5QN/s/gb3po/8gRUaX4tSKXOd+EBx4FKoGyO5DUg==	\N	enc:v1:RzN7Z7PGnUPXk5LaqCA15koG6rrg9O9R6zG/oidO9cXhKJZaWh0=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.918	2026-09-23 12:13:11.918
56f6bfe9-7fc0-4b03-b0ae-3874610b11c7	af19f146-2906-4c41-b2b9-b0dd344fbba7	612410189	VARUDKAR	\N	SAMEEHAN	Male	\N	\N	enc:v1:z8PBYbyDtwE1EFa0OBA7BxJB7t1h6SXAsyAN9ixr3mOIuqJD7BI=	enc:v1:471vL1Y9D/mRNhDSIZmYFcf6EpTymHPhjLrfSoMwB53tqCB2/8o24I+HOjL6HUA7	enc:v1:/ACMFyq3IcOc6sNhBNsU2Lqwvx6skLZMnQjw1Ya0vLGtk3tfdp6THe9Qi+lH0c6TK+lPvmkFWkPIO/8dv6t6xKhUCzJYttsGH9FcbrB5mxb6cIPIjV3+tDsjGqI+dsFX2PA67j4KdERlllLfW7oweMM=	\N	enc:v1:X61aI/7Ma/czKBWQCeW+KXunGijchQ6sSa1Geycn4KbU78wrD2M=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.989	2026-09-23 12:13:11.989
7bbd30cb-894d-40cb-9180-c5b34a41a00a	923f6d9d-6368-4b88-8047-fe898719b0e1	612510004	ACHYUT	NISHIKANT	KAMBLE	\N	2007-04-20 00:00:00	\N	enc:v1:5MnD8Jb5KNSQYOlEp6uav2yOScIoqHb1D4XgNZW2rI7M7/DftsY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:06.98	2026-09-23 12:14:06.98
5cc914a7-2515-4af5-8e69-1b571f8a99f7	02e8212c-343a-4c2c-a8e5-c8df3dd34d5e	612410191	WAGH	ROHAN	BALASAHEB	Male	\N	\N	enc:v1:Yp8RvrmRn5q0cOsQqpuSwQhLAxi5lRmlGzUPr+srWFmrOz32ZJc=	enc:v1:SeHBQ0ZNFxSDNJwudsbl/Y2/j5/2vsGWpAGDZAqRaMDpxyLUyfIbzAHS+Wze3bEK0tQ=	enc:v1:Zq7ii8z6Q50Yqvy3+6GcIM5pcE++B0G8H4scghQF1lX3pmC91bJKN4NB1Or3CmcyP4eTLyT63OLGLW2oMm9X/wxhT6buZVUoEKdzPguQISh5rbKOn3Ypn2AW	\N	enc:v1:d4x/C6KKxC3R5y+38yNQ2AqEQFZv65qxJSCILoDwyaeAccnvyZ0=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:12.135	2026-09-23 12:13:12.135
68986568-e987-49c8-aef1-b50ddbcca963	77f50f4c-ea90-4c34-a2b4-f9fb46440f4f	612410193	WARULE	OJAS	ANIL	Male	\N	\N	enc:v1:ikMV5FKGLUnUIgYvdTibpiXrPm9Opgvmkyjd37MLvJkIphUEqlM=	enc:v1:AKo9CaB4TNQVhRAP89Q4uMIHcXidFrbNGtAtcaf9BkgAJGeq+Ah0RDX/zXmK8J21qRE2	enc:v1:5hlp4n7/onjaIrqJYhOIC80ruhRCp6U5c3hIGC8brCt26iXSI324tkYu2qFTn3cB84sjugk2Q83r1T7WTRLBkFm7FEbxSdBBHQZ1qCD3+WyMuOZKT5ro9MeqnmOoZJAw2muGkz94+tRmIr6ht6znIPvMg+NvmhsHuDZkfbVjo0kcOrx487vi7gNM	\N	enc:v1:aBEnFLhHzyT7diOAEZ3nW0LCp6KmyB7gP2RDhXkokoOOHfn+hIs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:12.278	2026-09-23 12:13:12.278
99ca85f6-7543-4a63-8f70-5606f214680f	c8b0d1e6-a213-4a34-81b2-0ccf7fb5cb69	612410194	YADWAD	VEDANT	NITIN	Male	\N	\N	enc:v1:SpOv059XWdkUPh4rHN6scS9cAPsL57V5eTO8TuL23TIMUKzwRWE=	enc:v1:Ow4yfrAq0GBY2G17urIJOM/CFwfgZ3dxK874gN/F9/WMZkRy9wTCJTj/tzBY/LaeOUk+	enc:v1:Zcs9aej1d9O+eTJXkJj7gqSZtY19EaDt46wgeoRry0hPXZhGuVLkQXF5ifMCTgnDlKbiroNhIWQxiSD42c6Bg9QYsMUaVQUfGtSUPg3bqH9S0/MntG4CpFDLa1zaHs5mDrO8OZ40zw==	\N	enc:v1:9VxsDxoAihxS883b4R9yot8i4D1rhF8spuoCkTfj85MzQjf4f0k=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:12.351	2026-09-23 12:13:12.351
d07e8f75-57b0-45bc-8deb-b32ceedf19d9	34dadcc9-d830-45fd-8e20-f49767403cfd	612410196	ZAIN	FAISAL	NARVEL	Male	\N	\N	enc:v1:bEmlTkvajaeaCjTOhubMNRVmJjfOSwIZ9YHzN4niOE4njjQFfyw=	enc:v1:LWUZz7m0YUgthdaCuA9mMnVfypNXo5bNQV+QXr/xyBXuaFv3ezut2hlObDf28LfYNTZ0	enc:v1:KypHW2A6uNz+6Jd6eZMCt9Lc/uMc9v+XGF5ILISR4Xmtx4Y97JVX3Kl5xaCekJvbFP4q/ou8GjfW/kPmaJhI0cGMaOKvKhp5ChLUH7FhFX90Zp3v	\N	enc:v1:MLXYcHwM0q4vgkMC8CsaFhNqJdpLGBvY56gXrmGK38Aaz45aRZU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:12.497	2026-09-23 12:13:12.497
3bac6498-8cfd-4cc2-a472-f2887c754ecf	4627c602-8213-4e9c-af72-9b0ddf2853a6	612302001	YASHVARDHAN	RAMAKANT	ABHALE	\N	\N	\N	enc:v1:uP4OMfgTauv7vVqyvDwL/wBrQihfj1vr1HHTCluHSKAaSzXsj3s=	enc:v1:eSJ/TDuorBBktRvecPm7jIkq/3I6UAdMzH8e4cUfY1Ac7PcsPFSuOb4OyP7RlijPqovA7Ka7Ue86	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:12.981	2026-09-23 12:13:12.981
78ab097d-9c73-44d1-8323-596e7c99fc6e	845134cf-63ae-4978-b191-63330c457c29	612302002	GIREESH	MOKAL	ADYA	\N	\N	\N	enc:v1:X+ucOdXWphVsrQxkIhNBsHMOnqItZPqAFGVo0K4Ow/GsWk8R49Q=	enc:v1:IJ2NqPZ5jOVbTO8iQq6g5o3ptV6wm0OyU8I6JJeN0syfH6D9qrvE9a70Tp2aiT6wRdLh+7AxOw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.059	2026-09-23 12:13:13.059
2059274b-f8e8-4337-9c5b-62571b69fdf5	b4e96970-22b8-497d-a71f-a10eaf58ffe2	612302005	KAUSTUBH	SANJEEV	ATHANIKAR	\N	\N	\N	enc:v1:dvvHy+Gwyc6GmbEMshRQbMZU94XtGicBpnIaTIBzuOSlmU0iQ8I=	enc:v1:KFMmhBnoi2uadUTFtRIVt8I3QLHMc87G0y/DGVzeosXjI4unBmhqhUPAFctrHwpQKgnN99GHz6nUvXGM	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.211	2026-09-23 12:13:13.211
d2a7dea9-fdfa-4fd2-98a4-7c0fcad5eaee	953f2b7f-fce7-4f6d-91a4-e900e10d9a92	612302006	KRRISH	PUSHPENDRA	BHANSALI	\N	\N	\N	enc:v1:REfwcx5juxhndYmmwVi82MbwcaY6kzkjvZH73Jfe+4mtX4VigRo=	enc:v1:CwyX5W4r2/e6ueQ3kW+fYNJgRqKMCaHHakL7H89tIK1ogTDMivbFN2XydOpazq0iEiD3QuffGN/FBU4=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.285	2026-09-23 12:13:13.285
717f9a4c-e946-48ff-9135-5a3594efa67f	24e3ac54-a605-4094-9a96-062576a5e7ac	612302007	SAMEER	JANARDAN	BHARITKAR	\N	\N	\N	enc:v1:q3gqYvohtAr8L3JhQlaEQntNce17Jlh0EESFlpbPVJM3fZ1NteQ=	enc:v1:lzj3/8kaOjpXHHPT+9M0Rly95djBWUHFgFSosyw2/49cbZtUOuJThcaWP432nfSiY1kfr1XrQRyVjWoh	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.357	2026-09-23 12:13:13.357
06ec31a9-d805-42de-b0f9-df566527644e	84dfa62f-0b9a-44b7-ba11-c15013f44b5a	612302009	NIVEDITA	NILESH	BHOINWAD	\N	\N	\N	enc:v1:iesue+SN3C8YSJkJTzTkflrvmeQhO5n3lu6wvbBj+6SipzN3Cjg=	enc:v1:YSdY4FbH1g5a9KDn/HdiJywoKm5ZmEZf+3e8KRVpdLG9pSuZjdrtstZGdEOPXbErW/M56qJ9yPmuucs=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.504	2026-09-23 12:13:13.504
bba8d560-db38-4ac0-9b71-ce26dc5d0c61	9152a8a0-c568-495e-b1a1-87e32f6fd4c1	612302010	YASH	SUNIL	BHUTADA	\N	\N	\N	enc:v1:HbgEGew90paP/ngEcVxFaPRx/0/XvmmwosSgLD9lcY+z2/PU3AQ=	enc:v1:1YWxZzynOUZKvZyXwXjeL7CNYGgRUBdYOTkd2Bnsws37J0qS4k9gJ7YqRoHT+UFvd901R3l0f+FzJw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.575	2026-09-23 12:13:13.575
5b2fef7b-b4a3-4e61-8ca7-dc6e18c5f02d	f113ff2d-4f99-4a89-b073-ec0c6b06dfc0	612302011	OMKAR	MAHENDRA	BORKAR	\N	\N	\N	enc:v1:KsIfE683LQBlzshqTgOy1mAEGdDqKQ0ql5+pPYxRE62z/tTKKbg=	enc:v1:bvYniE/YyZ0hKogmUZFiqAg7cgY8dKG2vuNaY2cq1UHxeifJRDWzI23DbedEhauAw7/O/avtjCEd	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.649	2026-09-23 12:13:13.649
8da8578c-f29f-4f6a-a49f-f39b2e071464	29e8497a-ba4a-453f-8281-45e2cfc96f0f	612302012	ARYA	SANJAY	CHAUDHARI	\N	\N	\N	enc:v1:KHsDoZKgwH0oPAiBYm7SxObwUSqeARl3pacVHlR2YxKSx8Ue1dY=	enc:v1:5SsRoBrUgpUeyteO4N0XNgW/IAPl5bCHrZdEG/PKjh3u0b63b1hOVEojwVsuucbPKBsfj5veYtZQDM6y	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.729	2026-09-23 12:13:13.729
652e61d5-dffc-41db-9957-70dc66a4d403	1221841c-eba7-47bd-b52e-af4a214fd0a0	612302014	MANAS	AMOL	DESHMUKH	\N	\N	\N	enc:v1:LoWV+LVsRQvYnx1WlblZoeDG2QoXHLKvJSvYCTyfRFQ2sx4F2NA=	enc:v1:gMpD7WNMsJrN0gbenVEGnFvu1g1UgNcEDHHQm/Mlr5BDeUAFbk6JR8Qlq+3/Lq2yFh0mDQH89rz5gZ4=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.919	2026-09-23 12:13:13.919
fa395301-c20c-4b86-bc62-04f65ece4f5a	04d9ab6b-6086-4177-92d2-91381fddc7df	612302015	ARYAN	ANIL	GADHE	\N	\N	\N	enc:v1:/+/8zRoIsRNAS2kcfpbGLCXqofHWSebmb4cozrFHopi3JLWOSFU=	enc:v1:ivGsKRXIildXSkWN7svYFrL2uPGtn30OQruFmYHFTsACOdiPQKDjQxAC2hef/9TtiFCi9PliE6Q=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.993	2026-09-23 12:13:13.993
eb52114f-aac0-4fe6-8ef4-4db9e095feb9	157a33ff-6b2d-4163-9290-921fec7821d9	612302019	VARAD	VIJAY	GORE	\N	\N	\N	enc:v1:sbZ6KuLZ48ut/thrQ0FXoQ+qybrx3PEzzZpZG1nLofkLJfk1U4k=	enc:v1:DBV2/foo2FNjkNqQe7dMPuivm2Odv4CRUPJ2uKTg1dEWlrYvVo9JWDx8Fa4rbZPHX57TlmSOww==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.282	2026-09-23 12:13:14.282
677b7db7-9551-4e57-b7ce-9b259d0ab0da	f0bac43e-74c2-4787-98b7-94d11288a5e4	612302021	PRATIK	PRAVIN	JADHAV	\N	\N	\N	enc:v1:aWY+zNfIE7L4gHlkuObBkaIXYF0oJzjLiiAFlaN8utoB7MfNlW4=	enc:v1:hwNfA7I1dny7hdDs1bNz+V73haTxRGJdm7ySuxNw+9S+6+AqIlWE/NzwsOvfyqI8wtZvJJA5axBK	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.43	2026-09-23 12:13:14.43
0454f630-c6bf-43ec-ae08-e4f7d1b19271	048c3c76-52a4-47c6-aa72-bbed49da7c92	612302022	ANWAY	AMOL	JOSHI	\N	\N	\N	enc:v1:5Un6nG9WEcBWYfc4ZzMbTwK0VZUI3ncDCpMq187J7/i30sdEOCc=	enc:v1:WERUk53ADhFersZhI62AB84ZiNCAomyTOewr0oignBM7KX9GyNmr4B///Slf7KTWJAntfthRpbg=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.502	2026-09-23 12:13:14.502
4b82c314-bb98-4ab6-a054-c8b0bfe25a27	ae3b3044-d352-4cc9-b583-4c303d1e92d9	612302023	AMOL	SHIVAJI	KADAM	\N	\N	\N	enc:v1:venZk0dmUrULMSnaH2p6mjqjZOd4Xa8uVQvcdf7EAchis5IIcxg=	enc:v1:2B+H46UVoaAY/hyJmS9UF5sX0L7+Dq2zjduXnjrTrZk+988MZf9Y6jWBfsPMWdMnht6vR9u9LxA=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.575	2026-09-23 12:13:14.575
636db5de-6952-424f-a589-fa09269355be	58d433be-16f7-469b-a522-f201c627eb02	612302025	VEDANT	RAMESH	KAWARE	\N	\N	\N	enc:v1:4X8dkxM1/TXNsVE0r6jbtQ9qg7YjfEjJzOwHMQ6s1GcLuA9aGls=	enc:v1:Ny8J8qagT1c94RlF/zQmLK4tDZOa6RQIvDGKF4O7B//9igzOPUNDFYsAXPn7xrg4VpTAvTU81r6x	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.719	2026-09-23 12:13:14.719
9daa7b2c-b79b-4dc7-a644-b332ce975bab	4c6647d0-b38d-47f3-bfe1-e20ba6fcb1a8	612302026	VEDANT	SANJAY	KAWARKHE	\N	\N	\N	enc:v1:AjYOFg+1A2/HDP5gLNjWcKPQnlmfNjygJ1AJdnXiO13orrw+yTo=	enc:v1:eNhPSQaLvOfh8ZaluPJxBMLOLDa7ItpXgyH11cQZ3BVaBGls3xJ6Yao8OdQA/biGclzymPYBj9J68HU=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.791	2026-09-23 12:13:14.791
11eaf844-2083-43d8-bebd-7949f77d6918	5b819044-6310-4008-8f66-2238e4375463	612302027	ADITYA	MADANRAO	KHADSE	\N	\N	\N	enc:v1:VCspHStQ3dkhM8FMlQBP1t9h4iuHs7dAT3pksz0SV1Kzsm7iX1E=	enc:v1:/En+fIFPYRujP7txQLme7TGPRl8itpj4+0DdO0ulOT6H2jRh7YvCfQF1Pk8CTG7K7Eq2jhfNhS4l	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.864	2026-09-23 12:13:14.864
09897522-c97c-431f-85d3-dc4ec5390f1a	d367f014-7c77-4bb3-a0bc-6a3f5a06b5b1	612302029	SHRAWAN	BHAGAVAT	KOLEKAR	\N	\N	\N	enc:v1:UmgK9Ry8R74fHeF+8r5FtZ/y/rUKzeaYOrcB944AMBF3CIY524g=	enc:v1:RQiOBg+MDzw50JISyKMLUlZ9kDzPgikvH+Yk7sBtjt/yXRAdQBe0mYzf9RbgnESfPqGv5Jo06d3QHw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.008	2026-09-23 12:13:15.008
c42fc394-d9f3-4b70-8513-bc17bdfe4592	c8618b10-86b2-4c4a-a562-4ca85a63b531	612302030	SWAYAM	PURVESH	KOTECHA	\N	\N	\N	enc:v1:/UPCjbIfI2xVTPi49Fu/ebfS5d99JmMPou/cRvOGWk9phjPne+4=	enc:v1:kTMdpB8yUy/Xvfzqw0lqBwnIvEGdS9SJn/bJvdO1+dD8eRP1YTp2R9IdVDwHFC6xnYosuyMBGqt4cg==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.09	2026-09-23 12:13:15.09
b8e44603-b376-4e77-9344-278255f10cf9	e5607271-6631-4f72-bb90-d04fb77c663d	612302031	SHWETA	RAVINDRA	KULKARNI	\N	\N	\N	enc:v1:qx1NOA8J70WojnKOuiQCRWZsJK/q/SDDinEKlbuY9X6E7z1BW4g=	enc:v1:qGseblQrIYUo8fIHc41pWUddP7zd0GMBoirYpvySIpCSnV+NdgSnq9+PUTzS+/6I3aBB6nhY8cIr+H0=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.161	2026-09-23 12:13:15.161
2906d98c-53fe-4c66-bf27-4aa15a15c882	6be8c3e5-c0c2-410f-ada4-634dbd575b19	612302033	DEVI	AMIT	LAVEKAR	\N	\N	\N	enc:v1:IbY1e0SF+XhkwovkxJue6Rtn5SD7ME9MKijHHO1Pr+jgiFT2qJU=	enc:v1:INSjl8UDsYDkgjnj6t3MHojtkGkbhk73ST6BU8HevXXZVC1PBKVe3LDFB3VLsG5xJemszFsKukzvJw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.309	2026-09-23 12:13:15.309
45e9f709-c45e-4bcc-8404-c89fa0d8dd74	df0d0bb2-d1b7-4889-922a-fcdbbd820d3f	612302034	ADITYA	VIJAY	MANE	\N	\N	\N	enc:v1:b3qsyMHpZlj/TueiI/7hZQEjU6vDHIultYy8orL+KejhKNViHQ4=	enc:v1:+UCUwi6WKL+rh2z7vorrZU4rB9BSv6gM/QJRSk2bC7F1vx3uWppUYt4du5t/0IKZXH5qLKEdlw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.383	2026-09-23 12:13:15.383
50653fc0-463d-4de6-af08-678e04d2c15a	d1c91746-fb00-44c3-8029-e3f89ee5032d	612302035	AARUSHI	MANDAR	MAYEKAR	\N	\N	\N	enc:v1:aKpiLs6JxZrX7DBhCsOfiPC9muDXgs7vnMH5w7ae2Pf1E7GsNxc=	enc:v1:svHi/4nFCy8v9rhKi8qVyfZQNWTV3NWX5b/H+z2z2i4xjcdE94myLVFLW5NXweu+ISe0uwtLTnhO5w==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.454	2026-09-23 12:13:15.454
3b6cb201-57da-485f-b598-796daf3c9161	bdbf8c8a-5d2a-4b1a-828e-e6e9d4db6ed6	612302037	KSHITIJ	JAYWANT	MORE	\N	\N	\N	enc:v1:p7opwk09jHrZyq8aWxA9UhxKTy+UppMlu9fwgn7zLls/R0vBjbE=	enc:v1:WAeI0wfOk3QJWEXhEu9lvTogRY+PnLddgYAUCgUxUAGSLcAsD3Y/tdEmS+2vJGD+KrClhM38sw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.597	2026-09-23 12:13:15.597
c8d3f386-0fac-417a-97f4-1013736e99af	c9951076-be2e-4211-9ecf-295b8894b28a	612302038	HIMANI	PARAG	MUDKAVI	\N	\N	\N	enc:v1:KA2mAlPLNSe2Y/LC/S+xjnv27h1zcQwPm7rQrCjhQvAIfFQxqpY=	enc:v1:QoizXWSglsatnR+kChrjBIQ8zdlsNiiqdcqErI+nLDvgP02+wEEnT4MNhCAXnd95itmKxmvszzeNTw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.667	2026-09-23 12:13:15.667
7d0ba62e-7d94-42cf-8b1a-d42f25d7c458	5a8f8125-14de-487f-8da4-0ed848319d99	612302039	ADITI	KAMLAKAR	NAVGHARE	\N	\N	\N	enc:v1:olzXZlQtSdi0boDSW7E1G0uITgjz6VcX5pM4in6v9jUDSNa4PJU=	enc:v1:aTopcacwaHE4e4HCQWHclSxWpehK6zjrr9jsUk/+go55G7/y3A0Mbb2PTryLhh+3FRNWsA69svCoiMM=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.735	2026-09-23 12:13:15.735
b5386cbf-57af-478e-8d8a-ee484a7bf91b	f3088db9-ae5e-4356-b34f-89e5e603ec26	612302040	SAHIL	AMOL	PANCHAVISHE	\N	\N	\N	enc:v1:rs7rtcFKNxLF4rVI8NFO+7cMfwEXyKu2hE9N46FXSCIEXE6+qCA=	enc:v1:mzGYUk6BNbbRcmND4FlXr9byusYFjYU1esYb2cTuGHZtMc5RRWJUvM/g1hADJ8wJ5PXlRkheLaK93x9fzwM=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.803	2026-09-23 12:13:15.803
606cdbb9-51e6-4677-a787-0dbfc7b2bb53	bbe7cd50-17d1-4513-938f-2d7b0c882330	612302043	MANGESH	GURULING	PATIL	\N	\N	\N	enc:v1:Dh+9FTXme29rjtHYMVX8Zf+iGswlNuuShnk7u0agMV8rzxp5EZ4=	enc:v1:x8pi0GeSj9SlzVG+4tbZvvxfUrv8gkHeUbkCa/fgLN22Ic4tKUJEK59XsldNIHI6/FOCyybyhkI=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.01	2026-09-23 12:13:16.01
7f4aea43-7eea-4377-8789-108f38b40791	d66c457b-bcd6-476c-94a0-52daa6358e09	612302044	SHREYA	SUBHASH	PATIL	\N	\N	\N	enc:v1:/eUODxGwgS14GxPpSYUfYhviB6uMMkt1o1779qwepGcqBBKqb9E=	enc:v1:ST0n+k5RTau9+jcKCk43OozbMDot995tDSUZT4Q5qxMYi0T+qs4y0a/pbxbJQRKd6LbOBGXqEeQ=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.079	2026-09-23 12:13:16.079
5fe0990e-86e2-4b17-a15f-2afecd76f87f	6d2b43c9-0a67-499c-88c3-a4e19a34c65a	612302045	KHANDELWAL	\N	PRANAY	\N	\N	\N	enc:v1:lcltCivSw3lUtrtORtSIZ9hCPXd5iS55IzeTegZWi1KAvej/n/s=	enc:v1:2p5X5Te3mptNJRX3Pv7HSY8RHfIpuKOnfnbRSPelUhCIc/l4Bw5B5tkM2SegeuIHNgXLpMx3tCI=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.15	2026-09-23 12:13:16.15
a7476d67-2d8a-48b5-ba80-a80bc20cc3a7	f55ec1be-1095-41eb-92ae-ac38cdfa4177	612302046	PRAKASH	LASANKAR	PRATHMESH	\N	\N	\N	enc:v1:8wg7Szb5/4lGhrWWdWt64bXlVKUdRIaTO7cKEzbJo9UlEfd1zY4=	enc:v1:XHk54qQXZIBoNuv5GkR1/cMXqJk3ruZYXQTIUquV+vkb6Rbqvued0QFQuoJLI7vrFA4xrWfru95Gtj3h	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.22	2026-09-23 12:13:16.22
560da0e9-f1b2-4168-a481-862cd85a0362	ab3f5a49-fba0-4f28-8f24-90535b18ee0e	612302048	KHUSHI	CHIRANJIV	RAMDHANI	\N	\N	\N	enc:v1:MtueeOBo/9/1W4S0JgbtAbAJvcxo05TTBlDZNj2rLFJdVPRgn2A=	enc:v1:8ozsbLhztGATohOywWVxddTtuMe4SXUEYmDbZJ+R3Ywn1ZUolAx/0WGd9sfDp/w3DzNC2B1OMMXSur0=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.359	2026-09-23 12:13:16.359
4aa50107-fbe1-4c8a-9882-fb83e24dcad8	fb95af08-b0d9-40ef-9a5c-366855ba5aaf	612302049	KSHITIJ	VISHWAJEET	RATHI	\N	\N	\N	enc:v1:rvv0egCW8gnFBh9hm8/8ZK/q08oGmJ0xjVQCVgs1/oKL4uxBT/w=	enc:v1:VBwfaZYW2WAjc6wFBRZyRfPds4HcVHZejcp+f1rxBKQrUbLHcb1qJStX/d0vgWvSgHSGZKsYs74=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.43	2026-09-23 12:13:16.43
938eca4a-d3a5-4122-b984-e362218a35ab	8cb81c2a-b71a-4ff5-b5e4-a8601d9e3900	612302050	CHANDANSINGH	KUNDANSINGH	RATHORE	\N	\N	\N	enc:v1:vZAF2On29mRKHzeseSneL5rBgweeUaGf4d44ZjIw1+gJEs88MA4=	enc:v1:qfsZgPeKZwj5MBONYUz9CRLSvyHF9QjXZQxLTEYt/diUGQq+rIIVzl6tOWkDFQeyoznOzibWJieMJg==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.503	2026-09-23 12:13:16.503
2ce64e3f-0696-4add-8857-020b9e06ca36	e6a84426-60e3-463f-a762-832929ae71ba	612302052	DHANASHREE	KESHAV	RODE	\N	\N	\N	enc:v1:kznFcSoB5ZtmCPuQl1apacrgNgB6qK/ptg71yKnsi8ViooVTwcw=	enc:v1:dtpyhqALb3yK/xlZaFCdPmMvM+D82qqpzH1CfdqkqZhjZcWYE31ZvDhlFDry58zWSnZrR1Us7A==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.644	2026-09-23 12:13:16.644
088ed95d-10ce-438c-9e16-6b705c8bc65c	462924c0-dff8-4968-95c3-fbafc5047e29	612302054	HUSEN	SHAIKH	SAHIL	\N	\N	\N	enc:v1:jBRwfOwLoe1PhiMFUTexHjNXrtz57cvT3UlWRQqpikvdoH5WC3Q=	enc:v1:lwwcQzso8sRLX3zB/erqDZzFXBR77BcNSaUsgSKEFnAZHoxsg3P67L2SPRcRjtxrZwIcrTvi28k=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.714	2026-09-23 12:13:16.714
94f8d79b-b39f-409e-a8b6-d1a8cea9e5a6	2c2fdc77-fcf7-4d22-a5c1-65969ec0c953	612302055	RAINA	\N	SAMIT	\N	\N	\N	enc:v1:zSjhYowXCQAq4X3jVbC2tWUUFxgXXqnHA9UoqjaSuvBpHHZsCHU=	enc:v1:IgZhWQ+htNbb5UpTF/oaBMbIfCBSruY9x7ij+w4xFq7QSKSwb3nA2UZdwJJfSLAHJ6rgFRHBHA==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.786	2026-09-23 12:13:16.786
7f44901e-a4a5-4eb0-a5de-0ebe36d445e3	1dd070fb-6109-42fe-a27d-0c04440a4bd1	612302057	ARCHIT	SANTOSH	SHELAR	\N	\N	\N	enc:v1:s2UqjE/Y8F/Pa6jNzDNPUiY72YEyoqrruHWuGAn9FTOJ/t0wRoY=	enc:v1:X+UJk/QSppOTfjYFxi7KNKW2hdemlMm7yjm88ykGgOymN2EYVUT39YXCeG8vMIs/23Mtl/J6TUWV	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.925	2026-09-23 12:13:16.925
d8a2eb3a-def8-4f5a-b17e-5daffb13af9e	d7f28238-c318-4039-801c-41c8aef5688f	612302058	MEGH	SANJAY	SHIDAM	\N	\N	\N	enc:v1:e0x7sWlkwtYuwLXxRUnmsZqj19Xxlh5F4o5S1TcgyJnZWMLikZw=	enc:v1:lWiPQM5WsgrDUQTFUPL8jyDrcHAXqc0PXUP4fEYcg2Yor2Ulg8LnrYv7UBKJxMpxx+8EbHiG913v	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.998	2026-09-23 12:13:16.998
6300300b-d93e-4e76-b2cb-b206ea92c3af	f35e5bc0-c3bb-43b3-8cf1-a9918e02406c	612302059	DILIP	CHAVAN	SHIVPRAKASH	\N	\N	\N	enc:v1:gXtvZtDaeUvgHBoNT64992FaQKyLfrfIC+1+mM7PENwRozSaoE0=	enc:v1:vzIeHMfeqwVLtl5iFpCbNswnIUn5YTfwwrtSPoV6EXfpFHivkC46sYoUkO7OlOfL4sFb91FwVr4oXYxwWkw=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.069	2026-09-23 12:13:17.069
c5814455-3b29-4254-bd29-8a01ba2296cd	0cdcce83-7d46-4fcf-a6f5-d175691a27f0	612302061	DATTU	BANDEBUCHE	SUDHANSHU	\N	\N	\N	enc:v1:/4pXE9vxBTXLcpeuQthI7s28+A4xJvR0gznMruYEzhFNN01A8vQ=	enc:v1:cFvquvo5JL8fnnEl/UB7ob23Tk0yRe7D8DIDN1yyg7yRDSTKITybgdkbr61z0a6vwXnr5+UiNi4UDeOc	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.21	2026-09-23 12:13:17.21
4b2d91f8-faf8-483e-a137-381e7b9a72e2	2f4c5624-3039-407e-8f9e-0b77114978e8	612302062	ANUSHKA	VIJAY	TANPURE	\N	\N	\N	enc:v1:2eb/97aunYuRbVZcX1roak8XIRNptmbkXD4vzO5PcbrP7USdf8A=	enc:v1:E4Z5sSIyNtR42K8qVyqPH0UvUdxfySYXeS0c3eDogg7G8jjGb4PMgRAsYHJDjZTnDvEwxoUHaQ2VSw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.279	2026-09-23 12:13:17.279
bd59ddaa-af95-42c4-bca6-90b1c6894b68	47aa34be-50f1-405d-812e-132ffba17ed3	612302063	SHARMA	\N	TEJAS	\N	\N	\N	enc:v1:bRd0ZUPCw2u1+8jsgwQJhSEo6alRYZh76YATPA69S9BPWiCW/CU=	enc:v1:wNPpl7I0fLTA09vExNDW0XZEE9PhBPbVqGgRd4xHn2aolET5XjNbss/EoVpt7S6PMn1DyPY2gg==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.352	2026-09-23 12:13:17.352
1dcf0312-687a-4e52-8d93-f6e9c248c380	24924df8-5050-489e-9c6e-0862029d7bb2	612302064	RUSHIKESH	RAMBHAU	UKHADE	\N	\N	\N	enc:v1:zALJ3Ywd/kaqBnBg48zGc+9kQpOoarMoSW3VHO/9W3v1/kAVnt4=	enc:v1:PZyad9DSjhJHOLxga65HfDCEKiMepkFUqxFw5DnTNlaESFSKOPbWBpMB3OUIyIUr4LoFe2uICYsx	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.421	2026-09-23 12:13:17.421
2f7adcb0-8306-4112-9f82-b1ed1763a2df	91db9f7e-309d-4879-9f74-73affc85d0df	612302066	SUNIL	KHANDEWAL	VIVEK	\N	\N	\N	enc:v1:Fn1mJbvAxZ3NQJrk8SuLNkuG4s+QVoKSjh4wb4CiAUtOuHGzvxY=	enc:v1:6XZudJjtMIOzo8HcQBDG5NMZl9mVoez2ThsdoUsLuD8uhWTLvIDegpXts4oTk8FfHrkT1CEnxWM=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.561	2026-09-23 12:13:17.561
0493016d-2e8e-433d-9054-ff52a999e748	38b0549b-d9ab-4ad6-9d35-e62615bdf2e2	612302068	ANUP	NARSING	YALMALWAD	\N	\N	\N	enc:v1:cD5shpK6jofvE3cqbH2R+2BynUwP1kqe6/zMz7xuPMlbXtj2Iuk=	enc:v1:TLsxYoMuwU7owYwplMfxZFhc2RZjSlisrx6e9JLQtuyJ3I463xJkgbUsBp7PGM5QYFyh8dFphos1BwxT	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.7	2026-09-23 12:13:17.7
0345d18d-9b4c-44e6-a1f5-d7d8fa7d146f	bc484f31-2e0d-4d3a-809f-87fda5d3acf9	612302069	ISHAN	SANTOSH	ZADBUKE	\N	\N	\N	enc:v1:zaJygqGYCHpQypU21ffByz+TmvIHxqEbWD0QAqQNlXwDUVeckpA=	enc:v1:u3cZmZpuZ261M/khZcVjIKa7iSFxGfJra5jNY1mT+5qFr58eNVDcyiaflbT2uM7Ankvk8aizi06Tuw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.768	2026-09-23 12:13:17.768
3722c39f-24d6-4592-855e-b16178db39ed	27f6bc27-c5cf-468d-8017-abdd1552012b	642402001	PIYUSH	GIRISH	BHAMARE	\N	\N	\N	enc:v1:cr8PTr+jc3uWZiI5XR9PbtrjGBSGFxQVuqEMRBaMkUb+jSH56KE=	enc:v1:Ts+ZQxj/Lz54Jd943wXKijJHwv4gRHYNNyFxwCe34/4IOV2bGxbPAy/OBJVFoOFHA0QQjE3YMm/QIA==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.84	2026-09-23 12:13:17.84
97cf62e6-2720-4b9e-8827-458cc395e3b4	808ae6e0-bc96-450a-a98c-d219fef17c09	642402003	VILAS	SHRINIVAS	MYAKAL	\N	\N	\N	enc:v1:MaTQ0Wj4EwF+JEMMgniTrDhjFIOvgGRiK7Ti44xGomBywdfHYpI=	enc:v1:yH8KDj3CkV9fQf2VBzdxquZjh4IdNXiOHtzx2Le7cAzEJ/pwkaQCn3kIfTQdopP4CODcOIugzoKP	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.982	2026-09-23 12:13:17.982
b35ecd22-2183-4ced-bbb8-170fa581961c	e80fb397-4d00-430d-a1f2-a1320b64a476	642402004	SAHU	\N	OMPRAKASH	\N	\N	\N	enc:v1:P51Jv2y7eScISZ08dN8IW+AiGvBsB6RCqVaXI2YCpufAKGO/y0A=	enc:v1:Fm4ABQM5T50LU2Bl5zdF3mFIktN2K3mYUeN1EmAu3a6uIF2Hdsf4HDfRY5eO6nftS/V1T6KPa1zKLIE=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:18.056	2026-09-23 12:13:18.056
74eea094-9297-4500-989c-6bbf4e6f4182	b947cb19-fa64-4ec6-b072-e490a05509ab	642402005	ADITYA	JALINDAR	PATHARE	\N	\N	\N	enc:v1:SIDnN2QbvA6nxfyUj3SZ1Atg8/76JoLI8dX2p5bT3+yU/xH9918=	enc:v1:z1yB50Im8yhDNr2wpaV8wClgMuZiqPXjuz80Wkwx5rbbNxzBjvbPyBmz4jB9YLc4Ff9oZF8gxz6GXQ==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:18.125	2026-09-23 12:13:18.125
49e93386-2d25-4c36-8f5c-a36ecc388446	ebe6e0b7-b5e0-4efa-ac8e-8084628e59fb	642402007	SHREYASH	SANDEEP	PAWAR	\N	\N	\N	enc:v1:d7qmGdekWxIp04rhovpPCavw+0TpUBT9fGoOxuF+ADML6S2wAEc=	enc:v1:5ycnG4ax6IAALZSwdmVbJcsC0E4SfR8vgmWz1QD41WEvTkRPlctll7ooNy37RcAX6h6w0iLO7AY=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:18.303	2026-09-23 12:13:18.303
e89a66be-29db-4aea-9274-c1dc77c0e7f2	067f654e-21a3-4400-bb83-4566cb9b3374	642402008	PENDSE	\N	SAMARTH	\N	\N	\N	enc:v1:OncnRPf9EtjVdJt7ofrTsISrBrvpjh81J/019EJ9NGYs0SwR6IE=	enc:v1:+meS1KBQvGkN3HdgrZmYAFZOWDa9qFEAvXOov9yo1WVxE55FxRZ5lJsI8Qj5jyWDaikQuSsERLjg	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:18.4	2026-09-23 12:13:18.4
301c011a-a892-4421-976e-e6b1b4c7092d	611075eb-7232-4612-ad73-fe2ba93431c9	642402009	YASH	SAMBHAJI	SAWANT	\N	\N	\N	enc:v1:SYw/qpC2DBrVCjjCUorulF4ab+OAiCOVFN3m04/+/xJ3NR7QgF4=	enc:v1:X60byg4GQlNWPNbEXGPK8v8g++2S2Sa00RIyh7fSOO8uSyAauB52chDxdNv4pxQFct5g39jW1Ugw	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:18.47	2026-09-23 12:13:18.47
08e22175-397c-4242-ae30-30f267938270	49545a05-67fa-45bc-979e-b97814571fdd	642402011	AAKANKSHA	BAJIRAO	WAJE	\N	\N	\N	enc:v1:ynQx240pCIQ4U23EUIM/Kud6JxEsfoqTzhfdRHu9+2uT7D02U4s=	enc:v1:MUy53LEmOiFNYpgKdniytF8qRsvYWqSIEr0brohA/RJHjEG+CRaopeIOegSvHAvWhb3pvWN/Bg==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:18.61	2026-09-23 12:13:18.61
d0497c3d-00c2-45be-98af-cde3e1139a50	85d0c73b-0173-4664-87ee-75e53935c13b	612402001	AAROH	\N	JOSHI	\N	\N	\N	enc:v1:9/pvsMA9wuGyS2z7tmV2g4z4ZT9TlA6HsHfAeJX5WQtruZfIsHI=	enc:v1:gD9DZgQm4p7psrrrk7koRX7nYGKqiiMr314CUMQJL1lesNr4QvWseTd3UXpKm4Qft/8JKAtp0Q==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:18.899	2026-09-23 12:13:18.899
49929955-1ed0-478b-99a3-c57c718dce54	7d06c6d2-cca7-4dcb-9312-0f0315ea775c	612402002	AGRAWAL	KHUSH	SATISH	\N	\N	\N	enc:v1:f1LD4XJJQLkrHbXF5i/scLggiJQTVjg0lNZHkpavJp2CW9pdWnA=	enc:v1:OF1yaT3WQtibckHMJqT6O8I1t5P5bkjkXSgi7r6fL6ZMs8KKQV0w9BwWWcl/8G91WM6YhD1OvsJN	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:18.97	2026-09-23 12:13:18.97
1e28407a-9eab-4247-b63e-93accd4356fd	8661aa65-6c94-42f3-ac28-b37e4384c479	612402003	AGRAWAL	VIKRAM	VIJAY	\N	\N	\N	enc:v1:jtuFEFzeaH6i9IhcAuTaz8eYAjLApnBlzcz48+WJ0Gk2AUdyFSA=	enc:v1:ZeDkDDIEqiLudJ7RAtoaMdPqC2KzebjczBnJJBWSyAb1wBPnG578jD/NKdZVXUKHWqOY888fC8o=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.042	2026-09-23 12:13:19.042
b4f5a5a7-3100-4c12-af5e-6294fe0e2553	78c40ecd-e981-4655-943f-b13281a4ebb9	612402005	ALDAR	MAYUR	LAXMAN	\N	\N	\N	enc:v1:p1aNOw8Nk4ba2Der12eiB7g6YVkZ/ri8VSZooAAASbl2+3IkfWI=	enc:v1:FSUSOexhMDS5v1kd00ETkbe/QmMNOx84+EOWxuhnC6d2wzNMsr4QyeJ+prRZ5G/p6ASkKTnRN9/2	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.227	2026-09-23 12:13:19.227
eb09ef0a-53de-4276-bd73-19cd6cb00cd9	ca989185-c18b-489e-9a86-5bb5f820772a	612402006	ARUSH	\N	KOUL	\N	\N	\N	enc:v1:TqFiN3a8BkHrzB+rM0CqctO+u9d9frMNyWEBKnv3ew2Xy28/PN8=	enc:v1:QWKG5Ju/WZVX7j8VZO3r64DO+jcRUwxZ0+IbALKsJoYGnB0RUT2MBHKguFaH2m/FlElicUG0	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.357	2026-09-23 12:13:19.357
9e32c29f-4d13-4135-8821-e67437112cf2	505eb343-668c-4795-b279-8767b3f27e8f	612402007	ASMITA	SACHIN	GOGATE	\N	\N	\N	enc:v1:qmM0lZbQ74qzLkG1w3bafmfLwW0Rf86+HiojT2q+i/72uMw7EUs=	enc:v1:W3/A6NdhoTWjuBMD2MyKQN2v3ClekMyPwDJyB591PIstJcIHX57QAHSIseX1/oVi6jKWY5vDje30	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.43	2026-09-23 12:13:19.43
4e338dd5-353f-4885-84d6-8d2d05dcc4c3	8afefcc9-9bce-44bd-bd0b-1fa453848445	612402010	BHALERAO	MAYURESH	LAXMAN	\N	\N	\N	enc:v1:QfDQpwMz7nU7E9/Fv6yaaXAcJqTKnecHfT5xHhNQ3ndvV6L5RHk=	enc:v1:xdoV9kogtZ8DNovkhCDdjHv8GmVuVQE0WQ+V3fshr6xjTeuO8hBJt9I6zq5nbSbRIwAl1qdMEbCv	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.639	2026-09-23 12:13:19.639
7d156156-7279-4c4a-8a0c-4e505a623814	52ad7b04-ea82-4fea-a829-d479f80a5a21	612402011	BHANDARI	PRANAV	PRAKASH	\N	\N	\N	enc:v1:dvoa6jqCldL12q/5WwNnD4bOB81KipwfEo1E2bNkztz5GOkbsL4=	enc:v1:ampWghEmVag01MoCHy4JwIqcxjD5aZDmpf6LE5wu5siWYMIBRUczxpOcF5807hFjMsTr4DIrGREYnA==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.71	2026-09-23 12:13:19.71
c8793e0c-5d6f-4016-bb62-a9419eabee44	696f8852-a8fd-452e-908f-5e9b60919a92	612402012	BHUJBAL	VISHAL	SHANKAR	\N	\N	\N	enc:v1:SqWGU4+Tbdyw+++X+Q/Y2PWxUhLplPNAMHYcVIj5TP/hSGVNN8E=	enc:v1:dNTQSU7Ws93EojPy3d+lbqrEpWfsjBR3KqIxPOvAAXBhY3/aS002I+JjJKWf5NPKXzQnnSmBtmGong==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.784	2026-09-23 12:13:19.784
1cbdaba1-8d15-4223-b82b-b9397cb4bfcb	bbac852c-2904-4679-b48d-6f4b387c7574	612402014	CHIRAG	RUPESH	GUJRATHI	\N	\N	\N	enc:v1:N6tH9T+Z6qXCHiENn1YC4a6KA1V2yiT6InemIkhECLWLlGX20Cg=	enc:v1:WE89ucMKsp+IJ64jak1MujrCdr6isAoblsS31OurJm924z9TdNg3zFmVrmlYBNN2QEWr18y3SDx8dCE=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.936	2026-09-23 12:13:19.936
c792a5ca-3ead-42d3-809d-b30db19e3f60	aff7882c-8695-4564-a966-b7e3294daa89	612402015	DEOLE	PRACHI	MILIND	\N	\N	\N	enc:v1:tg2gvPd3/AhbLiP3xbXeg1JiGw+DKkhqiHjj5X7bJkKATu3iPHY=	enc:v1:jphas2Iqa3ZhrjdtW1UAEMJ7aHfeJgeaF3na81eCgX270cnTYZfnJWHXxY64y6lbGlKAO0711Zyc	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.01	2026-09-23 12:13:20.01
e0d7fa2f-f525-4693-b6a2-23bd69138e6d	15f71bd2-a63a-4c70-8511-c879a946fb77	612402016	DEVALI	NITESH	GANPATI	\N	\N	\N	enc:v1:sXfsWgtF4nXg5mgO0h/Nd3NmdGicuYlrt716X4vRJ6gJV4LGRz8=	enc:v1:xXhwOVk5hP3YLE4YuM3yJHqIuFIRiwA7FLOgVgM1J/suaAdUkf8gO7VnOvN7vk2HfU2YgsZogVH8SQ==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.082	2026-09-23 12:13:20.082
9ff6c826-b338-419d-b1b0-c8b7d5bcf1d8	196f332e-54a6-49b4-9a28-382e1c525aac	612402017	DHARMIK	YASH	SUNIL	\N	\N	\N	enc:v1:KLlh7vNUcGx93OMFPGchjLC4Jye5E4rt6rO5x44MLsqACMu5YxA=	enc:v1:ZuioWIlys5RpK3BNGdY1+bi2ZyY7vvqVss7wuqxxMDApKxtjOOE26VDBJZ+szpqqvA6gGpZA1Wg=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.151	2026-09-23 12:13:20.151
f9f5e900-7e08-4488-ae8d-5b6650918d75	1d7663fc-332b-407f-b3e9-7a2637e53ad3	612402019	DIXIT	MALHAR	GIRISH	\N	\N	\N	enc:v1:BWjuCrViseEt7IrPylOAZl1pDROcJPzz/9E+1hthwL2Qvw7e2j0=	enc:v1:VLS7y6U4W9DUdW/bP4GPZg1xltaTIFYs5dTrYdwQTdsKXxzguE69zA9ejfrab7pZEoxowI2i0L/d	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.295	2026-09-23 12:13:20.295
963ee6f4-23d7-45ef-9a9c-aef0644de367	e2a865fe-f122-4d04-ae68-98a41c7260b8	612402020	FULFAGAR	BHAVIK	VISHAL	\N	\N	\N	enc:v1:bGXchbVplnkO5Ps1uO/h2GNQAfW54xD5ObwRl0Gb75/T76+LQI4=	enc:v1:B6ZtxKsdMRq71OCy60gZWxFLGqGvZ7dVPVWNzawvNjGLAgI0eYwOlZpsgoAfTZ2y+a/pdF/HAX50	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.366	2026-09-23 12:13:20.366
683d1f27-a5ae-46c3-aaae-88973cd4cbd2	95dc2e41-3fd0-4317-a6fd-f1982e87a1e7	612402021	GADDHE	HAYMSHRRI	SHAILESH	\N	\N	\N	enc:v1:7SwTamGoGVf63BS7JiFTBYXXLh15ckKr1HWb58+zIJmXLCQkkf8=	enc:v1:MEsebLF5uerL34hIhkB7oTKALa2bTsLjTXjQpMtBrmIumXktpLDeOIEhJVRjLKuHRLHmCakyuULpr3o=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.438	2026-09-23 12:13:20.438
3b6e5e2f-eb59-4bb9-bd7d-6b49c0ad4187	dd546d44-5746-4325-a6fe-6d8e4eb14766	612402023	GAVANDE	MANSI	SANDIP	\N	\N	\N	enc:v1:uGS+VpgvC0+XVyn3ZnLeQHUalJG+mfnaISrBjv8Os4JVvTQTE0s=	enc:v1:ZoRvL3GjFVBsQXkD/NE9AATwYObMMJurWRQT2xDAeoq5Ct+tZAEd80nWAY+Mr3RgSEhi1cS8vyrw	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.577	2026-09-23 12:13:20.577
1ce2e2e3-d073-457a-b6f4-146fbeda191d	9875e9ba-d4f0-4276-a0d2-2ed7d4e0cf16	612402024	GAWAND	PRANAV	TANAJI	\N	\N	\N	enc:v1:G0IwHbO5m6CJ3OCrzwoHsEa8KQ4RU/GrQ1xmsjXJJ2JHDOE+Vek=	enc:v1:N0uI3qgZs0Ce6OozSIGbkvAVHxF/Ceb7nVGDD+MopPOwlcs7h2D18BMxhH1NaokoD6gLnvg1HJDj	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.645	2026-09-23 12:13:20.645
32a2332f-059d-4eb5-a147-abe3e568241c	8aca403a-8e60-40d6-9eeb-3cebe5584478	612402025	GHADGE	ARYA	SANDIP	\N	\N	\N	enc:v1:Siz78XMVU6q7GRHz7GxNHakG9FFecQBS3J+nYplw5lHUScANlw4=	enc:v1:swGxZIZr84ntmUB6VIBEMGHraeCZT2wgwHAHqTelRduxZCN/X46pQOIPW9djHKR2dgBTbjNtyEUN	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.719	2026-09-23 12:13:20.719
117665f8-d500-4551-a63a-4efc4a1574b1	883e68fe-6893-4688-9987-d66da03563f0	612402027	GHUGE	SHIVAM	JAIRAM	\N	\N	\N	enc:v1:zvWDSWkIH8+P1MSy2m44e8qfgUfvOWUrZ7JvteOFOMeegYJerSo=	enc:v1:GguIvNHBJQvx/U++fFjNBV8mCkBwa9z4EYXdMm0tYP8mLkoTWkLwWZF/yGa6/dG33Y/NNXplyRGZ	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.86	2026-09-23 12:13:20.86
0bd96c05-55a5-411c-b496-ee48225bc6cd	e8490b32-5f10-4ce7-9151-7b4df7b3f5ab	612402028	GIRISH	\N	DODEJA	\N	\N	\N	enc:v1:HNR9kvatuCOQHvxAvUIM1QWCxkdNFGaNasY5Q3vxbd1F/IrdcpI=	enc:v1:c+pkXRCGjT9rGjxIdiNpXWNA2GLd4NHuENyPMyZPC22Bt6QeB2wnSYSXY98MUl4nz/qqNX50stY=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.938	2026-09-23 12:13:20.938
5af3d566-6a4e-4c43-ab75-40f55bdc42fe	80eb5a06-b801-41b7-a2bf-a97bcb5087c7	612402029	GUNJAN	VIKRANT	KUDMETHE	\N	\N	\N	enc:v1:M1pkPHVqpVYU4tja0+TkretNF2l41XtKzxo/067hpRMsiRYyPR0=	enc:v1:qS9ESdtv6eGOoIZiZc+bNRjZDtBLvQY9VRHnV1Yw7kzUyhPr3AgMp8BQz39pdCwg4zQ1t+7/Pbk9FzM=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.006	2026-09-23 12:13:21.006
35d4ffde-3b1b-4ddc-b97e-b8509342ba05	41a5ba22-d1df-4f03-9531-21a1f70ddd84	612402030	HARSHWARDHAN	\N	INGALE	\N	\N	\N	enc:v1:llm73cmtZDXEZFegJ74LXmzSBw+dotxzWY8aJw94pxoco8ODW0M=	enc:v1:QBjQBEHO50jFY+LhVzhm2QU/AeyfgReMKn1tlGK0+sqzIBUhfajwPyyWuGgyt9FUFIn3AppEgiw=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.075	2026-09-23 12:13:21.075
792d42bc-8de5-4bbf-8a3a-e3f2a6fdb7df	a637907e-76c7-4934-8368-d05f72f2faca	612402032	JADHAV	SUYASH	ASHOK	\N	\N	\N	enc:v1:AhlNjs7ayQ8NwmVXtKmGBv5cssUv3UcsnySJirQRH5ObHt9H5aM=	enc:v1:l0CSlUFIqv4IcXgsu7N8qZsQ/SuO4wGaTTbvmsG8yThUyv4Zzbp6x81nOYdXVBqjqk1DozeDgvA=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.213	2026-09-23 12:13:21.213
d4e627f1-2d4b-483e-8718-8d53cbeaad51	9c4f4992-a031-4b66-a5b0-f90cdcc43aff	612402034	JAIN	ASHMIT	AJIT	\N	\N	\N	enc:v1:ajUES+Eo2c3N3oXWcFtym2/Uy3IdJttSpt0NeUINkvZGyx/RpmM=	enc:v1:r2CJb22U+5Hs5zk+EyyjS5Gt03tF4kFKCWyFjPnQumWXanxWG882IkOpq7Gy3DVwz46fFqZiXw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.353	2026-09-23 12:13:21.353
bb67ce11-dd96-49fa-9b3d-8e2cb9aa2d7e	4603442c-ac41-405e-bd78-9dc2ccd3dd10	612402035	JANHVI	\N	SINGH	\N	\N	\N	enc:v1:WsQcwfa6Piwu0zobBFGaaCV8+ugeSy/GB407S8U5xZf7XeB6I58=	enc:v1:n1J6UkYzuBj8E7D+qg6rYoAGPLZr+SKItcohGez4Vo+71CKg/st6pk4gsnaG8cGnlCMy1x3f4w==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.425	2026-09-23 12:13:21.425
9eb8ce40-89ab-49fc-8011-1540aee9d8f2	9f5a0224-8dd2-477e-b723-0e8a8b423680	612402036	JOSHI	SUYASH	BRAMHESH	\N	\N	\N	enc:v1:cIyOApzlyS89ZKvd4b0iBzis6e2XLjpU/IWP+E9SW1LVc3i7QFQ=	enc:v1:6s9JbaqO40y1r1GGQNLzL+qatYi4gt+gL/kD/3QggnWbSfRR9m0B/rnYQBuX+rV7r8Ehuy7bRghydUw=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.493	2026-09-23 12:13:21.493
cf42bdb2-1b01-4bf8-bd1a-626d715d2ce3	22130b14-5a0f-42e3-9c24-5231933ff855	612402038	KAGADE	DIGVIJAY	DILIP	\N	\N	\N	enc:v1:4NteQTf91z4YOSWAKREFycSbq1Mcx9t8ww9xBPe0w9qNyKZqsGk=	enc:v1:UyDxEqoomRouWMOfM0jeNS+aDuPylvPKwB+bTzzlGAVwSfSPJBNticjiKWBgPWVbkHqYrgCMspw=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.632	2026-09-23 12:13:21.632
2fae8175-52b9-4067-8638-cb369dfee556	38bcf5c8-ec46-4047-873a-aca365a64ccc	612402039	KAKDE	MAYUR	NAMDEV	\N	\N	\N	enc:v1:whthhid8+4otezomhU1fmZKLg7bCLdGvvpKi3BuTb9NxUi+1Mco=	enc:v1:y15mZHNeZASLkx3JAswRPF9jAXBrfvonsNbx+woD5cxXcbH2qDK4kNBnuUlqA79GPnzPKkrnYkYz	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.703	2026-09-23 12:13:21.703
5cd7a337-10fe-4911-b05f-143121a8a5d0	f65f2bd9-5c8f-467b-baed-7df61a0ea60d	612402040	KAVYA	BABULAL	JAIN	\N	\N	\N	enc:v1:H6jlf6bqxFfwsbz78WVv6IMrQSYjHJzb640aduyQgKfmN5+2Hxg=	enc:v1:uwdh5si4nDSOR18WPKd0UBGREvtL1dzEvehwT7/rdioi/rjrWm1AwV9LbrOcOSLLprY9U2ivlQ==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.771	2026-09-23 12:13:21.771
f917d7cb-33a4-4346-a163-ab0a6c7371df	0ec71d53-619e-4df8-a093-6c13a780ff0c	612402042	KHENDAD	AVDHUT	ASHOK	\N	\N	\N	enc:v1:E7oPBYIilUi3lNAl+EWnJY6mp0cWvFPKjU4BXLWDLATE0mZnjcM=	enc:v1:OKSDGmIR4fujWYZ1+wTW+bMwPtJtmgbzzFZa6lHDNPKJ9mcHGa1Ey5Kl+f5LvqSkd5RWC9qAJL8=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.911	2026-09-23 12:13:21.911
2cc783cb-dba5-4bf9-a782-c0617897851c	0c45a4d4-2aef-42c3-bc5d-3ad78c2112f7	612402043	KOKATE	HARSHAL	MADHUKAR	\N	\N	\N	enc:v1:bNe4yV98Y5/uV6n8sPPbHq4hVuRvPYdKUZusQaZfPgnvp5DUrmQ=	enc:v1:v7IVSw26oD3ftScXB+X2AVdAsqyM9s3NCu8zQEwxoziyLBw/7Z74n9YvLTEYD3ZjC/hqoDQDY72HhF8=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.979	2026-09-23 12:13:21.979
31cf75ab-d6dd-4576-8385-c8e2d8237a79	7f9eadd5-4801-4da4-af50-2947e4c0cd69	612402044	KUMAVAT	PRANJAL	DEVANAND	\N	\N	\N	enc:v1:8TBpgrNx3ErwVcS6aSd8TOF+NkwgxmdwTGB1gQksOYuojj2LjrU=	enc:v1:sJyRPpG8VyMA/01ZEo2/tN53rg41VxaVX3tV1U0NEiBmaeTuyoHhap2qETycaRDQzdRPK9+P2zjQrLk=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.049	2026-09-23 12:13:22.049
1520bd85-ca2e-4d30-9651-6757fb346524	94daed04-7ce8-44bc-ab68-1c2d7051b411	612402046	MAHAJAN	SHREYA	SUNIL	\N	\N	\N	enc:v1:hABhdl/c6xsNNoWtBgX+fGIzmfRw+eIYYKRxp5AWp51n7odKSTk=	enc:v1:4N258oP0aNwlP0CGpCTOD+aSovbSQJAwvfXXfNBTZXXQ7sArEgh6VKIh5MbN3ZDRRNjHHLqj+q4=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.185	2026-09-23 12:13:22.185
a175eb0b-da39-487e-bd01-00e1e18541c6	4232b480-6ee0-4a9f-9fee-8bd647eacdff	612402047	MANASWI	NITIN	BELE	\N	\N	\N	enc:v1:tBPCJT38n3e7OyOSLW9syHih/zYO93y+UB7JVGGkWU2rweKSAAE=	enc:v1:qrmz7PG/TpnD+gr72D2ZROkvj2L/0aYrX20SFO/0fp86v6KLBCpmSakG01bVOtyYzsGN5HdDRw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.256	2026-09-23 12:13:22.256
ba674c63-e73e-49e9-b5fc-fcb076db6f9c	92af745d-38c6-40c1-97c2-3e55a08bf9e7	612402048	MARMAT	AYUSH	BHAGWANSING	\N	\N	\N	enc:v1:xSMrBGFdHSNuKdnLbJrFhFaWmxYhQDir1cPJJuwjQq7yMcA+2oA=	enc:v1:UJT453/DcaEZr2Fks4eWiUzJbEnA6tkSlz7Y+SCv3eB4aizuMduwjWH3dYiv2vwez1qI1E6xZXHUE7lDVaA=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.329	2026-09-23 12:13:22.329
a89ef8c1-7b39-4e5b-bf79-20321e0b12bd	33b25ace-e905-48c7-9673-e37b40390751	612402050	MORE	SHUBHAM	MAHENDRA	\N	\N	\N	enc:v1:Ucx/yfiFJQXsH3kEImbgEZ2k07lrbokVoBS0RgVuvX/T2VI1GrA=	enc:v1:6ZzLY3HovAPM129qrtEtHxzpmzZbelLtmDP2ao6XJ4apG4j97BOF/KXEhPKBYr3yxy09ax5vTV6NDOs=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.482	2026-09-23 12:13:22.482
c8260ec2-b872-4989-b424-20c09dbfe210	d0597a19-b2a6-4b7c-a7df-611312ae043b	612402051	MORE	UTKARSH	GENU	\N	\N	\N	enc:v1:2f/1a7ZpfaV+GaolcFFeJkTyniy8jUVcBqie98dRZAIYgOHnWLY=	enc:v1:2Lw/kkn2VKloMRg7aELNcsN9irax+aBT6jardXksIouOAsIeveYmAxbrUUENlUW5kMuwYGVkzg==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.553	2026-09-23 12:13:22.553
6046d48c-937c-480a-97d3-87f56921e8fc	73f8f98c-db46-4d30-b045-60abd32abca1	612402052	MORE	YASH	DNYANESHWAR	\N	\N	\N	enc:v1:BdwmD5dzzKR958E3Jhxw2PLAlqrPELuu/jFZKQaH9ClLdMPMpC0=	enc:v1:quYfoN9iXpFABRfQrrRaBEofcozsLz+4ljlnM5Gj/TYuaGXST29soXNg6LpAcqFk8dmhYh5MRyrorC9cVZ4=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.623	2026-09-23 12:13:22.623
769eaddf-aae0-477d-934d-2b3c46b6987a	e124b711-e887-462d-9c54-d706a9700ffd	612402053	NATH	RUDRAKSH	ALOKE	\N	\N	\N	enc:v1:duRPShE6Vvo8I5ofRH2RmtXimyzdYgGrs6NaKJrWZiRvgX4oEyw=	enc:v1:6PSwzORPXe+UE9sV5GS9GQdbE9PWT5IM6kyyd4Mwy2wbVC91l07EF7Om+/BIMKER073EMQNwTa4=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.696	2026-09-23 12:13:22.696
f93b1c89-62b4-4bc7-8e84-55aedcbbd4c0	38ee725f-d394-4a7a-a6f4-207b7187fb7d	612402056	PARTHA	RAVI	SAWAIMUL	\N	\N	\N	enc:v1:ZzeazHr4QQAvJalNFEKyhr2J6+rlrMmHQqsG/IUj88KXU1J+Pmk=	enc:v1:oF6Fl1QrghlqU35CicIVf2i/lrmgwdsqCzH4I9lhTeo6jgebx+hcmP5/F86jj3zsNyYO+3Y49cMNZjM=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.912	2026-09-23 12:13:22.912
2f2e278b-4b03-4b2a-ba1e-411bb884d2da	1e5bbaf1-5ae9-4a7c-9d62-6c114b2cd088	612402057	PATHAK	ISHAN	HERAMB	\N	\N	\N	enc:v1:ALcaTV4k5FivBD33wHR2wrtzRkJeK9VeelLEpQ0HfoLbduMw0CQ=	enc:v1:CovVqrL88IJYuMDulmBnLnPIOf88r9Ih5PVxsalL3s31ByuVcudFQ4XRmrxmZfjF55kL1qWnp1hz	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.985	2026-09-23 12:13:22.985
25255c13-a033-4e04-9ec8-ae02c49a180b	78a01576-0d4a-4159-a56d-ff893c937b45	612402058	PATIL	HARSHVARDHAN	YUVRAJ	\N	\N	\N	enc:v1:P6zE0S3pCVHSyVlytVtAfDLjYpDeE4++FpyCklTrhyQFiVkcNq0=	enc:v1:lXdLz2LSTetTP7CEi6DTMqjLLLfHgVTitwrjZE9Tg2250A3hyyygQf/S51RZsLrpBOgL4OjtYqPW	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.053	2026-09-23 12:13:23.053
0d32626a-35c2-4d2e-bf25-baa4e1701668	9e7d6e33-28ef-4704-b234-8b81cff6e815	612402060	PATIL	SRUSHTI	VIJAYSINGH	\N	\N	\N	enc:v1:XEYSbqFpXBIBBWtKFgQ9LG7C8ZR9ZfKa4X6Ax6/RgBFWFXiiPVE=	enc:v1:4kgfamPOPFAUHwVilwdGvltqP++9BS1DqR4qIAnbKnliUAbc8L8dNzuHPg7cMznicJ7WRmARidnqfXSGZA==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.191	2026-09-23 12:13:23.191
999d2b57-30f6-4e99-a798-b7ac2f9abf44	28f93617-e1b8-4f84-ac4d-328df21a3757	612402061	PATIL	YASH	KIRAN	\N	\N	\N	enc:v1:JZaqMGiOi9LqOIn9pghkCo7+8VSCgFgrMD107pLPdee84EEAWWA=	enc:v1:bEqNZ8hAMh7aJnH061LrDtkzuT2amOSNhAz5QAWh9rtor8uyg6S+v3WWKh/HP4QD+r3N60YJcB8=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.26	2026-09-23 12:13:23.26
9fd30612-87d1-4d4a-b53d-8822855704aa	36e32258-537b-4738-b919-f570fca454fa	612402062	PAWAR	VAISHNAVI	SANTOSH	\N	\N	\N	enc:v1:3wIzoX/7h8eM4a1oqm1idZpy1G250Doc2rjk0TuNktPamFdil5U=	enc:v1:645UW0gDbdMxCf/aHSbeI9QXnQwxfSLZxnThCw6foMziW6eQFX7WCDucYTcgM4lmRRsCsA4ZLO+D6A==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.331	2026-09-23 12:13:23.331
29b2940f-13be-4cdf-b000-b31c7afe5a47	dd4b9c7d-eea3-4c55-b1be-df4005401c13	612402063	PHADKE	NIKUNJ	RAJENDRA	\N	\N	\N	enc:v1:LISNtKrxwlvdsSZ5sKmP26IrycmlnIMp7rtOQvvlQ2hKjGJF6+I=	enc:v1:aKgC0zs49+rfTuEkKh6KOI6tjINFmknb92as0a1KmAxqPOpBHACTiZoH1syCTvbBgSBjM+nSaKqEr8c=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.402	2026-09-23 12:13:23.402
81a1bb28-a193-4391-9ecd-1b02e6e8e235	9dcd7a93-8a32-4602-af38-c4cb537b3949	612402065	RAKHONDE	ATHARV	ASHOK	\N	\N	\N	enc:v1:XAdaP3jEMjo/2htrYDVr0pfIJ5He36mXQfSpkRbqjs4+j2qgr84=	enc:v1:0jTSq2CGe3TkQBYr2k6NSSICWUXzDZ5EtQHNjZpQ7i8O78UBXGhTkj/XcsJSqEJ7+TWYiC/yL+M=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.543	2026-09-23 12:13:23.543
8ede80be-925f-46b4-a6a4-a589ea0c0fe9	193da11d-21a0-4d90-9c82-5d69295bbbd4	612402066	RANADIVE	RUGHVED	SHRIPAD	\N	\N	\N	enc:v1:zgcW4qvWDyTFMeknYCptUKrNhwrCB7+itRpyj5xxoFPrMwR9E9A=	enc:v1:x7Vd6mluPjBn9/XlPBkZAdfdbjuvkzRLa8cDfZzJZb7tWqVhUZKiqquCoHAHkrodFRcEi9d9FdmQCA==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.611	2026-09-23 12:13:23.611
c4e7bea4-889a-4163-aab4-6f9a3059b7a9	27eeffd9-2101-41cd-8352-1a618f9244ad	612402067	RANVEER	NANDKUMAR	GHADGE	\N	\N	\N	enc:v1:UvMizO29/T82X3iwQjarWn10gPFohdCZ4PLV9yK5Jd3NAMvjTQ0=	enc:v1:IHR/tRL5diWpqIe897zKEcrhrGaSMI2h3WcHsoFcPxiqloGBM9YRo9Q0tpH/mvDHepvul0a+rGMK	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.684	2026-09-23 12:13:23.684
5b27d53f-72e0-440c-a54a-0ea613fba71f	5cdcdd77-28cf-4ccf-bc23-4896daefa770	612402069	RISHMA	RISHI	RAJ	\N	\N	\N	enc:v1:Vd1wa4CpL/36edxzQaw1O7814cY5U9LGzP9zQugR6Otttn11XAg=	enc:v1:jo7TCssb1FGmaa7e5mQiUtrz0r6v8VQht7/y2WziGLPa7q8OgPWpVgJNnEt0702xEP5BNPHd	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.82	2026-09-23 12:13:23.82
17faeb09-5dff-4e06-92b1-5634ae7cdd86	b779d748-c868-4fea-91b5-191339a421b0	612402070	SAHAS	\N	NAYAR	\N	\N	\N	enc:v1:cc+Ac1XwL4qINvLk3GJhOYluqrVaPKGgGFxka4eq+L7DFXryUU8=	enc:v1:to8X+xrZ/fPt/R08d/LHRN+1yen6Q/uleultJWZokBf7tqgrREG2k1DUUgDnBT7Gty2h3Przog==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.889	2026-09-23 12:13:23.889
a5952d96-a0f7-4645-8d6f-969f97ad0471	124006e0-d6eb-4694-8a8e-4f1d16ad5515	612402071	SARDA	KARAN	GOPAL	\N	\N	\N	enc:v1:sQjfdoAFqEchvtzAPxsKzv8Kd5nc2zEhOSBd4rMb2rI88VhK55I=	enc:v1:ltYK6q6n6hRN3ZwEvxliM26JmH6gKKSvSug7dfWscTPa3mjxzSNWP/gHvW4Xi2LVkT3OG/Hfo0o=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.96	2026-09-23 12:13:23.96
9bcc20a4-b5da-4cec-a3b5-7155be98feb1	0479cdc4-7a7c-4836-89aa-c15470f1b62c	612402073	SATVILKAR	YAASIR	HUSAIN	\N	\N	\N	enc:v1:YGO2zWyCwGReB//os64mT8yWHVKnDHGpL60R4OjJ82eNt4vfR3E=	enc:v1:4gJtD8n2IOX/89CdipDZVEAsqYDzTTTcXgEAo8SbfFGTqiRnZZx7jHJipZGhQiaun66CrfjGx4kj	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.098	2026-09-23 12:13:24.098
66ca3744-2605-4305-a9e8-b8df272be84d	1bed3bf7-1546-4180-82d9-4de8b49f906a	612402074	SAUNDANKAR	SHRISHA	TUSHAR	\N	\N	\N	enc:v1:8ZRgFgWgNzjHwmzKVrBQtDBn1zmchOiMDVxPhK9uY2btdz+MjOQ=	enc:v1:7X2zrTYoSrX3djtrF7g386o3kWOX47UiudDl2cZLg046lMj7MHfWL8JzmvQg4PfSL9P42Ns3O43J	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.165	2026-09-23 12:13:24.165
f7209eaf-a8e4-4960-a8a8-18ca2af5ce01	32f01826-a26c-42d3-85e3-5b34af0a8fa9	612402075	SAYYED	AFSHA SAJID	ALI	\N	\N	\N	enc:v1:nwfw3TQeIMFC+/BxPgAXbEE53gUL21sqQ29sKQBpV60jLvM8SBI=	enc:v1:v1dLeM8Yompv+zrojG7mCcfR7e7+r8xDOtlAxllGKCufEj5ocPPl35/E1LZGFCRA2m7Ths8IhQzIajM=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.235	2026-09-23 12:13:24.235
736b6f1e-7312-4ef2-8081-e94dd112f1a2	ee2542b8-3156-472b-971b-be79305eab6c	642502001	Nigade	\N	Aditi	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.148	2026-09-23 12:13:25.148
8fcf8dac-f2a1-4421-9a9d-14f36c6b65a4	360b2b23-99ab-4160-9136-4c62ea4c5f8b	642502002	Avdhot	\N	Dandekar	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.217	2026-09-23 12:13:25.217
202b4f76-afb7-4c3f-95f9-820a624cc8a4	dc648ff6-cdbb-4d9f-933b-90a2b5b76b79	642502003	Harshad	\N	Gangurde	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.285	2026-09-23 12:13:25.285
28c367ca-cd4d-420f-872a-530d3ffe18c4	c92375fb-77b1-4700-b460-b228b60067a7	642502004	Kunal	\N	Jadhav	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.353	2026-09-23 12:13:25.353
0d9e7b41-907c-46bc-9ade-a460174601da	c738bb44-d859-4d90-a7f0-adc63bb17335	642502005	Netra	\N	Walunj	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.423	2026-09-23 12:13:25.423
a93b39a8-f33e-4054-9a44-40a44889a976	88823f5f-02f1-4f00-a986-a0839a7f042e	642502006	Samruddhi	\N	Deshmukh	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.492	2026-09-23 12:13:25.492
05ef168a-700c-4e4b-8187-6029341136ba	aec85730-eae1-426b-a240-3ad4c00ee1b2	642502007	Shon	\N	Kapate	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.561	2026-09-23 12:13:25.561
8352995e-4120-4811-8c69-23c81643e9d1	65f7cb7d-b317-46fc-bb38-948fe6ff829f	642502008	Sneha	\N	Pandey	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.628	2026-09-23 12:13:25.628
62ec86a9-473b-41d0-becf-1b4d8a62579d	65f4cc16-46a8-4370-b2b8-933c08208965	642502009	Varun	\N	Patil	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.699	2026-09-23 12:13:25.699
cbee071f-3089-4231-a5d9-b79a859edc5f	40b9bb0e-a598-48ff-b45e-06c755adeae2	642502010	Vivek	\N	Khedkar	\N	\N	\N	\N	\N	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2025-2026	Third Year	DSY	5	Lateral Entry	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.767	2026-09-23 12:13:25.767
c61054b4-eda3-4339-a9f0-aeff88ff7270	9fb2f69f-6f8d-4238-b587-baffc214cae4	612402078	SHINDE	RUTUJA	UDDHAV	\N	\N	\N	enc:v1:xnjTkHOvaBDthMb4VWTvBJUZIWGh4dpxkRoZ8FViARrn7Q40Mk8=	enc:v1://jzhY4stV+bngSPWzlxYrKvU/IcdXo3X76XiL2dC3S4QRBFE3W0pXXbplMtkfV1rKFagkdYmXr0	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.446	2026-09-23 12:13:24.446
27114561-d1ed-4f29-bd51-bb630cefd4b0	a6ec6864-75c7-4ad5-a35b-1b1a35b0142a	612402079	SONAWANE	SUMIT	UTTAMRAO	\N	\N	\N	enc:v1:C0LDN8KsE8xBVVWWCn6hYRlNq0OkUd6YTnsRcn97XwuR6in/TfM=	enc:v1:bFNWALsda0h3cwU25wQWKCUL7B6VN+lOAHvbZPkPOLG62M32AuimqGVPvzGrt4BlxtzSvzwKS0oM0V4=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.515	2026-09-23 12:13:24.515
1abb8236-5468-499c-9cd0-f6aed02a9921	370d4c70-fccc-4201-8864-bf09eb02038d	612402081	SONIA	\N	PAGARE	\N	\N	\N	enc:v1:nxsmE3MQ17QUoCf6TJ1FMoWy2NrMSWOawFkFNfcKUyQVXwYNZG0=	enc:v1:g1r2pNXcOcdWSBm3HOsXjjysBRXP7y2FqpCIhXQv1Tr+J514RkXPL2R9a9kTVCwMUZXLkNTtaWo=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.655	2026-09-23 12:13:24.655
6c79b3f2-c078-4fd5-994e-5fabdde67d36	6bbbf4b7-2446-420c-aa9d-5fd10b5bb72d	612402082	SUDARSHAN	SANTOSH	JOSHI	\N	\N	\N	enc:v1:ZUkyaob5S5IVdgbnZqT4x7Jc94KuUHPDXMt90EBMZIs1dWTNac4=	enc:v1:0AqRG/qrxLi/aYLHZ7MgViSp7m06dOojFYrjcN+THqSrKGetKw5SKJ1lmSGcE71Wmc9PFh2QO54=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.725	2026-09-23 12:13:24.725
14ed5f1e-ecbb-41cf-afc8-3ff4c843c1c0	6ef18793-096b-4302-98aa-5db859505619	612402083	SURYAWANSHI	PRATIK	NAMDEV	\N	\N	\N	enc:v1:wsM+tRg6OoZHasFg2HbxpMu2Md9hrHiD/6XMyO0l6iLlZV7qI+4=	enc:v1:jdyWuK8fsoMOp4GTqpHoUGuWmEMWA86o5SgnOG0Memw61qCiLyybnIRkEHyZJt+lO3cCwk9YHkkJ	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.797	2026-09-23 12:13:24.797
90c6bfde-8062-4132-a8ae-2298c75d38ed	67a60fb6-66a4-4460-9009-9320a593c435	612402085	TIDKE	AAYUSHI	CHANDRAKANT	\N	\N	\N	enc:v1:50mJamniNfZRoI6E9+8D8ENbegyD8cn25lTXHM1FCrgXvQbnCJk=	enc:v1:1HVjO7u7t8lgL0w4BF27xh3e2QfVpOQjW/sSaZgj9dVes0xf+Ac54jCzVGtkomW48crjFp3wtK0baO8visM=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.94	2026-09-23 12:13:24.94
43d2933b-e95f-4db9-8dbe-e8803df4ccf0	cc695136-f1d3-40e5-8f4c-91549081a42b	612402086	UKIRDE	SRUSHTI	JAYSING	\N	\N	\N	enc:v1:fmnhR3Kcz+V2q8rFENzw5F83dfarCP6eIo2QTKpgMqfyaowj9WY=	enc:v1:QaPrK9LadAmwXTnf47dKiMFIFo1XrVdkcBnGEsD0hIe17T2wo/4RgGpVqABM5Mok1rP1sPDz6Rw36g==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.009	2026-09-23 12:13:25.009
bbc88a5d-ef16-44e6-b6fa-024798121783	ff0b677b-0122-4369-b6a5-158d9dce2376	612402087	YASH	VITTHAL	SHINDE	\N	\N	\N	enc:v1:WERiZ3IkOMsh2aYfXPrkA9V+eAYM08+dohgIz6GrGEV28sMz78I=	enc:v1:6YbouqqgkEg6uozimGYo+ijsVdi6TFpdASDRN05R1r8157Ca6Bhd1rK8c3myTxLXkYQji2ElmZFk	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:25.08	2026-09-23 12:13:25.08
24627bfe-7064-4e27-98ed-d28cdb63562d	cd4ad186-bc2c-46c3-a153-1822540083af	612510001	AADARSH	ARUN	MANE	\N	2007-02-23 00:00:00	\N	enc:v1:qo8dak/O+2WR2sT88si6f1LCr3/NLiosjTmQiYLg6Pxd56uTDX4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:06.754	2026-09-23 12:14:06.754
1137b045-cf1e-4c48-9ea1-521ef6d98557	78a6c58e-3029-4beb-895c-59b6a210e588	612510002	AADYA	ARVIND	NAIR	\N	2007-10-19 00:00:00	\N	enc:v1:KErLPx1+nA1ysYoczOpQuOfe9CusRllfOo0b/UE/e6z1u0AvM2Y=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:06.831	2026-09-23 12:14:06.831
dc89c788-6ae0-472c-a01c-31d5aedf2522	5e284e1f-ec10-4ef5-99aa-bab3a35e1042	612510010	AGASTYA	VIJAY	DULANI	\N	2007-12-20 00:00:00	\N	enc:v1:1uz8J7Un0CTIgQCyPqiHv6unqDRChrh65T6e3anbIGQP86QIy9U=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.413	2026-09-23 12:14:07.413
e4cf2b18-3c93-4b78-a479-23e05ff517e7	2e0884e6-c2a3-4130-a508-26a8a748b36d	612510011	AINESH	UDAY	MALANDKAR	\N	2007-02-15 00:00:00	\N	enc:v1:N6RR9duN/6O4vG+u6v18fJ+20U5a/oUEhw9A1ZsR8uUNdI/bUjU=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.484	2026-09-23 12:14:07.484
6afeab9e-f708-4e2f-9ea0-81aba8079bc0	ea967808-7724-4d39-9b2e-9bef748d0de5	612510012	AMAN	DILIP	KALE	\N	2007-03-10 00:00:00	\N	enc:v1:i8Q4/TkBVMuFEtPnunbzSElrJgHoF19x9S2HrIr/GZ9D4PpW9eU=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.555	2026-09-23 12:14:07.555
7e34165f-7c5c-4b15-9824-6e7021e88767	7af8515f-6a34-4b89-8033-93a93f5a3111	612510013	AMOGH	DEVENDRA	BHADIKAR	\N	2007-09-29 00:00:00	\N	enc:v1:ii1Lb5RYgKtgv6JsjHl9NtVBAnH15oQl5db39LAcLF9jR0SIpes=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.627	2026-09-23 12:14:07.627
82be4308-20aa-448d-8006-c1db2d3bd3aa	4849ac55-abea-46cd-811d-d77fb7f99851	612510014	ANIKET	VIJAY	PATIL	\N	2007-10-01 00:00:00	\N	enc:v1:x8T+p75UIEblnGNdovGO+ns+l0qKFunrwXypAOqLWAOHW1hthOQ=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.699	2026-09-23 12:14:07.699
24d3d966-4e0d-4dd8-87af-47725463e07b	33830893-fe13-4d4b-a221-b1e62bfe5693	612510015	ANSHUL	PRASAD	AUTADE	\N	2007-05-17 00:00:00	\N	enc:v1:+gN3qP/JEVO+n6VlI3SuKvyLCDXOtdKfvSyqOBtg5S3rvNaFfGk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.772	2026-09-23 12:14:07.772
0e51df94-9140-409a-80e2-d2e09fc4700e	9e08e583-8574-4c85-8db3-1235eabb8cdb	612510017	ANUSHKA	MANISH	PARIHAR	\N	2007-06-29 00:00:00	\N	enc:v1:1vEzyZ0DtQA1/uezwVJyK5nC05zqCt6+tfAJE7xRAwUavMM9/Yc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.921	2026-09-23 12:14:07.921
cc0da172-9cdb-49f7-87af-1624f66c3f8d	e838fd3f-5e41-45ff-bdfb-1b27ebb46f43	612510018	ARANYASIDDH	SADASHIV	KAGWADE	\N	2007-07-07 00:00:00	\N	enc:v1:ZSrNrcCW+BwEaBRynwozSUlZvQGCibNhzVrTsaAYekogCwZiA+c=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.013	2026-09-23 12:14:08.013
4a80affd-3c1b-4280-ab99-65ed6d9a14d7	414ba906-5236-4d14-8591-d24463a5c0f9	612510019	ARNAV	ANIL	KULKARNI	\N	2007-09-03 00:00:00	\N	enc:v1:MwONjz29QDUfolBv5hlx2izsJ4DdKsJwpqZ7GBHW1FPEKwLXc48=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.087	2026-09-23 12:14:08.087
43109430-99ca-4f75-850f-da721a387bc9	6b42ea42-7e3c-4789-9e65-faef7e8c6839	612510020	ARNAV	PRAVIN	BAWANKAR	\N	2007-06-18 00:00:00	\N	enc:v1:9uQli3EWTzf3iN2QQXhFXmMhhvIyZ2KOH8+H92YK+wI2jnCsiXg=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.166	2026-09-23 12:14:08.166
a91773d2-341d-4775-bfe3-d98b37c59b1f	21a7e126-86a6-402f-a715-3db13b33adf8	612510021	ARPITA	AMIT	MARATHE	\N	2007-04-24 00:00:00	\N	enc:v1:BbSExxVYd9Vc09Ju7UJuLkHIjlFLEKDT/yXLDB5+iECt2FVbM7o=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.242	2026-09-23 12:14:08.242
4ebe1c62-51cc-44da-905d-501c8db6b01e	27606f70-83ce-48e2-9c1e-f240a6e326f8	612510023	ARYAN	GANESH	BANDAL	\N	2007-08-23 00:00:00	\N	enc:v1:JFO6FpfEG6nBBGgcIGuWwjTIEFUcjd1Rdg1CowLhDawaE3oU6P4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.389	2026-09-23 12:14:08.389
2bccd1a9-a671-4135-b9fd-745b5a8564e3	f4e40c64-4b23-4596-b409-d151b87394f1	612510024	ARYAN	MAHENDRA	SOLUNKE	\N	2006-05-10 00:00:00	\N	enc:v1:TH3HibzSV7+BPgwpKn/yU6A/lLLUEn5GrVdte737c9WPSrnzCec=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.463	2026-09-23 12:14:08.463
f60768eb-c2e0-4034-ae2d-633344986621	21175847-2521-4a78-a5ac-e3466ce8a616	612510025	ARYAN	SANJAY	SHELAR	\N	2006-08-10 00:00:00	\N	enc:v1:6ss4bZHpal/n2lN0OgBVfe/ACMr6rgJJnjeCJs+7I2fdQPmgU9s=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.533	2026-09-23 12:14:08.533
02dc3310-5005-433a-8e8b-03d67c780d52	1233ed73-090d-45e4-8a47-31adb956e522	612510026	ATHARV	TUKARAM	JADHAV	\N	2007-03-19 00:00:00	\N	enc:v1:Dm28TQ7W12PZvV7DaC0jlLRyZFf/+cb0OZfbTDkOxJMHQNPI44Q=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.605	2026-09-23 12:14:08.605
be8cd9a1-d518-4c52-bdc8-f3e7dfa707e6	b5f0c0dd-a3d0-45f9-a0c8-3a6b1ad046f4	612510027	ATHARVA	KISHOR	MANKAR	\N	2007-06-05 00:00:00	\N	enc:v1:Nv8nlJmjPFZ7ynFbp4USZFtM48kVDgQAvjwY0wFvifdvJ6TX8t0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.677	2026-09-23 12:14:08.677
cbbd9833-7662-4d42-96c9-a3cf9f694c77	d71c396b-684c-423e-a759-ef3b764f7297	612510029	AYUSH	ADESH	KAMBLE	\N	2008-03-19 00:00:00	\N	enc:v1:1QP3FBN69jnTukrOxaCeBA68jsplgZOW+KKmlefO8WtcvOnDqH4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.817	2026-09-23 12:14:08.817
0a4c4e59-170f-48aa-8056-b6837963e9e9	bbb70e1b-8926-4ae2-a543-c3d5adf600e2	612510030	AYUSH	\N	RAINA	\N	2007-04-22 00:00:00	\N	enc:v1:z+7jpyhpWFJgHM7S4wptDgT0LJKCJkjzM5kPRi0bDdB1vqekmYk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.893	2026-09-23 12:14:08.893
28eaf3c1-a0a9-43de-95a7-ef50aca3d823	f1f42210-7c02-41eb-898b-f02962956dde	612510031	AYUSH	SHAILESH	KATE	\N	2007-08-05 00:00:00	\N	enc:v1:rLN/5Cwu7c70tC7GEdM5ouw2YlFZ6sAfPhifOQnyWR8tvm67dEw=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.965	2026-09-23 12:14:08.965
360ab2a5-636f-4ed6-a985-b3aefabed6fd	17adc12d-a7df-44a3-82a6-a3773ed283da	612510032	BHAVIK	RAJESH	KALRA	\N	2007-08-16 00:00:00	\N	enc:v1:QgTqj9SznsVLZxpSGgbGFKRYdLGnZOPQXG1utY69lbLQbZCvIro=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.038	2026-09-23 12:14:09.038
9134ce77-aec6-432a-84b6-e52ff2cff1d2	3353b9bc-2539-4218-80fe-26b99a270c54	612510033	BHUVANESH	ABHIJIT	CHAUDHARI	\N	2007-12-05 00:00:00	\N	enc:v1:6s3Tvgyvk/jWB+ooHzWkbDj0jkkczMJ56/d0Fp7JaVaP1bHCJww=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.108	2026-09-23 12:14:09.108
5b9b15db-2a79-483a-aa98-e1e1d09638ca	613968ca-cc9d-4464-8e04-9e4756561d72	612510036	DHANRAJ	PRAVIN	THORAT	\N	2006-11-22 00:00:00	\N	enc:v1:4QgHqBr8qlnhGP+reKQ69tY2IqW3D5ZYjNjUIUr7BtRQks8yuIY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.325	2026-09-23 12:14:09.325
efc12895-29b0-47fb-b080-146777ed300f	0b3736de-381b-4f88-89a2-ea843b7098b1	612510037	DHRUV	PANKAJ	WANKHEDE	\N	2007-09-21 00:00:00	\N	enc:v1:J8GIfCEEtuS/8lpbpxiaP1nVlrc2YEHTx2fxxfZ0VM2DkpiirEQ=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.395	2026-09-23 12:14:09.395
8642f6d5-dd80-43a0-bc34-c989668acabe	34b61ef8-436d-427e-8fb4-561f21676dbe	612510038	DNYANESHWARI	DHANANJAY	DEBARE	\N	2007-12-07 00:00:00	\N	enc:v1:TeCpJqvV5tBlGN3d9GHU87Fw9CHE6hGXNn/3Wsf9glT0mBCFBzc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.465	2026-09-23 12:14:09.465
117331c7-b163-43a6-9522-54a0a8e5f1cb	dca840b1-b966-46af-8b0f-411002967b27	612510039	EHSAN	S	BAKSHI	\N	2007-08-13 00:00:00	\N	enc:v1:V/DiZt/yrtsvs4zgq0n2GZ0rpu9w94Ql/kMunqF80y4FWnC5eo8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.539	2026-09-23 12:14:09.539
40bbec1e-9234-4578-9e15-1339c90ebdf8	3a278871-bc94-4083-99dd-27e7fa6bf803	612510040	ESHAAN	ROHIT	NERLEKAR	\N	2007-03-21 00:00:00	\N	enc:v1:Ezgrt6RbWdKlK2vQwWLUREXH9HCai5/NyP1SbOSpQOXgyL7QrAQ=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.611	2026-09-23 12:14:09.611
f51b036b-7595-4202-b10b-2b87712292d4	15dfcc1e-3b50-43cc-889f-0f562a745ddc	612510042	HARSHIT	SANDIP	GAHUKAR	\N	2007-07-09 00:00:00	\N	enc:v1:vR5ClPUkqCsIKCkU6AY5SR35r6PxiI7p0FbFgH67NQ1klZNu8tk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.752	2026-09-23 12:14:09.752
efd77b20-cd50-459e-bb97-ba7c689693ec	0fb4ebad-1eaf-44ea-9d60-4ae6f7681c37	612510043	HARSHIT	VIVEK	SURYAWANSHI	\N	2007-04-10 00:00:00	\N	enc:v1:o8UGaGuifJgK+zi+I4m1tIGVsBAVuZYcEdSjviEUp74D88AtAVY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.823	2026-09-23 12:14:09.823
6af5a04f-53bd-47a9-bfab-63f258ba9528	a53a8021-e282-4a59-b9da-8587e21652c3	612510044	HASNAIN	\N	BOHARI	\N	2006-02-18 00:00:00	\N	enc:v1:vDjBGyTB6SeEakPLC6weBnjlNNygl0xkwvu122YXPfyyre4Sh/8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.895	2026-09-23 12:14:09.895
138ed80f-c083-4a7f-991a-393330568f99	d1cbb0bf-4345-46af-ad23-30766fc92612	612510045	ISHIKA	SADA	KAMADI	\N	2007-08-27 00:00:00	\N	enc:v1:SCIVC/cHlTIfeTj2o+WD/tpd+Ajmkcm0tApYrLgjDRGg+ZihTLo=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.968	2026-09-23 12:14:09.968
f95905f4-d446-4965-bb03-ce3c4831bf60	9828151f-0eb9-4f9e-92c6-4efb12001ba2	612510046	JAI	TILAK	THAPA	\N	2007-10-20 00:00:00	\N	enc:v1:VdCf2FVZ1HfKPh4GJ8/SfGxBY7tXB8r76I8AUy0iniC7KAscJ/s=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.039	2026-09-23 12:14:10.039
bab2e70f-1a83-41d0-8c5b-ed3c9bae115e	b3a2f198-3672-414c-8f55-1003245162e3	612510048	KARAN	MAHADEV	KADAM	\N	2007-09-08 00:00:00	\N	enc:v1:UEvnSMk9B1kQQXbLOvVBaRBL+RhSQkh9TADZIkhdQPnKTveMuCo=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.185	2026-09-23 12:14:10.185
27af604f-743b-4b3b-ac93-d95054a9a76a	1b4aef14-0cf0-4259-a808-3edb1dace79c	612510049	KARAN	RAMCHANDRA	JAGDALE	\N	2007-05-23 00:00:00	\N	enc:v1:rsykP7tG/105PVA2156n6hnq58e0DBTvTN80qluZrsJFe/SpBIs=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.258	2026-09-23 12:14:10.258
99df2b5f-f988-4fb3-b9ad-c9e8abc364fb	367869ac-9fb6-4991-855f-2800d5ed9150	612510050	KAUSTUBH	TUSHAR	JOSHI	\N	2007-07-09 00:00:00	\N	enc:v1:EjhW9oOQRJPIn89nLFU6wcY5M/2+5VbksK/8NnjqOS5Fmn39e44=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.332	2026-09-23 12:14:10.332
1f9ffedb-a1ed-482b-b950-5f781c58f9a1	e463bdc1-07e8-4f97-b4f3-a47e9410c17a	612510051	KIRTI	TATYABA	KHARAT	\N	2008-01-20 00:00:00	\N	enc:v1:qexLF0GZZvnkXm0SQpQn+M3myECgVeiGseHimdyNG/fOOxic2M0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.406	2026-09-23 12:14:10.406
1000cde6-cb3b-4de6-8c15-46ce0ae18d20	7abc1f61-8d99-430d-82d9-6296f97831b5	612510052	KODAG	GAURAV	GUNDA	\N	2007-12-06 00:00:00	\N	enc:v1:uv9xAacU3XEvRvPobyJrlItb8uwALCYm45ETI1dBVdaewuHNxY0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.479	2026-09-23 12:14:10.479
72b63873-438a-4303-aa92-72ff924de6be	849ad861-a761-42a1-8f85-270f8dfcf2ff	612510054	MADHURA	MAHESH	GAIKWAD	\N	2007-03-25 00:00:00	\N	enc:v1:Fv7Bk95lJXjqeo31p/WXO0+2Cx/0mjjoIewi0vB2THDGw6HR7X8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.627	2026-09-23 12:14:10.627
15d784db-589f-4d4a-9ab4-cc46b320934f	71040b3d-7c0f-4b90-831a-113e22ff9ce7	612510055	MANAS	MANOHAR	AVHAD	\N	2007-07-19 00:00:00	\N	enc:v1:UxBeRqFcMErOReixeRUi1BFCDy7j/ADNTjhqAs6VYCmzrNSdAeg=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.698	2026-09-23 12:14:10.698
5cabaac3-de92-4da8-a17c-c45498a92a67	eecbbf83-3ed5-49a8-bc6a-5772f9575ec6	612510056	MANASVI	\N	GUPTA	\N	2007-08-22 00:00:00	\N	enc:v1:ttpYIiIm4y2upPE6vzlk9db6dCKkVYpsjgRQUHzb+V4+KLl4m5k=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.771	2026-09-23 12:14:10.771
ce5fd912-6215-4f65-965e-7d6f5ebd363c	ac13a46b-a70e-4ce6-a4b0-bd1218318bcf	612510057	MANAV	PREMKUMAR	PUNJABI	\N	2007-06-02 00:00:00	\N	enc:v1:Ei9DkXkVpBEFXunpGgupyuX2z/YYiFHjvNCDnt9lK+lgFfeOS1Q=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.843	2026-09-23 12:14:10.843
efecadee-81fd-400f-b59b-bf0272c99825	663df491-c849-49ed-a30a-df82e6bc5a27	612510058	MANOJKUMAR	DONIKAR	DEWANSHU	\N	2007-01-23 00:00:00	\N	enc:v1:7ME/ce7PJgOY+qJJnYWxGStKkW9Ac0rUJ4kQi75JLFIBS6g24Ok=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.915	2026-09-23 12:14:10.915
dec1d3a1-10e3-4b21-9a0e-de8df0cc3597	e3d2bfa7-e93f-4418-8336-6049d609e9af	612510062	PRANALI	SUDHIR	BUVA	\N	2008-04-25 00:00:00	\N	enc:v1:JavE+b3dQC6PTtQchu54BLi9GSkGN+j4nau7rHY3HPskO5R88jk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.198	2026-09-23 12:14:11.198
cad5dae4-2637-49f4-a88c-978405ae5067	607b632a-15d2-4b8a-8759-2760055037a8	612510063	PRATHAMESH	SIDHARAM	FULARI	\N	2007-05-09 00:00:00	\N	enc:v1:aIvhtJP6IVtoQqc/Bwn4fAu/Tqan+ZFot+vRrrE4uXqBv0vN6WY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.271	2026-09-23 12:14:11.271
8090974e-14c6-4094-a923-5b54b4067690	5984bd77-d726-4ad6-9f2b-e985ee017165	612510064	PRATISH	PUNDLIK	CHAVAN	\N	2006-03-15 00:00:00	\N	enc:v1:0Xng19EHF86W4UFSEbzX3xtesZi7knluQ12VyWAXiHqgo2nm4XU=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.34	2026-09-23 12:14:11.34
cedf5f8f-bdd5-4926-bdd7-09abd92c6071	62436812-5024-4488-ad04-a2e4bb4d5d96	612510065	PUSHKAR	MANOJ	CHAUDHARI	\N	2007-08-18 00:00:00	\N	enc:v1:q+5BN1S6YtsnZUWa5tBUA3bI1gx/b6qabyoi9u7oJEjlDcl39R0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.413	2026-09-23 12:14:11.413
fd2fe469-fbdb-4d85-9a81-787a9845d4d5	5cff6662-f0db-45f0-b5b8-dfd72ec8aaef	612510066	RAJ	RAHUL	DESAI	\N	2007-07-27 00:00:00	\N	enc:v1:d+xyUeP6wpi25ru4WcuCkvpBy+hr3Qv9qQVTHQMo/3APnDiqsDM=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.495	2026-09-23 12:14:11.495
414823f8-615c-43d5-81eb-6fe481c643ce	bd30cfe2-fcff-4533-a35c-8721fd6400b7	612510068	ROHAN	NAMDEO	DHINDALE	\N	2007-08-03 00:00:00	\N	enc:v1:0Xe8OpJXutdpVpYZrZzdJiTWiLwEj1OIM1GRPLMP57xRDEoEAsE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.649	2026-09-23 12:14:11.649
cc5e646b-2ae6-48b8-97c9-90f430bfc2c2	4250dee9-5be9-4c6b-90d1-0f9d67b67785	612510069	ROHAN	VIJAY	KHARBADKAR	\N	2007-01-13 00:00:00	\N	enc:v1:gzr6cGZEyqN42iS89e4VUI3SvSglqQbr7YUjVbn6KRmMXKvJV2k=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.721	2026-09-23 12:14:11.721
2b5f2173-89ec-4f57-a46c-9e4d94876657	92793cb4-13b6-4f1d-abbf-3c21f121184b	612510070	ROHIT	SUBHASH	BHANUSE	\N	2006-06-28 00:00:00	\N	enc:v1:zpSambrDVqr3KEDzB9f4aVbOsVYSFvjACx+gvtfZQo/Cm8VBt9o=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.795	2026-09-23 12:14:11.795
1f95c487-3f03-4cf4-81cd-e78a653bb769	b4bc64eb-b435-4258-8648-67f1e1b2d194	612510071	SAHADEV	NAVNATH	KHAMKAR	\N	2007-09-26 00:00:00	\N	enc:v1:HNIyvsTzGrytkkIAVM+s4PeUHRaHi5+RSczzgRrz8RJJpATkpwE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.866	2026-09-23 12:14:11.866
0ec03e47-3d9f-44f0-86fd-b145912008db	dc9c9654-f564-4356-8db0-dbc2913db979	612510072	SAHIL	KEDAR	JOSHI	\N	2006-10-20 00:00:00	\N	enc:v1:qVsA2udo4Sui218GGyynBguxILrh3J1xZxO3CEjM8MjaSPQ/LV0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.942	2026-09-23 12:14:11.942
f6c6e2d0-3d6e-4df9-83b7-0e50770e507e	56261d4e-4806-49ab-b9de-3bfd333df3f1	612510074	SAISH	MARUTI	DIVASE	\N	2007-12-24 00:00:00	\N	enc:v1:/B5JToxPpE7WUfiNPssOK1u0Swi3eMFg9KBDwatjyNkV+Pdb2ho=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.102	2026-09-23 12:14:12.102
1880455e-900d-43ad-8473-7d86add2e4ee	841ae3b6-fb5f-4bb1-b412-83201553d986	612510075	SAMAKSH	MANISH	MANDLIK	\N	2007-01-22 00:00:00	\N	enc:v1:aTInMvCre8DeD/MrpVA6m46TvihhbyTU1Togfae9fjD9To8rW6c=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.18	2026-09-23 12:14:12.18
0f8a045c-cb10-4039-89a9-ece09ece1bc8	61164f2b-385e-441b-ae82-1d6dfca8943b	612510076	SARTHAK	BHARAT	DEVHARE	\N	2007-02-14 00:00:00	\N	enc:v1:a8LsS9MnT+CXaA4lFteLzKdU2tztWLyJRcVBNWy1/NULiCnbfUs=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.254	2026-09-23 12:14:12.254
636a7354-5ffb-40ff-8791-e65e7fcab362	dd062378-fc57-45fb-bb0c-91cdcfafd4e4	612510077	SARTHAK	SANDIP	GUGALE	\N	2006-06-03 00:00:00	\N	enc:v1:VhZmw8NernyeFWgM7ebblpXOjL7MaC825tt1Yn4WEyFKUlDUOn0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.327	2026-09-23 12:14:12.327
1a002fca-7dd9-47bd-a939-a9aaf69fc6f0	be0bdb4a-8c16-4c66-b254-30a3ee9c6bf7	612510078	SARVADNYA	SUDHIR	BAKARE	\N	2006-10-28 00:00:00	\N	enc:v1:JjdUy0V3DL5+M3u7rGSguTCCkjUEDVhNS8dqio21/acIJWfSloA=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.398	2026-09-23 12:14:12.398
f7634357-39e9-4142-aa41-84c0cfe83581	29c0f58d-0676-4626-8139-c4b68e48bda9	612510080	SAWANI	SANJAY	DAWALE	\N	2007-02-27 00:00:00	\N	enc:v1:bG7Gg7I5qiAdzet23zBBC3wqDpxvbZ5V7TQSmXu+J6dHVdFmAyA=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.544	2026-09-23 12:14:12.544
e0976d78-54c8-4d3c-946c-7ce992f0c1bd	07b31bfb-7280-4347-b238-ab2fedc647a7	612510081	SHANTANU	VIKAS	LAHANE	\N	2007-03-29 00:00:00	\N	enc:v1:Zl178fTF77TcoQNTmBWxfCQ3dImj09UIRD3zkVqf3nBADkgJCtk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.617	2026-09-23 12:14:12.617
16945dc7-a12d-4d67-80f9-0e00f81846af	0afa4e9a-c9d1-4ed0-92b0-ade7e62853cf	612510082	SHREYAS	ANURAG	CHITALE	\N	2007-09-14 00:00:00	\N	enc:v1:CfII3+UaAAP5qsx0oGUKv1DGPn+n2CzozKvO1In4HqKIeT280pM=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.688	2026-09-23 12:14:12.688
2b967366-5f35-4118-a817-b0f075d6265c	45667a8d-e6b1-4a48-9148-5da7998454c1	612510083	SHREYASH	RAGHUNATH	DESAI	\N	2007-09-14 00:00:00	\N	enc:v1:T0LKVYIggu4unR3BVXFfNk7sIJzG+N6poK78l2eDfNPlsRRJ9tc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.759	2026-09-23 12:14:12.759
8caf850e-1273-484c-82bf-d8e76d795d55	dfcf2622-ed4c-4c0f-b8ed-655565b9a620	612510084	SHRUTI	DNYANESHWAR	BHUJBAL	\N	2007-03-07 00:00:00	\N	enc:v1:33F6TU7VLZbR0hbUt737K9gcDFkqG4TCxq8bzigomFgOvea10vs=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.829	2026-09-23 12:14:12.829
61986d8f-dfd1-4764-b1f1-e4aa29fc9483	a85d7cad-b0e0-48f2-95d6-71fec68dd44f	612510087	SWAROOP	SANTOSH	BAGAL	\N	2006-02-07 00:00:00	\N	enc:v1:vPNvbjdrmoXRzNBqADpyJ6DXcoVcloq5auh9xy/5tpl7VPKgfFQ=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.045	2026-09-23 12:14:13.045
1595ddcb-38a3-4cee-aaf0-9ae0c992caca	7d3cf675-e14b-43f0-b19f-0f493b41f910	612510088	TANISHK	AMIT	BADAL	\N	2007-04-11 00:00:00	\N	enc:v1:5ALRf9uRhDXOwQyN5OcQGqr9yP+uYMxu/DEkPhdH70KkmRv9BvI=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.115	2026-09-23 12:14:13.115
081210e6-d1b3-414e-8ae0-8f81162ba518	786a18e5-4f13-4e7e-8cac-54f6e5278e92	612510089	TANMAY	RAHUL	BARHANPURE	\N	2007-01-05 00:00:00	\N	enc:v1:juBDwrlHPdzCAxwAJ6vLQmRqRKSiH6VYyCafcb1AqpW6ixc7zC8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.186	2026-09-23 12:14:13.186
04d2a6bc-6186-4b96-a51c-463d70c83503	19eee6cf-ce83-4cca-9c17-8492ae445416	612510090	TANMAY	SHRIRAM	GODSE	\N	2007-07-03 00:00:00	\N	enc:v1:14biQTHJdJDF2MFdeUVohGx9LIOUxguMEDfUc2gEYvAvMxgqSEY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.259	2026-09-23 12:14:13.259
76ee65ad-630d-4972-bd54-5f865fea95dd	619879bd-a757-4098-be74-6c676ad6b9b3	612510092	VARDHAN	RANJIT	MANE	\N	2006-10-25 00:00:00	\N	enc:v1:ESDDJYQe5THZaUlLs5/DqOzRRNNz30t+SJCnz3UciaeKE/0v/0M=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.398	2026-09-23 12:14:13.398
776cf123-f7dc-4884-8be8-4f2a899e4b01	024260f0-d1f0-4ba9-bfce-09e61d89ae6a	612510093	VEDANT	SACHIN	MAHAJAN	\N	2007-12-09 00:00:00	\N	enc:v1:ioslvZkamTq0zU+0+AzuiYeRufoDELD7uM95KMM6GzDFkjN4C7k=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.496	2026-09-23 12:14:13.496
fa35992b-098b-436c-872e-bb59dcf2b4aa	6c7529d3-e00b-438a-a65a-ea7ee18dbf18	612510094	VEDASHRI	SHAILESH	KARHALE	\N	2006-03-12 00:00:00	\N	enc:v1:vKoDaHbQx6m4WyJ2sdfvEFjI75KcaERIHjbBdUXuP23UJn8PZy4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.57	2026-09-23 12:14:13.57
6fe1e746-8c12-4594-b7d7-1d0593f5568d	e80e5207-4d3b-4ef9-9165-8c0582011cfe	612510095	VIHAAN	PRASHANT	CHANDANE	\N	2007-07-11 00:00:00	\N	enc:v1:90IO8Q1aZgEvuclAfwia2KueENoyGrLsWWLpL3WxUZ2iih4JJ4s=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.643	2026-09-23 12:14:13.643
00f7853b-c10b-4eb9-8c57-01feb90edba5	a2fe5c46-9f29-4282-a8fd-19b866b32ec9	612510096	VIRAJ	VILAS	KHADE	\N	2007-10-15 00:00:00	\N	enc:v1:FAnGA4MRwwCxXfwJJaEvv8q3aSAxY3wG594crsCy1LeOlTyaIQ4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.714	2026-09-23 12:14:13.714
34d57df1-dea0-45d6-8cc4-d3bb0f711ced	0e07dd55-5b90-45d5-8450-aec86bb84360	612510098	YASH	RAJESH	KUBAL	\N	2006-12-13 00:00:00	\N	enc:v1:kJgIo/7RJqpv6zx9Z5sSQuf2xs2TwVe66BqtVcCZvK8hFGi9lbo=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.855	2026-09-23 12:14:13.855
77ab914d-b748-402a-a773-aa05c4d16a7e	1708b708-3254-44af-bb01-6e193f973f5f	612510099	YASH	SADANAND	DIWAN	\N	2007-11-07 00:00:00	\N	enc:v1:Kd+ffQkpkSrASMBW+cX9JAwxT45+ITWL7OuDZ2WasVos8PYDsOc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.927	2026-09-23 12:14:13.927
22afb535-eb3c-41ee-92df-aea72ab98724	fa7d25e9-874c-4261-964f-d0d5d33a2e6d	612510100	YASH	SATISH	KHINVASARA	\N	2007-10-17 00:00:00	\N	enc:v1:WdMeSh1HrjIigFQ1ZUrf61IkFv1xUeyJ0+qxt4a4CHU967VDr3I=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.996	2026-09-23 12:14:13.996
e668a291-aba5-4383-a123-33bd0f1248b6	d7c40043-8ad7-4f5f-92e8-36cca3404ea2	612510101	AASTHA	RAJESH	PATANGE	\N	2007-07-26 00:00:00	\N	enc:v1:P4DM/xgMh24zY3wwPHirIl5rejoGjlGQP7ut259bNxJaANHBlWE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.067	2026-09-23 12:14:14.067
00f09596-f278-4c95-90d8-e99a95fd11e8	6026b9cb-d3c5-4625-86e1-05eeb903a698	612510102	ABHAS	DEEPENDRA	SAYARE	\N	2007-08-13 00:00:00	\N	enc:v1:JYL1Mz946/676mjtBB2JzkTxesmR9hGz8njWXjUlCwHOUrE+uE4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.142	2026-09-23 12:14:14.142
e42fb373-87d0-47ce-ab9a-2a05554924fc	52e28741-c0f7-41a8-a0e5-96d48319d38e	612510104	ADITYA	JAYSING	SHINDE	\N	2007-03-27 00:00:00	\N	enc:v1:lWm1HLGasstKuSQXV+ninfSUFsIdA7TOOv2ycycy2sdcQh7PXqk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.287	2026-09-23 12:14:14.287
b0e0b90a-850a-4791-ae43-85f754e2b2db	ed72485b-2ccb-4f23-ae0e-f11c2e1bb50b	612510105	ARYAN	\N	RAUT	\N	2007-07-09 00:00:00	\N	enc:v1:FRh+CRcHBwLJxqiAoHgB9rOHlyF/6PNme097QTzpSvCbp1aDMws=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.357	2026-09-23 12:14:14.357
e93a07ee-63c8-4273-8ae6-e77b9f6fed33	86b9a0cd-afb7-4ae7-b1a8-9f38da22d221	612510106	ARYEN	SACHIN	SANTOSHWAR	\N	2007-09-18 00:00:00	\N	enc:v1:cKn0hUlvvNUJsXPALWZEv93yo5hE9mqSsi72P6Eo09wAC89zGCE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.428	2026-09-23 12:14:14.428
61d192e9-4d87-4bf3-aa97-d4b019eed0e6	8ffc6b9b-4ef7-49fc-9f15-f8ac7d01d465	612510107	ATHARVA	AMOL	OTAWANEKAR	\N	2007-02-22 00:00:00	\N	enc:v1:52is4oSSHBaqCjImLWApQGTqdPEG/tOWGEQmFgedQNMjkbvi2kA=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.499	2026-09-23 12:14:14.499
d73bac38-b1a4-451c-a5bd-df2229278d58	be5715d4-b334-44b8-acde-980d4b197027	612510108	ATHARVA	NILESH	MOHITE	\N	2007-03-17 00:00:00	\N	enc:v1:mvLs96o12IhejBINIw0QjcSB1DjrfKN9gSmE1LGo28omoxEjo1g=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.571	2026-09-23 12:14:14.571
7d66bc36-9b2d-428e-86d4-2979d96ece25	199666a3-d0ed-42fe-bd9f-ad697520fb49	612510109	DHAWALSHREE	MILIND	NAVANALE	\N	2007-10-18 00:00:00	\N	enc:v1:H8CN+LIZjUet9ciJDBYlhTul7b7yyGp8laGsJ2QnnPuZgJKCnNE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.645	2026-09-23 12:14:14.645
8bbb89e5-fa2d-4927-bd8c-cf8b35e678b2	a46e5f4f-5a4e-443e-b005-1887741668a7	612510110	GANESH	GULAB	SABLE	\N	2006-11-10 00:00:00	\N	enc:v1:AYKXePHtM077QUDKFEVriWPDGcjy758pwSm5HYIRizDlyPsvR8g=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.716	2026-09-23 12:14:14.716
ccfdb9e5-b9ed-4726-a6d2-88703c7142ed	f595650d-c801-4689-8ee0-dcc5bc2e8a13	612510112	ISHAN	ASHUTOSH	WALIMBE	\N	2007-03-27 00:00:00	\N	enc:v1:I4hvsBTpOzv8U2WBT1cfd/AD7XYplRswVD2W0rjQfTJsq5w+FNs=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.858	2026-09-23 12:14:14.858
a17b4189-0b96-4ab7-b70e-c4ab59e38995	89f14c40-864d-47c4-86a7-08e15d0546ba	612510113	ISHITA	SUNIL	PARDESI	\N	2006-01-19 00:00:00	\N	enc:v1:rkqRZW9PZBYM7q3GIvgHivMEFcPm5Qlo6/D6asokpdjIcaCaXxc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.93	2026-09-23 12:14:14.93
c3e2b900-638b-46b5-9287-166ba0854ba5	785e1074-041b-4908-af43-dc5438d718b7	612510114	JAY	SUNIL	VARHADE	\N	2007-11-30 00:00:00	\N	enc:v1:8kyDIo8rIjZhzWlEoI4DebhmX8lb6HqrxjimJPd9bGtRnSDZKfA=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.004	2026-09-23 12:14:15.004
7111927e-b07f-4dea-b6ef-64f93b19c2f8	ec3a96e5-6d16-44a5-ad78-06956e0770a2	612510116	LUCKY	RAJENDRA	NIRWAN	\N	2007-02-22 00:00:00	\N	enc:v1:aoVWzGTzw2fs56apquvRZ1DXmFy5r6BLL8TCh9Uu4hnPkrMsX1k=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.153	2026-09-23 12:14:15.153
018114f9-2ede-4d60-9b63-45a13a5792da	d02c93f2-fce4-474b-8f7c-27accf3d8026	612510117	MAYURESH	NATHA	DUTE	\N	2007-05-05 00:00:00	\N	enc:v1:Jj0CSYfA+TsURiEmz2livokM5e24sDbaa5/kq3CBb0YGnMVCJbk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.223	2026-09-23 12:14:15.223
eefb0b11-3438-40e3-9ff1-d523932fd094	d882cc6a-2c47-4a11-b720-2a8138253f23	612510118	MAYURI	MARUTI	PATIL	\N	2007-06-25 00:00:00	\N	enc:v1:eNslGQwqfDTmnkII+/J2UrnrdeUyNtCeuM0Lhyj72GjPaxQaI9s=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.293	2026-09-23 12:14:15.293
81d6ef77-8533-471a-994c-7dc2b0e9ced6	614cf9e3-e8ef-4e78-9504-caa1fd57a3bd	612510119	MONAL	PRASHANT	VASAIKAR	\N	2007-03-03 00:00:00	\N	enc:v1:yBki5Bsi1KQq1qZPDOM6ueC5eMIPc/REJB0JZcI8Aagzjc+bKOI=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.366	2026-09-23 12:14:15.366
78d89363-7ce4-4ea2-be49-4947e51f792d	30a2b2da-b810-4dc0-a7ff-ca382b51e7db	612510120	NEELAKSH	UMESH	PANDYA	\N	2007-06-29 00:00:00	\N	enc:v1:7pvk67NeIoOAnLyUCb/j3QyvBTU5Z7YUqiKUGOxdpHfmNOIuYq4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.439	2026-09-23 12:14:15.439
125a9adf-956c-439e-a6e4-21145d2d4f5f	3fae01f0-6b7d-4524-97a1-c7401f0c36bc	612510121	NIDHI	RAMSAGAR	VISHWAKARMA	\N	2007-11-10 00:00:00	\N	enc:v1:F+zEzZuxr7KbuLzCQUTtcbi2ZXhbkYIzP+Q1E40FqjGRIgNfW5I=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.531	2026-09-23 12:14:15.531
6f9edf58-89fa-4122-8eff-2248e249afb7	6337e7b3-b68b-4c24-813b-3959973ad327	612510123	OM	HARISH	NAHIDE	\N	2007-04-20 00:00:00	\N	enc:v1:cLk18q/DK9rvG0NT0s1DeoFi8vG0aKyNIECMPJ2Gvh8Rqnhsnso=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.84	2026-09-23 12:14:15.84
b4a4acae-e5ed-459d-853d-243c1f84fd97	1d3fc3ec-df58-4b29-a2d4-044017a78fca	612510124	OM	\N	SALKUTE	\N	2007-05-05 00:00:00	\N	enc:v1:EitL4Ukmud96oN0wWftKmqlIZOZ8E9Pw8tD6o9yJ7W3Bk9RvSiY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.956	2026-09-23 12:14:15.956
3ad9e62c-55f4-4f21-a36f-de0cf42acdf6	6a5cbffe-e5af-4d66-9a22-b74b0f2fcc28	612510125	OM	SIDDHESHWAR	NARAKE	\N	2007-05-02 00:00:00	\N	enc:v1:GKSwf8m7vZsdqUe+jsPncaSUvm0+rrL+i36QMnZRlhpj3Be72FA=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.03	2026-09-23 12:14:16.03
161f78d0-d56e-44fe-aff7-954c1942adbd	e346b3bc-dd7d-4524-a46d-9d91a427b7a6	612510126	OMKAR	JAGAN	SANGADE	\N	2007-12-02 00:00:00	\N	enc:v1:0RM2IxCSISymFKgKDeuLdzXkbGWjgXk3NVnhIQT2IzZiHPyNPjc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.102	2026-09-23 12:14:16.102
212d138c-913b-44ca-b617-ee3d95e193bc	9f73adf0-56ab-45bb-a689-d277c0afedb0	612510127	PARTH	MANOJ	BOBADE	\N	2007-08-17 00:00:00	\N	enc:v1:ch3jns46qVhDGZHgN6Iofap307YlzwKtiu56I5PQwA/CTouVmvo=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.174	2026-09-23 12:14:16.174
9dbc5f77-3187-4c1a-b311-2f0c5fa187a0	3f18bc9b-7e44-443b-b002-73d0b87cb5e3	612510128	PARTH	PRADEEP	KAMBLE	\N	2006-04-26 00:00:00	\N	enc:v1:uE1fjYFJdMWdQTIq+NYUck/AbL/NpR4U8tIODW1hUPGXrA3bptg=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.249	2026-09-23 12:14:16.249
e1f6267e-18dc-47c7-b2c3-dbdfba8597ed	cffef0aa-b30b-4519-9a74-b1abfb28eef1	612510130	PRANAV	HARISH	PATEL	\N	2007-05-11 00:00:00	\N	enc:v1:FW+2JXdDa4dLwL4HfSashsSTql3O++HTXWQdRFs7pPLgrouUNvo=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.393	2026-09-23 12:14:16.393
9993858a-5e9b-421e-86e7-a999ef5db863	57907cc4-254b-49fa-99b1-e85186d1d4cf	612510131	PRATHAMESH	DHONDIRAM	SAWANT	\N	2007-08-19 00:00:00	\N	enc:v1:Z3Y3LmhyZYEPm3OfMER8MWWYB0IhPwyqJzAp1JQkaVfembMLVdU=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.466	2026-09-23 12:14:16.466
b4a00710-adb0-4099-8b0b-4cf81d98f343	ed631c46-0f55-4b91-884e-ef3c960b116c	612510132	PRATIMA	NAGORAO	RAUT	\N	2006-12-02 00:00:00	\N	enc:v1:j+AlVPEQlzGQ5BW9w1LG9J/aHEXmaa+Brp7JjJsOYK1uGGlstGM=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.538	2026-09-23 12:14:16.538
65ec2648-5b7b-45d5-b30c-2bbf374e56d7	05d7f503-8a80-4c77-acc0-6e8019161cf8	612510133	PRERNA	VINAYAK	PONDKULE	\N	2007-11-28 00:00:00	\N	enc:v1:j4XFYLTCDXAMi8cTFDhQzeUGK2f2xir7ViyQR2MutNEI7kNWwaw=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.612	2026-09-23 12:14:16.612
92a262a2-77c1-4999-916e-9bb2bfaa02d5	7364e5b6-78d1-4263-bf3d-6b8145385408	612510134	RAHUL	DILIP	SHINDE	\N	2006-10-14 00:00:00	\N	enc:v1:FWKgA6/f++2BryP/uuJD95HtSOUmmnt/+wdxrbPbRQlNc2tatQ4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.686	2026-09-23 12:14:16.686
70a28c51-c902-465b-8407-e9099415bc06	8ba064c1-cc3d-4d4c-b8a2-046897f0a9b1	612510135	RAJ	BHUPENDRA	RAVAL	\N	2006-08-28 00:00:00	\N	enc:v1:96buGcwUQf4pkeWb9UtWTSkXlY6qbadfeJwuJPDQNTWkeg9id6Q=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.755	2026-09-23 12:14:16.755
6d4a9e7a-f523-4c75-9c93-e6fbf0be40c0	f97029de-af92-43ad-8c43-fe4bf127b61e	612510137	RISHABH	AMARISH	KARNIK	\N	2008-11-01 00:00:00	\N	enc:v1:z7LVhDA04LuKIgMPcwNUzx6wdQHDC2on59tqg0i+WNtKRJ8rUWM=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.9	2026-09-23 12:14:16.9
572c55d1-1f59-4cf5-be60-54aa8ad1d234	c945e141-f0e1-4fec-acbf-a89097c97a76	612510138	RIYA	SACHIN	PATIL	\N	2007-01-26 00:00:00	\N	enc:v1:0pZQVRlihcIiSjwcDz4xzo6a5ZX25DcpICGRrTwIJj4IXrAt0H8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.972	2026-09-23 12:14:16.972
6f4decd3-757e-42cf-9f4e-ffa980691b63	75c59272-272a-493c-823a-3c22c9c39a75	612510140	ROHAN	SANTOSH	HARDE	\N	2007-07-18 00:00:00	\N	enc:v1:7s0JeQeUnoJ3oetoPESa8L3M5Zv3/GHjuwHsAWgrClvqqkQhBTI=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.118	2026-09-23 12:14:17.118
c58a37df-01ab-429b-946c-0b75d976485c	a6ab17fd-80ea-4fa5-a7cd-b356e1093d79	612510141	ROHAN	SANTOSH	SALUNKHE	\N	2007-06-21 00:00:00	\N	enc:v1:jCHBgWkoUusgUuzcf3neO0S3JpizG+TJkVx++gf82kcK48OqKKI=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.191	2026-09-23 12:14:17.191
518a4abd-eaee-459f-9e45-34dd056a1023	696a0421-898a-49dd-9ce5-6f4d6cf3c989	612510142	S	LEELA VEDANT	REDDY	\N	2006-07-19 00:00:00	\N	enc:v1:GPh7K1l2RFbxwV+XeKcZKmcftNBYREjuk/pD8bEDiTB9Q7Xo9T4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.264	2026-09-23 12:14:17.264
2718fba2-8491-4cec-93c3-ab185793db69	3fdde046-dbe2-41dc-a481-54fa41e57cf1	612510143	SAMARTH	SACHIN	KHULE	\N	2007-05-14 00:00:00	\N	enc:v1:8wwQGiy4rTPOYZOMW/c0QlT2asXt2A4CuAVtx2wpTYqLV1BkMEQ=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.336	2026-09-23 12:14:17.336
e4d771fc-2eac-4408-8a10-f91fbf101233	a75fe257-20e8-4b54-8d80-0714628a1015	612510144	SAMIP	SUMEDH	SHIRSAT	\N	2007-09-28 00:00:00	\N	enc:v1:g9JgHophAZk2oE+EdRpKicpx3Eqk63WoV3Ks91W5xTyDEBtTaHw=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.406	2026-09-23 12:14:17.406
880749b0-7bef-433d-a6c8-c3c5727b5306	c3bea5c2-4b6d-4919-acc1-c1a7ccef32a9	612510145	SARTH	VINAYAK	SHINDE	\N	2007-11-06 00:00:00	\N	enc:v1:l6KVZIpUS1Es02PfSvykLduxr6V4/s91S7sktt/gjpH/yTAYZbU=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.476	2026-09-23 12:14:17.476
e39c90c0-2ede-47ba-bc6b-1887cce45c93	94ef56f7-bd1f-406e-b556-1259f1ed3b9d	612510147	SAURABH	PRAVIN	PATIL	\N	2008-01-05 00:00:00	\N	enc:v1:0ZSucZ3V6nSetDwEeCR8JdRMpFQvkwU4eXCHBzjw9Qd6mfK0QEE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.625	2026-09-23 12:14:17.625
af361327-4882-40c3-b4f5-f2f76b1722e9	9b0119fa-c35f-4c36-b414-c878c3b32fc9	612510148	SAYYAD	SAHIL	KHAJASAB	\N	2007-04-07 00:00:00	\N	enc:v1:Chmra0EdgMPt1l24xhrhJhjEZn8GQ6eOCgXscjm8otm7NbQxprI=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.709	2026-09-23 12:14:17.709
69ed2250-3649-4e14-a8c3-51c60b2b4921	461b3d64-e38b-4430-a446-7f3ac5cc4eb0	612510149	SAYYED	OWAIS	AHMED	\N	2007-02-16 00:00:00	\N	enc:v1:tc4H1+qmrxigMRLVFrVG1H/P5GqBr9VTO2oAmZyJXQcdOilQqPQ=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.785	2026-09-23 12:14:17.785
a7133e86-7c57-48ff-811e-270e806f6983	543abcea-c4cb-4720-a8d1-fc9befbb4d71	612510150	SHANTANU	VIJAY	VAIDYA	\N	2007-10-08 00:00:00	\N	enc:v1:yvVDEpMsXxwiWKkE9v2PD12dcstpDTUOE/haCdx+75zx1HsifRs=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.857	2026-09-23 12:14:17.857
a69b0832-4750-41d6-a317-897ec36ccc5c	368121e2-f120-469d-a12a-3fc4091432e6	612510151	SHAURYA	VIKRAM	MOTE	\N	2007-08-31 00:00:00	\N	enc:v1:zEDiTA9saIgUirlqSgXxeq8D3etU5xmrmAPciZAkZBL2Y86595s=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.928	2026-09-23 12:14:17.928
a1021b64-15e7-4722-b0b2-bc77659e211b	0bbc8bc9-5a0e-4306-b61a-e8930c7b23a0	612510152	SHLOK	RUTUPARNA	PEDNEKAR	\N	2006-11-24 00:00:00	\N	enc:v1:bzAP8Z1aM54HqwhWNd86Jo9MRgXgcGlbKSeeRGKlMzBDDNiYfnw=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18	2026-09-23 12:14:18
2555d4ea-f382-4f87-bc37-0c2290a9a334	82da68db-41cf-4fd9-8dc1-75162c51cf5d	612510154	SHOURYA	ANIL	TADWALE	\N	2006-08-11 00:00:00	\N	enc:v1:jpZQnH++RLNGG11WemNHsYrZT+hM1wsjCKrdnGY1woJhJBOc33A=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.142	2026-09-23 12:14:18.142
d3552272-34ff-4ca4-8515-0fe2c01dbf1b	5b7f392f-3b7f-4664-9336-177dffba811c	612510155	SHREERAM	SAMEER	SAWARKAR	\N	2007-06-08 00:00:00	\N	enc:v1:tlFdaZ2JA2/xjyoZdVkfAL/xG8HXq3Ml9FL+32WWn300cvF2FJg=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.213	2026-09-23 12:14:18.213
38d3b125-e259-4762-b92e-87e377d8ff28	431e7567-cbc7-4cdd-8440-3c99bbaea332	612510156	SHRIHARSH	PRAMOD	CHAVAN	\N	2007-09-22 00:00:00	\N	enc:v1:dkCVpY0hKgOukEJu1mH/RpAs4Ta45y9aSjJPz/3+PCaDNaLIslA=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.285	2026-09-23 12:14:18.285
45f671d0-8da5-4bd4-8f35-e73a84546cbf	ba2fe963-4e09-4c20-b2d4-af3379eef9e1	612510157	SHRUTI	YOGESH	PITKAR	\N	2007-01-19 00:00:00	\N	enc:v1:sEFTLE6hPm80pNKvEe6NxGHR07WZb9uaCZAL9BqCEolyp+FSaMc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.357	2026-09-23 12:14:18.357
4b5a8220-e25e-46eb-bc61-675d79a6d44e	20167d28-54f1-4e79-8ac2-6185d67f4488	612510158	SHUBHAM	UTTAM	POWAR	\N	2007-06-05 00:00:00	\N	enc:v1:qCv68punOwaLWsji2W+gFaoKPwhqrXFJ1UBsqaGWVjE3FQ7Xohw=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.428	2026-09-23 12:14:18.428
5d1cbb9d-71e9-40db-b94b-1c43342f3ad3	4dc07a41-66e1-4051-a273-6fe6d88cc8fe	612510159	SHUKLA	VAISHNAV	AKALPIT	\N	2007-02-24 00:00:00	\N	enc:v1:bcEOSmYeSpqYG+ndeEIf73B2J+oSDIsKO5V5qXLsUd3v/AC4Tt0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.503	2026-09-23 12:14:18.503
b85259fc-f1b0-4639-8fb8-09be390adbbc	da77a772-5d51-4eb9-bb7f-22d327203806	612310001	SHREYASH	SHREEKANT	ADHAV	Male	\N	\N	enc:v1:2dukvqLWSESVYV8wZiq7vDsZBZhlNCQpLtGg3rZUSWn4DO/kxB4=	enc:v1:c+d7wtnG4Qm3/P1sjE9B96lXjMozU4oABZYjXENadT02XKGEnt8TA3y9XllO3wI+aG3BDmBN5c7h	enc:v1:UPFNv6IrNSQ6o7Yw+y+g8N/LgOdAHEtqMuHP+sP9N2myAWFkPlVdShe8rtAe6VD1PappvqTbQqjnazfn1u+4oEePUa8Wd4xYbq6xY7Zce0Y=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.312	2026-09-23 12:12:41.312
dc097f31-5212-4bfc-b9bd-be506d5e10cc	81416d5f-7b61-4438-b28a-5fe3e8effaea	612310003	SUMEDHA	SACHIN	AGASHE	Female	\N	\N	enc:v1:7U1ZquMVKH3iakTgM2M2pcxFyJyKscuK6YO6Glv3DevqY4zCtWg=	enc:v1:bnHFgJIKoRiCDo9BeMEr4b/s47CSvJ3y0Cv9bicsSWBPOuznb2gAdkwAtBx17jFRNFdFnY5HVESZNw==	enc:v1:ibU4UelX1u6tu4JuhzCfYAiDHUXy3kMYSEfgwnpEktDn4kj2ScIbxlGWjCt+Z5yopgIaVGK2fJdNhJ2ndKdB30JX0qLx78nNN8SBppiAHPqffZMjTGEnnpACG1GWK9738Pml448SOMAKVHk=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.466	2026-09-23 12:12:41.466
4e8b062a-a051-4f6d-a9ed-126d8bf9ab16	e52a1b68-40da-4c35-be00-44fc2c7baf6a	612310006	NAMRATA	PRASHANT	AMRUTKAR	Female	\N	\N	enc:v1:EJLJG+zvyMVzWaM6mmCO9l7zuGcMjG/dnZKNuL/i8vfM04TsdMc=	enc:v1:QyJay0ECHNE2xdqVVRooAsaJOFyhO3nRYAsv/vcvZzC6JKrmIjFmBAErifdLlDuV9eU1ZAcojMJ8fijV	enc:v1:ABbQplDlMWHhK9K3FA19mjGXQK+3IrBXKEsxClPgoQ2Vz2fZbyG4gyfoPzrWN9DEaJUocxp4cJTqpRJWYfdaCPUHT9BDDu7cqt3wQ00fzGjueaM=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.688	2026-09-23 12:12:41.688
c10c30f8-94fa-4315-9e10-e7a9b81af1b3	17b0c74e-3d45-453d-96b2-5087a0bc9bff	612310009	UMESH	MALASANE	ANANYA	Female	\N	\N	enc:v1:afs9LqrPODcN4/9zF6RcdznKd94UkhYA6psAvi7TaQONYnjI1Xk=	enc:v1:sY0Gjbt00oyccB4Ha4sOMZl+WRFNo2y0ZdvTS6VQPKY9lFjaduRcLtN+32DVsMuy3HS2omsmXOiKsg==	enc:v1:hw/rO8RHrPdaOWKLG3TWcZOQNKv8DzzA2JX1os3H1MMJxACjWJHHz1jmj41FZK6cqap8IK5gYNXnX1cmJvkAIlRKtiEyPe9vvZVmWoSOYKS5xuNKD49zRVfTP/h38I4Gyt3CMohl/4sQlg86kYKSLx0zJKw=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:41.999	2026-09-23 12:12:41.999
426caf5c-e2c6-407b-8661-14cccf222899	21f6f343-0ac5-45d2-9ab5-086e6206b87a	612310013	VEDANG	ARVIND	BADGUJAR	Male	\N	\N	enc:v1:WWOvysCF6joOwYYbK83xDgGL4Ws2lQzErpTNWr9de0IVSZiPtDw=	enc:v1:YhSFqqy/mQ8L5WbM8kbGpjxTnxSIAItl/IRKHQMJyWn9ygYtil2VVGbEUS7VGZWXVMxBLp+ejwPuScIf	enc:v1:3FYKeF4f7K0og7Vb1OfOmvfH/Hw93i1OUh5QnIYZCbxiyQm8cYvubNMe9c3aaIz8IfG5Q/jsY2B5fjvozHsZSP9aqO3hrE1aA23/JeRoWsbFjliZ+hylHBYGgM93Pw==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.293	2026-09-23 12:12:42.293
95166af1-3075-4b61-9b1a-fc52fe9528fe	601c18bd-4358-4113-a8c0-165ce8e3f8bc	612310016	ATHARV	GOVINDRAO	BARVE	Male	\N	\N	enc:v1:Rij/FHn0MEwi9a8MJUcz2QOByAxPeTfIZCEVOWlXSqIz5nr72Gc=	enc:v1:dqtJh+sxNOR7Yjm2FvcDAXpgiHPCsV+8PufwYYo3XwcMUbjaF9Y3gmiERzfreLbwwL2bqOnloCRA	enc:v1:TDbr6KbonTDzSs5NeSD8im/6Ejph6Rzv1qqSpzgVQdHiWumUhFdTSTWe7rlxoJo04lav1MfffDTfD24jMq7wmrBkXVuSwSwX7xi7bBzHLIPlBeBMyIV4	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.508	2026-09-23 12:12:42.508
52efdd34-ef58-4961-a2cd-bf3db1737c0d	9cc274d5-1989-4387-bbad-d58e2a0c8288	612310020	RAGHAV	POPAT	BHURE	Male	\N	\N	enc:v1:lnqL/euCvn805VtJLhmQYyRIr5RkwGSyJSBHq9CTWp7G0X3H3iM=	enc:v1:lQZKiUim441MEUQy+c4hOvUiW3ipLw98bJcce1JitVKjFKUJAFX3CPPJf4cR/9TZxKmCYrQ7kDha	enc:v1:QBc90tETdQcZt4hhu0HvB6JT089uXeG5mP8emrWCMeEH8iesrxSd4U7/N5/+aaPopZBQtkiDKlnRJKNsEcVhFwcRlsZetiUk	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.798	2026-09-23 12:12:42.798
43264eed-8755-4548-a084-532cea78d7fc	724e3c7b-ae98-4153-8249-dbc57852ac5f	612510162	SURABHI	HRISHIKESH	NENE	\N	2006-12-19 00:00:00	\N	enc:v1:1c2Bn9jp0+Qo4m9IVULvuBEvQv+zDnNH/qBUV7FFov87uFgCTfE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.729	2026-09-23 12:14:18.729
665449d5-883f-4d99-b5b9-29ce8626023c	2a84c7f7-ff1f-444f-af1c-867467620607	612510163	SWANAND	NITIN	WANI	\N	2006-11-26 00:00:00	\N	enc:v1:Uq1NZrkdtUUtbe0yVPTfwKbXAV0hGEJOAI76aE/2ABkg3h5vC4M=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.799	2026-09-23 12:14:18.799
4a63ce26-105d-40ae-bc41-30b08ef1129d	6d84b737-793c-448d-b136-2d1ad970a68b	612510164	SWARA	SHAMKANT	BHOR	\N	2007-09-14 00:00:00	\N	enc:v1:J49pYSQo2PdDajXJiiImgUPdOVcP3C4IrVXbEBq71huP/51+DGw=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.87	2026-09-23 12:14:18.87
aa59219c-d13c-497e-8fa8-ae59530c1b32	b0906376-cd3b-4e63-8043-f4e759eff8e5	612510165	SWARUP	BHARAT	PATIL	\N	2007-06-26 00:00:00	\N	enc:v1:Ht1UsHITfNo5L0UV8QEsnKX+9BryUmOoJWq57FSg08fO40A8Ecs=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.942	2026-09-23 12:14:18.942
9fbc8f0d-8307-4f1d-8cbb-7705d0a51bd3	ca558e15-5080-4147-82a0-a9dc81bba216	612510166	TANJILA	MAULALI	TAMBOLI	\N	2006-09-30 00:00:00	\N	enc:v1:2HRexu6iujQYk32zqrw2w2S/UVcDIwgaSW7CrgjMqNY9mOkyEgo=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:19.013	2026-09-23 12:14:19.013
08e6ba1d-91d6-466d-bec9-539bec873b14	c24b1f93-e920-48d4-b8af-463a7d069a4a	612510168	UNAMTEEPHRANG	\N	TARIANG	\N	2005-10-13 00:00:00	\N	enc:v1:DyWoiGMCmU5wjSp7iUu9W4Lc7tUDqCzU4QNCq33RJ858BFEp1DM=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:19.155	2026-09-23 12:14:19.155
e1b019a3-584f-49e8-9883-8b242a7b738d	48d524d0-2be2-460e-8818-aff9602fe6fa	612510169	VARAD	SANJAY	GAIKWAD	\N	2007-05-04 00:00:00	\N	enc:v1:FfNlI+8qtk1DjJtyMROMP52Yxc0F2erVmPAvDU7q3j4gjxBNbBY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:19.226	2026-09-23 12:14:19.226
53c35d0f-dddf-4f7b-8148-f5d55e3fe6aa	7772009c-6fee-4a9a-b994-1af7d13c6c14	612510170	VEDANSH	HRISHIKESH	BARGE	\N	2007-04-30 00:00:00	\N	enc:v1:Lvk5eFF20igjPngAb2ThzKxc1EBRlWWQQ7Q1b6XqtIwlhRJ3mjE=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:19.31	2026-09-23 12:14:19.31
24ccf17d-927e-433b-b03f-ef364b446d7e	fe02a09a-1e6a-4220-95a3-8c25eae847a7	612510171	VINISHA	SAMPATH	MUDALIAR	\N	2007-10-30 00:00:00	\N	enc:v1:QthqgtmbwjQwBDy7CprHaJQrLmxRkAsA5sq5NXzknlBinp8fyo4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:19.381	2026-09-23 12:14:19.381
c79b75c9-1770-4ea3-a63c-9b9a1ee809df	1f3736b0-afe5-454e-b9a3-a1dbc2611064	612510172	VRIDDHI	\N	SHETTY	\N	2007-12-26 00:00:00	\N	enc:v1:g7LqZx2x7Kqb27b9G6Mkph/JZ6fhu8JJjhmXM1dMJX3y8B28UPI=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:19.454	2026-09-23 12:14:19.454
32027e0f-76f3-4407-891d-f7e0b951331f	02b57287-d3a2-4cb5-8be6-191c11d71acc	612310021	SANDESH	SADASHIV	BODKE	Male	\N	\N	enc:v1:jfdSx+9e6aeKQ0IxTjUyfAjr5fz8EKLTSBtfDFqIlRP0HlLivBM=	enc:v1:73pTOTcYgISW3jRZZGO9vcSNY029iIt/dqDnfoz5aOGMjayr9UulvmO8qUQe18n5KsB7UisZWxNx	enc:v1:GJRacozjqOwR1zPl+oaFX6atk4CrlaUE+9Z7vcJRJAx17dKXMSl+FMd7YWHRsWCqLWj6KsD3Q/ydUPU=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:42.87	2026-09-23 12:12:42.87
747cab88-c67d-44bd-b542-407d1d1710e5	33a1979b-4452-4ac0-bf3e-6777876fd4ea	612310024	ATHARV	SANTOSH	CHAPHALKAR	Male	\N	\N	enc:v1:mv/32FpKlbx4RKIdC5yj2Dc1T4zRlU+xY/4wX9L3VvOsA5EG0+I=	enc:v1:AE7jPapKaKkPrV4OeUCjD/hGtSBpuHeCkd6HX38gtEHeDJ+LsopOM7dAr+nqE1TVPppqZc+5+ArIdC309cI=	enc:v1:H92O44N2E6m9Z2dvZ/7oFAw4C0QbaYL+AFDDHf10Wa2nk5eO3XINE2fz84c1n2iJ7qT/Vw7HBDQtlpUurHGobAW9d+DHfbSa	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.094	2026-09-23 12:12:43.094
e34572de-c66a-41f2-9f38-6e9169429e6e	c3360f0a-551e-458e-8481-7fde48e25c67	612310027	ABHISHEK	SANTOSH	CHAVAN	Male	\N	\N	enc:v1:rZdkjmJVz4xiIh29AqgOLbkyfS256rrGr8bLw3xw2NjiCFLzI9M=	enc:v1:iLgzyI5FcbOSjuEdAfTvPZDj4mZc9K9tSbjtIj8oaK/KIYy8M8qiewuGTqSZxpSwQ7qEf1mYtrqAmg==	enc:v1:wsz3DqXARzMgUp+XwYNUjKJKXwRpznZhHLYQWZ3DM2Djhw6bV7u032qY+Yfw7enC7VNt3ztFGjObhbN/rlQL1V7gFBHIJQqVDdI9wQIg4CFF/2Ipz8RISxJSiwd3de8EmNogyINZz/Yjh/xOCZPwFxsH8PHHI3LsoIAXC9MxbnCH3uZCpSHJNC4sKhsEQ1iZl9k=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.308	2026-09-23 12:12:43.308
34b69dd9-ca03-4ac6-9e73-f6eaf8c581dc	8255e13b-5d0a-4184-9571-562f43dc5d53	612310031	AMEY	VISHWAS	DANDEKAR	Male	\N	\N	enc:v1:v2x5cxHAQX4vAGd2ClDhb/tuIXDWft+7wLNOt3FwsnUPCXiS1DQ=	enc:v1:zp7cRRAPyNQZmM5Oth0Cb1LVduB4hmG4uumGHB90R1BBopUFVYSXNcFEAluOpyN+Hh0RE9RWRgx3DfrQ	enc:v1:HhQdnXIVj1QJe2XcgRVz1aYeP69jO01jbadZUDX+lu8aLVvwcWE9+8vYOSvzLmuICrzkz4HiT8OZndEyfqPxTx9NkdzaZ35al5DmAgPDJ5s4ACmFvTI=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.606	2026-09-23 12:12:43.606
437930fd-cac1-4a17-b8fc-d983a6979be3	3bbf4230-5418-45bb-80e2-fd43126c8f49	612310034	SOHAM	VIKAS	DESHPANDE	Male	\N	\N	enc:v1:SO0dfMeBpZXkCs4oadfrNBz0J3rFJqMCv7i7+Rxxd+LEvJlbKFE=	enc:v1:ChTZIKN5hNpcKw5n5E1dPGgoQ+ykoy/PuZUH7OV8WYEVpQ6Nluu4s6CnMCeFOtkmF7uCEZv6efWJiNQrdQ==	enc:v1:1oXBdvTMOXJy0k8p1Q09VewcpPIUzjhUMywDs3NPwa8a9+GFl2AY3vkN8l8mkknSJ0JyaxAzXIuiHZSivYI2iEY2WLRcQN1IxQNF	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:43.823	2026-09-23 12:12:43.823
a7cb3de0-573f-48d9-a404-c483613ce745	fa02f735-0103-4358-80fd-2f0d77167973	612310037	ADWAIT	DEVENDRA	DHERE	Male	\N	\N	enc:v1:7YqM5faH9ncJ50TGq4UnouGOA8L7f9mdgvt0N//mM6AG31SECOw=	enc:v1:0QxbkJu3AuNAzRFuoKHDZDZnDewSHbXj6Lr6gC5lG3nGgZCD460DUZiLUpkOYp9GOERPyCNNlg/M	enc:v1:ZJvIU/wiAbc9Riqx7NQj2vnfX+NMOsN/w2CBkRjJr5xusFCetk2oylWuR4vN4e7spuDmFkqRv9WnmL3obwFAlpSxHweelcZTkRSXfEZMtUHRDzGMwjorFgjMYxWoQltzZ9jBCXq3+iNFRghK3kAEkdzqq15QsQucYUZ9	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.04	2026-09-23 12:12:44.04
d8e5460f-6f5f-4e63-8bc1-2ac810515f34	355493d7-eef0-4be7-ace5-95743c05765b	612310040	ADITYA	SANTOSH	DOLAS	Male	\N	\N	enc:v1:7V4dpfLDwb+6ajM3TB+1r9edNIuu1HGKP39WoY8LHwUk6+i/imY=	enc:v1:Uh7f38O6WRvgO1soQV+3udHSQ8NdfL17YoWZMAj65OjlKGXXAvuBoMEnEnyKk4rvzRMI2l5y3RgO	enc:v1:6IHGfutCiarRDiokI+Tln8In5XgC1N21u2OwaZiumJULLHFdV5t1sZc7f7Ltwfiq4+8JBjeBJcMlHWihZ8ai6P0Ee8RVz6VdkrsrgQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.26	2026-09-23 12:12:44.26
e4f52ab6-11df-41a2-8701-cc359a55dd77	51ec3ce7-6f04-49d0-b5eb-ee6a5a3b670c	612310041	PARTH	PRAFULLA	DOSHI	Male	\N	\N	enc:v1:MddgMMyt/aDMTt+o2ZNOQoVj7iGmSQ/tORhvYTppqVfcjhPJ3Go=	enc:v1:qnaAYclpct9ALbOV3bGjEFnfetA4lfNl/yYQci1S2qN91b0s/4Zrxsv/mwCigdtCMINB0SaPWjqd	enc:v1:L8bdXlDmEaGsBP9vAS7R90Pm2YsvTRCs7MVw1Cj01UqkBrpjUY4fHNCIiSvpu6ROPWKFKfkSfj90fHbXXq5lh4Yv9QhF0UmDrFNI8Sf6klCYtEU8dhgHBClOuaYo8LHsUVd1UXkhyi0=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.332	2026-09-23 12:12:44.332
f5ff7749-7922-41d3-9864-38371e2c8106	a613215d-66ff-4ad1-91ab-936f38d7a045	612310044	KOUSHAL	KAILAS	GAIKWAD	Male	\N	\N	enc:v1:SM5uMyoilB8HrFnfx+NhlOU3F/py4gDJ9ylzdLFsXtXbWAejBWA=	enc:v1:YEJh4QiP4ZD52qEUECusiashKA/5e7IndrRlINZtPTVKrIoJqnBdhe3ihuMJ5I1j8b0yBy6VEhT0xqs=	enc:v1:ubf+CJ4nfPoYHZNaoC+FuvkfP3TQVCjBCfb3a1DpTu42aQqNUyO5GN1stNU8gLjzT71SA0CoiBscHcjkL+Boe2U29o5oZQR+OMNWsDMugXID7XGdh/5JKvcC+56GoiAkxvlJzMKTyxkJ7MQ=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.554	2026-09-23 12:12:44.554
399cb144-66e7-40d3-bba8-37cef473dd2b	f1916fe5-27a0-4765-a5b6-6e5edf14e00d	612310048	MANAS	MAHENDRA	GHADGE	Male	\N	\N	enc:v1:PKpfDIn7WvACffdWELBzUJlNJXLD5FZu/lstV0eadWarx+vMupI=	enc:v1:DQUxH127FRpYThGoMykct22OrzM1b5arvPaKymN2T/rlqSVJ5q5a1B96Swrw8sLp/SW+Tp5ZG5udqA==	enc:v1:ntJgIy5rtqWxRIFHtucsLdexS5Ti0ZEHmPvQmoEGxx0wBatj7KMTrOib8/aE/5dgSWAYXqFLC0i7w01EiS5RmpeFxQLI+5TEqUBY/FxnWMTf/IxZMnIYKTo=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:44.849	2026-09-23 12:12:44.849
ee53ffda-61ed-4892-bc1e-7399a38fdc42	c4f3c15c-8f93-4a58-8f7c-5b9fc3a4846e	612310052	MOKSHANK	RAGHAVENDRA	GORWADE	Male	\N	\N	enc:v1:MYBo0PGfkjCsgEVk3YrQpeB3S9/+XrY59vtR1GoA1fBumFAWeyg=	enc:v1:bsdxFsC+UhHfLJusomKVNBN8bIUKMTEKfg8yjn+3x0m9ze6WmC+SgiB9B8PUNQI/SR+vl4E+fXta6nw=	enc:v1:iF4Kt24cvsk82+PLaLgOC77AN7esiLetkenAzglBKL82UsTJNiyFzfbv880Vds8yCaM5mjZ5cxN6G0lw9ujFxgt1KFWj	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.136	2026-09-23 12:12:45.136
ddf7a9ee-977f-445b-a8c1-51a8d4525022	33ae24e8-72de-4069-8f32-47eee59396a3	612310054	ADITYA	SAMEER	GUNE	Male	\N	\N	enc:v1:FU8wUQaZX8eIa0Mg6biuFZkIKTqc7E4Wla4lX02qQ3urbAwvtGY=	enc:v1:vbdBAxT8oRqkl5M426A0kjOaGOyDR3394syJZmqc7mw2/2HyQZEluk5mZQaeDvajFcYxxkQRw+k=	enc:v1:+b4zU7KVoTae4pAgDMPHDssi6E2RqRU/XI8hj3dGpdATBdiiK1xJ85Cs0jNzUgI2Y4rYrF9yJlw/dIZRFn+o8YlH3ZVo3qGyF+CU0mTEleT5W6KMfwBt+uSM4xNw/hKYePPdnQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.301	2026-09-23 12:12:45.301
93f9200a-5ab4-4be6-aea3-d263fe843cfd	9dd053f4-c3e6-4899-a045-e2b4e61e9447	612310058	VEDANT	SANJAY	HANKARE	Male	\N	\N	enc:v1:UwQSNWbesY805M8JacH2rADIr+4Ri+9WosiLAzun3QbaqdEqPAk=	enc:v1:ZCjL26VvXN7+BaytDRRHWRssaAIOOlOB63TM2pavv2qyX9RvLQAaeoTRdv1bKUQhZHtTOPxxK1E7woY=	enc:v1:tNlmj9dYvVPndBlgGTRhj91gkLF5/Ce1F/ujp8F+LqNkyU7SfeUSy06h28AfBjuATe4B3eGgcL1Bw90ai1m/Tb3NtNqH+vGjWqb98VdrDSDI641io3eYN5B8Ns8YoFYKPk7wq5tQz3MK3aO1HX8Mux3DL4Zg	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.588	2026-09-23 12:12:45.588
6c1797ee-1e91-41a0-8cd3-0cb6c8fda5cc	6c9148db-2ff4-4a98-bfb4-c2904c2709cd	612310145	HARSH	SANJAY	SALUNKHE	Male	\N	\N	enc:v1:i5PPx+7d2K8fcYIijjYLvII4hAybtiR4XbjIbvFPAKPtigJQxwM=	enc:v1:vAJwEiqrJxUxmfaPdgTD/X8/kEcfCVfcIrE8DnLK7B4s+YEdxuXVBerPNhYNXB1wVDjASf2XJzJunZpS	enc:v1:8r06Rf4OU27RaTnEJ8hIAEv/1YS0GMY2HkrXENgOcNvlgQeOnAY3iYcRN3p4TKsNLv687UO6Iy1DMUqfXcYEnieO/ELLOVwvwNKnpGA=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.145	2026-09-23 12:12:52.145
e8d9b9ec-8c8d-4683-aa14-2f67d0692dec	0287a12b-0fc4-46cc-9a80-7347850c92f5	612310060	MAHENDRA	PAWAR	HARISH	Male	\N	\N	enc:v1:hTjBHGQePpP51Uxt+M4fy4Hzjyb9HXU8XC7n1gXUZ/XA9S1jRMs=	enc:v1:xLDs0WYVavgX819ozydEDOPKl41a2DFKIgUpjB36VAxqCtD6WTx+fGLG91qK5+arnnZxGp65G0lZbw==	enc:v1:R41ZU2aJi69qjmYeZxzh/QZu2Ijtxqrf3eWp72Aspkg3YoIYweeXstkg7vG76HItPlsOKw7NCRZjsxEUw8munNMLeBD19meoLRwH3IKVH7a0k9FlHQFCTpbrjWKct92vPo0L+HFmTow=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.732	2026-09-23 12:12:45.732
d391557d-25a5-44aa-805c-af906ffc56f8	34b7dff0-a792-407e-8e4b-6e51a277876c	612310061	SUBHASH	CHOTHE	HIMANISH	Male	\N	\N	enc:v1:5/mkmusfVL4Jf3taeuZaxgoWREmUjCLNeQgH/wczrA4bo8r2I7I=	enc:v1:Sv180bAxrij6gbyTHlbR6K1crky3dk9y6e+iQjw9BAN+sYLdEtKNMCRsNcRQpohl74WSmIKx7Wur96Vk	enc:v1:aSJJUnve6/cEe9WGkYrMQ8LlOH+Oais/XgIWeAvEqrRcbWpN3/aJGfhrfk96k5YIof5tGE7ruVBFmel1NSCCMVoBBye757uYu8MxTQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:45.805	2026-09-23 12:12:45.805
a72b49a7-4092-45e3-8ab4-6b699141fb25	a0c34b8d-0053-4084-9d11-663c59163dc6	612310064	HEET	NILESH	JAIN	Male	\N	\N	enc:v1:u2hZmVg/LgAWTlzls8cRtesz6KoK3/8bUqTZVk36IgafnJGNdjg=	enc:v1:eXCAGiddOQnpPwe2C2txsmPGDOBPBZZ2tQ3KlHmxpS7jR+BVpGM5rDuBwFKaoZsTGNu1EE/qf7s=	enc:v1:aoo+yRSGUIhvCu7pibbqAyJJkBX/Wz+c+faz+Sr3oUfdnV3WMQh4pPjUXBbICinjWSZpKll/SuaoMQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.021	2026-09-23 12:12:46.021
6336c8f1-e776-446e-ab72-ad9ad4dfb01c	222d9a36-f839-493c-9ea3-195a33dbcf6d	612310067	VISHWAMBHAR	LAXMIKANT	JOSHI	Male	\N	\N	enc:v1:oxl10qr7mc8gpZ9MEsQxsX6AAVsvlUfWIMGL/m1nxqp6PzE8oc4=	enc:v1:xyWp9Wom1HLPFSKWF2w4uVaUFqfU9y3cv9E3pIU+O6C/9UJ4+ii6XwhMsLBPsDTFDRH/7CvbF1GW	enc:v1:r0SliIzfuMBSmCguwxM4Mp8SIHJd8JCHsEKbZmpCBsvH0iG5KGwnGcEJVXHVGLeHQD7iX1Z4uY4z4qAHzvHmnsUJgJXOxFZzF74S5CbH	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.24	2026-09-23 12:12:46.24
3511e6a1-2acf-49cf-a861-bb901269010d	9ab4f9e5-07b7-4ed1-87df-d6c98ac306be	612310070	ANUJ	MANOJRAO	KALBENDE	Male	\N	\N	enc:v1:h7n6p9q1aoXNdBafrWZsPJmOgO3DVsrurV5RSDL6Ss1VNOH5d+M=	enc:v1:LK2g4z9kHkAniuJVYRd+4txvqH5d/gdkqKHcOPVKemyOSEGbT7SfrA5TgphSjQJU8hzLLm5q9ioGIPUh	enc:v1:WKQ2sSrn0Ja3z0Dl+JeCynRrK5pheAcH/s4AnC9YY5/Gscbo3yAN/1GbzR22XUCYt5d2dpYWO2kN+O6p18CxT9DlcZxEsACVN2kDkGRV3Ztm7m1EtY6ltuXBJsvFCpijrRotWscY8XnMvlHm	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.454	2026-09-23 12:12:46.454
94b33f32-4420-444d-a149-822ef0386501	d7efd479-7f65-4881-936b-04d039286d4f	612310075	AARYA	DEEPAK	KARVE	Male	\N	\N	enc:v1:niqCHbgbP0NcH14mnzXRc597+YpRFXkWPGf/KCmEBjiMpywfrRw=	enc:v1:2TlTkVqNHmVaSvjgc6gzTnlSRq5W80/r4fwTwIpVG8EipUZ251EJSTrWo5MfGVE9j92TODRM8XzQ	enc:v1:Hu78+sG+9Mq4YBP4Dndn6zQBxlliYYLSkwJ0yU0QMQ3bTe2hLEYwmJqCGv2BJoBfCJzsFJiiDodAFZxQ1S+8ZfRCVvy2Bg19ssC8oUADRPi/um3PCmih0Q4h/PqgJByw9KrMhFBywoz9NP5Xwojdd3O+ozhJKBPz+/0=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:46.827	2026-09-23 12:12:46.827
4e42a953-b1b9-4f7a-8ad2-49002e1c8fb4	7bd57d9b-ad9a-4457-8135-cf59df11c60d	612310078	AKSHARA	VIKRANT	KHAIRE	Female	\N	\N	enc:v1:ii2Qm/oq3Z2K2Xh82CKusPUZCZP/lIJG7GESr1un1DNoLmYUl6k=	enc:v1:sK7vf2/pFcu8JgEbFDPla5x8sC2ATYJAjzhhjDvau7kVl3qogKaraotGyg2ZHmg8CpTPCEfMP26JPQ==	enc:v1:fbVY/4SIR/vBHFbWKBjX4+/j3WhNY/StRl0VfSmccGmfFQ6wlRCYy3HmV/khvvn1B/fUTvlPQfU6aa+DHKLxD9ybupXMrjIVw7Fwg82DLtCZ42S+l9tHNyDmIAAop+8fhZnjhM4cD5K3cSrW	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.084	2026-09-23 12:12:47.084
17670277-179e-4eb6-a056-a5ebd038ef5f	6f067233-6858-4589-92f8-e9f5d94c99fe	612310080	OM	RAJENDRA	KHANDAGALE	Male	\N	\N	enc:v1:Q0uUx8m9h1a3L8+U7taX7Nn0n4eGDS333cv0i3PMQVqGif/fnFg=	enc:v1:jmPhHh58nvjnZRzrt2o5p6k+AS2mgtFSUA0TMlHlOMPXLV6goyKuhiqquo88LjGhEuVb1sw69IqhjwHQwvc=	enc:v1:N9j7umviinX2hUlbysTZ+ShmRbHbdARiMdnBTVbUo/AI+ogtheeBngoCtRV0UVvmCDpLSOBtWIztFMOBHEYRh8yf7iLbAU2gMmY3/BQAQ5D9T4BhfyWPFQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.237	2026-09-23 12:12:47.237
eb101535-eace-4a9d-996a-6e41635da994	5c20dbb1-f77e-400a-b6c5-b3247d5b9e96	612310082	YASHWANT	BHARAT	KHANDARE	Male	\N	\N	enc:v1:3oufsIr3xnf0GjKRXNpqWhjkCC029ouzHbRXkAUAi1U/3jtPbyQ=	enc:v1:t2I8jS10nT63t6CCVxBOKnD7w+wKI06UXge99eujBu1Pn+520xjfeYVPubJyFFcA9+KZr8u4LP1DuHtc	enc:v1:YN0G+GhvQr9nxhBffi7TkjNCpJLSgguBlMRqFdzJZGUFThUfZQc6jbKIGZUWSiPJslcAa8pu6q93Ao1nNs2XH1Bh8RlhVH9l/S4mgqGTvHJnp4n5T85xCiCp5ipZUTkfOmc=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.378	2026-09-23 12:12:47.378
12212259-7c6c-4c8e-9571-c66fe46891f1	52a51832-454c-4a74-acfe-77b714d74d54	612310086	SUHANI	ASHISH	KOLHATKAR	Female	\N	\N	enc:v1:eJFJI/X7Ai9dPwOFy3RHuxdVYWBOovJTHNoHWCdDSXT7BEhhYQ8=	enc:v1:HZt7tI/uQp73iX3ph0kNIr4AZ5KPRqGKPzRuAv7ayg9IobsJ3Vt25v0BIe0dCSNMxJU2pZFP6zv7sKIs0Q==	enc:v1:tQmcveKz2dC09seNZXS/YLbs8SvJqQJY+ME9OvzJsnyKgSqRGeRMSevgauj/2gdcmr5nh8bD46uranypuSu07Y5skL16Tht6tgQZDA8JN8usGHNA85PO9kNo	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.679	2026-09-23 12:12:47.679
e7f1cacb-a331-4194-b7d2-66a5b73f5b0d	04c4bf1b-12e0-4f71-b5fd-d51fad0945c7	612310089	VRINDA	SANTOSH	KULKARNI	Female	\N	\N	enc:v1:WFJ7rqH++3F1sTXbfAY8ljk4uqqNsLccZ21zSdi15K5U+k3modY=	enc:v1:dCQiORvZd1U/YkTee1gXBq81RWDcTgEF5tzSxjAlqjGCUhxA5RPB7C/NSy7gtYjepXy7MUfQXWPe4exK	enc:v1:Iah3qKJLJ1pt7/LYmtzxIZWxzhFa83D4n3HU5TV0iC1EIiMatvVAVPcqKZRqu8uXnEVw+9UDkKDDkfzat/PNC45Hoikv3o6hUto9gw==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:47.901	2026-09-23 12:12:47.901
0b76b4fc-db58-4e41-a6d0-fe3c8a189d33	85d2fd14-c5b4-4427-ae04-0130ecdc42aa	612310093	SAMIKSHA	SANDIP	MAGAR	Female	\N	\N	enc:v1:7ml5Ba8LP7c6nGG/2MOzzDbyveh6V9hYaN/2ylnaPhDjNp+5+04=	enc:v1:ih4C9F2Vy5XsQaHrdus+1oZ2VgbJpI7Au7VnMJUOTXqqfBWaP5EX4KCk0qPh6zGJyl/3IV30L07f	enc:v1:g1ueuhto6rx5J6S4JGVfcQ4kQCL88YRAfxAjfco6Gim1Mlt6EtuvkkdljF78CLeARq8+pEfhCVA5LknGG8Cb/l1Aqir01CwaWn0hIaKMyT7pHGgbnFleDqIHq+OtZpyo/kiRM6RAbA==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:48.189	2026-09-23 12:12:48.189
b5a69dd5-0b04-4991-a7d1-7ee3db6718e2	435be5f1-25dc-48d2-b2c1-76ca6cfd0459	612310097	SAQIB	KHAWAR SURI	MOHAMMAD	Male	\N	\N	enc:v1:1vY3ePbnNLbxHsDJPxpw3AxYsNPwrA8ewxyggzj/8YHe1TiJpuA=	enc:v1:XiJiX4+CG2h77cgvf9/37+85F4+B408ho92VPpsNC4NcPG3LcbM9sUvcrFJwe3V9ZUryOB4QJvRUnid34w==	enc:v1:oz9wlin60cu6yiv5krC6dfM+BwHrb9Suw63DmwuLitqCA3b1OPvlp0sPWYORsnvCmhr9Nk1anrggzy1dPEZU7v0B+OradvPf2XZadd5a6N4DRShN40Lx	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	96382769-a79c-48cb-9fa8-a4e1ffc108d7	2026-09-23 12:12:48.477	2026-09-23 12:12:48.477
3d65619a-b393-4478-9908-8acc26dec19a	21d31cdf-c6e9-49d4-b261-0323376672a7	612310100	HRISHIKESH	PRASHANT	MUJUMDAR	Male	\N	\N	enc:v1:Ha50l9Mzd0cicHguRaTYNPdRvgfxATIqOjw2HOiexE8K4vZxyyQ=	enc:v1:pnGQV9JdSgchsNL21oyUTjICq1KdTCnlBHSPs8yTx0OQ0fDtxge8iUf4zJPVmch5aLmH3N7wkAoiuYtr	enc:v1:bdI1j5cpezrpTtZdZndOuCHNzcBzlxxcqsmB38uwIzd403+7CpW8VFBN/Ztk/CcDc7/6eOEs/2trwbs3w/oUO44=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:48.689	2026-09-23 12:12:48.689
5446ae36-1a2b-43f3-898a-73aca42654db	10f9bbef-07b5-4ebe-bc37-b0d181acbbd2	612310102	ARNAV	PRASAD	MUNDLE	Male	\N	\N	enc:v1:MSLMl2ytzEf3sbaFy9z3dhgnFx0YSxhSpSMa2HxPKGS9hev2X/U=	enc:v1:atfoHCk5AjkCLRC/pss8LS9iKjkQkoGkMtClkG3bWHzhtQtYbPKRXdpxRdlG2zM6iFT/4j/MMPMQhg==	enc:v1:tY9KXF97VSJBl1G2HPcwHjHZIE32EhKZrM2AA5Z+24+50QUGUImViX4QMRL6OOlwYtGGwjCn8nY2tZo4vh3+0q42Hg7wpGIqE59tDZN/kh0YFIe4aOiuZDvVCp72jiDg	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:48.833	2026-09-23 12:12:48.833
f9a28870-1891-43fe-bc54-eb6070b99541	991dc0f9-b09e-4eb4-b7bb-0c36e991de7d	612310106	ADARSH	SHIVAJI	NALAWADE	Male	\N	\N	enc:v1:mCCVi0csth7wHBwBHAfCQR6koy7Wh8prDqD4fuGgNLUupRQznMw=	enc:v1:Yyy5YtUKjMlMbeVz8XEe1Pw4PEVUXqZSOgp8vaYy70hZG4VzL/byp5gFNPfwS85KTV4pb+vamSj0Xbu6	enc:v1:Ptx5WJStA1GGWkNOlSI91iBHSjxUtcfLGmXfs5awXZIimYGYJi79/2BPz9yFo7ccDkE6oREhr1RaBOJsFFw6wgaOuxh61TDCTid1JSo=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.124	2026-09-23 12:12:49.124
73c23456-fb5c-471d-a23d-b5b0d1ae114b	ece9cdaf-337a-48d2-9b2f-9f76f57cd654	612310109	AKHILESH	ROHIT	NERLEKAR	Male	\N	\N	enc:v1:dukydUb9oCWPrqd/lWuoKmqDQwrVLdZLgsgDEIMKpBEmSmxESlk=	enc:v1:1V6EBq5c6uBmGwdDBygZNxgx2iDfWOW+0ctoR7pUQ8QOqxaURBweEJmbEmuPzTvtczfZGtn4944wIMRb	enc:v1:xQLYTPytRkE5bTNsq0D0mh6xVDyM5ThO8xd+Z0RW4aQ2ekDujHSl8kyUnIeFW000Sd1ysxr/oeP7qZw6EiaRB7sLFHuXnhw8JcxiC9jXLcxbYWv4o4OWXRqe7TMYRuZyGus7OfLugf4+v7Q=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.495	2026-09-23 12:12:49.495
8f67ddc1-c98a-4f76-8bba-1a95bd9cb5ce	73dc3a17-72be-43d8-912d-c93f2443cf1d	612310112	ANJALI	SANTOSH	PANDEY	Female	\N	\N	enc:v1:p4jiW/NzacRz4g75Zhnlm0Gd8HH2KLzBZuZOvrRw1I2s/JaOc4A=	enc:v1:QLut/vKr+UxjlmwtB9oAUkLMQveL74Y8RYrmVWV9L+wieW7dpX86e12aOa/MQ7Zcv8OGgwIA64dzFg==	enc:v1:o2nIFWt0tJ3tzjZ/jPAxrGJgfWPit5/JkCaT+YqVNG/F11op+T8I2ad6Bfe/ejvGLkPtqzy8h3HTrUNB58OfkUPs53t6YM67bn2XfEo392bisxU5Dg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:49.71	2026-09-23 12:12:49.71
eec43c39-215d-41cd-854b-9a3e1f39af70	0e49b3e1-64df-449f-a091-638160b12c1a	612310116	SANKALP	SUNIL	PATANKAR	Male	\N	\N	enc:v1:mFSvMNsrhfWV//NqWb0kVfC1gyp0KMGhKU7GplYZ44KO47F4/nc=	enc:v1:ezBlzNUEMvPw2KmNIylPcuPOW1+31opL/JDoQEOq9n6RDSyzjgYEjTtKNvT2aYb7GjHNcHJynk6S9BaT	enc:v1:vAXgjFMhkEgA3xIuYMlGCN30VNrEc3kFnmii8z5B5tvjzDVPbs/X3E/1CB51WY9r/WZG8t/Y	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.023	2026-09-23 12:12:50.023
2e95da19-0c88-4409-9f74-053fb5a42c81	41de3132-e9c7-49bb-b206-c9f9c41bfa85	612310120	KEDAR	SHIRISH	PATIL	Male	\N	\N	enc:v1:E7B9TVWnO8/EUC/kFY41rQlq71qRKhJWyq0afaPOSTpe8J02vx4=	enc:v1:LMnCHX60EXc5AKAp2twxV6P0TAMZ1dH3Pd90rqA3BfozKSQwoWkqW948g5gjVbdzCx3kHoUNIk79	enc:v1:jZf7I8jQG6oWTzcPBNADwicTmwURF1GSYhgHYvGAuaUvAxMqM6h/pObWAxm3MWexM100YFO5FwVQpbR7ah1A39sprORKpM1akI3z	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.305	2026-09-23 12:12:50.305
17a5893f-d649-4811-a94b-a1d69c6f120b	b3f4f06c-2c29-4878-8b73-705ead4a6df9	612310121	MOHIT	HEMKANT	PATIL	Male	\N	\N	enc:v1:/fdIDfkcSK3BBVkxM/tOQhFLvLFppLt3kTCs+LSTf3v9G43CBf4=	enc:v1:PF+fFnF+VmYk3Gh8dpzmwtaFB/bIxmAB4XXAmkrI061z1aX2W2ivTnoDbC+fwmdtFa6qkjVe2Ko3	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.375	2026-09-23 12:12:50.375
c0b50696-ddac-498c-8aee-a8f1cc9639b4	cfdb157c-4def-4092-af32-c7cc9682fb53	612310124	PRATIK	HINDURAO	PATIL	Male	\N	\N	enc:v1:kRjyTR10v6gLdNnDQvp8psBcmqO3UABEc9nSjrflIZ0UXnINqV8=	enc:v1:iy6CDYcGBm3/YuVimXesBWu9EzxgIT5xCxS8r+SJ1V3YXT+qWLNnsRlDDw0UcJRmRoNYeq2yi3oJ	enc:v1:YHd8SQ7sPknQJdgxlMSzjSyVqktHapkQB84NJX6EHMm/OO9imIJhDWSyAzMiSV1zwEObds4oisG/liI8gmnwn29aYdKe+aWsk/rZ	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.601	2026-09-23 12:12:50.601
a9ba4c5f-397f-44d6-b96e-1d3ac2c04d9c	22ad6f34-7a57-4275-95d3-bb2a5434a444	612310127	SPANDAN	MANOJ	PATIL	Male	\N	\N	enc:v1:EPxiyU6GcBWqgZxr+yqUqSCVoJwVx8ict5Z0njYy7zXQje3iiJs=	enc:v1:kwqv8pHm6bvrT1nFcDz73E5QaVTYLVGatuc2J2Xet0kIJhuvIuCElZVGS0ptQQ/TNnp8VoSBce2O	enc:v1:wJMZd3faeXsyRwUOJ03Oto1C7UQTctlUOUF0DRDXbdAuP8D+cfS95UnsTY1zXQ0e0a+FsoqwazCZq7W7FmYyMO240bozymq7V0iK+8AGuncMvQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:50.815	2026-09-23 12:12:50.815
711414bf-bba4-4536-8bf1-96318e51488e	264b655f-11cd-431b-acb0-2c69758f4a62	612310133	SANJAY	SALUNKHE	PREYANSHU	Male	\N	\N	enc:v1:5GvaT2LlmGIXFANXP8xDX8KNAu3qghVLDcE/u7LwcSC6FDRMacU=	enc:v1:ow+laj0uUW3NyUknNz1WaE09IVxp5Ilw+ctbKh467YYJgsSeE7Nk9LZaB0CONE63U5XMgkoIH1hBtO24Kg==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.285	2026-09-23 12:12:51.285
827db765-163a-4aa1-93b0-aa2a80695c98	a80dfe35-9022-43e0-9bd1-76cef86f0144	612310135	SIDDHARTH	AJAY	PUNDALE	Male	\N	\N	enc:v1:wF6yjVyhaCnla5tkPGj/V+dIZwpefiyfRsE6Wq28H4YRYAzzWqk=	enc:v1:JtrhClzI7Teo3c2zTbjwY1coEPM2J5SkRUBcvRCLPUP3YKfqOmqj/b6q44zhRY8iVulK+rwglyg9mLI=	enc:v1:bv2YAPW1NfgsHThui0x02Bcv7s12ltn4y1vYycVJIaFCZ+IRDQMDbnukpaQD1PNXG1TLcCzrix9B1oDpnM0m1OKGRF4BWluH9Qzyw2y8F8V/UkE2iTGVT3qVyJkOqLgLlQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.433	2026-09-23 12:12:51.433
eb0add5f-0727-4cff-869e-43c21e0d9d42	ff76ed68-10b2-4e1d-880e-ce8b25b64842	612310140	SHUBHAM	NAVIN	RAY	Male	\N	\N	enc:v1:t2Bq28LHPb1GIf16Z+XKiPb8JcUuGw4YZ5f0oCffUmxbvU2pHpg=	enc:v1:IZXxZkFMnZJdCgydgs3DqP55Czo0+9FNN+OAnEmz4cRAp4JYgWSlp3uJZxJu0INxMjIkrQ/VEw==	enc:v1:VPhKGpNKljjzSQCvcr9UM3XPwzyGzd4lW1D+Um95NwFfijHDRMPly1iNGTBVgZxz56guOm/0dhzuokseyVQXt1VP0we3	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.789	2026-09-23 12:12:51.789
416984b7-5cf8-49a0-a5f3-a81b84e8c2a4	a26a52bc-829f-453e-b9f3-0857a954a302	612310141	AMIT	KARMUSE	RITU	Female	\N	\N	enc:v1:qtGsqLlJbynsA1mR5s9Y02Gpuvv1HYNWZXUqX5rxCoQx2vv9RPY=	enc:v1:0beGZrxzn3c6bPPm7DZFZeh5g7EP9JIqvWQ/VopjN3m/pOVfZKWWJH+6E8Ki0hTD7mHcsGSsvyU=	enc:v1:+YHekUJjhf6WQJApp9+rJbx0d8qBJcT4HPOkeRRxtqaccY2zsOK3I48mtuPamjRaV098FyxXGK1yuAod/8Q=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.858	2026-09-23 12:12:51.858
626bb2be-9f11-4dfb-8bed-c4e93612c3ee	a07326b5-0588-4366-8fbd-2dc92205d69f	612310142	DEEPAK	YEOLE	ROMANCH	Male	\N	\N	enc:v1:l2YfxuIJjnOjvOHOtHMk/sUMXF9poX8rzTy3eeOvKi7EHSDR+M8=	enc:v1:BSLz7km68El1s9i87Ycttha2/Y809vWErYbO5Mtw4LOcw6htV5u3X3YmyEDz5f9jbX3OKr4WT+IvxZA=	enc:v1:UiKFNUlchddjmry8C5z6jya0adcMYnVvMBADCwPh1fR0gpNA0kpnduXPq+IEdc8THmPMYTVelWwuK3m1RzDGDRL+5Cg4EV2ixHJCqpE=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:51.929	2026-09-23 12:12:51.929
b9908413-29b2-4927-adff-daebb5b17e9e	8b7a1530-46d3-498a-8572-54d5ede5e294	612310149	DEVANG	VITTHAL	SAPKAL	Male	\N	\N	enc:v1:V9YS8iK9iUl53DMuplk8b4/vElbTShTH9+MKfQKuDpW946EXEic=	enc:v1:tOLjDOMG/moRgOyZftok1nGfOFpLd+6ftndosdXC7a60kmJ8/GiJgVTlcmhSmVP/ZimUcoOWWUDqTw==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.428	2026-09-23 12:12:52.428
dd5b9193-7bc1-4470-a6fc-2b0bf734cbf8	b0a57c3c-9d26-442e-9319-0ab9c988f70f	612310151	SNEHA	GHASIRAM	SAWALKAR	Female	\N	\N	enc:v1:W4wvZdgpO4vnc8x4lw6hbb3+rccvMKjYy9GEc5sCm4M5ir/poT0=	enc:v1:YUqpdxh20kBBjCLFeAe5C5+C7yFvB1Ngx2vG28hCAKpRCpfg7vbKF5upSJqPdt5L6vht46D3TVFMECtX	enc:v1:KL/huvESJ1G6Rlj0DUOLah+HkK8p2EKqTkIaNFfvrL+BoCxMr4v9oMjD7VgweV3E0p2vWJedzWOjaEJN/vIQDhj7Bl57I+02cQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.572	2026-09-23 12:12:52.572
8ceca945-b97f-48ef-826c-f03a61bd02fd	164423fe-d771-4985-af7c-f5316cc6a7d4	612310155	VAIBHAV	DADASAHEB	SHENDAGE	Male	\N	\N	enc:v1:R0OAcvxyiPPa9UDMrLPRvBYwUZSfzRhwfFaqwbL5TTxSUW2ixiI=	enc:v1:lPgjd50kxR9KKgrgh++t5wSOCir9Z/SyeCUAI/t0H5zsiCm1XYRYlUZXTGVxBNvERcDkRSBeMk0=	enc:v1:vrv307+ummOaDRH7H90Y9tTVLMTzDn9HqCTJTH56/tFDvcIcpDr1GOL1wzAgHlCUCDJ7aR0ZpeUH/pNEaMHiQrTYQQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:52.854	2026-09-23 12:12:52.854
72b150ee-643c-4aa5-813b-98376d6a587c	5b6f124a-7eed-4dc6-8baf-c4875a917521	612310158	DHANASHRI	ASHOK	SHINDE	Female	\N	\N	enc:v1:0AkzeL3LBygYNMO6OGSKfQoJ+3nqgYtSvpzhvSui9l9ihckAZdM=	enc:v1:3StTWzTNHfscL7GCmx9bay6BpoEuh7EhG/BRJ9ng44VXg5W2gWncLSjll9XRa0jz2+BzPvbJqcnoWA==	enc:v1:AI8As2Ldwk7wNEwn9P1ppSUKABkR2q3uxxXXPcwXOWXZi951OKX2taC2DIRdEBDJY8Re7EVmrwN7pEAg1MSx7L06j//s6Ysww1Asp/ERtQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.072	2026-09-23 12:12:53.072
62ce044e-2115-42d1-baa8-5ee30f604642	53d6a6b8-8276-4c12-93ac-ddd988499c19	612310161	SHISHIR	SANTOSH	SHIRAGAVE	Male	\N	\N	enc:v1:qolQep5wpgF//P/d6BPaqreLNb9/qMlwANV9rNfiEnaXChad61g=	enc:v1:b8my5DK7RyBBWg3DlMYBKoJbiH3ndvcgSyqsOFRRGjA1kxQAdW8c30BE0Z8c3rG6KRZwjbHQcC9yniPbtQ==	enc:v1:u8N0g79a1AHGg4xQoeGm308q+gyynKuK8mueyOIeuhZXFma8snAHQsAa57OCLZZ4mGqlXWF3Y3Xd2WVfj2CkJm1q3h5cC6CGRfvG2t3EVcu1M8Y1o/r0RP5fZWM1xGTVUx2gPQ==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.292	2026-09-23 12:12:53.292
388c720c-89fa-42f1-bd5c-c6057edf07ba	db3d8cd0-9237-4051-9a19-891828d99958	612310162	SATISH	SABADE	SHREERAM	Male	\N	\N	enc:v1:1k/flQmtKeN1zyA6jgZHDuJGFBhfuFNqorQNzet4Bl1NLeKsSS8=	enc:v1:tndNVYvCc45nXtL7cQH0oBI4GsmKRrKv+4o2XQ5YZGpFhUZV44vJFHDxU5PWk8V0ZusRW/gYZxQWyiav	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.366	2026-09-23 12:12:53.366
bf613eb9-cc46-430a-ae3b-bcbf42deb788	7594631e-0961-40ac-bb40-ecef0e372045	612310163	SAMEER	JOSHI	SHREYA	Female	\N	\N	enc:v1:uIPrl6wXRZknubSuvvHmAcDlzMszkK7wL+E9OrJldV1gBngbzKk=	enc:v1:6h7I13LCR9NzkUiHTwjtf+3epTqKQKov9kCl5g7TMeBDJJnvFtGCB7lpFE1JWDhaND2pwU0bvGQy8w==	enc:v1:br1mrUfT1hE4ovkB9GY9Jhs+JHTCElwI5LaBQaSVW9PxW/o4f+Lh0GowxXr84Dt6+KgtiYkt6bFJUO/M5ODyxG4oO88HWlcjq6QUPzkIscfVQdISU4BPt1Ds5BQ5YRgrnbWs2gKDZ0QiU/Ng0g==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.439	2026-09-23 12:12:53.439
e9cb4aee-6408-4303-ad60-80ac8460f493	0d1ed003-ca2a-4915-bdf1-8c067dbf2321	612310167	DAS	\N	SOUMIT	Male	\N	\N	enc:v1:nK9pg0o38CLSHhRhJfgz7fl7R/MRTiwqhn4MZeq/58WZQI6vWhc=	enc:v1:LKkwIGyxuGHYXDvD9SmEccsRLLG8PVSjOzoEEp91RKYvaOfpEPV/aqZVbr6s4nDtBwc80z+XqKT6	enc:v1:xFUdgdWz9CsFeI+3b4aUczW/pAzy4MD7J/4ycFSmy3l9PYm7UgBEb2xCQQTUIV6vH2AmjQhh9ei5TA8NSnqSzWwfwoGHZA0N4xRduVF3UhB3uGlrROQY4q22Eg==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:53.722	2026-09-23 12:12:53.722
fa31ed0d-2c3f-47f5-8000-c71f02a701c8	c0c47e6d-3804-4a14-b6eb-3a8b886547d8	612310171	RAMAKANT	SANJAY	THAKARE	Male	\N	\N	enc:v1:dt9g72eAMoDtFoZdasFWCakhcwnn8hMYUWhtxC0vcXGJtQ7d2sc=	enc:v1:KLWWhuFkR2M//RzOjebQqlXsiaKKje/iyYnWuCNUpYYrGghrTtiFe6WeSNwWaDidsa3nGX14qzY+nuY=	enc:v1:4WQ+DJojflmR+V8maksJf4+gSNZsh174OacfMr3UFhipb/oX0M7uuUoL0iJzKlnSQpsEKJQlSyoeF8uOWNT4ueGpgmJC+qh0/gt6c3PzqUTcquQblSMMHdKqjyA=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.007	2026-09-23 12:12:54.007
6f63271b-1893-495d-89b5-52bda49bd7c4	277c4e86-1364-407c-be87-985a882b24b6	612310175	GANESH	JOSHI	VED	Male	\N	\N	enc:v1:0NGP94rtNmFeHYIwNFUpQDTBZG65MuedqJk050btFKePIKp/ST0=	enc:v1:ASZKIeE25VZb9ZsGNXTAzJr+7u+O36AOWxoVMsrF3+BKLbUyhdv4h2MC0zPv5Ly2Iu9azl6Viw==	enc:v1:h8dzGl0HgzJ79NbAp4T4ETnxABhiv6/gTxVWo1DWwudy6J56zc+DEnmtenEuvHZZf9X+GQEAd8oGMrUJe76g+W84oAHp3Ce6axnsxUtMHhQMdO/H8SRywxiZObajp6Q0nXu1C5CsFqYojTHf6oIfXLbg9oLxwVs8wTmtUos6Uw==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.293	2026-09-23 12:12:54.293
2f9c880b-3392-4c0d-be87-fed8498cf24c	7ec788af-8f51-4e15-a8b4-575ebad660ba	612310180	SAHIL	NANDKUMAR	WATHARKAR	Male	\N	\N	enc:v1:MYI6o6HIS6Kq+vDn9qoRW7MhjbU1Db+XwJFkCAlvNz1T0f0+i+8=	enc:v1:yDTPRj6Pa2efE/3ZHbwfxgoO9IKgUBYIetfq2xjbZlW66izZoUfK0EUGItSHQJ1IFWs1qkhxrpNEGo38iw==	enc:v1:wqSV6dpQr3dewtMXOIeVl26hGAEHg2aCcj96hsP6rvk0PlXqjp4vQOEmif+h6AddXG5yyFfnvXa/rKADHTsvtld9ZbKzxN7BxoTm+kQHuw==	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.656	2026-09-23 12:12:54.656
b2310d65-9ec6-4337-8dc3-4348a7b8236a	333397e8-ea23-4849-b6cd-fbcc7c7fae0f	612310183	GORAKSHANATH	SALKE	YASH	Male	\N	\N	enc:v1:HAoylZAHBrhgGERCL5J0qAGvURmw8rC4FHksT7tUm9bVKPTzKEU=	enc:v1:Zs7v1ddDCUkV3Qf67ijyFhWjA5IJJgSdlZexCt+xgU4/1rLWUhQ12CVtlkw61dad6c+odzHNZHc=	enc:v1:8gf5tGze6PwTjc5KZ+m+fizg5JFZ2eUTbYlNTAnuP5WRH6PKnhyKhNn8qRQD2oyamhUuoZdXb5sLFAHjCdYZMCdX6AsIciEdZPliZcx/cmyG	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.869	2026-09-23 12:12:54.869
2361f3c7-7359-4783-b83c-1aff40d1ed95	dba974d1-4e12-439f-b0a5-c2b9fb3d1e13	612310184	VEDANT	SANJAY	YELANE	Male	\N	\N	enc:v1:3rNG6CQrGPp9FlgOVaT30OJ0wgwLecC51nPnoUDMnemQzBUoyBU=	enc:v1:6Y8+a0mbgZmYSU7M8DbZNQVc38OcXq4psnuChm0DYYLg8VMXcdE+MUu+vM1PdMJRf0vvsSP7911MZQ==	enc:v1:O8Omjwqxssf0Ny+ipvLw2IoBckCcQ957pI+D4Xfj9Ml/iBXPakZLsqaM1L/R5VSzXbHO3eL5M5dudrydgSrvbNPMy7OTRjgXtbo=	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2023-2024	Final Year	Div II	7	Regular	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:54.94	2026-09-23 12:12:54.94
6cb52cf4-b896-4059-9c8b-d15b6da6e8b5	8588c9bb-20aa-4aa5-bbd3-d8a4ddbb8401	642410001	AKSHAT	ASHOK	AGRAWAL	Male	\N	\N	enc:v1:F18fPkAzqVnBUjvuG6aICXpP9TIEuKFyExU7dlrCjzL8z0n9etk=	enc:v1:HIS/DQR6afQPenWTE8/p++n4/+j9TaCVXQnEsIdafG6azUpiSz4CUKnAD9V2+3mR4yIIVoC0UvlTGLA=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.241	2026-09-23 12:12:55.241
0c375e2f-ce1a-433b-b62d-e6dac874811b	9eb22173-2177-43db-b066-4391eb2562c6	642410005	SANSKRUTI	KIRAN	BORUDE	Female	\N	\N	enc:v1:7HQnzb11hDxsEmwz7o5/la6Yq3oCS0u3qenEOGFY0MUpVxvWm4o=	enc:v1:e9w4z91cclj05cAz1qnnLiISCl1OXDS4Xq8l+aarEyj2FEDqoZ+qFu5lhoePLpQkkImIyUZqC0tXzQ==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.581	2026-09-23 12:12:55.581
cd0aaddd-c83b-4f5a-a009-5e043aceacba	1f416e23-15d2-4f8d-8631-f07d1e7e8735	642410010	VAISHNAVI	MADHUKAR	GAIKWAD	Female	\N	\N	enc:v1:SUMEAwqiKpHycCwjftzqk9NqkWEdeUpUvTHasqh9fzE95Eh1RsA=	enc:v1:h/E9nfAPq2PfSsTM2+OfTrPiPccXi3cyYz/2WCX/p81wbrOokmttbuYMtFoFg3AF2V0l7XFWywZwHuk=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:55.94	2026-09-23 12:12:55.94
464110d6-2b60-458c-848a-205f35b52dec	6999def5-4b92-4163-ac53-242a302e9959	642410015	SANKET	SANTOSH	KAMBLE	Male	\N	\N	enc:v1:+CbXdNyjX6n4b1oTwLBYPQtWJ4ujF636W7eLuchzucpK9JZhMaA=	enc:v1:uKGw9WCn9HEm4SkyQWp80vF5dxVT9LOosUQkNpRvmmNOwtikvncKEU1ojPHMbNs0w6jyWnrOc8RtyQ==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.295	2026-09-23 12:12:56.295
a772a5b1-96d0-463b-993f-f54307fd7813	87918cd9-be04-45c9-872a-7d2cfaf51425	642410018	HEMANT	THAKARE	MOHAN	\N	\N	\N	enc:v1:o9FmMLCSWrfLgvep0POH26LYtRdQ832QsF8TPGgPr9gP9Llk9PI=	enc:v1:Q+6K5Unw3ileZA1KJZdlLGIy+EGyayWqb0zpMvyE4Z03wsrhLmAaTt5N1ciLFYz6oS922wKPndlg	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.505	2026-09-23 12:12:56.505
28a98939-4c09-42a6-b1e3-2e281f8c2b13	7f98a5ea-747c-4ad2-9ef0-ee4415aa0ab6	642410019	NILESH	NIVRUTTI	MOHARE	Male	\N	\N	enc:v1:eYAYQd3eaDWsc/6/sFJifgwm6YJlN7jtHB2yPrHKbf9TRn+BR9s=	enc:v1:fhHleWStBtLTvakTGj8hI4HTV8UpjlqSbcG5MbZFVWZ9J1jIfKkawczW2Tu1SfAHaTComLNXT2JpJA==	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.576	2026-09-23 12:12:56.576
cd30eaf7-396c-4305-adba-327411d7119b	26a21c1d-2e7f-4fbf-93e3-82c52e7d2558	642410023	RAHUL	KISHOR	SATPUTE	Male	\N	\N	enc:v1:5oJ+dzpoZ/wLSZKIVVmbzLZT7B5vuNAY6hZVeFj82oktjel3xog=	enc:v1:ufpC6dKWbvNwRSQhFnGYQ4y1rT0NGzqlnKexnPwGSC1oRHoIwxTWky2ue+PGNteGcRpDVgh6RiFpgU0=	enc:v1:tvg5K/xqjhxT0TPEDb6eER2zG2nNteSzSAa22h7KF0BBXlbZYJmuvLYOBaFeD+SkRny7g74uPyAd/LSJb+kvp2xY	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:56.865	2026-09-23 12:12:56.865
7ea08223-700e-4734-a07f-cb9f0cece9ac	1f68088b-8ad9-494a-a919-aeab1c98546f	642410028	AHMAD	RASHIE	MUDASIR	Male	\N	\N	enc:v1:BQGHjT1amQ1DIGXtI8nCsQ6cTCUjUax3d0J8l7M6p6IOh+6hQHk=	enc:v1:YRvE0BktSWwmxRKbYdN5kqiH8pgP+91EFaQVxc9y6mLbCmvmj+hm0Zh1DS8ft7DvHQEKOoJLYJ86PpU=	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Final Year	Div II	7	Lateral Entry	Active	\N	\N	f95bdf56-3403-4a30-8003-38e6421aa4b2	2026-09-23 12:12:57.218	2026-09-23 12:12:57.218
658cfe4d-e6f9-42b4-a664-e01cf24aa32b	4cc2fd7b-8552-49a1-ba0f-7d5591b69177	612410002	AADITYA	\N	KASLIWAL	Male	\N	\N	enc:v1:r5N9n9HW4v3Yo8clIlGR+yChHWsXLWD1TaG0fePnnwUOoIb4dbE=	enc:v1:48hAG/apywQpCqWexvJaQseSHfNaWDodtDuhwZWjItNCaGeLiqON9Lxxn6tXduYCG28FJJx+	enc:v1:Z0styrgwAHByUxBIhkFvOPtlrRs0qFEiGzIU/DBG7LSTJyI392UT2+uBdfTLFSAO0NYWNRBFjNqq9MrJ6Q0qSCGxTjk03hqLPfzterP00kAO++bhn/VRkGyOQ31jHdAp53JEB0eNWDYe1zyMTIxAl3EXZbOJfsvRCGsOO4s75byDfCuBcy0tWDkCow==	\N	enc:v1:vumYN1EAgk+nXP2BZyZ04DJDRBBjlmMXmbu6++Q98K2hspFk0TI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:57.671	2026-09-23 12:12:57.671
6b88438f-09fd-4403-8010-9b79295b695a	e4d9089d-2bf8-4a01-a2d2-970b30a90ac7	612410005	AASTHA	AVINASH	PAMPATTIWAR	Female	\N	\N	enc:v1:PA+EgVU/0lYTn50z7bc8NmQdQemXeipP1/V8ng1U3C7PnFyB5O0=	enc:v1:k/2eNsnLpGPxB3SPtpzgxPA4Dti8fdLyAag1UjRYhbUyNsDbIVITll/a/cHEVxVGux7o5w==	enc:v1:cVcwnWci1hZCzurfsRSZoIvlTucRCquOHFAkIS9XD+TbwpLaqNO3+i/+1l7Q2lrCy8yRya8oHSBpGXsBW9VW4cHmHE1VVQqr3FoDIbuMfusvRsKXVNJJcERE3bOgsHn8G8DaTzVL0e4rpKoVzXocXZhjsbk7prbtxWEs999qDgGXx6Ss81GTXLgari/D+91auO6wxlZP1vTx84nVaU9YEVgkVgpBb+ibFXsFpSVRV2E=	\N	enc:v1:pGrs1Wk14CVawDTyvERAa9ro3yW9hXzUAzMgDFq5+Xuygr8jRic=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:57.893	2026-09-23 12:12:57.893
1b1f1831-52a4-4e48-9e86-0c2842c05513	47a8b390-7af8-4849-939e-81cfa474db79	612410008	AMEY	PRAVIN	MODI	Male	\N	\N	enc:v1:e1MwITwNw4NyXA4zqeEkdoOFZbSF+08sdE0zy0DgczeVfG080tE=	enc:v1:OepiSL9PpAd+m+ionUr5PWuLhrN9MbXxpA6Eo9o5UVay+N5d6Q9bFOwExF+o1Mw9	enc:v1:4ODwRIMPd9Dx6PcwYlwm9EvpJnqZRkpu0I/y/XSbsZUunEJ4LwlJlyl325Cneq1F8G3jaO/pLvEEMuNWvusE9wHaIlgjv7HkYwwT8U+fFODSOQCI4EFurBkliisR55Hkp7kBdn4VJ/3IyoS/SHH/407JyXRplQOwehI=	\N	enc:v1:fwraN5TkWvS6xBnXh0T0SiJGkgdEn9MQb6uOhY3ywmc5WjnGe8w=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.132	2026-09-23 12:12:58.132
b9e295b1-e819-415e-b0f2-d773751a2b34	79efdcae-6715-47ea-9845-2004c2187526	612410009	AMOGH	ASHOK	PANMAND	Male	\N	\N	enc:v1:cUhQbAi+iuZyEnS9TYhV70b1czlxsCFjupagQNecbKoAJpXo/c4=	enc:v1:aM87TR+V8J9k+uNMbWcTvIssuK4dt2nQNWoUoCWDR1YCGR7i5CGAFi5wvRXsHpRaEMYv	enc:v1:ON6ajkn5A4JIReLf4iBHv+r/YuWZdoI6XzkWhiYNzX/o167xjlLMSMkQVIagomqPJ4gBSF9ZiNc7hUFi+BHXEYGwwN1ZL842Uvt6o2jp3mxmJDbLq0/5mcK4WTsURgWKsx0lfsj9m3SjT5TMxoVYJBIoy5DJPU3gm9D6MQzI	\N	enc:v1:gtG+RTOVWrq6lmeH37DHn6UwuHn5r2v1IJ0zDcF6SWMi2pU3wZw=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.21	2026-09-23 12:12:58.21
37282243-5214-4d40-a91e-4e9616df6e04	2b81e81e-c002-468e-a198-7d8f6f28e675	612410010	ANUJ	AMOL	PAWAR	Male	\N	\N	enc:v1:u+Aw5nNXHvuVltC5UF2ZkVPgruhQMjT42Xo82r2wvNo5mtODJD4=	enc:v1:XgcN2OTaXE4MoRWG8aysAH9fHsYEHE1asX/IbPSxKy5Kb0U2Y2eZ21agHxQabDLgaWo=	enc:v1:vWt9Ds+HXyPrN8C4fvUtp8ycqW1omr7l3lY8HUlGll2p1KUuwaFfWQjRHJPe12xWbBJJO13mUTOZiQ5Wvq0cYDhWMm2aNSwqQo3mkEP3nJhyya0ATZRhd3dWv01ZEPzTqEv59zrjIaVx6zI+rbcdWiZ47NzpNuUIacgeg6NlYU2WfiKDTtsLOqY23tSKz18CbQ==	\N	enc:v1:Sbypz6PIfFDqYlNXVta+NGWlCbrgPz9C+6f5lOjaL2i/rHQ0Wuw=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.283	2026-09-23 12:12:58.283
b6f62ed3-e33c-4e75-8b30-77e689291a9a	86e2b372-f50b-4222-a156-861810da57d1	612410013	ARYAN	ANAND	KUNKEKAR	Male	\N	\N	enc:v1:J5uObKJwRIfB3jo986Dq67EPV0Q7+Ut8TH38rEgXQbzQkToprsc=	enc:v1:Byj8on+hjEdJZdPiFQ00J4hCeLMS8QCgWea/1oFy9pYZeg8zzwYAps0pVv89GjYB3w==	enc:v1:xN30fYQRPZQ3x0ZK7O0CLZpMbgsP1TVFpN+MXUc9/ZM8by7folanNorPueBvCcFWmqBRJA7rhnbfm6W8MKlqklmitYgJ9Csqp/1+Ajvys10fE67pPHykRSpl6PN2Q0ZabcI7tmb/4oldJP9yv4clNeqQWcJkkduUIQ==	\N	enc:v1:CBbRWI6+cxpladGmKEIVr0IMgw55v5WomdWgsI6T+EkiUsgpMPg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.498	2026-09-23 12:12:58.498
785e6469-eb37-4afe-9c73-c595ac100272	8b66624e-d2a6-4510-b568-0f37648ab2b2	612410016	ATHARV	\N	MOYAL	Male	\N	\N	enc:v1:hHUuswtEZNF4J1hgtwo6SPVNnU6WpX5NJ935D/2648rPqTBdyKY=	enc:v1:cdxzDKHy9eMvEojJorodt3cazQJcY+bcFBhGLfxfjfpLLUTbfqplzXHzgkx6881/5Q==	enc:v1:MkQgc9H0MG+idYQF6WC5BkRLk4QtbBmBw8D401xcpZA/WGw+bQw9J8LZ3/KUk9MPB4boaalNuzEZjGegJX9eggSqIVVr8+T2d8PHA85QTXHNF5OVDSinkxUi7VM55CvMK/zWbpUC5xmnh6jWKlLPr3i7Ns/qq1Z91MvaXFXgb262vA==	\N	enc:v1:wNdaP3+CpIBIBIB8ytWCq5vU8v+6M0cZVCEdMDAuXzJVLB2mehs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.724	2026-09-23 12:12:58.724
7c2e1311-4e6f-45a6-80e9-572c43c4bf8d	27382430-0482-424a-b40b-f187046e3864	612410019	AWALE	PRATAMESH	SHANKAR	Male	\N	\N	enc:v1:lsA9bexOfHT/UdGXtz3Gw0mAXnrfVDWGKqNdRH4GFwm5Sq09eI4=	enc:v1:4IVPpFQRTnj30WQvIjcAbDcFgVaufTcpRA+i6GDJRqFb1plzbKSXHQTNrwQ/UWs05363diK8rtE=	enc:v1:3eVkY+PDd5UN0SlSds0mBwVbVcCKeeIEZBnrNm0UtPKrxgMLac1Z5c3X07CE0e2xQcFdpRHk9R9smYx4YeKQz0HNtWFOwX78evtPlmf0LkGQx95ny4tN0PfY5w==	\N	enc:v1:efJyYi9uzlRGpTcTe6WU5o02K0ln0aQni4ItqpkwjxyheDgp95U=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:58.934	2026-09-23 12:12:58.934
2cc8edf7-e507-44fa-b995-55e39b26d9cb	65708aca-4222-4bff-916d-b18c50adbbf8	612410022	BAMNOTE	KRISHNA	RITESH	Male	\N	\N	enc:v1:1zIiOJ6F/5AgSv6lPHLymxo+3FDoNbDHRGxu8pP73JrUwjn2Gpw=	enc:v1:OBzVMH76SGUIT70JbGK1KC1QgnvwbJ+QHGnFpaIguFAmFAMtmnmCcXsr81AmmY0/Eek9qjjd/PMU	enc:v1:ja4hkA/B3a+rxxjI0MNkq1B94P8pDP/l82fynQfqvKguiWVS2/syQYWZzG5rd32NIP3Ew81WdTE4f4giap6zoayBwm1dep47BM8SCRLhVcKpk2hbiP+/lS/eMe8R+5rzoyXMiNFEtsF+HTbtixXQ39sALF0CQkoEkPmH7XXJ11v1wW7lnsitznuRxxCBbTquAqfyUsZSwJs8ys47pkproNIC57gGATz2etED/gCO	\N	enc:v1:v1UE+rYhIfjtediUPx32h9xQRUJmh57RKb84PLrgFjL3P99vrtA=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.152	2026-09-23 12:12:59.152
105b99f9-ee55-4701-b23b-df01a651efdd	ac486039-6db7-4962-aa1a-12a0666ccd0c	612410024	BHIVSANEE	REEVA	VIJAY	Female	\N	\N	enc:v1:t987exc/IhAFKJdhgNYcHrFon3Oqttz4ImqrGe8NN0fIPnkmoDo=	enc:v1:Xsq0Qu7hTqRRSZIoeijjycxaPThQ8Vh5sYpdnmUvDhS7oxp1O5VBAXqHy/vtk4rUog==	enc:v1:pgV2x9kSol7SDGptyWsaaew8uuxwp4cvlajgqudzq3kK5Rd9OVkoJzBcZdmxUzVBVokGGU74Dr8TumbV75YByqA0UDzt0JWaVriw7cMBgHPvf2Eyd3mqPbhYlg6w4YB+p05X/V9t9ivJPvwRKTnRhJnmlMeOzEZUn67wDSkrv+qaHt8Xwjw/R712s+coc9Kg6x58vA8rXR0Zdd2wdkfY3Rn0	\N	enc:v1:Ao1gVVj2hztRhu2euQtmmJ0hdvlmn20KL4qlX3FL+SIWvA3yb4g=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.296	2026-09-23 12:12:59.296
c992751c-2404-4249-8ce8-ce48973b4b49	906eaae4-aa52-49dd-9043-5a814cc616ab	612410027	CHAVAN	BHARGAV	HEMANT	Male	\N	\N	enc:v1:yNGZDTfhW+ZlCNMwRfu9DiEyGUO7XP1lD617zhUAMByBMM99O6c=	enc:v1:cEOeGNTAPTrGO7tOmd6Ck0pMNcabSbRQjZ5vExSu9bfvP0cROmhrtZbeoiUMZBzNwK/DcY1W3w==	enc:v1:Hl/bXfKTznNQBBtkNVHcpQSmJYwrO7IXKczOHLRJFuSdOxgyv4zPDZN4BYQXRyJROKEyydm/VAdIOAQ9ObtPtRbObShw1oyyiZUPcVnH7rH7HzQ/iqYhCj3lsCj3oT3uDQ==	\N	enc:v1:xMzlKSURtI8KBg5l2wl2hPy+afw5XJBdi41Y0mspNs1dFqwBtBg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.511	2026-09-23 12:12:59.511
c6c89db2-e63f-4061-abb2-de901de97b8e	eb37b632-48b1-4a9c-bf35-3f716f223117	612410028	CHAVAN	KRISHNA	MANGESH	Male	\N	\N	enc:v1:2miUIdMkoH3HJVvdVZqKWwfo8ScWpW0vXeLFiBRAjh3M0Yp2mxg=	enc:v1:GAMs3BzjSqllSiBoD98xzKsHo4C782z35Ey7qW3NvSVNnN0i+j0/Hl3yBXJtH0TWFke3OwE=	enc:v1:Hg04woCSGU4HFTHJKcqQKu9v9SZR1fbxp33X872BXnLGW20wMPmzN9DbAtQgFWUImG9AhEa1J8iWbaONqfj0ctXZk1VYUK5DrtZpElucUm7cwzvyY7z3wNXWPzAff9UqFogI5DNr/jIoRCtckQ2cviEIQv5sG1qGl4Fk5E239xa+eyJwbA==	\N	enc:v1:rLZDnrmBY8lgNjN/ThdyA1m8wzZsUIWY2baRHeoNG+NsZSg9lGI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.583	2026-09-23 12:12:59.583
e84e97e7-4c96-4b1e-a5f6-2e66ab73d4a1	c24bf6a7-8182-4481-b1dc-6f525247236e	612410032	DESAI	ARYAN	VIRENDRA	Male	\N	\N	enc:v1:xW72Tmnrctv6OC8iUH/xw+vAuI0+dYqeq7mLZZh3Ai9Mif+Xh1c=	enc:v1:1OuXaDJW8tk0gjd73sPZzZ2Ba16ZIrrkezkIn11GjWViQ6HjMU2qUpkIHU2r7iL8GeHg	enc:v1:tc76AcEfs6lmVhFKQJxd2Hu2IqqiS5+syB3npedH2mC0tKnS5g4HJhnnFj2obsUfRECv3QYqhIBeAUgQGbnrZgfW7Cz6lvoxB7lvxLPQ0C08+L7BAiPslaRD2Zv4r/N7zFXojXcIzH9cBaUAgmWg6qzepW3juqtGnJmqNLJrdS7m9eAWg5wuxxApNRNVy5OStCJwR9BVKH4EW/6gPDxKNZ4iDNcj9M8dNopFC7Dl0MDmmwLI	\N	enc:v1:xVkwtmKGvbpV/Xbm5AXtiAeFK6MRr/+b+JWhknt1QvT0NQ2c+4I=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:12:59.865	2026-09-23 12:12:59.865
53110b2e-33be-4ef6-b069-c41febd3004f	58ede104-ddd8-4937-ae19-81b09d48153d	612410035	DHAWADE	HARSH	SACHIN	Male	\N	\N	enc:v1:KjIpFvVV/789FKib4v9YJ3FCiPcvZKxFbg2Mm4JAdQebIW3v8jg=	enc:v1:kSILRj97aRE1ArEv0BLDxqDMXxrlJYFEFGBI17N72yNjFOOzIIzdeGeXyHLmnHaHog1CqA==	enc:v1:rH2B7VOQlwzPk0/WmAKJjzzdutS5wDvtXJqTARdcKoOsAWFPHqiI2zA6US0A7bXPctgQlQoXwMFKbppeAvzLNWeqQVhvr9GE4GEkz+1b6TzynLcsnFtEzAPMiw1Lt7kVH0OMHmckNEtH4r6/fs7XyjL4gqgHke2R2gvyyr1Qz1IL/1TUfFVOZYgPuPYZ0Q==	\N	enc:v1:NOblT9phEIg2+v9h5zgcXdCvdi0IViE3tP9y122J7uF8O3304yc=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.082	2026-09-23 12:13:00.082
b5c8e0e9-cd59-4404-afbe-50da089ca8ba	6ef64e92-b431-4381-bac5-2b119a33a848	612410037	DHURVE	KHRISTI	GAJANAN	Female	\N	\N	enc:v1:UJN4lzUuSCKHLean07fhFC2WemEICcNu5CrB0DrxthHObuSHiPk=	enc:v1:zw/Snt9CpGzvHbBDHJlNbYAq1AoP33oevC4Kw+6zcK5d+psrluSdJzLvY2poH/2somEN	enc:v1:rhk0w2trCiUbBE77qOBulP/AyOyf/so1unLRBkT2VQRqMn2c9tIi8zoMuw/fm+KPbVrfH0E/XeynTKTEMEC0eLyEq+qAv+vsdC3kBSomovLYaHmdQjbfY3l9aJrZfZeAyoh5hhY9/ds0HgU/oVJBUAnGjZiAreILlW6a	\N	enc:v1:GD9QUIhRgwB2jNsIIPqmF36SI5s2Nk/SqbHIyCDRBCoT32LH5GY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.224	2026-09-23 12:13:00.224
374190c0-f08e-4d09-9789-95e30906a994	e5f6c8ac-f2bd-429c-a21d-a83b15e377c5	612410040	GADHAVE	ISHWARI	VILAS	Female	\N	\N	enc:v1:L8s15ZnEGSd+I0n8XXWwKwgEK//rWax4hdxJ8qvzPqp4Cyh5trg=	enc:v1:ufbVNt8bLEcd97UnjHgmt5glNYZw+ddLYxC2DgkQECQwAiiEjhxUMuhmOpWXtZhs/I+t/A4=	enc:v1:NK+Ta7HxS18cqRgMOfyyVuNp00yB1+5VTzZzIMo8zJhX7IaAi9SCPYlQ+OozFyivhk0EcpgUYejzQLOSNN6A/kAlr/YzhUeATuAd5y5MgEIXMl8mPzGiByn6	\N	enc:v1:VA6ZYd3HafZ1oL9Vz8H6XmSyiOux/4CrudKxVvhVX07mNxOfYTk=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.441	2026-09-23 12:13:00.441
aa1aba28-dc58-404c-97db-bb5c43f8ec69	d37ee589-b68c-4d10-b0ef-6cae0c289295	612410043	GARAD	SIDDHI	ROHIT	Female	\N	\N	enc:v1:ilf/G70HDbnKEqgBnY5dPEPJrXh7YDGVsclx4OxTViMbLNN/iVE=	enc:v1:CSMwRzXIQjWjEz0iYBq7Q2z932swSW9ecCO7gxiFhAJ8gBqTWVJDyTnJJLKMz8ADIl0y	enc:v1:I0f7QFGsXYEEIFMOaAjo9WzqlVexTMiw2Ys1XH15xNS7kXaF8vRfnyYsq2hzdcJzXrds+tUfzMnDtiQuPt56Lx3NKmoq0Q0z8Zex/6wcCR5P8CvY9TVs1gzbDeMa8f/1ike9loPMgAiIMeLZJeecehH5	\N	enc:v1:K2Fwf3M5Wp6zzRZjCWttYRmkUDmSrRa8mS73Rv/p/SOePsc3Td8=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.655	2026-09-23 12:13:00.655
c8268a07-f2c0-4f32-9232-f48c2b4da721	b50cdfa0-d60e-4c6d-8582-7d479914641d	612410045	GAWADE	NIKHIL	VIVEK	Male	\N	\N	enc:v1:0phZgUCcsBFRpXivvuFH7c8jxWbf5/Sc9MHsJ0QwM2Hbzx++A/U=	enc:v1:Xt1RzGWjenw9shHA+HXFgbb02tdl/VGj+SlBzjKsRabjd1+4gdtFxAASAM924AG1wt6W	enc:v1:fsDGVLx6Cen3rjphDEOGASp2ntZaJyfJ2M6o/9axg68sRdVEXQMsszrVcj9wEWdwPrialNUcQJYLQeuCcdlEIy1Jt5SF7wgV62K6F5PGu5zd+5kg3AHloQfIAhOqWOY2ydYwhqsQnuLOffOxAXPvFOvwcvpXw6CLPRA=	\N	enc:v1:KfqKlzhBno91Fx0Ece8rPzgx3spAcnl9Kln9ddCQVmNYkR62i+4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.8	2026-09-23 12:13:00.8
d5ad0c19-fe17-4074-bd1e-97573cd06c81	1a8ba719-f100-42f0-bf00-0073a54bca52	612410046	GENGAJE	MAYURAKSHI	RAJARAO	Female	\N	\N	enc:v1:ZMpXhYWDsbIeG6qzEmjTExP8VpQc3UyiC5Wa99S3hz0Xl7UPKqU=	enc:v1:yRQwc1Zlhfk0MLHmjXBhQjan38ihWkelPp/neP2Ardj3Gv3K9YzjhJcMsjmJHffsJA==	enc:v1:iuX1iDqgGBKoWzuuqXznxQVtDdoQXpYnMxzbXaC+nLdWneGqal0yEZDtpvRbC8OsYh62IjvMC2zcNIwNByaH/sApS+28Ap4KoA172hSJJZzqDL04PObbh8Z4ICAF3rVAqgsbr7fkjjCnGXQ3UKVtgS5Yee9fxTfSIc3uAKoFXCI3IICRR68=	\N	enc:v1:WmDw4L8IgTFzST9Iq+OjRXORSWBqi3ixCOTd8uv5Vo+qWCpb/tY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:00.871	2026-09-23 12:13:00.871
52f7193a-2488-4a1e-a5f0-0302adb43db2	e4fd13bb-5278-41b5-85bd-b11403c3908c	612302017	KUMAR	\N	GAURANSH	\N	\N	\N	enc:v1:GJgjxI/8iCitFJ9TkQXQND5yDzUvzL8EBz32RiacVwHMeYfgQSw=	enc:v1:c9l5uMaTcvTkQhgsfYOtgesB2OXNESo6ijvSlmvNYrHnqGeirYXbH6mM13Ekx4b4OFmTAYYxRYOCDg==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.139	2026-09-23 12:13:14.139
05303d7b-de49-4ba0-83a5-02efee415b95	ec7efb3f-cb2f-4489-8531-24e8126cee63	612410049	GHORALE	VEDANT	SARANGDHAR	Male	\N	\N	enc:v1:NZrYtIVbOIogFr+70A8C81hgnKzbgfMUH4mjmAQjrXc2Yvc/1wI=	enc:v1:dIKPQfsRACj+ftkU+f850Xdkp1lkVbTJJ3chNiyjD346ID2d3BaRdUSzr+MBhaw+s/H2oWMg	enc:v1:Us4jEQ35Qu178Wv8u41ElvaTKhGolpK/1cgGRJ4fElt/619OswTEGHhecrRNRELBCC6Z7RCTJMgbhIQglNb+GcrIvWw3NcZ8IHGJcKFgC2RbEyrHoEIlWTyhDti0bfVJkB+Oc/0KVSiMTj8qUelJD83z5rhftJxEwnd183bVqw/w1yIxN2pmPgy6KYRtynbleBVpnQ==	\N	enc:v1:ZNshc53cmf0Z+QJQBcDwuX2xIEU7l4nAg+mwzEHMDmoXCLivXgQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.083	2026-09-23 12:13:01.083
a0f7e677-d339-4cc1-9e3f-8b8ad332c79b	f823e77c-8f73-42eb-99fd-b57c12c6c306	612410052	GOLE	SOHAM	NITIN	Male	\N	\N	enc:v1:4zyABtBSiBYdUzpQUwLYgfrQHCRrPeKYe1G+gf4nx9TV4XybvgU=	enc:v1:Gao2L+3abQ0SOpoAKzFfOG9vwts1cNKVGJ4VSEQHjJ9b1lqVufOzbU5bWlWTrbH01Vx/3hM=	enc:v1:ZlSHBt6BA5OeGa+sbWzhzcCbg5nvnwpLgZaZ1cUsHaiAGU2eeDPprHQocwQSdhxZJKm1FNM3SZEGa9NYgFmCu2P+Q4k/m8QVRwcRW7B7LkD02DiSXtA8FAtRXR6SefJKSoj/w3QVbEEn5b/xKEznXRc4	\N	enc:v1:kw8BSLS+Q4g47olvMyoKbr0a2d1ve3CATvGP64hwrISTQaHagQs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.303	2026-09-23 12:13:01.303
e3a7fa00-7869-428a-9bd4-9e451aae8c80	c372cee0-2c45-42b6-8568-75a5b8c2d188	612410055	HARSHINI	VINOD	DERE	Female	\N	\N	enc:v1:GOl/Pa6pIMV/3KxWOWUrW+jSK2NrcArqzL5WXU7Gt7/lxznrtjQ=	enc:v1:7Jfq2bjK2ua7jUEXz2xmn6KEMwDp1aAQtjbEiCTUkhqqLrWJh1znN2IAKmf5LaDil0M=	enc:v1:JhYhmNqWuxRmNlxJ0BtDv2eC+NTZQpyONmtQ84knp9lVHHw4sQVcWlKFN5oyrhUeuM79D5hSJWPtg1DcDynpoYJJ3CEbTLLuHzOchqxyxBL1IRKoyOhOhBGCI9S9d8/2n8qeuAd540U4EvokEx4Y	\N	enc:v1:yt1iznN7aB/aTBwaw1ODDHKE48LxjgU720bI2X+duNy3rBcUXPI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.521	2026-09-23 12:13:01.521
2ae0a3f7-8caa-4ae2-b105-e05a677d29b2	201ee144-b424-4303-a11e-8d4b0c1663a6	612410058	IRESH	\N	TELANG	Male	\N	\N	enc:v1:sLv31MmV2f16RJebqjxAorG4dWtVp2+8MpfrEyO0/wEBEdvK/8Q=	enc:v1:VEkVZAW2gnwR6x0kNFUmmh4RXUZdwzE5azzUwH8ut4ON5+efk3hK4F0qxBGoqmDj/Xo=	enc:v1:TxTGXBy8v15iz1VbXCGShc4DifqZoWBw3pW4Ov4bJnvAxViBbJeO0JeYpH3gFJIUABVH9eGTs7O18VYCJRWeAbLgATq86A8JOvAmC0+7bdQB38T7ePkYZRBOWHxN5TN6I4jsKQeLvKyF4udzvONExB8q6j5U4J4nUJAj+HCjHzuY4NRucKQ=	\N	enc:v1:tkie+fN9G7+qyEAXByzNwFibHcZpE9zwpArmLbxcqItDNEIZ7XU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.756	2026-09-23 12:13:01.756
a3c9024b-2ae8-4313-adcc-c3cfa1df6e0a	119c8989-cc5d-42d7-8324-6edb502e4a55	612410061	JADHAV	SAMRUDHI	DHONDIBA	Female	\N	\N	enc:v1:QcrAU2hUstDDw5zk1vsGxE9OX6EL5UXsFzmx8NHKQymtATtEHMg=	enc:v1:LAAR046+eCgFLp8aOgSD7dFfLeV2I+nEKJjNb/T3c2I22bEA/alnmrSv21uuxOAfcHFg+oB1AX0=	enc:v1:7T8d54J0O0SiBjg/ARdJDtvaq5FtvaHZ/P1V55OO4Kyn5wYQQUZEuFG6CsaaaWPhqZN7DC4F+p025hQB2tCV6a7Eu9yxEyqOCER9O1ude/IgepQVCjEfdNwCl3r3zdemnqyzu+lf7QYCwYn/EShdnh1J	\N	enc:v1:Qtv/E2eU+Ouu5S2LMEXya1uIQchigd5SHUEZaM0cRHRy27atqzU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:01.976	2026-09-23 12:13:01.976
8fdf6a92-a2cd-4fac-bf6e-2e4d7f72d1f3	e4d60496-df75-4dbd-b777-1ec525b98df1	612410063	JAGGADE	AAYOUSH	DIPPAK	Male	\N	\N	enc:v1:IOKWTqNPURAD5ykN9kfW0fvRryyNblgzP9rlssBGlFHaukMKcsU=	enc:v1:YbxR21q1UNkCg0Fu4oYB+0Rha3MTxFdYH24r4pTFEN/vPxrkHgz5thVspudcOF1sA+d5cQ==	enc:v1:bXWeW3dOjmXKWEXs7cEQG63vaGMMx2lEHHDQ8vb3AnHn3wPQuF0i0asdrl2eoUZONCO/1B+IRMOEy3nQsltZZdD/qOZX0wg4pn4bvyubMfwOszZnBYRLRjIuGKaZDuz+s92JxtmloWoCd+jK3J854sD4Zaau	\N	enc:v1:cByy0ULXP3p/pEZiIvc5nikp6WsLRgrrsZgtd8FfvjWDiqcbINE=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.126	2026-09-23 12:13:02.126
2d4a6891-8ccd-4e0a-86b3-24b175e5585c	73e1335d-c2c5-4782-b660-d32a85e00657	612410064	JAMBHORKAR	VIVAN	MILIND	Male	\N	\N	enc:v1:PollS+EnJh/aPerpq/PUPXO+7h5kc7jI0LebpoU5hOHMGTo1M5c=	enc:v1:lisCptPxKHYTwClOAlP30PMeCmZ2eXUgR5Nw6ORMSuwB2GRGqHThs65JNS5y3yb2w29WJgw=	enc:v1:v7mSEWBPsba5NiP00b0miJQqEWxQu0ZuHg7FzZj7aHFvkpSOmkORLTkfqzzWm+vrmhIDoSpUGaSU58ILdvbJZyVLFgMrt0mvWQieaZGAisRTL2Hpy5WE+uA132Xp3O6ovB7e4XAnk+y94w==	\N	enc:v1:pbMKcoSb7RxTtI/ecFXKErjZcHY0l0qcMsoT2cwYesONt0EUI9w=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.2	2026-09-23 12:13:02.2
7496ca9b-a936-4c37-afc5-43e74bb79da9	4c4b7b2f-4ae9-458a-8f9d-7c9191391d77	612410067	JOEL	VISHAL	JADHAV	Male	\N	\N	enc:v1:6cplq35QiX7Kdt5oHtwvKG673NTPIUV692sG77T04M0Jj0iOOhU=	enc:v1:q6ll2wnAE5lL/B//0hXGhg4H1aYc/CFeU5AUTxZYPdbsdY4Gt8KnvgjbYHM=	enc:v1:Dn7rgen73H9qCsDGLw6ZtX5ESB+aJCtUeQ80/dzxhqeSBMkpiMHQcrWEKXZ1SNYSmBuT5yXgbOuECLgkA1N/cO/zrWMHKNBdqLLPkYWqip3jXq00PBYXXZaJ/yLzknXyCledhrvYMhu26Suq	\N	enc:v1:gt4n59ncE3dwbgkfL3TIzqVu/bY/4BJDfbN3ebqAu9hMvplpUlI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.433	2026-09-23 12:13:02.433
56ccd476-230b-4411-b2cd-139c605a2d67	7680bde1-9f11-48d7-9b27-b55caaba4722	612410069	JOSHI	AMOGH	VISHAL	Male	\N	\N	enc:v1:zMd3kQAKPQGgYz8o3p/fqornDCNLmGRtKO55Z9E9ojF1uq2MkGA=	enc:v1:xlU5iT9RQ8ZYfcY6fwgaYJtAYngCD68XdC+kUmHyroOkDDbIQIXw6EzTCzxfh3ny83ZT	enc:v1:c140jQj8AW3CJ5myujRDdTm9KfK+UhAt0bf9wV2MhQRawODXRjPHH93mA1wvrR8xqagEmgF+b8Ex7RaSPM5Af7h492WUmIxr7OT00aBrhpVC8TSlPievEY80EJhRoWb+	\N	enc:v1:vpf7loAZb8ZMouLGgxvFmAa9tUASKVXpPqUAeGWv3LByhNLNpf0=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.581	2026-09-23 12:13:02.581
a3d63733-4cce-4120-8d8b-3ba7044005e2	290f5055-49d3-4cf8-9d6b-f6e54622da30	612410072	JOSHI	VEDANT	NARENDRA	Male	\N	\N	enc:v1:GcrkRvAu2WsTluY1CFx2uV0urCx4ugzzX5DixpdQQPQg/6r+hXI=	enc:v1:9puHIa6sxj6NOOQMCIkxNBHEap1sjJKvT7oZXzWjWidh92HY6sBN+JhwPuHoZBOs/+tVCcG4	enc:v1:K72ZfrWsr7f5CigILC+9NhfHQBnlx2ZwWt0kmWLOJeCOh0wF9WWZI/ibLcxdh+rrYuEsZO4begTj6wXipLh4zBXCoiXVM97qngLQA6RICcnIIfAHAYerNiicA+7b75SjovBNUnoUZ5C82y2oDQkk8w==	\N	enc:v1:ZUwOLOgr1jxnETXwUjeMDTZLydbQCqEgc/tbh7xs7b0j16fvRKU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:02.804	2026-09-23 12:13:02.804
03e34e43-a74d-476f-a0a7-a1c912e28d56	c593f476-712b-4c1f-ab02-d2ea1c59fbc1	612410075	KALBHOR	SNEHA	RAJENDRA	Female	\N	\N	enc:v1:bR7X7X+0TLig8KWHgiJQPJhkgnXKOr7oKhjLz3JkW0IDVFXeuIo=	enc:v1:W28ECZP2lXaLE6iU6g97LYXWkTx/Df0hWUhkWuOw16yPP8XqLRdnj2eNGHKVK8uRhXQzdQ==	enc:v1:hI/joZN7PlnoEUwG12P/nDOvAwkG1NtPda9v+p++nizZv5GVV/TqtT+Kzv5lyPKlkUcERza6lC6SVgpF/kvHlNOkO/fYboJwaucAWKyiEHN+C8pMu6xT2tbXYoP3ccc4nUiYaZA=	\N	enc:v1:f8l0m2KT8ZyDnsjogpXrgV/eTuTwsTMo9AJp7r2TkTIOzSu10YY=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.023	2026-09-23 12:13:03.023
f733a21a-68f3-4247-b33d-151a0e0f2af5	e36e16db-0e64-42e2-98bc-d6a05695d54a	612410078	KATARIYA	VINIT	AMIT	Male	\N	\N	enc:v1:ARLl8qw+QYl+Xc1MBZCXkgurMdqqtvXKSgAZfdSroqok4BNk3UY=	enc:v1:v9+H3IGzKUdTBOTHs/8IjHM3IMg/8mA6drFEW6frc6Ri9DeLPhNbrLlpo/gzzwl3dEs4ppHu3A==	enc:v1:FiltxbgRLNtCDpu9tZQVq6CVTPbYrXOBpHVABKjFUSBns0OrIJd/2SUfuqaRrmPOalUnolNHTVB8khK9Lm9TFrEmVTActiZzhmiRpMN1uC+Uy+1Y7owoHJmNOtCo0jFbuhF1dCEW6kyLtEPs0n0Jaw2trA==	\N	enc:v1:BiEWWrG18Q5QwiAavArXEk00T7yRyljfO6qluMHglcKgBVjmBBc=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.256	2026-09-23 12:13:03.256
0fec3638-7800-47d5-b923-6ce57a79c864	0c3fa75d-3982-429f-8c26-6e32c72d610b	612410081	KAWA	DRASHTI	NAYAN	Female	\N	\N	enc:v1:0UdzF+iBA+AN6ztTQinrjSvXNr2ms9OvdKSlEzkO/uUqZBKhaMs=	enc:v1:rBgoa62JW/zkiv22NDckz90ZnQ/57VdD9X8SPTM2pZD3nZ17wHblB/kkXQ5Ua+HCG/Q=	enc:v1:9Ut4SpxEhwkJUt1RaSMetOYCNy1hRIpx+oyX1M1vlnNzZv1TVgNxOFS5BcNwKf0pGvqqerGSxqw0Ezx/cLrSI9B0DeLXRcs98MdtL6zZB5JQSmBF/Ga7sstbBbshG3GtWlNTD8GRrhfkPIet33F8YYcci2SWuUquPdzUI8VcGBf4	\N	enc:v1:fcOCWsBdDZDJXn7d7oRKhCJ9vw6qbvWqM5NwDv1OkPaod4RjEdg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.481	2026-09-23 12:13:03.481
69a0b622-3d43-4090-94a0-cb1481afdeb3	2d9ac59e-5268-4a12-ae39-abee839ee83b	612410082	KAWADE	ANUJA	MAHENDRA	Female	\N	\N	enc:v1:feZqGhdBUZWj78qG13v0hY6wBHv6BI+RPNi+ye999HkfARKOPy8=	enc:v1:U7NHL7Iztt3OMtLRgjgT6IEEG227tmDVZrLs3wFLSEVsVf42ZhRa5SE/kIr4YUhSFF2L89JE	enc:v1:soey0W0R+/mhwZIsMPST4MHUGS9pjtMvDNyloDy8ZT9lRH+y2nqGCtVJSgBSFY3rOdVusT5cNFpW1XD4mFNR4Xm2PNmpvA87ESioOu0tVLxVaHEal1ZOfW789dILGs73P25HzTA+pebIEoWpdJtUmbr0BbJ16cvHDy8rxFlafdCQyF+OkjBCcXc=	\N	enc:v1:3QG372lXVtAQOZ5v028k16PnKpoO1HmBM+EmVJ00CT60oVacVvU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.556	2026-09-23 12:13:03.556
073ad1af-5f61-4957-b836-075e406bf9bd	651380eb-9f26-4775-90dd-37cf4681efe9	612410085	KHANDEKAR	RAJWARDHAN	SANDEEP	Male	\N	\N	enc:v1:MANygqygBOO86RbEaudcYF18tA66kY3AbVL+j6IK4BJAUHNGusg=	enc:v1:kY0VXJU/8+TkiWV8k533jETPWOc6sGJTz48m14+gYomrnS0jtNbe2pwXJaniD5OdWO38GCkXb6MU	enc:v1:QSmg/g6QcgkYNb3tO8LJEiFp7Sn/O7jLIMFTtEDAay3+mK/eOjX4+5CJ66ZJlhHl5KlOLld/E/9OW4yGlLrjl0NiIJPXNktuU/EO8t1McHgKg1pJR556O1aNm47U3rGQo1Jpfg==	\N	enc:v1:aJJEU/BQsdWO+ladXsOn8ZdGTzx1DHt2otqCXs4ynLvKcnv9l+E=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.777	2026-09-23 12:13:03.777
1dbe3024-237b-4e70-a512-32d326e983bc	c37350b2-fe46-4e0e-9304-fdd1f2dd3e3f	612410088	KHOSE	PARTH	DHANANJAY	Male	\N	\N	enc:v1:caNAd1f3VOvN2tPJ7WrYek1sp5gvYELs5743tWpBJ6u3T0euFf8=	enc:v1:n/wfVcGp9lfg99ftVCGi6h4wG5KNctlLhVnh5iJYw13q3ZytGbnqQ3w47Wey+BCoUWIo	enc:v1:+qwmI5cSAIpjSkETnBJ+ljCcsoTUxHZCFYtKXVnwbxi9vT4KTq8swDbTw5n286DWYT9vphgxMOKf9vRlBeb41qXiJf8lS3BarYmYQeoa8MCOIhWiaIev35XbUVx2EIhWUlSRvy94/t6im6V6goPzFtPEhA==	\N	enc:v1:woOwJLzWSGceK+H/yv5Qxmg7wSNjlkfza80VLQm2YmT610O1YVs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:03.996	2026-09-23 12:13:03.996
d7c6eeb6-3dc8-4548-bd1c-d87711f2fb3f	fd2a3826-97e4-4b49-8244-49975c40df8a	612410091	KRITIN	\N	GUPTA	Male	\N	\N	enc:v1:ZBMfh27uSbBzdHIgnerIKWXtrkOiCV223DyFoPwBnpb4p1ZkawI=	enc:v1:GCCEsBVTb35Oq9aUrXcIAuGJpwsHIpZhzmBcL0JyVkNcBCzIJkN0i6ItDARHwV4k	enc:v1:hv1Ch4YXiY6JK48uSS5/gQu62sNB+SVk3j/7ONxLs19QPRPQ5Bk/rgP7SSE2tPyo5OPISx4Pz8l7ViwuWt7ZAfJpgm8hgeUpL/GJ+fPmSlqL+TjjF9VWD1RlCO7eaIOP4XqUGQ==	\N	enc:v1:trCR53ty9xyzNGJdN/RML2bh/uDX5gGqc2ZsSnYBql37kWY0W8E=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.213	2026-09-23 12:13:04.213
732d49ad-bb0f-4de7-9940-55de3bced797	0c0ba950-7f35-46c5-accd-1081bd5aea46	612410094	KULKARNI	ANISH	AMOL	Male	\N	\N	enc:v1:hxxWuUcKNcnuGy3/N8Ft3nOcYYBDrTKzfZiZzpfP8JrM2Cr4HZQ=	enc:v1:hlaiyMXBQLY6eh45lhIp41nCTfUba7ju5JUdNYEpnRy8MkvRsbc/98Njv6aIDissJrk1H4uX	enc:v1:cXpMFJemuUYQ7WNtDmdU6zLYhrdJCyot601vG0S2kxxYccmmmK7pE88qKPPPZJ4+3VkusaOG/qWBTyOcIu9/Z9N0PD32rT1GgC5TwQQBW6+OSH+htvl6SQBHKqJKjbJR0ivTHb31rYEVj7+nIXd9+NCDx5LWkq9wdqBE5YePlbGdLGxa67wvKdy86pmf	\N	enc:v1:reVm6Xovl4vuY0i9RNzB6VL62yXbV6zAnJrqTatBUenR62HsNOs=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.45	2026-09-23 12:13:04.45
1d828492-605d-4590-9cae-d32b1e2ee6c4	616d8d4a-c769-44b5-b79b-52463f38a268	612410096	KUNDE	RUTUJA	CHANDRAKANT	Female	\N	\N	enc:v1:VaEsNKhqnHpk7upwIM5+EVzs+ajMjW1HU/MlTjkbYf639AzRsi4=	enc:v1:0MsmGz/FwKFPKSPisUur1VXT5ytxDVlBaw2KR/xEUga53jUNi52l5w9Agd3oxBtAow==	enc:v1:3vvJCSb0BjYashW7z8Y41XxKQtO7CqgW7wJsBYdif4jmNAi/jXRtrD0pRVQsXrr3WcaSSp4e6HL5LKNS0jxAA6fxYJ4h997qPtameXIbaPhIMjaKBoVHGSxKPlut3VlaahjgZiihQPHmsP6FciDJiTtgx4DXAUWQzohCly+PAZN4oNlOqvdqaMKjWP/zRZXPB6O3RCc3	\N	enc:v1:krsZW+IBtO9vkkHexmy4tYx4Fb5Lp0hUb4UTSfuAiAgs/Jl77dk=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.602	2026-09-23 12:13:04.602
0cca2a6f-d6be-4450-afd9-ad2e334279a4	afe794bf-4894-4dbe-8b5c-17b04f12835d	612410099	MALI	KUSHAL	ARVIND	Male	\N	\N	enc:v1:hZ2B/JOX8rLxch6+kers6zmBlcZClTAFa3ssPYikAHAFdhBAk0w=	enc:v1:0s9Cwm/lFfz9GKBaU0ESycK60pW2NwPBMmGm9xAPwoB/Bqh5fcN6RjkyKALaQSrvsAeR	enc:v1:3apIr4McU6OXxb3cDpoePSp3yYJnlHl9rXxehanUXf4V1ELeq9Tait/CmQnNOYPdBPhdwnmTs3TnE+rPMwKMJBls4NioUnNXjPfmD6NgOLiGZQ9BBZBFb3Nhasmve5iQZLvUZlhk428TjaBFNt6sdpvG3PDD6Q==	\N	enc:v1:cmAjOaVpFfv5E9drjMvQR1GvVvM++cj971zqjcLGNlvaP+QJwRU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.829	2026-09-23 12:13:04.829
c60e6917-4d95-474d-80b8-4877cfee8b94	5e90e4ad-0535-47b9-bbcd-fe2acc7d5989	612410100	MALI	SIDDHANT	MUKUND	Male	\N	\N	enc:v1:Dl8AJtDSgpealnBfIxMYABXrd1AgvI/Dp5suYO/GHJf43fFfO9E=	enc:v1:vvFT29rHlT7c6TtI+klObvRO0m6bTfqbOo2DCGJqei5Q30zSIrb9M6msHW9epzuIHvbFC8IOg5E=	enc:v1:pK370VFYNXpV6K6dkmHO0B+emekO1I8BMJo6lQGU2o7E8xYoT8js7qZ0X8fgilbl8XWxMRypw0foiI0aBeMzFUeAS87+G+3JFY1jwVvr17ZK5P+4AnneKn8fH68PxANJfhZHdac3XJlzqZd5Ly8ZUL8jBgoUI9HPGfFyjIjR+3sllFA6HRm5U6OmJ8U90/B7csu6	\N	enc:v1:n60ATVQ8eSApizkfBo9E0bxzy60SOfvpyhWLn0jzG1Y7R2Mkr28=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:04.903	2026-09-23 12:13:04.903
bfee6066-15c5-4e98-9154-25252d7131aa	ad45e51e-5469-4310-ae34-adfd7b5c3736	612410103	MOHITE	ARYA	PRAVIN	Male	\N	\N	enc:v1:jP5Hc5bcXQA9SSKUTtJRJNA55KRZW3WUdd/9vIpUWepTpB9V/+Y=	enc:v1:ql1XI+9CBqdc3zvqeLmrnZTQ0H471bOi5v7gMBFh1XWCyGNNwQDU4OZvHdt8MRdd2Dc=	enc:v1:/WJsSZZcUq3n0j1/uekxqqRxGOQ5nF92OM+Jyiwx4OEEmW0rxAcvGDP7phHKi3YkYJ+bftRN1NLpMiKhSoqq3A0sZXIiQGFbaFR9/mcTzx+VbQYG+70PgXdPuF37TBBXzBrutV9K3iIKQTb1gMpHdS+dmOAb	\N	enc:v1:AmBh5LNxrDdwyz/H/L4gFnA/7ymvipM3fLXew5fmGXpBsWE+Pd0=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.128	2026-09-23 12:13:05.128
fef0d2ca-6dce-4391-bbf6-557bafde2fe3	00106b21-57bb-45a8-8ff8-2d8c5c1814cd	612410106	MOHITE	VIJAY	JAYWANT	Male	\N	\N	enc:v1:FBE4jaeXQ+mCBSzdsVHnS0WafU9VkQ8s4beVArCQBX5sLyngo9U=	enc:v1:DhcVfPgtuOKssagiXejT/mR7SVWMAUvoyLzeYNLuLIwD2Uu9L1UGwvquQtyIkA==	enc:v1:fn1EMu2qdrYgAg98ss0s/Lba8DaOtGbeBIdwxQZ7tZS/mzMAKa8INPOqKfXSyQZ2ReywtINqvrMbsl8RyUZoidUVEKKolBjZnhZah/MelzTGL3/OP9efVqmPd/JbMs6CtY21fCyOZVMf8fomDhiqrCf0Bygu	\N	enc:v1:3mMPgCFu+gXO4S5anvmZ5hVK1oOQM9CfjGIyorFW6sdavd2eH8Y=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.409	2026-09-23 12:13:05.409
620486a0-ec33-4292-954c-b846113ef295	8995a302-c66a-4917-84c2-089cd274bfb1	612410109	MUKTA	\N	ZOD	Female	\N	\N	enc:v1:Zz7ik7ZgvOo3NKA2mn150ofZW0/IzdNQ0kNUHNpUzFlVstyaFkw=	enc:v1:e2UqnNBtItt89zU54tg+QOKyyiCrwTwjf4HC/1ey8/k07SY8ud41DGAc432V/tw3zflnV4nleQ==	enc:v1:6t0Q4FIffdIFeAJHRkEtgx7ec1X2tCrBej4+Z75kYlXeMzTWw1N44m343Wq+WpznpSF0yZHMbusiYMO5YLO2nF9bM2hUIC5SWeyVuIOi37ThcLBs8CQEiW4f9k9ln91KTT5RQs1+yzO+F0+4GmwmtZt3X6GSTLbkcfRu9BoLAocLN57vG5ZTyaBuAkBk29A=	\N	enc:v1:oHyD58L+opGY9ntFQWjZ6utYxzthI6YKcKyW6CA+a2HlL9z+FYU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.638	2026-09-23 12:13:05.638
71500f6f-dcbb-4286-b481-1b13afb90980	6994699f-5816-402e-9033-3e9b1f01a3e4	612410111	NAIKWADE	ROHIT	GOPINATH	Male	\N	\N	enc:v1:j1i7qBIcC4r+QBZGqrugXI4Hyj4Jwohyn3NZjCWovKiiR265Qwk=	enc:v1:3Eqp/MrWO3C2V/cuGwclncF6ZDrXw5XVd3seTxmRwGQ2xrivcGhStptFog+IQMWVWAKchAs=	enc:v1:wsClg0Wm98E+/qGl6CFE2lj/30eoVnUpO7lLxsztnLw9c56h5d3G9LKLb3c2XRJscURdKiUq7fMSm6pXNatJtnjw4RmyWzh1tW3THqhp2/5GXXWrSusauqCfe2+kCFuU8iTXeLP10UOCgYYUxDSWH+N187SFxbcWgFyonwGEce1ukzZ3JLcxF36SEgnZywvfYbMZd97oLDRcVSIBvndyXg==	\N	enc:v1:cwSg5kStbtKp7zN4SvCuD6xxnSGp9sZyRhdJv8TYIkJT6ifgaUk=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	40fef06d-379a-420f-89ac-d636cb178880	2026-09-23 12:13:05.78	2026-09-23 12:13:05.78
2b766102-e324-45e7-a233-83a699e57abf	69b920ef-6ca0-4331-98f0-ca82288dc321	612410115	NIBANDHE	AADYA	UDAY	Female	\N	\N	enc:v1:zjmE6u2nLrhUMUy5NMRnBS2evOkSTYIAqRmjSqPiGUsGPy6Vu8g=	enc:v1:tziA+rc6kanUZVxw2cL32qN3vqbH4WGHVOASEzgLnnG8kaQTebyunbyb1d+cZkIeLvukzQ==	enc:v1:s1wwsQLiCB24wePAFhXI0AAdB1MMhXthYAzsXxOQgU2blQzo/p4dL+tqzcjNj4XWgsKo74JQnkZ4T+1JiB9ew+gyryFGD+bYRVYlc0SgBO+pfY20SBQiX6ktb+aZcaHTYEyyy0ltmFKuGxrr88coKIeNVARqSngfPd+sBwg735H0guqwUen/Kj5pcpKX/g==	\N	enc:v1:Ox7IBx1QDCGuewbTk7sY4xx6mSOoDXkzGuWZO2h2NrhgaHyrdqM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.068	2026-09-23 12:13:06.068
97f568c3-c58b-49e2-aa32-1cc44f0ca56e	38f0de4e-09ab-4210-b02b-4c9fc1470a5b	612410117	NIKOSE	DIVYANI	NILESH	Female	\N	\N	enc:v1:YLQp0ECVQRm0kXEX2pXSJmfb6ByJsMpFbiulmkcgwl6cYuyhihY=	enc:v1:9Ur/PDmB9Zj44IJ7ZQmZJn18ikt92MdcC8cXvGIDoHQyWdN4v3ajLfyvio/seTrOE9P1H/M=	enc:v1:mlewugODO6DVcVFFKDdA28vX2kCmDjSynw4i8db1JYlqLXjnLHiFx0MyEDlAMpWmDfeY1jjvl2ThN/LpvbWyxupyIORQklPqi5N7rVUxWdBplxx4ZAQ+6kzXXhv6sBdRNJyf7WQ6V5DMWApnv9MiKRmid7Y5Wa6bIEsQacbErIAEzzN1KxcElZ6qEQIZhnXQFjky	\N	enc:v1:PZZVfbyUQI7wlQKfhmxVwA2KaLJ25njSwNpeQ501Tk0e+xP31iE=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.213	2026-09-23 12:13:06.213
a126720e-c6d8-4c18-ac44-5d168a95885e	ce41675c-7ac7-45fd-8a0e-878ca6ff0fbb	612410118	NIRALE	ATHARVA	NILESH	Male	\N	\N	enc:v1:a2cmxp4TplMFfOo3cEmCg+y5u+AyLBVUcHXjIrYrysWsxCKpkHk=	enc:v1:cKUtcfAxEGemcml29R/DWzDimqIuiTvaju95KXab+708HE8TbhfJDOGXFQX/Xvwq41dx1w1Io/8P	enc:v1:zJDNPhU6SwkUNcXYQ+3gTX2qkABdG3DFOf7PbetLakHdAudbFR6VTt1gXl4o77UEfZ/PnXuUf3zox6l/qzVZLACIyO8av3M73bhnpRlJs5p1YSKzIPeaqlNMgwwF7ZSjcuz7YZjwK00o8DXStnOnKW7J+tyCoJVD1aTHPtBZZFN2PI8v8gtRXI8K9g==	\N	enc:v1:P3xUZwJCCyEkfp8ybG7/UucpW6j7F2BvxGJpHcexIlttoiHfqwU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.286	2026-09-23 12:13:06.286
f91d7b1b-bf50-4ce7-a299-52ec4d480850	e2e623a0-f952-49e3-b8c7-74fe30ce8590	612410121	PARAB	SANKALP	SANDIP	Male	\N	\N	enc:v1:/9sn2tpN1gagvXTuAPl2zgbb0QNUY7Pyx/nyXpuE7LVKRzo2Zl4=	enc:v1:R0gv24VWU9P7D2C5jwOLF2vCo19EpHfmPYlsZ63JSFeWgxuLYYPPm7bwtGz1pnVlcTFYSw==	enc:v1:kc4JNYCAicBg0lPeMJt2n+JQVrDJ0Br1mevAHlmF2AImjzN4vPwEaUDUrZqEe+Q2MHIjiJmIekSYI/GuJeKFbtJm1FscUwm+yYZY6tuclIMCRJrTpMZ+kAgoGc7svVzNTa+kaY8cBYIrQ/6oWXYDCrVZv7D8uJAqLd1yRg8FsBxd48AojlFF0LnXEVqasqwcKQScqVmAJ3DYs8rkgcRu6/9o3yCk3BY0UlSR	\N	enc:v1:PlErkUDdd6x9pw804SAaej0g4XYXqpxBfxWJrZUalKCgQx0bJGQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.514	2026-09-23 12:13:06.514
ae783c39-7bf2-4ece-966f-9b81cf68ed90	8d3a7c7c-2792-4e47-a770-47fb13629b21	612410124	PATHAK	TANISHKA	MILIND	Female	\N	\N	enc:v1:ZA4l3h/2i3D35y4cmLs5TB5NfdDzLJNIl9uujzsdcaMHObSJDnA=	enc:v1:6mCYi5LP5byAzxBhfRjoiZeTIUUjLgTi1t2tYWQ8jsXgeXB3z6GnnM9L1/sOoQ+9TqFfxXM=	enc:v1:Wcl6qWmP9oUmRBmUA30JQp5YzSg+bZ+baqFQLyuQ3s7mgCWFOFjrZue9W5tNx3Qc5aF9ZqJ4jny093zwh+UkiSMLDWse/iTkuH+xIb6/lOha9By+CwS8pti+09hUf1y1PthGfXZg/w==	\N	enc:v1:FisQMTjiNm95gCy1jmQL/7gyav+Dehh3N0vxz2qaulZg25WXWCU=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.738	2026-09-23 12:13:06.738
ff8c0f93-a29e-454c-818f-8bf62376d999	a2fd4c00-39c4-4e9a-932c-d84451781109	612410127	PATIL	SAHIL	SHANTARAM	Male	\N	\N	enc:v1:65giXdeX02sWmIwV+NWKMCtOfDTxbdJ/+WFV78tGc+FeJ4gGylA=	enc:v1:DvUBZM413ZOJptLq4vl4jwvzZOmqJCjHESzl6p+hyKo6yjpvhx02TqtnLEIAywdtvsMk/o1I	enc:v1:XYNFk93LCD19V7tLWXiW40JBS7ZYfokPkGSIMUhqyOZfOeOxmX+U4chSvinC0oOoUxHai2EpM27rLQKPzAcwWBThAk8jRPhd6AniOUVodV8ERFoEwZsborblTkr1JsO8iQ==	\N	enc:v1:pOVcIfriTK2eWyZcQOBy8F7HPp435Lhp4b1fffJ4vEOvkAgOKKI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:06.97	2026-09-23 12:13:06.97
84f5ab97-429c-4ed1-bff2-7b43b3d1c044	172dfd2f-6470-4eab-b9f8-eae453e01cc3	612410130	PATIL	SHREYAS	RAKESH	Male	\N	\N	enc:v1:wsq77OSUiRKxdcwJY1s2Isv5sY49SsyJot7G/d3kvCKNzihw5vY=	enc:v1:ZxU3UczMBiFMPQFlcSQnNc8vBrZsUPiGyyjZq3E/VxpAqVwVkvRPdUNjAlzq811V3Rs6B0Q=	enc:v1:TXSr52Z4ndHemstuPuFq6WquwU4IdNtKmEP0nOFqsbz95rclcmAUAeTGdHJKWqJi8ajD5iBqEPNySGnzTj+RxGTM60+MOmG+JXlFc+KmLaw+BhbsphFIbLUYxFokRkuAqffuvkKRSKIIFD4IbgMVexRbdRHVJXdzrDru5j16IjtPtecE3n9toR+0GJtH	\N	enc:v1:0Psnyd3ZvGB5CzybHSXFLVHI0P8d6aOoqKASlhPbgJ1Led015YA=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.119	2026-09-23 12:13:07.119
cb922aa3-b415-4c98-9dbe-e9c6a5efc38e	a0f7d400-aac0-4f95-b281-73a43147f3fb	612410133	PATNI	ANURAG	ANIL	Male	\N	\N	enc:v1:sMx9Im3dlz/nFjsLfuwYWCCJY1VU2zemga/i0pLucSCiKHf2h+U=	enc:v1:ShVGivq6b6BlEMAQw9PdamrYVeYVVWWTZ0IO1oDdvzKeo10ffDvLZ2Ly+cU0IZkrFeSj	enc:v1:L7iTskFOfbX25FuuqCqrypcoFEX2UUf7X+8erQYgi1c8eCASkVFHOx5bSVG9yArkjEKrRAo3p3JtMd0GlAxGqXED5EaaKz9pldNTrQx2Su83MNhPbR9dUhx+CtlKBW5i1+skf43lLZS2E9BxH3Pb9v/oSBFe7I6BroqSsAm4ui1lQEI4ZrNYE2hbOr8=	\N	enc:v1:tW5NQ4S3wXWOvg1Zh+Ay+Jl9xB/n3C7mtovkNOcWDdMBBLYbm60=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.342	2026-09-23 12:13:07.342
2bcafa3b-5adc-4d07-8997-530f4947b60e	174e6429-b31e-4541-8b2c-f38a6bce68f1	612410136	PAWAR	KSHITIJ	PRAKASH	Male	\N	\N	enc:v1:kzIURDScC5yiWSI8D+Jz1K5FyhNDHZmYK9INtWvyex/3BG6H8n4=	enc:v1:G9qNFVQEwHHWZyyaSy5B7FbCW4P4NNQK9ROpqVdtueSqLxsfyGA3mv/J5b3TVJLLwnjv	enc:v1:9GIbYjJaCzaXz/CnSwciID4IKZ1kCXInYkMS+7fEKVFqPVfyVVH2YI9SuDpX9FzBjyNKoWOQV021MS3WiLLrmn6Q8UvM2+p8NWl1JjfzgP6yIAj7leV+tCbBPdTBU5dCG31KJPs4okNoO4tjrL/YOjjQNW0ffycWxDgWoMsUdFu1OdVxrF1XCugyb0w3NkYy	\N	enc:v1:KeoxV0wgKtO0zrCgeAlyjccEXJH2ZRw1fXJw2e8yZnaS8j4/JME=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.56	2026-09-23 12:13:07.56
44dbd7cd-deba-408c-8e3c-27ff9c637eef	93d4a413-db89-43b3-b04d-c99b8a8d620d	612410138	PAWAR	VEDANT	MAHENDRA	Male	\N	\N	enc:v1:lCh1jp2mwZHq1NhNpgYSQtNDsyV5G3wV53fw9mFv0sUqP22QRmY=	enc:v1:B3vpxajohxQcWojn1cpVXjjclOif5vzBAkfB1w6RJQ7jMcOrWFiWtSiUTdCRlccLjiIycw==	enc:v1:4heSEInXZ+/tWmBldi8av1jVIfJXRD15Df3fkF3XzlmB4bclw48X/k9R56Os91lparxpdrNS5knX8AfTuKCbm95xP4cZyMutR/5xZmjGhxhZxPn8KsTPUmVFipBqSjCmpcUtf0D0vryrfnX7	\N	enc:v1:nbRlIwtCVazEkOzDyXg3f0HVHlaiWN5T5Z7Z+JLdXJfTaF6VgCA=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.713	2026-09-23 12:13:07.713
09828332-d6c8-4f8f-a924-7fa61879dae7	86800f45-2302-4919-8818-03b632aca4bd	612302018	ABHAY	PANJAB	GHUGE	\N	\N	\N	enc:v1:7Ozc4/nK2q5i56TpymFhDozqvoZlAlo6XnLPPECH2HgtCBKC1Dk=	enc:v1:aPhKM1dDjbECavKDr6wrSqeaFPzauvW0AwgV5QP9kr3mdhT2NtEJTXA9AfFnBWSqW7nqw7Tv/8M=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.209	2026-09-23 12:13:14.209
02370d21-ea88-4181-82a9-58676e986915	b6381d15-fdb3-4269-baee-43bcaf345f6c	612410140	PRANAV	NARHARI	BAVIKAR	Male	\N	\N	enc:v1:KtlPN/dG8UDWzCV48vzdRmFnhi7EE0iQpGEFrrG/Rpskm2Qrcfs=	enc:v1:bULkQVyjthhQhw1fHD0kdaKRyBMkaPOzRuEf4AIgsqdIRuo/XSK4QcowQkQqBg60Sxh3	enc:v1:RflTlmgwu1XYUzWkU0Rx44DCKYhCK7kSKR/sbOTv12EsJvGHT23/aeRk4/r7JrVk6BlT5uxfsE/xvb21OXBwWGTH2WP47CtUciBX6w9qKQo7DFjPC6Pr3Np8FKKTnzXTC1RXhcE4oS77PrCIIZkcMgyWnDxjWK9CZTOpFeHYaqB4R8ppoSgSYNJeUBMHv/fSWw==	\N	enc:v1:GDQD4r6AK+rwEBP17DWRVrLmEr27Pj5GyUkZc+g+eYeyW7X4Qr4=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:07.887	2026-09-23 12:13:07.887
79d78168-0d28-4ed6-9b7b-8e26331f27b7	182f7475-0b66-4b4c-b646-907602ca9596	612410143	RAHINJ	RADHIKA	VIJAY	Female	\N	\N	enc:v1:YTT9o2UEQ5jKj6K39uffZrCF59V5rz6QYYw7jS02nZmnf5ezhu4=	enc:v1:z6XQHve9nnMg9ZJzO7Ib9x2uLbKpFHtItDkbQcHuqrYjTheNVDLah6I2CTTupdfv3ahjTHLi	enc:v1:j7D7M0WIjgfxBJNVNe6FAxOUYJQSvkgejDUR56FRFbAyYcctAbqB1jyupw4rRQvE+UKQKZ8JdGpIN7FxGuExs71FDMa4/LpoW9vGf6QPRBgKYw0IrAEcgfGUGvdhKXaw0m+Jz6+e+3Deryf7TlY9Y3b/nu9BnUD4RqNrNFdCjSfQnRgKN60TDTfvckYeEyPpHwx1kwkMRtAKuuE/X+zEWA==	\N	enc:v1:jMe5sTYQWaC5fvIEXqUvc3CT5CF8tIl4VDYps1XNhzSlgY6GSiw=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.121	2026-09-23 12:13:08.121
a453b197-fb87-4a7f-996d-8b3a1519ebfe	3fe0c999-38c1-44ac-9227-708d7f0e4257	612410147	RATHI	ANAND	VIJAY	Male	\N	\N	enc:v1:r9xblrl3jKEEC1b68aafyenS+G3miIH3xZhvGkqUXK4qAHAhelc=	enc:v1:wc8plrpCywjx068VOrG7tiuQa9O3OZOs1SFpE1v2ZqQMOatbBry8QX61NNekZ9wdomaO	enc:v1:yCMu490z/mfBZ2SIppaoN7rBsYZGSfK4qEDgypiM/J5iVyadXEirZuAl4ByfLCGZ3xpgqMTRoEUB/deW2wUVVrhNWgxyyys5i2FRgVJC7F91qCYj7ACi3FYaTF+N3gT1vH5Ap2yGe5T8N+TvzFHbst1ycbwy4GxIZg==	\N	enc:v1:ekAMfnZv5acNb4nBrNenIHdqNegFLXVAa4e5fSbeQriqb1HOO5M=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.42	2026-09-23 12:13:08.42
3bb290aa-006b-49de-8ab7-c821b8e77e09	a122b508-b728-4fec-9ade-b29030a11264	612410150	ROMIR	NIRMALKUMAR	PATEL	Male	\N	\N	enc:v1:yyubYlKa3oQug7VFqBFhWBI3PGJ+baH6lYDg8PQz7qBEbqG2570=	enc:v1:nKBZfqVqNPo3dx8CwjGBhg9Lz44BkJyK4FM4N4lCX94cQ5s+B5u4MVYDDit7nhiGvsaz	enc:v1:6eoxpofvF6Wb65ahE6TIS5Wk4sbkPPQ4UVjkdfLaxRY7e1tvY8H7hWiAcJr/LPx446B1+Mn/KvG/xKMY5yIZgJELPyCMgHwOarAS6PJmik3SlhvXB6KVO2DLkLxNEdNUzRG3NLc73jkHvCOjb4PjMPwh0CxE	\N	enc:v1:GDL13vwmHU50sl313ebnfWGw7OYahw3GAEpGX1SVMh/Q7kn3yyE=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.643	2026-09-23 12:13:08.643
c1af5248-18dc-4441-a415-6258b80479a2	bd5e539a-9e64-4fb9-8444-a5d50d10a5ad	612410152	RUTUJA	\N	SURADKAR	Female	\N	\N	enc:v1:I7Q9m/52gLHAiLmivY9eROyM7yjtuEeg94JupJ9cU9S8xOz1log=	enc:v1:gOzD0Ctbu0UY+baRHmZC8MdVrBrYmJoRdTbhK4F3zGo5t33GxxJjnl2aEmIVVByW	enc:v1:6ne7MDge2pyFmVaErOaPf8cOn/Uyu1tl4MpSOl689bKih1X113wDFwuGbVUBaEDDvP5QRFO+CLPR5tWa51/+8/QSFA+T6EKxtvZW/ruxE36AnvyDDkh+YFEoIzldZqN6IW/tyHgMVPAzsEF3t7Iqqw==	\N	enc:v1:0eMpWV5gkxFsDsfrKTXLk4Qa+4cyx3GJnQ9uxuNmUWc9M5K5QSI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.789	2026-09-23 12:13:08.789
259a120c-472f-45fc-b337-bf7b1068acb8	aaae3424-63b0-4264-b9dd-30aac87c6d86	612410154	SABALE	SAHIL	RAJENDRA	Male	\N	\N	enc:v1:+JD+J1srjqfxYsz2Q5uEukXRXrUVBLc0eTyvbYYcoIisC2+nakc=	enc:v1:7KP7/ShJKhjOISX/jjMD6b1Fz+gNKlWuAIf9bbZ5QtTIquykEc+LiuI/AVzGn4jX9fw8	enc:v1:saIKF3krjd2nr2PqkKrES1zXk+aeAn/8/gjTj0j9lar4I5XvbGlA6/MvzJ912C08+Gqqi98vtFYoJ7JtWmNfpqhpoHuIQrmAoqqbd/tlVNCkksKiHVFLBOzdb8w+xmg22TDctt4AhVwcXg==	\N	enc:v1:Ae3yYCfImshk6tZur4h1Ywzvn0wizHpbT/J3hXPMcRS7nb7lS28=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:08.932	2026-09-23 12:13:08.932
e54bde5f-9d82-46b8-87e5-d3ff43110f19	b9433d46-de57-4fa9-90cc-159ceeecc9ab	612410156	SALUNKE	SHANTANU	RAMESH	Male	\N	\N	enc:v1:+5KEn9vnPaQ6A0KfbKNacwZNIIBrIcvbnnr5hrKxBZLTWinFj1g=	enc:v1:KGiZaCmar17v7K1iXvHzxF5gjRi8oH4DI1wHO/bCW/vT2SninygVQk3w5NMYtJakPdXhnOSPrNo=	enc:v1:NkZUN5dvltNCcy8ZaTtyS7lzv91BrzzsORsDqhrXhoR4ib+/I9T0UTd/lCF62Z0N3+6M5H12tAnmZuEkRz9JxbOmNzwdzVzBnOiAwMlVAzwgnVkXuSlIk+1tR2SANc/dj4Yc96zQJqn59ffFA7FMyl+dVy8VBvwiO33aXlbNUnk=	\N	enc:v1:uEwHwlYsJdHRV4RrA+f8prNDTaw2kY8RccBEoWRUZCcCcLSwAiI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.075	2026-09-23 12:13:09.075
e55a9ae5-cae6-41e6-a83a-917f221fa7ee	d7ab7be9-9540-44f3-9646-8c39e9ca198d	612410159	SANT	PRAVAR	BHOOSHAN	Male	\N	\N	enc:v1:H/MrBq4ONZmpC2tnsGRMyeY8WlZlzQaXtz1Erfj/9BVXpDH/y0I=	enc:v1:jxZktICGv3buYQmGudrBcaWqsqSIRBJZ1DZ6Vh3AeS9Wbb3rQMsE8whGXlQX1vYeodg=	enc:v1:nvprdCuJd3T8bsd+VrBVBMT+WgSJ18IIgl81p5BSfG1z6O6ZPIoJY+kQfgvh8RChO7kRx3dQBphkc8RpS8F0LctSYHGYyt3tyH7mLvI1e4mS/LHe3/6QHSB+6i6TGIplqx373nuorqlqf2s9DN72oXMvmS8CJ1uwWGggMxtzAn6bVX1B	\N	enc:v1:JatHvZCQEbm3JHjmPLl4oWr+zyPEV5ynCOhYlD+iSm/sA5jsgLo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.301	2026-09-23 12:13:09.301
fd8e553d-f2b3-42da-9ba3-eb0e4cc9bcc2	a91239c4-37dd-413f-95c3-f2c43a3a5653	612410161	SASE	AKSHAD	ABHIJEET	Male	\N	\N	enc:v1:c/X66PUeCuAfqy03dBaCN90zW2CnO5UXR+srCW/usm9My4O9mQE=	enc:v1:yeBXF9CrfdExDEJHreuviQjJRs1vKoS76dxw6vBVF/XdBQ/cRIZC0NpALYOdnqnc+Q==	enc:v1:Mli9HXhXUNB43kXm+LEFiFmjSbmyJYD3qQdVTvrrFULUzIPyhNt5ZoRXwpZjGlg0Id4Rk3VKJXPGPAjhfVxVntfrjWdaQmyjdXR/wEMda5oDOClTXhiN2AkQ2BmEzp1LNWjjKz+hRcGXkcGXoKHrNqp7/jbXNF8yxHg1rqh8Usd7zkSYvRSFGOinwuhiDpgGOevd	\N	enc:v1:mVp6djgPeG6IM0RoU565zafZSZ1iIj2araZHkx1N7PSah9q5EbI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.444	2026-09-23 12:13:09.444
97d997a7-6cc7-447d-86e2-65a04be5cb87	88915231-1e5d-438a-bfe9-b14afbf9c9f6	612410164	SHAH	PRATHAM	SIDDHARTH	Male	\N	\N	enc:v1:GoijIu9VuOJK1RI4J0cPZT5zhxLA4psyErtXolo7JgXR6RYlxbo=	enc:v1:LSQWxYTTuN/vPjckL1H2jHQ/m9MKkXKqoXDNtjdqRury1YxxzJz0SDxGUDZK	enc:v1:0rDFEFp49BQnaI3nyqoGeh8ASLWcYiwUN9ndK8qIpgfWC+xS0Y3kb6i8p6D7yA24XggO+HuM8sB6kPRPom/WYy3deD0hRX+S4ogbs5pbKAU4kv+8Xr835Jcqhi6yRXeeBG/rlrBIsfsQK+g=	\N	enc:v1:qTzEXLGN5uHsxkWEVedZ8pjf202cl7V7fhQ6xQQj8iIiC/ihAJg=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.661	2026-09-23 12:13:09.661
e5b3d053-b912-4966-8f15-450359007821	9ec4007d-6066-4873-ace9-1911c82304e6	612410167	SHINDE	SHIVANJALI	SUBHASH	Female	\N	\N	enc:v1:lsC3ou0xcNVjpYstj413lEJd+jDXTb8IARgbmoxAUbHB/1xmiFo=	enc:v1:APqWYRoxiDH6p5SQbSBHGuST52HPaMrXsgY45IUASDTiJRlcaU/waxSAukZBd1BCQuRauo/Fadk=	enc:v1:kAECMz/kbBC9YtgmtuVr2KNQ+1q6Cu6YoQ8fk/CrsrJJHadX+OWIn38j5QpU1fEPpPQIWiu0oekuYeaA3KehPrbqPvbpXSeRkCcGX4U9eSspuDhef9spEmzrUSl38oDy6aVuaRAQI6sfe1cyyx9BlYZV	\N	enc:v1:d1gRdoX1dvXr+7UaYgwTorHjTL2z1oDe3gtKXH/3hk9IdiGbOUI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:09.879	2026-09-23 12:13:09.879
c3636675-e89c-483b-a2c0-a43e7ee2a197	57f53179-efd5-4bbc-841d-edd0c33f8b63	612410170	SHIVSHYAM	N	BINU	Male	\N	\N	enc:v1:TL69Tx6e3UayT086U2vFEySId3YUUO5mt/l/zwKsMIQG4KDhVMg=	enc:v1:EG+nuO3nbiB4Gan3ate02Ue/j7TsEGsGn9eZb6cAZtSHd3n3YTlp05H/Yq4K6a2ODxNSgw==	enc:v1:158/AEWxeLeCWF+czQI7fNXwoFXWyr3lRg2h36gW4fD67FyDGuZQjAgph/8I4+9qZncdnIUZJTBFIySU8B9RO2VeZejfzpyVscWiD1H4yUDzHLGI0jm1CU8bXpb7wZA6nVtjSV0W1z7IKGcxjwqKZmx8/OTs6Vb0ehcKeXM0xcRbLFG1YGLj0+nTfSBUC250	\N	enc:v1:w7nZRdrXPmzT5zSGWB60C7imw+9UcfqkvlbzUFVbkIrJh6r2kOo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:10.095	2026-09-23 12:13:10.095
e5203026-79ee-4fd2-b5ed-f15cb9a85670	e3513294-ba09-4c45-ba9b-9fa65846b553	612410172	SHREYASH	NARAYAN	MUNDE	Male	\N	\N	enc:v1:V/KsSx/NfhPSFR3Sh2nMxOM9+xQ0w1Z1mm+XSXKo4OJKjNCAnHU=	enc:v1:4j3diRHkGbsYXOTiH2Qao6Oo6FPW9+Lw2/1KoXfNZVJkhqG8G6LaYU1zxJ8VjoIsyJm/yaEI	enc:v1:KRs7IBM244kqP4Y1GjFHsiFgApnrca4AxNviYA0yCdXETnSELv1DFnEg92P9WYVTjZTuKLUDg7Apl9w5iBpbpOgz07zPdyuKYzHVR4tCtUC7xTCTmg==	\N	enc:v1:ahE+wZC68WXPzYJqfmb2mi1mq2JReXPXPujHVeqXz/eTfOl3180=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:10.739	2026-09-23 12:13:10.739
225f3097-3514-4476-a764-e0179bb9cad6	9ddc871b-cf3c-455b-87e0-eb60b1553269	612410173	SHRIYA	SHIDDALINGAPPA	RESHMI	Female	\N	\N	enc:v1:aK2S/kuxldAPrgYyIWJd3RK7mdVZKcqhfNFvt3oETGezwxPmrT8=	enc:v1:UIy0f0xCBa5b57HH1I2JLPJAS/hGHvar1S1SvGE5FFe17P/kBokQgNKvx5NwGlbpT+IA	enc:v1:tcZEjnXX4ZC2RPBwecF05XHf/H1D6s/m7YG9GnB6EWpD8SqIgbsGtUkYWd4AtPI4yXmH4Ygig6n3O+xN5K4GXzbJ3WT/j08jJAB8IBFqXmCmNN92M0F8Dw4+n+ZKCQPW7Alo12BXZWs9gwOTUW9pA7QKn4Mk9vnCgV0U	\N	enc:v1:RWbTCrycSUP6zQy9+2u3FUIwExBDGx1/zNTo6vvz/SZfQBFVrCo=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:10.812	2026-09-23 12:13:10.812
5bda919c-fa5c-446d-aa70-689e5651e228	0bb7c54e-f73c-4395-8b29-2f374dd93a00	612410176	SURVE	ADITYA	SACHIN	Male	\N	\N	enc:v1:3a47qYUQsWP+mSdRNQxzGx2gT1pZ7id/o9mdLYE7/u2LbzqkGvk=	enc:v1:q4lW3Dsq2xw6NCl2w4ZCCFArisRw7+WoSPq6WOOMFFFOnwTzEIHnrQN3MwLcKOnmlRVpBQ==	enc:v1:d+Y0hkGUY8cIjuOVIl3rWCeQqxU5Lfg+lrCT2qMEpsnshC6hor3bmOMMYoCte4zLsoQZJqKNem++0TQQVw5L+MvNa+TrejHszSHRSPKMw4UrVpgMP8dHfvdulDL6+1TkL6AlykNt9QQN8E+hHE07lVY0Spd/dv+w8U+wMPiZBV4vfvjMc8c5t06qzA==	\N	enc:v1:Vj+zv+wwCuoNTg+mMQto/04NYqaNaopM4WiGovnWXoksUatFpxM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.032	2026-09-23 12:13:11.032
b8d028b6-3c0d-4f40-92dd-23c99b5efe19	ff72c004-d7e4-4691-a1fa-581c3099024d	612410179	THAKKER	SAKET	HITEN	Male	\N	\N	enc:v1:IuDbxm2s9vmpblpmWzBR/9KQId0JIv3sSy+D2GQMBPOfltqUcwU=	enc:v1:PoV7AMByMlpIcRF3mPqmcZoBGRw1VQPWFtLpAqfbNhJwvkDk9CdB53x1yOnczQK9jg==	enc:v1:gS3v2r5ydPAWpg7HMU24q683zGk8li5AldRXcHP10MsZD84e2S8XE05fxwWTM9qNeRvb7+aE6Dcf5Fvayt/qO2roVLfIy+Vqqiqa6/IgVzUm0il146tBTdzJ376YRVFlRzHrr+a5FNqG2VkvrN1QcfRY	\N	enc:v1:yr8fqAyXzB7hrNAfObChPgEujEIa6qEGK05z7k5REf5iW8Ah2JI=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.249	2026-09-23 12:13:11.249
edad2ac1-c717-47d0-9bf3-8443217e3811	a0a863d2-7ca6-44f9-95bb-01e399346c20	612410181	THETE	SURAJ	RAJENDRA	Male	\N	\N	enc:v1:IMkBk8s0Go2URDYYETGZnN0od54BNmpPWwPHC3g21EUcbxYkkXQ=	enc:v1:T4G6JaLdYjA2PO1Ejt9TnHNczBEJG8Nj+L+PVbjKvCkfl2QpmD/OgjddZUgCYPHHDQnpXg==	enc:v1:tFDRn9cIKDC78if77D4IwR5uwhgfg4tIPF1LZ7vBqqR2orSNwbtDzU4qCv/pU7I2ghXx/kfzs/ypDbQWEx5TQs3D/NfhL26YhuxA5cyWjNPuCGg7IVuvDghGGMN1kCV+ZnMx5n3kU+sT3wxHClMFUMNQ7UgMcZAVc2ezIkEb	\N	enc:v1:hRyt9gt/LEGIqOoQyEuNzygIK4brgbsg4sTDK7BYaBe6w+WwRmM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.397	2026-09-23 12:13:11.397
d7682f72-437a-4813-baba-bda7a27e732b	9f6562b5-f755-4c61-a753-fe26f5fea824	612410184	TIKAR	DARSHAN	ANIL	Male	\N	\N	enc:v1:gzgDPjsIel1y6H77z3jjvFJ2QsdeWIPOGQLGM88/9jwg+Fgk4uw=	enc:v1:bu6UHCjHDyJny2nGnrIjj7J3YUdXkivQEU0926mEzPfVYVu/qcKFsuhxf8uT+6lTl14=	enc:v1:8ZsHgW+raiYyVjosuwzLrS6Ilerg5vj7u22QqTy+K0QHeUQ+8Mu+dPqjnFoRlNJMjtPW8G5tzFw8rXO2EQ8ZXLYSaDF3k41uaXcNikxKiyzKC948J5+ztZXW07HURkLOkNYLFhcGSC7y	\N	enc:v1:jm606U+Py8z5mrnptCTAC1vPC22xzh3HxokWkM/v+MKiibCSJOE=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.616	2026-09-23 12:13:11.616
5887693e-60fe-4644-97e8-3d35d2a21402	8c401368-8057-484a-bedc-0d365b1f9236	612410187	UPADHYE	CHETAN	SANJAY	Male	\N	\N	enc:v1:NeCPdPrZFMxE57LHV3WpCAeZxo99C3SZI3JGxZU3RG4eih5FmWE=	enc:v1:RUhHwJL94gp7h+qrtb9rfm8xLvxqGHqKO5shgy4Y3uOyEm+sU8yyUgUuSPFbsrX1CiJUY4Y=	enc:v1:/ylYliZyKF9hgLIWJk8+CwdggU24WA//Fw9tHktKhbGhXONgFVMx6LigucuWS4HkoCK42KuywqEkguv0mWbM7CuOaWRdnoLv7xZNB+ZnFQWbQ8ApvFVmcoXbDzzhcPxt0MVY	\N	enc:v1:yJwi2Yhcr4Nv+DQm/0RChxiUFUBALWAMMJCIYhO/zVLwySbwWjM=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:11.846	2026-09-23 12:13:11.846
4875a078-ca9c-4137-9f13-2a0dba817991	3a0bb070-9fff-4f08-a9b6-7343b8fbd139	612410190	VIKHE	RUSHIKESH	SACHIN	Male	\N	\N	enc:v1:HegOIcgehyrFJ85Zpfnc+y+dXsxd9rN2qW6jB0DioQt+BTXkG9M=	enc:v1:YzO5Tvqo4qvVP3v5NTF+QMKjNh81JqDiSt3fF8+3WErSrvv/iDqyRFpbN9xueJvtqpWR1QWPwQ==	enc:v1:ecJFULbp6QrIHe/A6u2E+C6RuxV1DNupw+2rpR3sbOYerEvs+PImw3KZ7ZFuTDRsJHhre6XJxeS0V7+JQIYQN/b8YFbvo/PUqwQfivSaWfwlbEJM81tV0AtcGUZzQJRxPgyPVllrZkZdnQQraKHlmM/zBje/cK/Q8f+1fdffunJhQF71dmEJoen4iwyWWePVuKS2hd0jRQM/aWE2Mhfholcvj1Qpcvg2RJywVJf6uw==	\N	enc:v1:2Qmq2/gkKXbkqrRJJy33qVmy4EYVLU2SIgLqeq4FRD5K1j/SGo0=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:12.062	2026-09-23 12:13:12.062
7dcabde7-4f0c-473e-b969-c4f1252d6bb7	2a77738f-20fd-42a7-92d8-e9df28ca3cbe	612410192	WAKCHAURE	VEDANT	VINAYAK	Male	\N	\N	enc:v1:C2Xothhe1JmQgBT7PAyr3Rg8snHe2vGpORAlRgSHLSDnBC58BsY=	enc:v1:ujGOIvhzpPlzBfhXXJWpYzDJe10Q28pUx8G5e58HVsHCivW5CsDQyjpLHla+5DbrevBV5UVkOhO2	enc:v1:KMBUgiTDgWonzJHll84cHvEv33oURDzTP8kndOoCkvbc42nKmg5TOU11o2lHnJEHVrJO4/9B0DdgK3FkWbFJoOhWJ1K24cNGBcDfJ8DH5hjVBitCOJZZsaksyGRnEE1zfpPzK3GTT51WU/oSLEZKXN10gw==	\N	enc:v1:5tlCalOQZbT+pHCsEQVoscZYrBwm7iw54HS12g9T5dULAskU4As=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:12.206	2026-09-23 12:13:12.206
4c6b75cc-42ac-4245-8161-efe8b9a6608d	3877e9f4-2929-4971-8e3a-61a695347ba6	612410195	YASH	CHAITANYA	PATKI	Male	\N	\N	enc:v1:Ep/2SY0thTtBEUtw5LKLHPgBJYnyXQZ/jcrEqnr6LUA/5bT5ZQY=	enc:v1:bgA/jXmSt3Inx3cZ2GpvP7Jn5pf8vEiRyi8WupZ37y/jqwjv3zKogsRt2TNY	enc:v1:/2/2HRePdHdNnyxVKS0yn8bmDKc2Hxplw4gY/1XRXPlr+Dh5WWys+SbxokptPUezO5dWHKoI3Wd3Q/CZkckL/FGUHTisDjdsL7B2ZYqWlNKmen99kC7QwTmYjLIFVL3qeZAlGF2x4o2u2Nh9LPibDT/c/Pes3lqKjQ==	\N	enc:v1:V1e+t3nE3lfL38JpFeU1QC0a5v67APkLO/sj5zltB5et7nwMtGQ=	Mechanical Engineering	BE Mechanical Engineering	2024-2025	Third Year	Div II	5	Regular	Active	\N	\N	f07c9cd7-d933-4222-ad46-5f36c478b789	2026-09-23 12:13:12.424	2026-09-23 12:13:12.424
4d533dc6-ea0f-436e-bbb6-a220398f4cc1	18346c27-f374-43dc-a7d7-863e1b3183a2	612302003	MAYANK	PANKAJ	AHER	\N	\N	\N	enc:v1:z4Fcmh1c8hKqsKA+zzkdze3JJqwZPqur6LtSQ3174goI3dsX9IY=	enc:v1:xrDdMBHgcnPJsxyIEz+xDK8Aad7/11U7f/+xZevLkJGmsBg2aeFvp2ry23OgQ/QOVuqeFKBz/g==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.136	2026-09-23 12:13:13.136
2fa3b13a-ffd8-4628-a410-ad69f0458b80	cf39f938-d260-472f-8844-ba3e471af285	612302008	RISHIKESH	SUSHANT	BHAROTE	\N	\N	\N	enc:v1:AQY2Mpx8YA+k2uNTGxRWcgOX4OdqTYa+bK3StZevV71OEhtinI0=	enc:v1:m3qhQxiqXU6eqkN0URPBSPJWrzZInS+o15KZHTGxLipHmNYJCXYVMbLjizHD1hAF/CZcFOijWAtdbg==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.428	2026-09-23 12:13:13.428
c944fb23-c334-4519-a024-50fb8345a949	abd0ef1c-ad54-4c89-80f7-25d873e8a837	612302013	RAJDEEP	HIMANSHU	CHITNIS	\N	\N	\N	enc:v1:PnZ80pVdVrLoqkrYElStnOLiHbMj/cEO26nDBq+lUfKSd4h6Zs4=	enc:v1:RrEn7lggemyJxmkmrp6eSaMft5pOROQ7IK6555xhHKvtICmvxBok+LJnULGae2ycGDTWsbIRCVcFFQ==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:13.816	2026-09-23 12:13:13.816
3e53c2dc-d87a-4c26-98af-d1835b0da579	097794ea-0197-4af8-81b8-40494b3b811b	612302020	GAURAVI	SANJAY	JADHAV	\N	\N	\N	enc:v1:xPOjyG6aalbZkF5vUAQRwhDWWQKqGGoWkEhjsYIb1HpGVBVX8Kc=	enc:v1:IpKbhOhgQKMQClvifXWB7mDRqKVf0V7Zh+5WE3odMignbBPXV/8kuEok0Lky1pT1b9ktKy34ZMbT	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.355	2026-09-23 12:13:14.355
5b40c625-242b-46bc-966f-08ca859ad65c	ac50370d-1a95-4fe1-a8f0-a4ebdea064a3	612302024	ADITYA	VIJAY	KASOD	\N	\N	\N	enc:v1:Z+o0/GfHVCH2+oxZEIBiSlLC2R2BPZrHeqE9+9Vh7BAOZZ7hGDU=	enc:v1:FSsZ6kNB+Cr5VaCTLKc1YTldq9HR/R6SumdXb30dlCKthVIWKQc5vNQrI8VS1FZueIS1SSMutiw=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.647	2026-09-23 12:13:14.647
8cc96641-e841-431b-8b05-6c1ccd8d195a	6cf7fdbc-3bf2-41ca-9eae-f9b5c5df9a83	612302028	MAHENDRA	SHESHRAO	KHILLARE	\N	\N	\N	enc:v1:Cf2dh5LtxIAbXXYCrlYlDuvgAZ7ZqnSeY3JMbjdCDesjEZvcjss=	enc:v1:bm/lVth5psxkQmEVqnztbqeJ5SHWgntc3tWPHQIp0rxW3ieKx5tVfIFLspAjom4nIl7f7jq58gb1tVc=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:14.937	2026-09-23 12:13:14.937
a386753c-4a80-42bd-8915-88e6024fdb61	9b71bb6e-e3fb-4c6c-b620-ffc7f4df3567	612302032	SINHA	KASHYAP	LAKSHYA	\N	\N	\N	enc:v1:cqs7ibLTo7/AFixAi+2pE0iQZg9eu4tw3zJmTMBI6dfFTfUtMF4=	enc:v1:p6ryg/FbnLATMQp6Y9EWNUQxTucAsQLef7+zVT2qamLdxd104G9k43WpgZtAwM0QRjh7pKA8KH1Gag==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.24	2026-09-23 12:13:15.24
70fe3007-c62e-4190-9cfb-6238a936cda5	9f71d6dd-0f72-42c1-9f19-b5ae3cac46f1	612302036	BILAL	AZIZ	MOHAMMED	\N	\N	\N	enc:v1:9IcIXdRrxSHM4fBbIKNSzDvRq2fU6zU0TMhJfs8vhwwlTlc8k1U=	enc:v1:PWScLErGLruUTU7uMcyabhDY+2toszaXi/oYjb040ejN6HLwY8LBnOFGi6lOaF1SHlPquGrCNYylB+o=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.525	2026-09-23 12:13:15.525
db1eb9ae-f3de-47d3-9730-89f6545d2cd5	0e65413a-5482-4071-bbaa-8ce11d8caa4d	612302041	SAKSHI	PITAMBAR	PASALKAR	\N	\N	\N	enc:v1:ao3czb60W5GpqIK4+FBFlQ9zKgCkHf1BzF4f6beXo8Cj/Y8LpjY=	enc:v1:SbcB8VjhdqzqcAr3xnLqHbseei4gfUVG4L1xTFDCotFJTqLC6KBW+dyMQAoKAUjYpb0UNwV1PtUIEDs=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.872	2026-09-23 12:13:15.872
af86bb35-fae7-49ef-9d3c-1ad7dfd08310	3d03650d-c7fb-4fd8-be89-f2c884abba64	612302042	VISHESH	SANDEEP	PATADIYA	\N	\N	\N	enc:v1:bjnF8PyKp+mdAnMI0w6MKgzosV/hi9uW4J+uekPiPt/gMVQirsw=	enc:v1:1UlTxYIosZdUEN3REuVL5zhvCF+UljqLP4+FMXWvC16pabnoZO6h1XHXIOB/QsARGnDGtC0fAQZ9ZqI=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:15.942	2026-09-23 12:13:15.942
69275b87-1c3a-4e0f-8d2d-53a430589310	8059cd30-ec57-4c91-875b-03b9512e984a	612302047	KESHAV	SHASHIKANT	PUROHIT	\N	\N	\N	enc:v1:H2v5mBpslIo03bY7hPuo5VYoqApKB7YhKQ/eBnFUQRernuHM0Gg=	enc:v1:rykNPGKqJ/HtA4QNJGJ4G3gyBwFgmb3KAE2cNKwkrtaiTtLe7ED/PEF5hV20ZkMRriSITWiwb6d00Q==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.289	2026-09-23 12:13:16.289
62f6cb80-7ffb-4818-9722-31fe67f949de	777dec66-a91d-4956-9ad9-4055f9908751	612302051	SHRIKANT	NANDESHWAR	RIDHIMA	\N	\N	\N	enc:v1:Wo0/AHv/lJUHPh92GCVYsqYvJjFTZNXMy5Am0J9l2b7IBuCHOzo=	enc:v1:r6ffnnjUXguTTctqHdpACM4iCjlAGURROQ6A0wJMIdE6J5rtsDoHEib5xsoBNNuPvuXPB6DZ3Nueww==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.576	2026-09-23 12:13:16.576
45b96535-045e-4f22-b4e2-db2e40bde9ef	6effcabf-16a7-4fba-b628-5505960c1661	612302056	HARSHIT	NARESH	SAOSAKADE	\N	\N	\N	enc:v1:s6vuHmeY0FwPwAbdN4cQtILmBg7hUD+qQVA5qmK6ilICqau1MaI=	enc:v1:Z4VpD0AB+HjwHpCvgbwP07+j9BFcbfwRoL4F+hNVb0ucQ9wmfTZM3kDEsNAiT3URzWz1BBAuAkcnwnSu	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:16.856	2026-09-23 12:13:16.856
e29f6c77-1a46-4145-9bf4-12967889d08b	adaafee9-edaf-4e03-bf60-b5ff167e51ab	612302060	SANDESH	GAIKWAD	SHREYA	\N	\N	\N	enc:v1:x3tp2SLzeZXlpzPNnq+1FwcfF6RC8xxExvlHHyuYP0ehrjYcbWg=	enc:v1:k3ZgLm6+ehHqwAfFlEUJ8graym1GXDx4POuSTm84wtVsqHp+Weazb1aCPbFEZZIYfinXmsvjgjTC	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.139	2026-09-23 12:13:17.139
df87ccc2-e389-48ee-8a7c-5503e748657b	fa365b3e-af41-4eaf-9d15-e1b9d0efc4a9	612302065	SUJAL	PARAG	VAIRAGI	\N	\N	\N	enc:v1:sdR1FMyDu//n3kYLSqsd3vlItUSJfVS10BxFBLfzLK9U+YlhCLs=	enc:v1:9o/mpxo2oqyvwH0ibAWJaTKUhWIzjDhXffSl9LTsfxTdvKm38JOrqgM3CDnbmBxr049VXadK5UZwuw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.49	2026-09-23 12:13:17.49
ace9aff8-60ca-4fb8-8780-5a5581888db7	f16d3c07-91d8-4d65-9728-da9ef319f051	612302067	SARASWATI	NAVNATH	WAGHCHAURE	\N	\N	\N	enc:v1:RKJSydk1BW8NyQhxD8lV7ZmCjaVhnkjCYUZUL2fpD2v75un4QLs=	enc:v1:FsEnUZyPR0ZnofymfzPBEHb2vn4aV+JTAI8VPZBwUwOcOI3YiB7eIbNCupbhGBKyuvpYvRgrE/tUu4SQdQ==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2023-2024	Final Year	Div I	7	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.631	2026-09-23 12:13:17.631
0a623cbc-e8b1-498c-b571-ac5a22bcac13	c52e9fa3-48e0-4fe4-b36a-28ad8b226cfa	642402002	SURINDAR	WAWALE	MAYURI	\N	\N	\N	enc:v1:3dQv07Ke8xRgMGRBvf1j/gAcVG+PQ/Me88djcRzk8ggKu+EflTc=	enc:v1:zpmEc7V0vldPDKaTmL7z5qMeV+8EiKXeEqwNe86yRvmTrYJnGsszmgUCeQ7+55rHmLNRqYNqU9Hx	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:17.911	2026-09-23 12:13:17.911
c21892a6-6d44-42d2-8a00-d8535c03466e	69f0985d-ed42-45ca-a1f2-0b1a806d6480	642402006	NIKITA	VISHWANATH	PATIL	\N	\N	\N	enc:v1:8iFlwYUVg86lofEHDseJZUKhMbThVUi2PDctI1rkTiMX+5Qv1LE=	enc:v1:fEEN2wYq28Z7JaCCax8UkB7Kb+rkI0y06V7ImWeI72qYNEqwhanXPEHbh7u2AAIDmRkjWSJ/clE=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:18.194	2026-09-23 12:13:18.194
32d8c59b-7d14-4f20-abe5-45126b62e42c	eeb38934-01bd-4cbf-8868-5e052f1b06bc	642402010	ATHARV	BHARAT	WAGHMARE	\N	\N	\N	enc:v1:+suZBsmHOvNAUTOQfiG7YZc9Q90RV0cKjgzAWpApcXdLRHyFZuU=	enc:v1:p3HYcn522fqY7pwPUuyHOeYhvQlisDLvz/EE1jBcNpc0E0daCaPhibAK2/hfiopXbwXdaMEhs6xjtgA=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Div I	5	Regular	Active	\N	\N	8423f0bd-6bbd-4aff-8c2f-34a9b39269a8	2026-09-23 12:13:18.54	2026-09-23 12:13:18.54
bcc21266-888a-41ff-95fb-6521865aa85a	f2f8eb40-0f4a-4944-85ac-2ad37ff8f035	612402004	AHIRE	JANHAVI	SUBODH	\N	\N	\N	enc:v1:8iTXCjF3TltmUl6YQ8xe1NNLvbByBYnhvpUnJAUwSqUtAQ6qxZs=	enc:v1:g0ewZAbMavHKPKKMbS3lsb+R1Z1Jqo5itw0y00VMkBdtiZVyOoy8Tux/mN2ViK8C9ZlioUK9pnTJ	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.114	2026-09-23 12:13:19.114
87e400e1-9753-4905-b1e0-8012f7cc724f	bf3fc0ec-426c-49c0-b096-155f1963121c	612510073	SAI	RUPESH	JANGAMSWAMI	\N	2007-10-31 00:00:00	\N	enc:v1:PIb3Lks+J71vhdPobYgCcXewlWkp1r0Z78eUbUHnk9Zvc5Li1vg=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.017	2026-09-23 12:14:12.017
1e7c192b-f6ea-44e0-8e79-ec0938082034	b2d7bc1d-1576-4f31-bae7-1d04ec2bf4f5	612402008	AWALKAR	SWARALI	PRABHAKAR	\N	\N	\N	enc:v1:PMACWLxztdarWdhKauSFNMoDaUqgaJO0jxD2tt0JZqrHvxkcFLQ=	enc:v1:42rkAjdIbCtyRG26t91yHV19IUQWSUWJo8EnZUJjUJQgJFiMaMS8l064J4+1JGFgnjwmmsSwwl9Y4Hpn	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.5	2026-09-23 12:13:19.5
28293315-0720-4d7b-87e9-0a8f05db3d39	4220446c-ddef-48ef-be7c-a19bb195a88a	612402009	BELGALKAR	TANISH	SACHIN	\N	\N	\N	enc:v1:45/k2mob9mfL5qoWwzFgUw3N6GGTHKK3E9gZgcK/7IotkFDGhXs=	enc:v1:Ayf74OhEiwRzR+XdPEexPcH0VidFmWuJy6aY6TGoDSr+i+IHdHSkMj/4FpgaxdaVeF0UCJtGI/sg	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.57	2026-09-23 12:13:19.57
eecc0aeb-ceff-4df4-868c-a903f7acfbe7	7b1a97b5-6b4b-4cb3-95d7-35c04a28bf86	612402013	BODKHE	SAMRUDDHI	SACHIN	\N	\N	\N	enc:v1:jt1LqDUwNNJVFM977O/VhpR/IWgpTroWJA2WHogBprL9Dv09x/0=	enc:v1:qUbLPP6qRmyv4e4A/keIFwcXItJr8u/MxMhw23SilkA4Yy7Fnz+EAuTdy1JwU4dqq/fumYdW4rTf	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:19.864	2026-09-23 12:13:19.864
13b35260-0712-43eb-8870-0a6231fb9f5c	80c583d1-a13a-443e-b60f-50fad97bc68e	612402018	DHOTE	SOUMYA	PRASHANT	\N	\N	\N	enc:v1:k8wRbM52ZPUUilGuATMFLwTt3y3YnyUMbJBLcKzL7FpWlqEzmhk=	enc:v1:AVJlSMNz2xuxv8VZDK6WC5LGzwwaKl4uxTaHuu7mWiYvdqXR27tb64FwAHvtCAvPj/c+lHQTVEo3mLM=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.226	2026-09-23 12:13:20.226
d630a1cb-84c9-4581-9f2c-2ff1a88a31f6	fd9406eb-341c-42f9-a8cf-8cd4964f0b28	612402022	GAGARE	VRUSHABH	BABANRAO	\N	\N	\N	enc:v1:B57ibDqEYCTKlIq/Xa1q3OlkRPmHU2FdcP8qHGwVZOpbwRsQZ4I=	enc:v1:63jF2dizSwSDY34dHJzta+MnUGLLTYMDrGZmlhePylYrb51YawlftpTADiKA1FYTwGJ/QtSnNj7dcT4=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch A	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.506	2026-09-23 12:13:20.506
7f968f91-1f84-4109-9123-76378ae1a36a	d9d6da96-8a83-456e-92d8-a55735e35746	612402026	GHATAGE	PARTH	RAJARAM	\N	\N	\N	enc:v1:O4a3PKDXgIfmqkmJoyDBtCCWR7Rf6+4fLoize9Z1NNHmd+5G7og=	enc:v1:W9PU3rxRNufOMHerV+3cmtSN34/WJ/TZ0oa3JDNsbpP/l3viJJjx/X/mHx8cOdLG/1CSzE+wyCT6+w==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:20.788	2026-09-23 12:13:20.788
ca9acce3-dae6-4d1d-9795-b96476d94f06	a0a5bd87-635e-4830-a0cf-914cf3e03c29	612402031	INDLA	NARESH	CHINMALAKONDIAH	\N	\N	\N	enc:v1:cW8pL0ee66MS8tHYLuUylpPOeHNWFbiGtXa7HByT2FK818zcRJQ=	enc:v1:M3sNV/aUuh26ZUKyPpfRLohzIVeM8KSX9JUBmbtnkUN8KQqQ/XoP9TXJqVk3YFRHkZE613aeWULwwX4S+E4G8xIc	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.144	2026-09-23 12:13:21.144
b995aa46-8b1f-41b9-8bb3-7da3aca092d5	9862e234-f813-42c2-a53e-4dba1ca2036d	612402033	JAIN	ADESH	MUKESH	\N	\N	\N	enc:v1:n9f2sk+01VCJk9urDZA6JG5uhRWzrGshiGceSbgC0bkZHxbZEoM=	enc:v1:q1D8pXiTDlRhx3JmQPQJSllBZ5R2sCFQwxuvj1ph9f+FIzvSu/nm4/V+47ordCUfRA56LVO6PYXy	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.283	2026-09-23 12:13:21.283
0b84391d-d5b3-4af4-94ee-84743cb0a455	f3ddd698-c587-418d-bf01-e683e2a92efe	612402037	KADAM	SANJIVANI	VIJAYKUMAR	\N	\N	\N	enc:v1:gMMS0Em/LLhWqqa5x7waQDpb5S3kgnF/iPuUdvWV4ynX9hMFwUI=	enc:v1:VrXM/AxWdk9iLMyIlc8s2pzkEldG01Ls4MUqhRsEzg2gmHwwZVsviitYKM7ZfNk4Olc7wptXjWWqawHqQw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.563	2026-09-23 12:13:21.563
25249059-e0a6-4cca-971c-dc75b910be3a	c0f30704-f8cc-47f8-bebc-26a988d20450	612402041	KAVYA	\N	DOHAREY	\N	\N	\N	enc:v1:z7JEOWBds1lkPe0GSsZQD59/sN4w+rQZuzupfyewjI37xa/o/JU=	enc:v1:To3pohiVa57Jazz9WGDZ8fc+6cHM16Nk98Q0s2nUytdlRa7ks8GHw9cy9oQnq1oREa/PUkdLQmui	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch B	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:21.841	2026-09-23 12:13:21.841
13b688f2-cc0f-4014-9655-71f0e7a806c0	31025aa0-c785-4076-8d86-c94e4f4243ab	612402045	LABADE	PARAS	ASHOK	\N	\N	\N	enc:v1:zYyuZYyl0OGoPJVVt0aZ7VnD438fdj+d4SXHYdt+KAY5oQ3DQZI=	enc:v1:Q9WOkSE/40xDKZUIaiOSerQ7bhOk9V7UnZpsOjHt2cMzW1yGa3F64oyHwkK+wZU9GoV2OimEh/Q=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.118	2026-09-23 12:13:22.118
26c36408-820c-4a05-b3da-ab5db2cad3a5	3caf2466-830f-42ac-97dc-723ac4c0e9e0	612402049	MAURYA	AADARSH	SANJAY	\N	\N	\N	enc:v1:BSdZp2ifKQPVKBLwoNnPKcRqIJWEliKacRtw50H7aqcmUedbF+c=	enc:v1:z9HQR4TWnkpvpqRhKPDehaIRrNRrLvT/vlf+uQJKfoPOEpptYuZ2UqxmX69E3RFPpKr6vyBgkNvC	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.409	2026-09-23 12:13:22.409
9d614782-a65b-4b5b-8ba9-62076f7c7a5a	e76b2f7e-5fa1-4c93-aa0e-8a496e78957d	612402054	NIKAM	HARSHADA	SANJIV	\N	\N	\N	enc:v1:cEI4t2+W6VvCF7S+/tIo6tT8UXtu/yt9bLKi5XlMpBQiIsiXSDs=	enc:v1:Nan392ZIXCA7fTmOvAMV9n1HcjxJMFbBvUIhuEAP4y250Y0ZkdhVI2aX70UzmOqUIeFn8kI86ly7	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.77	2026-09-23 12:13:22.77
8862ede1-9489-44c0-aef5-b7cd093870b8	738f7aba-283a-42df-a5be-aee83b259d52	612402055	PANDHARPURE	YASH	AMIT	\N	\N	\N	enc:v1:BI3Ae//kaoVN0WPxLgOq+rQJ3xAtJW6duUHKwk7NfSwnlFlhZa0=	enc:v1:5ecuzXo++NQ8NDWafl4N0ABgUUhHvF0DARifOkDDzfsqFtZjPcbiuRpRbvLX1gvtDVhwuaq+rA==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:22.843	2026-09-23 12:13:22.843
044e6378-8478-4717-9503-dc881b9fb2c0	2aeaf21b-6b40-441a-9771-415b0efd4197	612402059	PATIL	PARTH	RAJENDRA	\N	\N	\N	enc:v1:WbX0f1SxDZ56LXKF687GlEj+h4DzEalIf3bQEe4GCgAXzXNnF2o=	enc:v1:rDroeGNVMVtfyWbhHNlAiBAPFw2NIPyK5EwsOMVqyIdmp+4CSirNOgcOeE0uQBTynPKc2XMOjZPV1C4=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.12	2026-09-23 12:13:23.12
8e0da6f5-bf5a-43e6-adfb-1f08bfd4845b	2f9e2601-52d7-48c0-b306-6e0086e17588	612402064	PRADNESH	GANESH	KSHIRSAGAR	\N	\N	\N	enc:v1:P8mG4yl93HsF9sUPJ2hNmgc7fqAbCrYqkpg3XvwlhQeyso5qT4k=	enc:v1:Mmxlo6Eew0iugA4PzJAoD/mq77hSGyOjc2usLkEyCUpfBXJEWjcWzbF1oU5LCmabhVWceDCvniZwuDZ3zw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch C	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.475	2026-09-23 12:13:23.475
18921098-2a04-4fe4-92d8-ee5a3fb3b7f7	1b0cb1ac-4fdb-4d94-acb6-3b46bfd9fdb3	612402068	RISHAB	\N	SEN	\N	\N	\N	enc:v1:6E1xK8RN9sbOFtPRz8qurulRKpRUL67IhUcpp3PUKy66KTPxsc0=	enc:v1:pm3pvdk6bXJa3p6Fa4X/M0475zVl2wfvsUjLAm18EQ573IgkXaafcIixrR61o2kzyTvcMWs=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:23.752	2026-09-23 12:13:23.752
894a8320-4a50-4e7c-bd47-a6ec14c2c08a	5c3007fd-2be4-4325-9a75-65cb1f28a159	612510079	SARVESH	PANKAJ	LADDHA	\N	2008-12-01 00:00:00	\N	enc:v1:a0vbkKWPV6JM5RT4ZEAYzZzIQsIJ2wd8880k1UOp3qeQbo85ynk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.472	2026-09-23 12:14:12.472
884626ba-0f7c-4d65-923d-317ce790f4db	e99208ef-0e95-4094-a91e-d53b63db93b2	612402072	SATAO	VEDANT	PRADIP	\N	\N	\N	enc:v1:VxkBWiZp8K+NUbclb28fRCV+7BXRAPOdLo0rlu9f6tmBC49KONw=	enc:v1:5HVY1epStSoHBODOJJ2sQr9ah+100h+Rz0qk35uhBWiZHCoWYsytEovjxFM1joJUqpdI4NgAv6aS	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.03	2026-09-23 12:13:24.03
5b2acaf3-30b8-42a5-b74a-ba84faae43d2	96405062-ccb0-4c28-9777-b389b19fe75d	612402076	SHAIKH	MOHAMMAD ZAID	IMTIYAJ	\N	\N	\N	enc:v1:1DhhzqqPRfWkfSJVB/k5GUQfugnyELY65Ih4Mu8Z2G1Nw1MtoiQ=	enc:v1:TOoefAu4kEIw9GfCKL9krXMkfXGjh5LnA2ROxL6C5w5a5xCORYSzb11UpDpD8pGNxFWlJZDZhDNqmA==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.306	2026-09-23 12:13:24.306
7e491df1-f8b2-4f1f-9ad6-3820604747ce	e52a1fa6-fd13-405b-a773-87d15967ae61	612402077	SHARMA	ADVITIYA	TARUN	\N	\N	\N	enc:v1:zTcpA0stLp1kxfXxI+T/RgZAfJskhEvgCQBrEyL0vf+mUXWKT/A=	enc:v1:XACH95pOFalvmMp7PK0Cjxbc+PEOWq6n8UkOmxs0m7iy+Kf5vWKtZpl5uvRnQNOcGHKnHPz7JCg=	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.376	2026-09-23 12:13:24.376
d6040611-f221-4bf3-885a-4663d81cf9f0	369cd9b6-4148-4268-b1a8-4c2fdf591212	612402080	SONI	PARTH	JAYESH	\N	\N	\N	enc:v1:Q0rjsmSeHgd+7q1jHbd0BPqBDytWaL0uGqnvLfICuiXYNAUYyzI=	enc:v1:9pICmymLwJeRHAjpx6tP2T7Kcun9qxCSpBKYcn2Vak/yWX31SZquhHmwXqK5/gJ+45B+ExFePvdD	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.586	2026-09-23 12:13:24.586
742c5f4f-3886-4213-b96d-fd2a3b1a0da2	546ecaa2-4834-407d-93d3-041b0ff20ca0	612402084	TANISHQ	RAJESH	GAIKWAD	\N	\N	\N	enc:v1:Sjzu+TXVFmA+PXQ2GNGnuIJlfHBvc+u6WV2No0g/sa4+wvrVFBA=	enc:v1:1aOEdbn1VE5MQvjb5rou5aoCbW/TiiYQLK2KCxlKo392FQTw829kvSUbsbc3q7KqTRrCWtEVDE5kvw==	\N	\N	\N	Mechanical Engineering	BTech Robotics & Artificial Intelligence	2024-2025	Third Year	Batch D	5	Regular	Active	\N	\N	e7e4d540-4a87-45ff-b6db-d7df0037c6c6	2026-09-23 12:13:24.868	2026-09-23 12:13:24.868
b647aeb6-7990-418f-a122-0ef73dbda12c	56e8f496-03de-4c39-a7be-566b49e829cd	612510003	ABHINAV	GANPATI	KUMBHAR	\N	2007-01-14 00:00:00	\N	enc:v1:jlFBQDONMqBoaw6gYfqwJ5eLuQf6AyVjN46sj1xgN3vEz3N//zI=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:06.904	2026-09-23 12:14:06.904
1b276072-679c-4f16-9d4a-ad98466f5984	a8610f93-bc54-405b-ae7a-1500a4cce5b2	612510008	ADWAIT	ASHISH	BHADANG	\N	2006-04-12 00:00:00	\N	enc:v1:xpcwNF1jUO0HXGETi3RvvxH6/nLu54gCDpD4jyiCoS68pfFM3YA=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.269	2026-09-23 12:14:07.269
7c3f1105-92f5-42ce-8a93-27e355d26d57	59c5fc77-5681-4e10-aced-4b4bd26d60be	612510009	AGASTYA	PRABHANJAN	WANDREKAR	\N	2007-08-15 00:00:00	\N	enc:v1:ldIbfgCpOzE/54ZDykFqsjAvuNQNgtXUqpU79x68qyfKLf60vnk=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.341	2026-09-23 12:14:07.341
ebca99b6-7757-434b-99f4-9406b9a23010	ae68892f-79cb-49a1-9b4b-f507e4036eb8	612510016	ANUSHA	CHAITANYA	BHIDE	\N	2007-06-09 00:00:00	\N	enc:v1:nx1m7qPsiXIU35PEzFaMcm8r8vKh6cv5CjVe47/XxxJeytX+C+Q=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:07.844	2026-09-23 12:14:07.844
8ab50016-b377-4be8-a3a7-0edd60daf8d5	26d3c045-1acb-4feb-a50a-792626b39080	612510022	ARYA	SANTOSH	HIROLLI	\N	2007-04-01 00:00:00	\N	enc:v1:DKnTjbWXP4elLgs5Oq8SrXhPPPxU49gtWQk+6Eirc543YbmJniU=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.315	2026-09-23 12:14:08.315
f37c39cc-cc10-4b5d-b97a-410af5bed323	2b16b1d6-fa14-4047-9989-dbeeb25d7f40	612510028	ATMAJA	\N	DEY	\N	2005-10-12 00:00:00	\N	enc:v1:M+pMdBg5ory6nLWyrMb2aLmy1bQfvftOYeeFMADspI7PF0rTqDI=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:08.747	2026-09-23 12:14:08.747
bfc7fe42-a7d7-4001-b5de-22c24627bf2d	e20eabba-a48c-422a-8d7a-22415ba5558d	612510034	CHINMAY	AJAY	JOSHI	\N	2007-08-05 00:00:00	\N	enc:v1:VHl0P4BRSid7SrwiiqMCce0gI5oegOJ0GMj/TgTw8XEXl83lTus=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.18	2026-09-23 12:14:09.18
064d4c89-64e5-4b47-a607-ffab71b51ca7	bade6c0f-6665-4f90-9296-82311c19455b	612510035	DEVESH	SHANTANU	DESHPANDE	\N	2007-07-28 00:00:00	\N	enc:v1:y0ENRc7HQXy8r9QzZ8Pcs6boZAPom8H3v3qlNEoJ1ARRWDhABF4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.254	2026-09-23 12:14:09.254
d572c674-f7ce-477c-8f88-12580fe778eb	7ebe3e90-9101-4b77-91bb-8d58cecd5cd4	612510041	GAUTAM	SHIVANANDA	KAMATH	\N	2007-09-09 00:00:00	\N	enc:v1:rWN5Vbh1mJLqBepX8G4ufrJIRpGeQf+H2/l9kb4QW+Df/b1SIqc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:09.682	2026-09-23 12:14:09.682
59e98e50-8891-46fa-b77d-ad4f3e7fb75b	02490e3e-7d3a-45b3-8bb9-e4a801ac90e1	612510047	JAY	DHANYAKUMAR	SAWALWADE	\N	2007-05-14 00:00:00	\N	enc:v1:VFgvx3xt008NSN/nj3JH1nVDMWcT2K3m9gR/5fqpmYAemaYftR8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.11	2026-09-23 12:14:10.11
f63bf280-a5bd-4108-85ed-ef62631c3c91	9978b68c-705c-4e81-a94a-d6de0785f2ff	612510053	KSHIRAJA	PRASHANT	KHADE	\N	2008-01-18 00:00:00	\N	enc:v1:YuumeCFlKpwn53Pe8C/hQYUY3NzKrpahK/0Jc7P+hMK4QdTS+J4=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.551	2026-09-23 12:14:10.551
052b6039-6ad3-4835-887f-cc81406fdd79	3969e733-54f4-4515-92ff-8d4bffd1b896	612510059	NISHANT	UMESH	KULKARNI	\N	2007-08-04 00:00:00	\N	enc:v1:D56PGbgjF4snaIXSzxFBeqOPAsEZ7ROjNZtOvcAskIeYZt8ANv8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:10.987	2026-09-23 12:14:10.987
60f87303-64bd-4bf4-abb4-9056cd0ae02f	5cc2c089-fadb-44f0-b87e-7848d3ec4c9d	612510060	PIYUSH	MILIND	AMBIKE	\N	2007-07-30 00:00:00	\N	enc:v1:UuJHVSdyfOZe29/OQX6SEkCdn1DjLCsbWp3PCyd0/LJkC3cRVJc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.058	2026-09-23 12:14:11.058
82d40ed3-6ef8-4a91-8355-dd62a390d430	d25c7325-f129-41aa-9f9a-d1e5ab2093c8	612510061	PIYUSH	NARESH	GAWHALE	\N	2006-04-12 00:00:00	\N	enc:v1:17ioV2VBH2A8ZTWrsihzRpeawFOZVZD2cEc3mZ4LQ3A+g0wm40g=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.128	2026-09-23 12:14:11.128
daf7445a-0d38-4178-aad3-8e5c9cfedb26	b20c8753-5f80-46b1-a15a-0a7125f1ebc5	612510067	RIYA	RAHUL	GAIKWAD	\N	2007-04-21 00:00:00	\N	enc:v1:jvolVhb4iGxSzbriNZ8uPJ/qF2KzDHvhP3mLaAsUyiVIXZv8r0E=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:11.574	2026-09-23 12:14:11.574
daff7f14-7573-4b0f-8d63-07611bf89efc	e4d72e67-699a-411e-8fde-cb048f38e05b	612510085	SOHAM	NITIN	KADAM	\N	2007-06-09 00:00:00	\N	enc:v1:xyResPIzdxm5sUpWTpGuedmqTquboq7POGNVDGeDNW7urmaePCc=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.901	2026-09-23 12:14:12.901
2d4a806e-c72a-4691-8a89-bd8484c72cbd	6d477cb5-094f-4ab1-a980-99b0fad9bbbe	612510086	SPARSH	SANJAY	GAICHARE	\N	2006-11-28 00:00:00	\N	enc:v1:oAkP4WKlDBrSn9X6+VZgStHzDRRfwuX+ytprk656O2lIadzjwk8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:12.974	2026-09-23 12:14:12.974
4b6dd8fb-e505-40c2-b46e-889b2d597c98	5574f5bc-ec70-4320-a32d-81d069f3f1ad	612510091	TOSHITH	MAHESH	CHAKOLE	\N	2007-03-05 00:00:00	\N	enc:v1:6zD/D1dogf5RXqnsqiSKYO6+qGbIajwKaauJYzs8Ic4KsenZRg0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.329	2026-09-23 12:14:13.329
c2fef8cc-868e-4b07-a468-4779e400fba9	a7fb4095-19cf-4469-ad62-eb051f8b6f64	612510097	YASH	DINKAR	BHAVALE	\N	2007-07-01 00:00:00	\N	enc:v1:l4YVMxsCZ0EMFBjnfylg12kQT+0SyF2T2H4wkpa9hrbyb9AZL4w=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div I	3	Regular	Active	\N	\N	659695ab-cc5a-429c-9445-2cbca688b26a	2026-09-23 12:14:13.785	2026-09-23 12:14:13.785
ab5c5adc-6e1f-4087-a5ee-5d60d5de27dd	632b97c9-08d1-434e-ab70-f589f1eade0b	612510103	ADARSH	BALASAHEB	SANAP	\N	2007-07-08 00:00:00	\N	enc:v1:1TmRRhtJ+u8ZHHtCpOSc2RRxbJJwNPBsMB3p+OqnwBJDA/a/a/I=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.215	2026-09-23 12:14:14.215
5ba2907b-c8cf-44a5-ab20-9c83d216ef71	6e553950-e329-48ca-95a0-fb7bb73e6857	612510111	GAURAV	AMBRISH	TIWARI	\N	2007-12-25 00:00:00	\N	enc:v1:YcGN1PixJbdQezUYHb9B39FD+uD8FPBhvbF3w10pxd/OWI1MnL0=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:14.787	2026-09-23 12:14:14.787
92b592e1-7d0b-4761-b0d7-224dc0eaf811	209eba86-c711-46bc-97fd-69d525abd928	612510115	KAUSTUBH	VINAYAK	NAGAVKAR	\N	2006-07-12 00:00:00	\N	enc:v1:/AXglzID52imHJhDDtcz9VnSq01n+npdxH8aEXv7mTtpqEVnWo8=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.076	2026-09-23 12:14:15.076
6f9e716a-4d53-42ce-b585-091bf8054365	7294fe69-f36f-4f62-b0dd-d3ce4f3248ed	612510122	NIHAL	NARENDRAKUMAR	PADOLE	\N	2007-11-29 00:00:00	\N	enc:v1:XTRCHX2SXdaZYyLtAIFx0tsJPI0Uixh84bRi/KkOceQ9MxueC48=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:15.686	2026-09-23 12:14:15.686
652654a3-d1a8-44b3-ad2d-9bad2b5c592c	b93b2c1a-b195-453b-ad00-3313d72de3a3	612510129	PARTH	\N	SRINIVASAN	\N	2008-01-25 00:00:00	\N	enc:v1:C0A0Nc0LArHYAIspxYf8lkaqM+S4sw9fsPcMhkazg90kWsKg38c=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.322	2026-09-23 12:14:16.322
188f1a64-3c9b-4732-b90d-b9007420d0c0	24615b5e-489b-4c8f-9653-c61d308d5d8f	612510136	RAJ	SURESH	LOHAR	\N	2007-08-18 00:00:00	\N	enc:v1:vOBSGCuWJ9FVTJPPBtSy/G8LpuJGcu4jx+0GzN2feGYN9blb7oo=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:16.829	2026-09-23 12:14:16.829
166f9c38-ca19-4935-9dea-552bd2ebabdc	54c25724-5b9f-495d-ad38-2090b03dd482	612510139	ROBIN	\N	XAVIER	\N	2007-09-02 00:00:00	\N	enc:v1:8DXxjarISzDsbKE5P3VJwj/7KQpaQAVgbR2dY7Sggg9JhZ9mHgY=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.048	2026-09-23 12:14:17.048
f62540cd-6fb6-4278-aa82-2cfcb2fb4efb	68cafe9c-e6bf-44b4-b4bb-6c78a4921326	612510146	SARTHAK	ANIL	KADAM	\N	2007-05-01 00:00:00	\N	enc:v1:kOoAlkSWHAsPt/nKGxDD6nazKhwhlCO6bZJZOY4s4FuPr00Efdo=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:17.552	2026-09-23 12:14:17.552
7c317154-7ecb-488b-b250-0c262c6861c8	eef91be1-d9cf-4a49-8c36-e3a94b53058b	612510153	SHLOK	VINODSINGH	THAKUR	\N	2006-08-26 00:00:00	\N	enc:v1:LboMIEO0A8JcBRl88x2OZVCXzCgvYM0R8WeaIzd2542lbSDKpuU=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.071	2026-09-23 12:14:18.071
02754f09-916a-4451-aa9a-b3b0b2d5622e	ef1639a4-0936-4c14-9f64-91c7f259f004	612510160	SOHAM	ANIL	JOSHI	\N	2007-09-28 00:00:00	\N	enc:v1:tYq5o4aeJkTUAURoI/EBWlgb69p8bVRfRD/1GJY6TzK/+CZmE7g=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.578	2026-09-23 12:14:18.578
f92b9d3c-5592-48b6-9fd2-df94a5440a5e	8dd932b6-df56-42e9-9971-4e3f73f65553	612510161	SUMEDH	NITIN	ZODGE	\N	2007-04-04 00:00:00	\N	enc:v1:ORmXvpS5YxMGPdVd9y+6jSJVRiLk5aS7dufAsKxI6dKz8BTxNTg=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:18.658	2026-09-23 12:14:18.658
e2132b4c-3649-4fd3-b8e3-1f6e12bd7c6f	a3b38a4f-266b-4a29-b5eb-2eaad5964728	612510167	UJJWAL	KAMALKANT	JHA	\N	2007-04-17 00:00:00	\N	enc:v1:wCTqiyia4sh6TrljCJ6oDPsJAvDvmiyjvyKamBCuxtZI5Jo0P3o=	\N	\N	\N	\N	Mechanical Engineering	BE Mechanical Engineering	2025-2026	Second Year	Div II	3	Regular	Active	\N	\N	d565c83c-d8f8-4aae-9b6c-411021a30834	2026-09-23 12:14:19.084	2026-09-23 12:14:19.084
\.


--
-- Data for Name: SyllabusUnit; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."SyllabusUnit" (id, "courseEntryId", "unitNumber", title, topics, hours, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ThesisSupervision; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ThesisSupervision" (id, "facultyId", "studentName", program, status, year, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."User" (id, email, password, role, "createdAt", "updatedAt") FROM stdin;
5ef18c66-04fd-4631-a982-1c46da720937	mohitess.mech@coeptech.ac.in	$2b$10$6eucaIiP4Z9yS2ePg0qhS.jE/ij0LLCOmtlsA4eDrAQgW4EssrdPO	FACULTY	2026-09-23 12:11:58.33	2026-09-23 12:13:58.492
6070ed95-1119-4825-9a8b-0e8131521129	sohel@coeptech.ac.in	$2b$10$lZZrDOzNlJHUltWKp8SH7.9ZDZEpXxv63LXkc7vrrgDYf.0zin5RW	STUDENT	2026-09-21 05:27:46.101	2026-09-21 05:27:46.101
e57306e3-d39f-458b-be93-ba16acdbeb4a	mjs.mech@coeptech.ac.in	$2b$10$E8TpKu8B1H1LmBVk.Qb6f./5ZYCl083TcZjrsGjwO84qpBuWgHhrm	FACULTY	2026-09-23 12:11:58.482	2026-09-23 12:13:58.583
d0a904b2-b212-4eca-ba7d-80fbdcaef4d5	mrn.mech@coeptech.ac.in	$2b$10$UQSUrikN39FmCOoUaUdO6.HEYNS76B4vJAh8mZlVqMH41BEq.g7aG	FACULTY	2026-09-23 12:11:58.555	2026-09-23 12:13:58.658
cc94fbc4-34ae-4f39-a0c8-717271516e87	uvp.mech@coeptech.ac.in	$2b$10$3mjYD603IpjR8u3edQOXa./lA6MlyCm.eKa5qwIHL/h8xj.bjAfS6	FACULTY	2026-09-23 12:11:58.632	2026-09-23 12:13:58.732
649bc12d-6280-44fd-a61a-61759d1f4f9f	rnl.mech@coeptech.ac.in	$2b$10$PFkfNtDqoxUlQj375PrnGuPPmhKa4N2Y544znuwtBWH/IspolExGi	FACULTY	2026-09-23 12:11:58.703	2026-09-23 12:13:58.805
0f25e808-2d0c-44bc-8bbd-a6f3415f6b12	bhattuajay.mech@coeptech.ac.in	$2b$10$VZJXfSre1BGBE9acNpRSlO.WigvzNPjr9nnE5zn1Xmtf1Wcu4sVFm	FACULTY	2026-09-23 12:11:58.78	2026-09-23 12:13:58.877
fe5a69ad-f215-49ef-b52a-45e03615d197	mpk.mech@coeptech.ac.in	$2b$10$zR/gIIfaweb4OytWGXCJ3uLWSgxOKuyd2i2sWnrxwcmkKFQpnW6Yy	FACULTY	2026-09-23 12:11:58.851	2026-09-23 12:13:58.949
176d9ade-6606-4221-8bf6-10d06b3926df	bhavikatti.mech@coeptech.ac.in	$2b$10$VSuMh46Bdo/34tQrBR/7guzyHedF1fOpRKpdkEXzlAglhkTMbnZoO	FACULTY	2026-09-23 12:11:58.924	2026-09-23 12:13:59.024
6e4f643e-7060-4bc1-99db-2d4248c0ffd0	vkh.mech@coeptech.ac.in	$2b$10$UhioB4A/JBd2tvE5fl9vFOVVqZcEMqbzBHqHkBjhxx/BdHqlMXjp2	FACULTY	2026-09-23 12:11:58.997	2026-09-23 12:13:59.097
852e26c7-02cd-45e2-b1ea-09d7af73fcdc	sso.mech@coeptech.ac.in	$2b$10$5aGtRFHmHvVstHC3lGtkcear6GXZFoLtyZAuZMrhURQan.PmLmGP6	FACULTY	2026-09-23 12:11:59.07	2026-09-23 12:13:59.174
e3e63b0a-d43c-426f-8219-59cab90462d8	nkc.mech@coeptech.ac.in	$2b$10$.Ub9jC2mePo04ImHuFcJZONqxZhIMCOMTPPcGWriDwizcHp5iVYBe	FACULTY	2026-09-19 10:06:36.887	2026-09-23 12:13:59.246
0e641dd4-2b4d-477f-a336-d1762fbd0104	ssp.mech@coeptech.ac.in	$2b$10$VJnAaWUXavIyMaGTbZ/LDOcEVrggy6rxd7VjMJ2unVgCcccUJrwn.	FACULTY	2026-09-23 12:12:34.658	2026-09-23 12:13:59.323
169291c8-b853-40f2-998d-4f26419dd097	sbp.mech@coeptech.ac.in	$2b$10$CTGXAAmYm/eT3vRxKkcFvez9V7/2.9Sgf7I2J3aOjapaf7H9fKj.m	FACULTY	2026-09-23 12:12:34.732	2026-09-23 12:13:59.395
df74a69f-ac34-43b0-bfed-bc5d5cdbbfbf	svw.mech@coeptech.ac.in	$2b$10$zuL43/2NDD346yI7qwuBS.vZ2AzcEnBtPD5C/0zuDXQImtXMtteLS	FACULTY	2026-09-23 12:12:34.804	2026-09-23 12:13:59.468
f6c0f65b-8bc5-437d-8ff5-1cf003953f6d	pjm.mech@coeptech.ac.in	$2b$10$Psq0jif/YIMUZ/xZ3D3B..QqMsd4P8hjBm/ZzJPaeI/9fMDOgZ5Zu	FACULTY	2026-09-23 12:12:34.876	2026-09-23 12:13:59.54
f14bdb4a-5505-414a-b92e-8d128313dd3c	npd.mech@coeptech.ac.in	$2b$10$orM34uMnpfLlWHmQ2jeyNOl4H3DSG4mMkDGEzmVMbxrGxd4oAyugy	FACULTY	2026-09-23 12:12:35.022	2026-09-23 12:13:59.686
57745428-3f3e-4f00-8a79-dcc6febc3b66	ndd.mech@coeptech.ac.in	$2b$10$mbxlQMcFj8g6ifZf8O1iS.YUyCPZAfvejV0ypl2RF8L4dpO1lOpp2	FACULTY	2026-09-23 12:12:35.096	2026-09-23 12:13:59.758
edef7d8e-7ae5-4612-a55c-e8780a3ffb0b	mbb.mech@fims.local	$2b$10$WU6lMAAquoQ0SH9JVtgee.Vh7PSchJ1NeNn4d560HSWzbAAOjH/gm	FACULTY	2026-09-23 12:12:35.171	2026-09-23 12:13:59.832
88a72a3e-7543-4eb1-98a4-2ad8ff084960	pss.mech@coeptech.ac.in	$2b$10$zNq/gHF2fCTrFKLB5OqdROxONz0RbcEu25LYQ1gAj/ZF6vhbA7OqC	FACULTY	2026-09-23 12:12:35.246	2026-09-23 12:13:59.906
376b4c5b-afff-4fbd-82ac-2e3a4def1a02	ssm.mech@coeptech.ac.in	$2b$10$LsxLod6.khdY7Fq5nz0Zt.FoqR0LhIN1SYkA672GhmSOPbYPxREai	FACULTY	2026-09-23 12:12:35.32	2026-09-23 12:13:59.978
419c7d9d-dc35-4b4c-b9aa-994224fcb25b	hps.mech@coeptech.ac.in	$2b$10$u4nIdpDA6UH9hCeI/Yo1FuszrmQwpTcMz5t.xhDp.dVYJyIwugA1.	FACULTY	2026-09-23 12:12:35.393	2026-09-23 12:14:00.064
2401139d-6093-43af-9c82-9d9604c1cafa	pk.mech@coeptech.ac.in	$2b$10$1eSmDWjVMtNhrcaVVu8PducXAqykUC.C0tagRg80Ni8FrcMTh7sPi	FACULTY	2026-09-23 12:12:35.479	2026-09-23 12:14:00.138
1d84f98a-673f-44a0-b1ee-2d82d3619613	jdm.mech@fims.local	$2b$10$tNLETcvaoTyVUSC8zLR/iu7b.x2gUySBtJbzOTItm/Am5RCZ6ZRji	FACULTY	2026-09-23 12:12:35.559	2026-09-23 12:14:00.212
2c919f0a-de35-498d-8320-c31aa3560190	kdm.mech@fims.local	$2b$10$zyYCsIO0jL8eeos35an/h.gl2dtyZomg91qeDAB7XBcMbC7NVIGj.	FACULTY	2026-09-23 12:12:35.636	2026-09-23 12:14:00.285
fbf23a48-a296-411f-b519-9e05173e3699	kvm.mech@fims.local	$2b$10$J6OTXXFAavUWAhNKljEpVuOcA10V0AuO1FPlJKjONR3CoyM3R.Ori	FACULTY	2026-09-23 12:12:35.708	2026-09-23 12:14:00.358
be7e557f-cf17-44e1-bdca-5cfb2fdc54a0	prd.mech@coeptech.ac.in	$2b$10$GOJJcGWFizKu6q25qE4BJOQSodk8EiO1CV/4aVxhTIQIRASCvL0Ky	FACULTY	2026-09-23 12:12:35.78	2026-09-23 12:14:00.436
cb4a2d01-598e-4e8f-9859-6175cb3ccd86	rwm.mech@fims.local	$2b$10$ShcsIRyAN67pYiSScT2N2eqWfUofpzlZPwsRfadAqTVP/2lqht6MC	FACULTY	2026-09-23 12:12:35.855	2026-09-23 12:14:00.512
cf49b104-414d-4dde-9e09-c4e3b27a73b9	nds.mech@coeptech.ac.in	$2b$10$uv87InmdXFnohLOrVDXMF.v.18cd1H0yffWNY2B/mrYBj/bVIyeMi	FACULTY	2026-09-23 12:12:35.926	2026-09-23 12:14:00.586
3ed8f735-e624-42da-b303-06069ecc209b	svl.mech@fims.local	$2b$10$saf5CEi.11qOQ630Yg5HLutDeYFX0v1KmnQBNqYDx4gPPNGpUN2OW	FACULTY	2026-09-23 12:12:36	2026-09-23 12:14:00.658
dee859ec-f102-4d9a-9df7-9c47c23729cc	vbm.mech@fims.local	$2b$10$Ly.FzQZxHrnHF7yvu6U5Mu/QZwY7blcJkJwpmzPeQgInAH0xODeh6	FACULTY	2026-09-23 12:12:36.084	2026-09-23 12:14:00.731
83b8fcaf-dbd3-480b-b300-6eb510a12d05	sak.mech@coeptech.ac.in	$2b$10$2yit.xE3htf6JMPL.ezyKOHVA9JyKuBBvkyU1BtcNN/uvWOANpQrC	FACULTY	2026-09-23 12:12:36.156	2026-09-23 12:14:00.803
ee1ff9a5-058c-4983-aa41-9df7b8eb87b4	pwd.mech@fims.local	$2b$10$TdfLIIom4kc.HqZcYAKN1O9ud7I1jsKsjst4zEOIJFRAbfdRlqe2y	FACULTY	2026-09-23 12:12:36.229	2026-09-23 12:14:00.876
fc561bd8-3ba5-415e-9f40-4e24cadf3292	psm.mech@fims.local	$2b$10$9zNOox9PB2RgbNQqvH2coO.dEvJVOQ4f8HySMKmdcz6Nny5tF5L6S	FACULTY	2026-09-23 12:12:36.305	2026-09-23 12:14:00.951
45573343-8fa0-479c-9476-a27e879e57c7	gsm.mech@fims.local	$2b$10$.U0g2WkKXJzK73AJy41GbOomYsmOzbDJdWIwHpmTRV35MdvHGMXFq	FACULTY	2026-09-23 12:12:36.378	2026-09-23 12:14:01.024
342a3a89-8230-4fb0-900c-27d804abb977	apm.mech@fims.local	$2b$10$jKcb.Rplo6k2VGUo5G28DexbzCTcYSr1QalMWjl2X2/dSWrWBR5.m	FACULTY	2026-09-23 12:12:36.455	2026-09-23 12:14:01.095
cea4a142-9270-4fc6-8b5d-5c5c28b2d806	stm.mech@fims.local	$2b$10$vFfXO3gSxoUNRIGxYEjYUOyxY/Q1iaxzp5IFWWu4cMtO0KZWpqJ3i	FACULTY	2026-09-23 12:12:36.533	2026-09-23 12:14:01.172
a814e286-fb7c-44cb-9110-14103f0610c3	sns.mech@fims.local	$2b$10$eZXU2YDO4JOthwrN57mZDu9SDsXNN6YQ38WLwSK50vZbEpqpWJvNK	FACULTY	2026-09-23 12:12:36.607	2026-09-23 12:14:01.249
7d6cde4a-91e0-4ec0-b037-97b032591d7b	mkm.mech@fims.local	$2b$10$d7H5KJgVx9TD3lMPufvSwefqHPlkEqXw0qMdxAhbJJ5BLcjb2RQku	FACULTY	2026-09-23 12:12:36.681	2026-09-23 12:14:01.324
337662b7-f12c-4921-a77e-460eb0e02938	spm.mech@fims.local	$2b$10$5wHv/UE5JzkRz4t1Uk0DTe1aeEt/5E9nLo61X88dIbXYWpGh2Q3gq	FACULTY	2026-09-23 12:12:36.752	2026-09-23 12:14:01.398
2c71176a-1a50-4b5f-92fb-fd65cf2267ad	kwm.mech@fims.local	$2b$10$2GMhnMEe1EnyGdVReu8ZduJDk/QA0vuDPMe7DCNzAXr8nuaukt25.	FACULTY	2026-09-23 12:12:36.828	2026-09-23 12:14:01.471
4004f8e3-e8e3-4fe7-af13-6c17713f9579	bym.mech@fims.local	$2b$10$oYU0AWx3qViDgdGBPv4yXeg07YlPTsY3vA/IADyGy4LYn4x/09YFq	FACULTY	2026-09-23 12:12:36.9	2026-09-23 12:14:01.545
f406e582-d40a-42e8-89d3-f132f91ceee8	nsw.mech@coeptech.ac.in	$2b$10$i0WiPk2M2T26FOlc.K1Ek.6q55uTUmLrGFXyeETMIpNm1SqMkMINW	FACULTY	2026-09-23 12:12:36.978	2026-09-23 12:14:01.618
a5ef039c-c57e-46b0-9ff1-429f66c37830	apg.mech@coeptech.ac.in	$2b$10$VJBxmnGoI8CnNKYZhpWaH.LbmUrABgkyVMKFge6mzz5KoPtfrmaH.	FACULTY	2026-09-23 12:12:37.054	2026-09-23 12:14:01.692
adb33000-8057-4941-a464-555db1c2b6a9	mvm.mech@coeptech.ac.in	$2b$10$K1rO7LRgw6WtdX/4OnMy4.NJqbAd1KJN9dc/vQNUeLKxPg/B5zqwW	FACULTY	2026-09-23 12:12:37.127	2026-09-23 12:14:01.766
6d6de3fc-b298-4f48-ae35-6082eb396abc	ppd1.meta.mech@coeptech.ac.in	$2b$10$RgMGRrfvrwofb./MkI86Pu.i.T5z9s56egnKefyCaS63zQnpXkt6K	FACULTY	2026-09-23 12:12:39.279	2026-09-23 12:12:39.279
b9e39b87-f256-4b0b-ae85-f7986db72890	emp-1790165559298-6115.mech@fims.local	$2b$10$5cp7POHNa8BsSp4u8VPVQe1pT3wt7t815bxsl2hbRDv3zl7OQufHC	FACULTY	2026-09-23 12:12:39.368	2026-09-23 12:12:39.368
9363092b-a5c1-4aa1-815e-a310c19015b1	emp-1790165559371-8532.mech@fims.local	$2b$10$ASZBaoe.P0G1RcYQgVkRjedCivR8FBkGMXQttR59tDlczuHgxtg36	FACULTY	2026-09-23 12:12:39.44	2026-09-23 12:12:39.44
977ae26f-d0fc-400b-92a8-0c3109a64a41	emp-1790165559443-6186.mech@fims.local	$2b$10$uUrMO2PjM0hN5JNb4MpH1Oj9YSJM04KmzXDouRWcp/Rs38cLPscQK	FACULTY	2026-09-23 12:12:39.518	2026-09-23 12:12:39.518
e71f952f-9d15-4c86-a774-43ae7d5e8708	emp-1790165559522-7141.mech@fims.local	$2b$10$ZLv2uEcCc8E8Wia/h4mnEuGwjsIpsMw4iaVq.ufxBEfEImlIdGxje	FACULTY	2026-09-23 12:12:39.59	2026-09-23 12:12:39.59
f03eee18-dd29-4d21-a5e6-addf9e5ef883	emp-1790165559593-4376.mech@fims.local	$2b$10$lUjaNuHQySXp1WIKPoEHaekf.v80PlE7H5zx2urMpks.NqBycfHzm	FACULTY	2026-09-23 12:12:39.664	2026-09-23 12:12:39.664
63ddf5f1-9ff4-48be-9f5b-a65ab5bb7dd3	emp-1790165559666-1268.mech@fims.local	$2b$10$/J2KeaVU9MiCsRTzSOML/udTV8BgnQg4NT6U1.lWqwOllXNFHtiuO	FACULTY	2026-09-23 12:12:39.739	2026-09-23 12:12:39.739
cc359554-959f-4008-9a3d-7cd56f2c6f7b	emp-1790165559741-9856.mech@fims.local	$2b$10$KRRRDbGZkTskaq2tUDAdeu984ghqWZQox5272dgkwaseEYmUiITPG	FACULTY	2026-09-23 12:12:39.809	2026-09-23 12:12:39.809
a92462b1-3510-47f3-b8de-5c606ebb4dbf	emp-1790165559811-9659.mech@fims.local	$2b$10$d1GjPXLhDvvI3teJqLq.F.PN1HqGkkOKyxPaVcX2Fd5IjBlL.waM6	FACULTY	2026-09-23 12:12:39.883	2026-09-23 12:12:39.883
cb626ded-0621-4d0e-88e7-f2761baf2d5a	emp-1790165559885-6999.mech@fims.local	$2b$10$eyu09gpICQlzzhoh2qpWZOf9diQaSGy56/Jrt6vU8jBLfDnTGz2E6	FACULTY	2026-09-23 12:12:39.957	2026-09-23 12:12:39.957
0be55787-12f8-4f04-bd9b-12d4b52ef4ee	emp-1790165559959-6736.mech@fims.local	$2b$10$2edBhV0j42fOjv75FF/sxuvfoE77rw6cXFGcdmAwuKIiCPW0NSgSS	FACULTY	2026-09-23 12:12:40.027	2026-09-23 12:12:40.027
da77a772-5d51-4eb9-bb7f-22d327203806	adhavss23.mech@coeptech.ac.in	$2b$10$5ZANz/a3DLvy.iQMRSMEb.a2SobGk6Bev7RxD.IyEeDRvEG0LQ/.2	STUDENT	2026-09-23 12:12:41.312	2026-09-23 12:12:41.312
087ccbb6-363a-4190-b3d4-6c9c70a0a251	adityask23.mech@coeptech.ac.in	$2b$10$sFbu/SIcG68Tm6ZZK9M9AOfB6c3tcD18XYdgt5uopbiOpuP4a6FsW	STUDENT	2026-09-23 12:12:41.39	2026-09-23 12:12:41.39
81416d5f-7b61-4438-b28a-5fe3e8effaea	agashess23.mech@coeptech.ac.in	$2b$10$ddeHYJNlG.OE/kbJ0uG5duRS.FKCPoKPekHTwoKr9kfHqRu6uKo0S	STUDENT	2026-09-23 12:12:41.466	2026-09-23 12:12:41.466
b88ca5c6-2889-4b05-b9fb-62399b82403b	agawaneap23.mech@coeptech.ac.in	$2b$10$SiR5J1Q90Ym6inOZYRMl8eggTJ.LBBsfTy7XSjtesxY.ztQ654ijm	STUDENT	2026-09-23 12:12:41.54	2026-09-23 12:12:41.54
22ab2e8a-ef28-48dc-ac75-9b08fb9ef447	ameyas23.mech@coeptech.ac.in	$2b$10$F8TXXr8YKApR2Yz0aTH1/.eKaifhMH.YxYiC8t/c18TMZ4E6i38eO	STUDENT	2026-09-23 12:12:41.614	2026-09-23 12:12:41.614
e52a1b68-40da-4c35-be00-44fc2c7baf6a	amrutkarnp23.mech@coeptech.ac.in	$2b$10$4vGijcXsCmj9BlL.siE7Ku6c0bKOws6os7FPClRvNjahenIeOmLQq	STUDENT	2026-09-23 12:12:41.688	2026-09-23 12:12:41.688
63554610-965d-4979-bf31-fa85af5522d4	ananyaap23.mech@coeptech.ac.in	$2b$10$RnDAwJ8ZgqYjeMbT/UDjhuxTPyvaOgaGt4JKsvr7Ei4M7I0261frO	STUDENT	2026-09-23 12:12:41.854	2026-09-23 12:12:41.854
fb261dfd-fd5b-4ffb-b101-0fa9e419f41a	ananyacr23.mech@coeptech.ac.in	$2b$10$z9kfMcPFhcISTl.n7bco3Oum.DcwKU3uh4JlK/pGloFJJ.g5WQi7a	STUDENT	2026-09-23 12:12:41.925	2026-09-23 12:12:41.925
580e3403-3689-4f02-85da-be98f42f8c20	sdm.mech@fims.local	$2b$10$64pvvbW04Q0kQh6iveQgf.Fgr8RgSIYUyOtHCxXEbJq.0PJ/5XuI2	FACULTY	2026-09-23 12:12:37.272	2026-09-23 12:14:01.915
8df2f1dc-bfc3-4174-84e7-33f7339cea98	cms.mech@coep.ac.in	$2b$10$oL.AIePNP/1EzluE2Zacl.EFWIZ5yCjL8GtVbu3jSkdhLM5slGdqy	FACULTY	2026-09-23 12:12:37.344	2026-09-23 12:14:02.007
f65f0371-0925-4e37-a3a5-70cf3b851447	sap.mech@coep.ac.in	$2b$10$HqKi9L2gmGPzx7meK4QQteawGGXS1481llPl9uua5aXqhqIsOPLoq	FACULTY	2026-09-23 12:12:37.417	2026-09-23 12:14:02.083
3279b75d-e848-460b-abd8-4a4be5e05b55	abhisheks.mech@coieptech.ac.in	$2b$10$f9f5gn1n0wpQ864xGgo2kOc6qk6bg70ys4/9CTjKoOlbe1sux0pXm	FACULTY	2026-09-23 12:12:37.491	2026-09-23 12:14:02.157
8e2becc3-e0ff-4a52-bbc9-e5201f7efb7c	mbk.mech@coeptech.ac.in	$2b$10$U7GKqqzlXLdPCqqQFBdsR.9mUpeBvio614tz9xX4ni9gdtszTkdAm	FACULTY	2026-09-23 12:12:37.562	2026-09-23 12:14:02.24
ac61fd05-e889-457f-a6d3-054628b1b026	mtb.mech@coeptech.ac.in	$2b$10$LoNR8IuZE5fytjn/8iwwcODQ1uhoHyK7ppO6Ru4yYGYV1WN5GgWNW	FACULTY	2026-09-23 12:12:37.634	2026-09-23 12:14:02.393
a100f6d4-f685-4578-9f57-de6ebdb2355d	agg.mech@coeptech.ac.in	$2b$10$D0AZ9/FWhXxjilWh/1NMhu0NhRtOUPy54fFVaywAyAwdu1zZRd7lW	FACULTY	2026-09-23 12:12:37.711	2026-09-23 12:14:02.47
4fb31a3a-2410-402b-8c60-1ba76b2d7a39	aaj.mech@coeptech.ac.in	$2b$10$9P7glgXlqO28OWD4EOSBb.wsEMoL2yp7bCAX4aoo197jvrkNR9BeC	FACULTY	2026-09-23 12:12:37.783	2026-09-23 12:14:02.543
89660fba-5750-4cb1-b4bc-bab00b54b346	hsg.mech@coeptech.ac.in	$2b$10$w.CN9dhc6pLrPQbrixuAv.byRvEohCouOOmW1C/62eHU57gLzUyVu	FACULTY	2026-09-23 12:12:37.858	2026-09-23 12:14:02.617
378df3ed-fa54-4fdd-a437-7a57ee2f2e62	jamip.mech@coeptech.ac.in	$2b$10$SSKXDIZwJJ5xNqnX37p8COctIBCsRa.tvbz3E/2JCddcV/YKsRfgS	FACULTY	2026-09-23 12:12:37.929	2026-09-23 12:14:02.694
2aa9b899-af98-4b6f-bca7-fa5e53940362	kumars.mech@coeptech.ac.in	$2b$10$.3LG8GhT7O7odu91hkXIHOMeBsPrgcHGrqX8ClvSf5V9vJ/4OnKkG	FACULTY	2026-09-23 12:12:38.002	2026-09-23 12:14:02.771
aaf090e7-0bc1-41d2-961a-d16cc4af9af6	sachans.mech@coeptech.ac.in	$2b$10$NHymx9zYqDoEXkquX1GYVu3XM8svlIO2Vi1d4E/soZ.qLjFCspB1a	FACULTY	2026-09-23 12:12:38.075	2026-09-23 12:14:02.845
b05671b8-1a9d-4bab-ba41-12af385f72d4	tpn.mech@coeptech.ac.in	$2b$10$rBB3TshVimbCzmrIn2Ily.wwwa6ddbP7rORcNsMEUPrctTNGlRB1K	FACULTY	2026-09-23 12:12:38.147	2026-09-23 12:14:02.916
eac4ec93-2cbd-44ac-8add-e5a445500be0	asd.mech@coeptech.ac.in	$2b$10$Uq62YpQufOxZPazwJREcceGbsVF53bjJ.BWUTBnoerw6mwkODRxia	FACULTY	2026-09-23 12:12:38.22	2026-09-23 12:14:02.988
645c1adf-ffba-47ff-9227-579e67702440	cvd.mech@coeptech.ac.in	$2b$10$eMjdBEUNFin8kXTqdXq0bOD1wtzbjmOcN.xdgPgrtgSr/Meam3TKG	FACULTY	2026-09-23 12:12:38.294	2026-09-23 12:14:03.062
fbca0642-0c32-437c-87d3-3df3c85df688	dlk.mech@coeptech.ac.in	$2b$10$gFNw9oPguenpXhMEATcyi./7JdtkyV9ief.7UtfFBrJtEEUOc1j2y	FACULTY	2026-09-23 12:12:38.366	2026-09-23 12:14:03.145
afd6e606-e388-4f2d-b56f-e05e24adf2af	nak.mech@coeptech.ac.in	$2b$10$UHJHWH2FaloWTkJqUzj74unvxBB9J48cuYA5zP4yeoBdWrwuByaHy	FACULTY	2026-09-23 12:12:38.438	2026-09-23 12:14:03.221
f4bd8b6f-9d2e-43ff-bbcf-2ca30232af0e	rsp.mech@coeptech.ac.in	$2b$10$/CCT8kDfgUCooYuJxn4Fn.GLOq7J2a1R2M0z/ephRe3vUilpAEGtC	FACULTY	2026-09-23 12:12:38.512	2026-09-23 12:14:03.298
79268843-42d8-4d1e-9fcc-e83f063c8a17	deshpandes.mech@coeptech.ac.in	$2b$10$sIH8Pexppk7aRzZ7HKT/jOfaNCGdURWVwfEwUlsq5BmG1Nq3azByW	FACULTY	2026-09-23 12:12:38.583	2026-09-23 12:14:03.374
0ef5e541-0292-43d3-8913-cee51fa3c39c	vsa.mech@coeptech.ac.in	$2b$10$U4ahQtBPxLsP0XG8Kyn4cepsEr9ruBMM5RXt4gNDe8zDwdcHcQ9ry	FACULTY	2026-09-23 12:12:38.66	2026-09-23 12:14:03.448
3929a9fb-64b6-4a95-9981-2f677ec65ffe	vvp.mech@coeptech.ac.in	$2b$10$QYBtlvCkI7eYek.zWjky/uB9GD7XK/ij.YtCWxPnQM4gK43G36PcC	FACULTY	2026-09-23 12:12:38.736	2026-09-23 12:14:03.523
dd7508cd-7c6a-4492-ab1d-2aa13864d7b5	joshia.mech@coeptech.ac.in	$2b$10$Z123Zw1BlND6ukCsDtP7XujPLsi.0WJLkQ6YBDWlMiTfncqvH86Fa	FACULTY	2026-09-23 12:12:38.812	2026-09-23 12:14:03.595
c626d54a-8390-43f6-825e-9cdcf32d90c4	superadmin@coeptech.ac.in	$2b$10$lUD2wIegtGlVOvr1fH/bR.vtOXmcCL3gIJfaYdA8SCFxqai7y0DxK	SUPERADMIN	2026-03-04 11:04:23.682	2026-09-23 12:14:03.669
a503a02b-057d-4bc1-aea4-04cfc936b8ee	librarian@coeptech.ac.in	$2b$10$2k46Jed.lWa87dYRrhEvieL0lMCO23WaZX0Mn4a6x4inzMPYf5M1i	LIBRARIAN	2026-09-23 12:12:38.96	2026-09-23 12:14:03.744
0a3178c8-4f51-48eb-8ddb-3f093923252f	infra@coeptech.ac.in	$2b$10$ASXvQkiZYNKzQtjhwP0QSOT.GlU8ALZm0fBSAXfGQYXY7mpEglKLm	INFRA_STAFF	2026-09-23 12:12:39.036	2026-09-23 12:14:03.817
17b0c74e-3d45-453d-96b2-5087a0bc9bff	ananyaum23.mech@coeptech.ac.in	$2b$10$GmxfJY9jTO3h4r/TGr0TFuZah8TBWQBgu5fXqzVYLc5jcJMURzsym	STUDENT	2026-09-23 12:12:41.999	2026-09-23 12:12:41.999
e3b061f6-0261-4d05-b794-3d9e6e6f5c85	andilhs23.mech@coeptech.ac.in	$2b$10$9ZRx.xm2XJT8SnXyKAOPXODc96EZ/E4/X2DrJnrZrKejRpjt0q8F2	STUDENT	2026-09-23 12:12:42.074	2026-09-23 12:12:42.074
05b82893-4d64-4bd4-aa97-bcc8d0fe4372	anweshas23.mech@coeptech.ac.in	$2b$10$WwAE1M5sR7PDnS4jGGyyDeLq0LIJtpK.0r3mpI23BDqqGW4FaK71K	STUDENT	2026-09-23 12:12:42.145	2026-09-23 12:12:42.145
f66fe9f2-2dfc-423c-8ca2-0d9e34bb1b6a	arnavyb23.mech@coeptech.ac.in	$2b$10$J6CXFSWROdyqgkWNaQlVYO7H50rjXgS9aHwGRxMeWCy.s/aVmtf7e	STUDENT	2026-09-23 12:12:42.221	2026-09-23 12:12:42.221
21f6f343-0ac5-45d2-9ab5-086e6206b87a	badgujarva23.mech@coeptech.ac.in	$2b$10$DvvGj9tq58.MSVmvcuzWVO.v/KxZAKl5qIH6dmXpX3kJ7dVXSK0im	STUDENT	2026-09-23 12:12:42.293	2026-09-23 12:12:42.293
172790cb-77d6-4529-9d0b-36cfa2199040	bamishteaa23.mech@coeptech.ac.in	$2b$10$0yKXTs5ifmGQWbSVp2cFoeb8ktL42WCluTh6PPWLAtiRR1yvOnn02	STUDENT	2026-09-23 12:12:42.364	2026-09-23 12:12:42.364
186e6ae6-3c29-4b98-b470-eabb74d94472	bankarsk23.mech@coeptech.ac.in	$2b$10$RBJ.4UP5.CCDpNFA4DN.2eQ2kIosrcrnYFScn.sw2q4SG9m/vaLpO	STUDENT	2026-09-23 12:12:42.434	2026-09-23 12:12:42.434
601c18bd-4358-4113-a8c0-165ce8e3f8bc	barveag23.mech@coeptech.ac.in	$2b$10$3BoE.tLn0OFbzoeuj2bYOu1Y9oPmW6BQ8AKh40X3ZmRaPHtKrrn5S	STUDENT	2026-09-23 12:12:42.508	2026-09-23 12:12:42.508
bed20b7b-7996-4354-879e-85e609c5ec70	bhagatsb23.mech@coeptech.ac.in	$2b$10$YXpcfaqjKnFCRMWaAdyghOQm6xL6RmF62uJO5wfZd5ZG1zvUjc4W.	STUDENT	2026-09-23 12:12:42.584	2026-09-23 12:12:42.584
32507b5e-eacd-4a43-a51e-7ba34adebd0d	bhaveshk23.mech@coeptech.ac.in	$2b$10$d9inq.BiIRYI9xUBvr8jued8AHKQ.I2L9YMp7WmbYtyAkDLKa.5xe	STUDENT	2026-09-23 12:12:42.656	2026-09-23 12:12:42.656
a5ee98ca-1629-42ee-b254-70e9fc1dfc36	bhokaresg23.mech@coeptech.ac.in	$2b$10$erZaXNdT65mvCvAt2JoG6OIXP9xktMiVkp6Wi2Iqb0m0IZMHk..dq	STUDENT	2026-09-23 12:12:42.728	2026-09-23 12:12:42.728
9cc274d5-1989-4387-bbad-d58e2a0c8288	bhurerp23.mech@coeptech.ac.in	$2b$10$73/yokIu7kBC24nZ0UvrCuUPTA7C.GZUelaIpUwQdy5MblFyrRqAS	STUDENT	2026-09-23 12:12:42.798	2026-09-23 12:12:42.798
02b57287-d3a2-4cb5-8be6-191c11d71acc	bodkess23.mech@coeptech.ac.in	$2b$10$Vo0vNsP1NeM7Qn9gsiOiD.YdNoqmMO2ocb2b0wrSpnAyPnfQy7Zci	STUDENT	2026-09-23 12:12:42.87	2026-09-23 12:12:42.87
d6303e5d-3de2-43c7-b677-25230182e02a	bondekg23.mech@coeptech.ac.in	$2b$10$RYgl6KKiKRJthXAELEPuz.DeUMACNUe0XRlm4HqBvdGjiustViyi.	STUDENT	2026-09-23 12:12:42.947	2026-09-23 12:12:42.947
9c552db3-9b10-4b6d-88dd-6b4926670e66	chafalesd23.mech@coeptech.ac.in	$2b$10$DyPivOrGeP7ttC5ii.ovf.vXlmMgncoAEcLyjklJOk.w15b4KzSM6	STUDENT	2026-09-23 12:12:43.023	2026-09-23 12:12:43.023
33a1979b-4452-4ac0-bf3e-6777876fd4ea	chaphalkaras23.mech@coeptech.ac.in	$2b$10$hEqQIflDZqSYtEie.kX49efGV4kHjFzPLjThFmig5SaizcoraoCO6	STUDENT	2026-09-23 12:12:43.094	2026-09-23 12:12:43.094
8d702578-ef70-46d8-bde1-02dcd0e4c941	chaudharibt23.mech@coeptech.ac.in	$2b$10$o8f8gVdehpXxhltIFqEWd.g/JCvml9xG6TvV9gIpZIvBoI1ULiD4m	STUDENT	2026-09-23 12:12:43.164	2026-09-23 12:12:43.164
ea81eaba-b35e-4ae1-b4da-ea3610536da9	chaudharivv23.mech@coeptech.ac.in	$2b$10$5PXpAegYKeMqb5rTQxfXueh7pEyOWoDjIRiRoupNAko6p2jaHyMVS	STUDENT	2026-09-23 12:12:43.238	2026-09-23 12:12:43.238
c3360f0a-551e-458e-8481-7fde48e25c67	chavanas23.mech@coeptech.ac.in	$2b$10$WHx2aEx.9gdQCUvMSjVJOevr4DmHIUtkI0sT.GxSPqL/k/kOfPfpy	STUDENT	2026-09-23 12:12:43.308	2026-09-23 12:12:43.308
21453397-fa4f-4aa2-9517-7cd7019f11a0	chavanhv23.mech@coeptech.ac.in	$2b$10$yYBFYBiAUAFF.GKuTF02detxdxE7dvS3kvQropnON0/NVAIU3sB6K	STUDENT	2026-09-23 12:12:43.378	2026-09-23 12:12:43.378
444b7c85-570c-4529-adaa-bc32e89c9094	dabhadesv23.mech@coeptech.ac.in	$2b$10$yqYy6upSoeUCVA8emfrgwO.oeTGKIAPU0.CdUZ7JAO5FIhlZbuUGq	STUDENT	2026-09-23 12:12:43.458	2026-09-23 12:12:43.458
6b0aa3b5-3541-4ce8-89aa-08a02f797bc8	dandeas23.mech@coeptech.ac.in	$2b$10$H/dWgdeVAdHo4vduI9eTReZaHc.4j1VAHxh19qbopQT3QlRrRYTQi	STUDENT	2026-09-23 12:12:43.533	2026-09-23 12:12:43.533
8255e13b-5d0a-4184-9571-562f43dc5d53	dandekarav23.mech@coeptech.ac.in	$2b$10$l3OigAGQ40Yrw13wt7XvMO5F1lHbkLBwW2o9lcbmWmrrxnXBZ.wG2	STUDENT	2026-09-23 12:12:43.606	2026-09-23 12:12:43.606
11a4da0e-1408-4d06-bab5-cd606f74de0a	deshmukps23.mech@coeptech.ac.in	$2b$10$fPmXOXpmPZePWLgG0P4SkuaZ0lWeUraRLN5QI/0H1KBwE7OdsWAhO	STUDENT	2026-09-23 12:12:43.678	2026-09-23 12:12:43.678
590d8c77-7f21-4bad-9d34-070430b38a8e	deshpandeos23.mech@coeptech.ac.in	$2b$10$J6t2LLP4piJ/lxrCEBAYm.H.23rkk.RUQJjf3.VhJHHLcYTzl58sS	STUDENT	2026-09-23 12:12:43.752	2026-09-23 12:12:43.752
3bbf4230-5418-45bb-80e2-fd43126c8f49	deshpandesv23.mech@coeptech.ac.in	$2b$10$P3HrWy7KqDZZrD7cHc0miOo9UC7iQS8FecsAVplqZcFmIz7d0aZSG	STUDENT	2026-09-23 12:12:43.823	2026-09-23 12:12:43.823
7c6fad59-fd7e-4478-9730-7b87a40c9089	devangpg23.mech@coeptech.ac.in	$2b$10$KXrr5CT7Mnkzj6S7LwGGfuFvEEnwL6lp6PeQbKkAmQlVZYgzIh4qe	STUDENT	2026-09-23 12:12:43.894	2026-09-23 12:12:43.894
c8b29010-8658-4ddb-bbff-48585123e9ce	dhakalkardv23.mech@coeptech.ac.in	$2b$10$HeTHSCPL9y/Owshe.sQY4uiqaqU.XZCIsoTqows0.OIiqJU5zx2xG	STUDENT	2026-09-23 12:12:43.967	2026-09-23 12:12:43.967
fa02f735-0103-4358-80fd-2f0d77167973	dheread23.mech@coeptech.ac.in	$2b$10$y.aFCuJWL7.GkC2xL/3qG.UGjChK4ZCLnPPWSsyssFTD4TEw6/C.W	STUDENT	2026-09-23 12:12:44.04	2026-09-23 12:12:44.04
e27d5a7b-5c17-4b06-bc5d-089468642f7e	divekaras23.mech@coeptech.in	$2b$10$Yu9jFLAXFBas16v11r.tB.hPuUhOlWOnKB/x2v41McwXKjU3D2CkW	STUDENT	2026-09-23 12:12:44.114	2026-09-23 12:12:44.114
f3ec731e-84cb-4b1c-ab10-f09f2848af79	divyanshsr23.mech@coeptech.ac.in	$2b$10$rDCQYV/ayWmj2zBko3X95epcd6sFOSI5mZAnO27zZimniEpsJm5Ci	STUDENT	2026-09-23 12:12:44.186	2026-09-23 12:12:44.186
355493d7-eef0-4be7-ace5-95743c05765b	dolasas23.mech@coeptech.ac.in	$2b$10$a68H2x9APpn/MQEXIaQiyu.imiSGN/dhHX6dis/6v72U0pmdq2D7.	STUDENT	2026-09-23 12:12:44.26	2026-09-23 12:12:44.26
51ec3ce7-6f04-49d0-b5eb-ee6a5a3b670c	doshipp23.mech@coeptech.ac.in	$2b$10$Q6MKp4o.Uw7qoS1mZ1W67.CpKkkVLArp9LQhg1Ot6RnZAPIFU2aBS	STUDENT	2026-09-23 12:12:44.332	2026-09-23 12:12:44.332
a787a877-4aa2-4388-82ef-8ef748b02aea	dusanerr23.mech@coeptech.ac.in	$2b$10$Cwzv8fS8BdDmO5wvw4dr9ufOpEhWWS9vJAcaKeXiM789oxOhN3FfG	STUDENT	2026-09-23 12:12:44.406	2026-09-23 12:12:44.406
d1a46440-4a90-44d6-9aef-300be3768788	fuleba23.mech@coeptech.ac.in	$2b$10$t9SXmOWUk6Z3swPuJr/OOOTENUK7RPm68w1OtKdDOBwQ2iRLqeC46	STUDENT	2026-09-23 12:12:44.481	2026-09-23 12:12:44.481
a613215d-66ff-4ad1-91ab-936f38d7a045	gaikwadkk23.mech@coeptech.ac.in	$2b$10$G3HSnalVQZ.0KVyR3Ki7huyDUayPpintB05Xj95Z/zCpBdIceD/1u	STUDENT	2026-09-23 12:12:44.554	2026-09-23 12:12:44.554
804636d2-8bc2-47cf-9da7-6a99b4655db5	gaikwadpv23.mech@coeptech.ac.in	$2b$10$pXh3KBaaEHkykl6tAVTqce.J8VLHXVXgg.AK0bR4.rpW98C2kiXH2	STUDENT	2026-09-23 12:12:44.626	2026-09-23 12:12:44.626
73b0231c-585b-45ae-9555-8c4f4b729282	gaikwadsb23.mech@coeptech.ac.in	$2b$10$RPPviL1hRQ/u8muK8L21Z.5NfZXPEYZdIH9UE/uaMSlCZMOUw0i3C	STUDENT	2026-09-23 12:12:44.703	2026-09-23 12:12:44.703
d4633969-a954-4dae-bae8-33e93edbe917	gandhitn23.mech@coeptech.ac.in	$2b$10$gEHvwIOb1LvCb59rVDWxLunoIO6POAvsqNWkYC0KtmQ9ulU01MKV2	STUDENT	2026-09-23 12:12:44.777	2026-09-23 12:12:44.777
f1916fe5-27a0-4765-a5b6-6e5edf14e00d	ghadgemm23.mech@coeptech.ac.in	$2b$10$sePev9/GeV5J8p22Q2Fhh.glqHr/qqyBFEF7e72GkHjrREjgu5I5e	STUDENT	2026-09-23 12:12:44.849	2026-09-23 12:12:44.849
126c889c-f653-4749-ae64-8ed350b0a9d5	ghodeyd23.mech@coeptech.ac.in	$2b$10$fz3IsoDQvz00w9Qd9ezpyO.jMj1/OBqKZTSbV8ek83lpU2dxt2xVe	STUDENT	2026-09-23 12:12:44.921	2026-09-23 12:12:44.921
35b546c3-6dd3-4480-ae57-cad03f93fad3	ghugarerr23.mech@coeptech.ac.in	$2b$10$mdqM7uzXSYPWpvioZB.7lO0Kh0MEqp2bwxaoyp/OWvGM/OjyZaNrK	STUDENT	2026-09-23 12:12:44.993	2026-09-23 12:12:44.993
2fe866b5-db4e-45f6-b204-a799980c3f9b	gopalgharepa23.mech@coeptech.ac.in	$2b$10$sw7SPA.WNZe5FOg/O.4Yo.1anhTyhLqkygkJF/6gP8WjC405wbiru	STUDENT	2026-09-23 12:12:45.063	2026-09-23 12:12:45.063
c4f3c15c-8f93-4a58-8f7c-5b9fc3a4846e	gorwademr23.mech@coeptech.ac.in	$2b$10$aq6x6xF6h4MqLEiD5NZkyu0.mVJCmT3euYrrZNF4FWeuGRM0S6ajO	STUDENT	2026-09-23 12:12:45.136	2026-09-23 12:12:45.136
4e0897e8-51ea-44d9-9b6f-640a2bdb2eda	gujrathisa23.mech@coeptech.ac.in	$2b$10$AM5eP4RPd6T7oydAcD0ZZOPThmnEcsHhJQ9JHg8nFitYOgVuzolXq	STUDENT	2026-09-23 12:12:45.225	2026-09-23 12:12:45.225
33ae24e8-72de-4069-8f32-47eee59396a3	guneas23.mech@coeptech.ac.in	$2b$10$ykvaPxYjS0m7WKe/qW1s9.mkqcn8aHeyRMbF2Yk5wNU2oFpqkrhMC	STUDENT	2026-09-23 12:12:45.301	2026-09-23 12:12:45.301
e8d34888-5fc2-4ff8-bb4e-589d2185ab56	guravag23.mech@coeptech.ac.in	$2b$10$UbTHB.i7v3f3e6Cn54R/quKUhAtEl3KvVbkOwK5GBY4O2R6a47.v.	STUDENT	2026-09-23 12:12:45.373	2026-09-23 12:12:45.373
806b2e27-bf5a-41c5-8bdc-f86c9951f3c1	guravsn23.mech@coeptech.ac.in	$2b$10$7Z..xgDXctQzM2Bp0QVbW.Rtc8cJYAjSfD7OBtEl.sfsRKkzmr7LC	STUDENT	2026-09-23 12:12:45.442	2026-09-23 12:12:45.442
f1b98559-afe8-4d9e-8757-340048301fb8	guravsr23.mech@coeptech.ac.in	$2b$10$VKLn6eUZKWi.ePtBIOXaqe12HtemvarUTayqkEjTFsNeokp00qsO6	STUDENT	2026-09-23 12:12:45.516	2026-09-23 12:12:45.516
9dd053f4-c3e6-4899-a045-e2b4e61e9447	hankarevs23.mech@coeptech.ac.in	$2b$10$nRHjWt.Mxw/cxz3A4rJbGOY/XTxQVGVbV8ny6.C.AiojeoJUs/DYu	STUDENT	2026-09-23 12:12:45.588	2026-09-23 12:12:45.588
f6d17669-55e9-46fc-b1c0-f49507699ab4	hardeab23.mech@coeptech.ac.in	$2b$10$fdG7nL.aWXaQGRgJOZT4GueClwAWnyEXYoruR7.pkot58Y.s7J97a	STUDENT	2026-09-23 12:12:45.66	2026-09-23 12:12:45.66
0287a12b-0fc4-46cc-9a80-7347850c92f5	harishmp23.mech@coeptech.ac.in	$2b$10$UruGEDAfmW589W6M81EH/OcoKQCak5dSXy4z.tdlWt5OuM5fAx2SW	STUDENT	2026-09-23 12:12:45.732	2026-09-23 12:12:45.732
34b7dff0-a792-407e-8e4b-6e51a277876c	himanishsc23.mech@coeptech.ac.in	$2b$10$.4Yrl3il1fLGTDjGf5lZo.KL3z9Z29v8v4spR3ytqkBgAMH98..b.	STUDENT	2026-09-23 12:12:45.805	2026-09-23 12:12:45.805
ee51ced9-a7fc-4057-aa37-e9dc515db14b	jadhavha23.mech@coeptech.ac.in	$2b$10$D8v3KwuPvv9dFm8OsKts6egfzMJaoyStlM1jTpaa7XK7WbdwoIDh6	STUDENT	2026-09-23 12:12:45.877	2026-09-23 12:12:45.877
0497ef62-b8c9-4d20-95ee-865ad0e9588a	jadhavsp23.mech@coeptech.ac.in	$2b$10$3ze2IiPTL4HM8WZzQ2MVquHcX7.Z8trDhFceyDWh0axNJuxgNyg3e	STUDENT	2026-09-23 12:12:45.949	2026-09-23 12:12:45.949
a0c34b8d-0053-4084-9d11-663c59163dc6	jainhn23.mech@coeptech.ac.in	$2b$10$OlDO/xUDe3AkP/TQE0L66udqqLFuudQwUKEeh2SOHyiKQRZCwpccK	STUDENT	2026-09-23 12:12:46.021	2026-09-23 12:12:46.021
b3beba11-1b43-48a4-8b39-faea8a51dfb2	jordannl23.mech@coeptech.ac.in	$2b$10$0R4WmE/8IiA5U5RntAWEseN.gGsmslKzZoeDM7Awa.V0bh6PC/EDq	STUDENT	2026-09-23 12:12:46.093	2026-09-23 12:12:46.093
1fac96df-399f-487e-b257-e092d35c50af	joshisa23.mech@coeptech.ac.in	$2b$10$v2cbG1DJQ305mdCiv.U5fewflhM47u4eCBJ35MTe5DYojVzz1f/Tu	STUDENT	2026-09-23 12:12:46.167	2026-09-23 12:12:46.167
222d9a36-f839-493c-9ea3-195a33dbcf6d	joshivl23.mech@coeptech.ac.in	$2b$10$NTridwUuLJglCxeVOUyqeeKePtQNQnMjiKH3mAkAkOgUYs9HKH6Vi	STUDENT	2026-09-23 12:12:46.24	2026-09-23 12:12:46.24
c9d4b879-d00a-4671-9e56-ca2b4425c329	kadamar23.mech@coeptech.ac.in	$2b$10$8Pd3u/n/qgksj.X03xbITONIQLyIwrE9hTLf4tXdXnwE8bMpVZiGy	STUDENT	2026-09-23 12:12:46.311	2026-09-23 12:12:46.311
7325537f-3cd6-4286-abca-d28d546aaabf	kalalur23.mech@coeptech.ac.in	$2b$10$hC9.kL7u0OtE7mdqm5n5se/rsryvpa1QOQJmJ8XNNZxG23u.VLSu.	STUDENT	2026-09-23 12:12:46.382	2026-09-23 12:12:46.382
9ab4f9e5-07b7-4ed1-87df-d6c98ac306be	kalbendeam23.mech@coeptech.ac.in	$2b$10$bmqfsjo35cbKxt1uZn1XLeGaOjW2aknos/33wS7qJH9iD0yaIUznW	STUDENT	2026-09-23 12:12:46.454	2026-09-23 12:12:46.454
31e5565b-c311-46e1-94eb-e3e56149547e	612310071.mech@fims.local	$2b$10$1BSq0lmBsMc35u2/CZrbceMdSoONfuMY5vkPKEFTq/odi4FgzxpYi	STUDENT	2026-09-23 12:12:46.531	2026-09-23 12:12:46.531
239ed8af-7754-47db-a65b-fbe3629ee98d	karalesd23.mech@coeptech.ac.in	$2b$10$mGlTalV/eLz/hKngMC/rIeA1/uf3FPabt5S7oRLb4sxXiTsMSRDFO	STUDENT	2026-09-23 12:12:46.602	2026-09-23 12:12:46.602
5033252b-5941-4b3b-ab6d-8a7d4c34b70c	karanpreetsv23.mech@coeptech.ac.in	$2b$10$sHDgyy1TnKE.bbN003G9bugVxkzIOPsA/PZV3GvVWB4P4Tg4Jo6Ue	STUDENT	2026-09-23 12:12:46.674	2026-09-23 12:12:46.674
0fab3843-6367-427c-99b8-f9b67ae044a9	karhadeas23mech.@coeptech.ac.in	$2b$10$cXDUAlqWOy.bdNp1RwL47eUJpPQvzUse6IgeqlztmiRZ5Jxy5L50a	STUDENT	2026-09-23 12:12:46.753	2026-09-23 12:12:46.753
d7efd479-7f65-4881-936b-04d039286d4f	karvead23.mech@coeptech.ac.in	$2b$10$pODr6zkoPZoE1NHuP28gdO1GFo/3ZYBM3sQ78eY15PeTkTTUTmgbO	STUDENT	2026-09-23 12:12:46.827	2026-09-23 12:12:46.827
daa00832-9e94-4e10-9db4-3c4860ec3039	kekadesm23.mech@coeptech.ac.in	$2b$10$cFORHOMcEbdcAxv0fUc3fOd4GbPm238Ka8SCiYoZyZszXkdMAuggi	STUDENT	2026-09-23 12:12:46.912	2026-09-23 12:12:46.912
69dcc06f-dfd8-4307-b5b5-a44ac5e4ac59	kelesa23.mech@coeptech.ac.in	$2b$10$2XXAaDgb0.A1Ympj7gK0AevESNS4xhc4mFaAkEQcalmz8GhgNUiuy	STUDENT	2026-09-23 12:12:46.99	2026-09-23 12:12:46.99
7bd57d9b-ad9a-4457-8135-cf59df11c60d	khaireav23.mech@coeptech.ac.in	$2b$10$K4ETeA5eDnbtiViPP61Z.OnwjS1XvsBsiqWSDtr2hrgLUhoj.Atye	STUDENT	2026-09-23 12:12:47.084	2026-09-23 12:12:47.084
a0a0221d-28b7-4dc5-9603-fedada3d5823	khairnarkm23.mech@coeptech.ac.in	$2b$10$Az7QEvb1VV0khh.FXksZGOWRApQubFl4cpfruK3F7zTUZQLZ0EjRm	STUDENT	2026-09-23 12:12:47.161	2026-09-23 12:12:47.161
6f067233-6858-4589-92f8-e9f5d94c99fe	khandagaleor23.mech@coeptech.ac.in	$2b$10$qzBXShUU3Al.oYIH4ev.WeJQQd5qazg6yV7Osqhts1F9Y.aeGfwHi	STUDENT	2026-09-23 12:12:47.237	2026-09-23 12:12:47.237
6c2cc50a-3969-4c62-9dd8-78c5a9062169	khandareha23.mech@coeptech.ac.in	$2b$10$LWqo4hj8fukCEAO4oOLAEuGxjfnxuU7opHd.oMktmnCxbJ/YIDNZS	STUDENT	2026-09-23 12:12:47.308	2026-09-23 12:12:47.308
5c20dbb1-f77e-400a-b6c5-b3247d5b9e96	khandareyb23.mech@coeptech.ac.in	$2b$10$rkc.n5dFwebi3.yuTdSvGuhdEcNWKyjHz5uKChARwFBS.wJNC6UUe	STUDENT	2026-09-23 12:12:47.378	2026-09-23 12:12:47.378
8a822b83-7ca3-4b30-bc09-b0dc71cfc0a8	kharchepm23.mech@coeptech.ac.in	$2b$10$WylZlSz/ZaJMJz2y8nuNWOSEEeEV18kRkp4/lfQiYojy078Q22y8e	STUDENT	2026-09-23 12:12:47.454	2026-09-23 12:12:47.454
18fec033-e7d4-436d-8e92-566d5c9a59d1	kholeap23.mech@coeptech.ac.in	$2b$10$Va4SkMyURvzvSabUCqbNNemCWWrOHb.x/qjXtuW0SJeDI2Aqbl63C	STUDENT	2026-09-23 12:12:47.527	2026-09-23 12:12:47.527
5c0ea174-8164-44c6-8416-306807b5a45a	kokaress23.mech@coeptech.ac.in	$2b$10$DvCCLstpLKjByN7mhmoiAejxkg1egnvZQp7tPSGmYJyOuP64zUdeq	STUDENT	2026-09-23 12:12:47.603	2026-09-23 12:12:47.603
52a51832-454c-4a74-acfe-77b714d74d54	kolhatkarsa23.mech@coeptech.ac.in	$2b$10$9bbPAcZInrTBU/G3F.Wc1uS5m7YtzyRKdeV8T4dOnpz4W5uxxC/06	STUDENT	2026-09-23 12:12:47.679	2026-09-23 12:12:47.679
4777d3ff-e846-4fc6-aba5-3b3d6c41dfd4	kulkarnirp23.mech@coeptech.ac.in	$2b$10$GhVfLUs6zUITwZZOa8sCAuYlAYmlX5.W3DgQATkBlpKHiCfpqWJfq	STUDENT	2026-09-23 12:12:47.757	2026-09-23 12:12:47.757
8bd7ae57-bc33-415b-b2cc-337c319a4fd8	kulkarniss23.mech@coeptech.ac.in	$2b$10$CiVLV5kjAcm1PIbyVQC1heGPU0OIwrRz3JCvOEAeksfWmqqGtOb5m	STUDENT	2026-09-23 12:12:47.83	2026-09-23 12:12:47.83
04c4bf1b-12e0-4f71-b5fd-d51fad0945c7	kulkarnivs23.mech@coeptech.ac.in	$2b$10$SNlSmNNe/PKaPOOzwxqSMOXtLvp3xuhlogZp01rNc.dlZ2FO/qbPK	STUDENT	2026-09-23 12:12:47.901	2026-09-23 12:12:47.901
0a9f8b75-1ec3-4dad-b222-baebd64f3d87	kuwaruk23.mech@coeptech.ac.in	$2b$10$ab4.dr2NPC0fq2ovzUvNouWWVXMdxVn0BvHakI74svXDbT14EG7ru	STUDENT	2026-09-23 12:12:47.973	2026-09-23 12:12:47.973
82f21f1f-0b15-4815-8c46-31162aac8453	612310091.mech@fims.local	$2b$10$gQYlUijlcnPQ8QPMaGhygu8bh9r7dXEJ0QRSUGfBY6G/duX5/1X92	STUDENT	2026-09-23 12:12:48.044	2026-09-23 12:12:48.044
61310f5e-fc90-4ead-8c8e-f2eddd2e3f86	lokhandepv23.mech@coeptech.ac.in	$2b$10$zli4LXBFuCwSWjldMygzEOgGmuU2a55RKbZL4lTD54f5fpmzh7.xO	STUDENT	2026-09-23 12:12:48.117	2026-09-23 12:12:48.117
85d2fd14-c5b4-4427-ae04-0130ecdc42aa	magarss23.mech@coeptech.ac.in	$2b$10$YT/FcxYCCp.HEUIsRm2diufJiz8AncWKIbE6cTGHfM8llTvOtaDii	STUDENT	2026-09-23 12:12:48.189	2026-09-23 12:12:48.189
d014ee61-958d-4a97-a056-12765ae2e250	mandalems23.mech@coeptech.ac.in	$2b$10$Ay118lYAUaHe0a2ak2mr1eg3Fmzx4pTXcAagWv41tvzC1Ge0QkwcC	STUDENT	2026-09-23 12:12:48.259	2026-09-23 12:12:48.259
e5c41d57-e08c-45dc-a49d-3dae168d502f	mehtremd23.mech@coeptech.ac.in	$2b$10$x7jKS7r3NxANwtc0wZN3BOlD8NbmItijDuNESoRrNKldqC9lHQXvi	STUDENT	2026-09-23 12:12:48.331	2026-09-23 12:12:48.331
b73e1784-d4fc-4ef9-8f12-53e91e5fdb50	misalss23.mech@coeptech.ac.in	$2b$10$6.d7tX8Sa2JWuAFsQ6j9TexL7t6BgbuO1WJaaOIvugxB1V8CL7vYC	STUDENT	2026-09-23 12:12:48.403	2026-09-23 12:12:48.403
435be5f1-25dc-48d2-b2c1-76ca6cfd0459	mohammadsk23.mech@coepteach.ac.in	$2b$10$iyUfxfq2JgZHG5QkoMvlVevF8CaXYmctrAK5cFape0Ul9m6vaGOF6	STUDENT	2026-09-23 12:12:48.477	2026-09-23 12:12:48.477
de76dc83-ce3a-4b13-a1c4-4dba9b7b2856	mohammedka23.mech@coeptech.ac.in	$2b$10$gPtPrnDrGL/izaHCNYmLIO9D1yza21rpGXUec1n2KbO1oMS7CJAy2	STUDENT	2026-09-23 12:12:48.548	2026-09-23 12:12:48.548
0d848c05-9eb7-4653-8632-187c71997450	moresm23.mech@coeptech.ac.in	$2b$10$w2Wu.tys/mAvRNvrmmS0JuSIU/kT4PjkYXv1S9nuLFzv1h9EFXrRS	STUDENT	2026-09-23 12:12:48.618	2026-09-23 12:12:48.618
21d31cdf-c6e9-49d4-b261-0323376672a7	mujumdarhp23.mech@coeptech.ac.in	$2b$10$IrzMDQzU7g4ssyFNWEeOF.waCWCqrpzbjJac5XXMe16bgRwuqW3ky	STUDENT	2026-09-23 12:12:48.689	2026-09-23 12:12:48.689
cfe4fb8d-9a56-4c4c-adc4-57f5b3186cf4	muleysp23.mech@coeptech.ac.in	$2b$10$bivifaTDX0CDpDBm.3GrfOXLvDdbDzKBeRIi5/gaSGvm4vcASA.ue	STUDENT	2026-09-23 12:12:48.76	2026-09-23 12:12:48.76
10f9bbef-07b5-4ebe-bc37-b0d181acbbd2	mundleap23.mech@coeptech.ac.in	$2b$10$IhIUQ5B0Zqus3OaIDyw3FeBZq7Ri61m1PUTR0whzPJg7y6.gLU64y	STUDENT	2026-09-23 12:12:48.833	2026-09-23 12:12:48.833
50f329f1-e4ed-4d4e-9209-bb5e01d0f02c	mutalikss23.mech@coeptech.ac.in	$2b$10$F3NeKbRuAjWehVY3v.kvuOHxA4MP9zq/8ajeTyy4CQ.Y7H2bZRIHW	STUDENT	2026-09-23 12:12:48.907	2026-09-23 12:12:48.907
3130b4c5-cb98-4604-a474-ccecc98fe0fc	mutangess23.mech@coeptech.ac.in	$2b$10$QjqvLv51R2R9tRn0Ry.E.eSkdBLogj492bBvHcv8q6mhhQ8lYinxq	STUDENT	2026-09-23 12:12:48.979	2026-09-23 12:12:48.979
fe7b7e4a-03cc-43d9-96ad-686a861c6dc0	naikwadirm23.mech@coeptech.ac.in	$2b$10$A2HhCSi6c.Gq1P7UUF1Uv.cCknaFjJdPbSWoqAoDWm55vhrVEP7ze	STUDENT	2026-09-23 12:12:49.051	2026-09-23 12:12:49.051
991dc0f9-b09e-4eb4-b7bb-0c36e991de7d	nalawadeas23.mech@coeptech.ac.in	$2b$10$WjR3zNGzpmkLLgoLz3qc4uLzebZlCRlcWao.m5nX8UOwT/O7z91f2	STUDENT	2026-09-23 12:12:49.124	2026-09-23 12:12:49.124
cd223451-01ab-406a-90ae-546ddd000f8b	nandgaonkaryj23.mech@coeptech.ac.in	$2b$10$M0FgocAoI/TJGnRYh8LoD.QSvFhmsYCmB83GEZ7rOQ2lwCZyBafQC	STUDENT	2026-09-23 12:12:49.196	2026-09-23 12:12:49.196
a549a80e-d8ae-4d0f-9ae5-51b2ec53547b	neilg23.mech@coeptech.ac.in	$2b$10$.IA2r9Lf52Rg5Jii28Kv8.8/lilGLUue7EYdjtCl3RIYhJUmKKfd.	STUDENT	2026-09-23 12:12:49.266	2026-09-23 12:12:49.266
ece9cdaf-337a-48d2-9b2f-9f76f57cd654	nerlekarar23.mech@coeptech.ac.in	$2b$10$3SKXZaRYsooVfGjBKefCxuSf/vbImN7dZ3enl5CwQb5380nmINdYG	STUDENT	2026-09-23 12:12:49.495	2026-09-23 12:12:49.495
e31df998-2907-4bc5-b3f5-f6d790730dd4	ninadat23.mech@coeptech.ac.in	$2b$10$jN/KWhmmp8WPKZ.Bd7iAHO3ShWUOHBAVclow1uDfbNB/rEEvb/KY2	STUDENT	2026-09-23 12:12:49.567	2026-09-23 12:12:49.567
7a5f0876-22c4-4407-a15c-25ee6b7acba0	palavad23.mech@coeptech.ac.in	$2b$10$qI/.ND9EzXti7ERSuC2PYOM9DPQOCMrQdtJl75EPWZm2OIywfjIFO	STUDENT	2026-09-23 12:12:49.639	2026-09-23 12:12:49.639
73dc3a17-72be-43d8-912d-c93f2443cf1d	pandeyas23.mech@coeptech.ac.in	$2b$10$SIb89k7YLZyaUFDADxc7e.JPaKMdNA.TpJ.QXW2H5F6HpcunkwTsu	STUDENT	2026-09-23 12:12:49.71	2026-09-23 12:12:49.71
d28c0236-82d5-4a03-8768-2696227f693f	paranjapehm23.mech@coeptech.ac.in	$2b$10$7lBpH1BN1nApdsk8A311vugYyRYupDop5bVq0fT.FabSUU5M7jJUS	STUDENT	2026-09-23 12:12:49.781	2026-09-23 12:12:49.781
5c6d6e85-00d5-420e-b820-c55ecfdce007	pargaonkarau23.mech@coeptech.ac.in	$2b$10$C6AKlAGV1DUUmcF4U/X3WOfImfiaTtUINx5HVdC/.ijUDpXh0lumu	STUDENT	2026-09-23 12:12:49.881	2026-09-23 12:12:49.881
01811253-5093-410e-af28-910dd72d9be6	parmarpp23.mech@coeptech.ac.in	$2b$10$xCPqZCd/16wyt757YQWgiuQB.U1w51RerzkD526R/DcVzQAr.tMeG	STUDENT	2026-09-23 12:12:49.952	2026-09-23 12:12:49.952
0e49b3e1-64df-449f-a091-638160b12c1a	patankarss23.mech@coeptech.ac.in	$2b$10$PArR80YoJ9CwscP7sZmYAuZfVVtoLkR30s2FgfTdReg9EQU0EWarC	STUDENT	2026-09-23 12:12:50.023	2026-09-23 12:12:50.023
923b9e74-c4ed-4ea7-8fd8-275da35b7ec5	pathadeck23.mech@coeptech.ac.in	$2b$10$EgLZfhUnmrHhUlQFz30NL.tSifjOiySwM0JB5KgVQPdj4H643XV7a	STUDENT	2026-09-23 12:12:50.094	2026-09-23 12:12:50.094
ae685a7c-45fd-4a31-93c8-9ab19fcc9360	patilan23.mech@coeptech.in	$2b$10$xCuOcpGfNjgSEPHIq7Tqp.5TSm8A7tCXWBmExloc1mYQIQpFf8J9u	STUDENT	2026-09-23 12:12:50.164	2026-09-23 12:12:50.164
bd1bada4-f195-4996-904b-47f7dadf8b2c	patilas23.mech@coeptech.ac.in	$2b$10$r0Zgp0mPdkGiH41Dg2C4ruFBhCAhYWIWJFVHgN2H/3WbHq8QEmHuS	STUDENT	2026-09-23 12:12:50.234	2026-09-23 12:12:50.234
41de3132-e9c7-49bb-b206-c9f9c41bfa85	patilks23.mech@coeptech.ac.in	$2b$10$MICe/s/05UusiIIO5yCYMOPfzuIBSqbQVRjZ8FWYgi4kACVW9wqou	STUDENT	2026-09-23 12:12:50.305	2026-09-23 12:12:50.305
b3f4f06c-2c29-4878-8b73-705ead4a6df9	patilmh23.mech@coeptech.ac.in	$2b$10$PhEw/6eLIwJwnR2JLhfnw./VzZ3VEg4VWiB4XW86zKH0BXM5jXmAG	STUDENT	2026-09-23 12:12:50.375	2026-09-23 12:12:50.375
4ebf32f2-47b2-447a-b718-21a0decc7602	patilnv23.mech@coeptech.ac.in	$2b$10$vFNzQyXpftVlds9HHD4ncuilc9kAimI/L0EAvrfz9PHK4EJg5TaRi	STUDENT	2026-09-23 12:12:50.449	2026-09-23 12:12:50.449
35436640-bdff-4600-898b-454a02699e13	patiloa23.mech@coeptech.ac.in	$2b$10$rsjW8FvFMPTQj7/cbbxem.mCUZ9gsNnn3TMBRWQ9CXCkkrjtYzcbK	STUDENT	2026-09-23 12:12:50.525	2026-09-23 12:12:50.525
cfdb157c-4def-4092-af32-c7cc9682fb53	patilph23.mech@coeptech.ac.in	$2b$10$8pyhrI/MisIc5YEVVHrRIOo.9OxzYafaU8dpbngsdcFVpYfqeu.YS	STUDENT	2026-09-23 12:12:50.601	2026-09-23 12:12:50.601
b8ac1207-0f05-4885-bd7c-0e5b522c6fc2	patilrn23.mech@coeptech.ac.in	$2b$10$.6UFJi6DnwUrdL69H0xcVu8joO3Seoq1B6cxK0KToFAVp/PxvOYOC	STUDENT	2026-09-23 12:12:50.674	2026-09-23 12:12:50.674
6e6566f2-0b04-4e8b-bfe1-ed56b6f0ba3e	patilsh23.mech@coeptech.ac.in	$2b$10$8DJDML7KIld5ueT.K3LQDOBumAgIZ.ulZ1uTGbs5swrTYpnpiGT.K	STUDENT	2026-09-23 12:12:50.744	2026-09-23 12:12:50.744
22ad6f34-7a57-4275-95d3-bb2a5434a444	patilsm23.mech@coeptech.ac.in	$2b$10$tTZINnfle/6kraf9tcLnEOGYx0bd0n1UkllxzIag3tdz250xH3jri	STUDENT	2026-09-23 12:12:50.815	2026-09-23 12:12:50.815
f0f2f7aa-d6bc-4daf-90be-24dacf1e757c	612310128.mech@fims.local	$2b$10$3idXrVT8MauxYzdpKzorHeV1FFsaZfNqwkENBhFJ28QM95.w.qZQe	STUDENT	2026-09-23 12:12:50.889	2026-09-23 12:12:50.889
9fd30c98-e435-43e1-8c18-70f4106125c7	pednekarrl23.mech@coeptech.ac.in	$2b$10$Le0UtFs2Q4YEWerwgf3.R.MD9.OFK3bs1udlVtn9xZ6iKCoNolaki	STUDENT	2026-09-23 12:12:50.961	2026-09-23 12:12:50.961
f40acc39-bb60-4a1c-afa5-013f4c159373	pokarnass23.mech@coeptech.ac.in	$2b$10$lO38yTjsN44CANjf9pPpy.084kx.uV2xaj/doz4Si1L0zAyYGmmBm	STUDENT	2026-09-23 12:12:51.044	2026-09-23 12:12:51.044
55c7cbd3-db0d-487b-b5ff-3feafc60652e	612310131.mech@fims.local	$2b$10$uva1bLFfzGIGEisATQgcvux6haHCZI6.WR58sjukC1TiotQIP99uO	STUDENT	2026-09-23 12:12:51.142	2026-09-23 12:12:51.142
44ce760e-2300-48ee-b2b7-bddeed031cae	prerakms23.mech@coeptech.ac.in	$2b$10$Xgc6fUX8R5667NJ3lPA9COn8.jsjClE0WeX.QwRlUGKpettiDC8JW	STUDENT	2026-09-23 12:12:51.213	2026-09-23 12:12:51.213
264b655f-11cd-431b-acb0-2c69758f4a62	preyanshuss23.mech@coeptech.ac.in	$2b$10$.3X8Pim97Y7F/xTcrTrNVOQMI8NUZ5sozQH2KFKcIIlHZT5rh/VIq	STUDENT	2026-09-23 12:12:51.285	2026-09-23 12:12:51.285
9f0b56b9-2a9a-4486-a597-e528aefc8382	pruthvirajaj23.mech@coeptech.ac.in	$2b$10$b2BBuDV0iRaDjeMOQaEd9OVstCqwFri93n109rYNFEj9oHiF7bGLi	STUDENT	2026-09-23 12:12:51.355	2026-09-23 12:12:51.355
a80dfe35-9022-43e0-9bd1-76cef86f0144	pundalesa23.mech@coeptech.ac.in	$2b$10$5hdOOmrSk4tmGe7KlAxcGuCr3rqAlYfeQjOa7cXIL4Cf.jtiB9oSi	STUDENT	2026-09-23 12:12:51.433	2026-09-23 12:12:51.433
693423f6-b4bc-46d8-ace8-d86c4716b72a	raghavpr23.mech@coeptech.ac.in	$2b$10$D3pqPPdHy/MXfh60oUOmBOXYx.TbaWnS3ZA/ZBSKkTpMQz9qVkbze	STUDENT	2026-09-23 12:12:51.506	2026-09-23 12:12:51.506
e7392227-afe8-4957-b0e7-8abffd34e22d	rajepa23.mech@coeptech.ac.in	$2b$10$7TY7omDM3JApxnhtT4zzAODPJEyKEXcnVEYj.HBuEh62GRPzsXAa6	STUDENT	2026-09-23 12:12:51.576	2026-09-23 12:12:51.576
869280e9-23de-4bba-9776-43380dc9ef2b	raneab23.mech@coeptech.ac.in	$2b$10$daD1vrjQg8l7FlFUjKsoKeawbzq92BJBXcQI4urFb31T9AVVl0ytG	STUDENT	2026-09-23 12:12:51.648	2026-09-23 12:12:51.648
b3ce4692-de01-4cc7-9953-02602cc2758e	raogj23.mech@coeptech.ac.in	$2b$10$QOtyy9f3ZSZVahm3je26WexBr.NDuDaJYv84B1xKilsFV89k3Gx5m	STUDENT	2026-09-23 12:12:51.717	2026-09-23 12:12:51.717
ff76ed68-10b2-4e1d-880e-ce8b25b64842	raysn23.mech@coeptech.ac.in	$2b$10$1KKt1.9XtBqgahQmz/0rB.QCY/JjdWFv0N8oGqHJlVCCDWZ.8kTt.	STUDENT	2026-09-23 12:12:51.789	2026-09-23 12:12:51.789
a26a52bc-829f-453e-b9f3-0857a954a302	rituak23.mech@coeptech.ac.in	$2b$10$7IibrweY721WToUc0iOufOX9FVQkU4lN98aNhYdkrnfFG4ahAmA9a	STUDENT	2026-09-23 12:12:51.858	2026-09-23 12:12:51.858
a07326b5-0588-4366-8fbd-2dc92205d69f	romanchdy23.mech@coeptech.ac.in	$2b$10$sADdwNMaxixOwaLmN9.sXeD5YCWImgFfN0nIzcmWkMZrpsUO9bzF.	STUDENT	2026-09-23 12:12:51.929	2026-09-23 12:12:51.929
ea002621-6f9d-4aeb-92c1-19a4a6f1c639	ruighareas23.mech@coeptech.ac.in	$2b$10$6GBQkD2ZSOEv3ljq6HRDueYYxaPq/U2OQfsueveTU4aVZky6OQ0xO	STUDENT	2026-09-23 12:12:52	2026-09-23 12:12:52
8a6f0ce8-cea4-499f-89d0-c8210b4c61a0	salgaokarah23.mech@coeptech.ac.in	$2b$10$jLEvblZVvo7BdzrEVpQlROHd9uqvfdd.tPtaZG7C483ALu9lNOPaK	STUDENT	2026-09-23 12:12:52.073	2026-09-23 12:12:52.073
6c9148db-2ff4-4a98-bfb4-c2904c2709cd	salunkhehs23.mech@coeptech.ac.in	$2b$10$duaauVXeMOfB4B0kn7YhGOtOxONZHuDy1/sJCAh7WLsH7/NIMd6by	STUDENT	2026-09-23 12:12:52.145	2026-09-23 12:12:52.145
40993209-70f6-48fb-a3a2-44e3d8ce8f06	samaksk23.mech@coeptech.ac.in	$2b$10$n.gugQnhciEBrNwgyXwr7eCJgY1m1A7IFoBFHvaoNGrm.RdjjXr3e	STUDENT	2026-09-23 12:12:52.217	2026-09-23 12:12:52.217
1d8e9916-3bbc-4b6f-b53b-e68e0b870440	sanglems23.mech@coeptech.ac.in	$2b$10$5aHTfoxsCcPl6g342BEsleBdoWOlbfXn34xIJ9jMVzET645L4O3ai	STUDENT	2026-09-23 12:12:52.288	2026-09-23 12:12:52.288
eac8c5a8-9854-4d80-b212-16c267725afb	sanjanans23.mech@coeptech.ac.in	$2b$10$igDbpIshwmB7K7LM21xooewlaoCY3vK.mWBOR0dZuUaBVPdlsqyEO	STUDENT	2026-09-23 12:12:52.359	2026-09-23 12:12:52.359
8b7a1530-46d3-498a-8572-54d5ede5e294	sapkaldv23.mech@coeptech.ac.in	$2b$10$V1oHfjEzdORewYWhWAj41OvoX7G/litqR6rDsEPu9u9woaWLJrDe6	STUDENT	2026-09-23 12:12:52.428	2026-09-23 12:12:52.428
483253bb-ec2c-450b-9dfb-208512e7cc6a	sarthaksd23.mech@coeptech.ac.in	$2b$10$WkpdbH0vp.jgXwlU3yRFSejROW5nD7tFIYEpmWh1DXZITa52eS3gq	STUDENT	2026-09-23 12:12:52.5	2026-09-23 12:12:52.5
b0a57c3c-9d26-442e-9319-0ab9c988f70f	sawalkarsg23.mech@coeptech.ac.in	$2b$10$cSzug0GsFOQEsG3oHuFOiuTohPHCCGhAkOtIguL7e3xaa3yon0ZDm	STUDENT	2026-09-23 12:12:52.572	2026-09-23 12:12:52.572
41a56fc4-4efc-4729-b7d4-7219b129520c	shahat23.mech@coeptech.ac.in	$2b$10$nPM/dr3LFypNhA9fVHb6.OfdXdvUbx3lshqXH819nQu..1dXCtmWi	STUDENT	2026-09-23 12:12:52.642	2026-09-23 12:12:52.642
13d50e08-411d-4a5f-9bcc-e6a9931fc4b2	sheikhmz23.mech@coep.ac.in	$2b$10$5nPyF7RE43y6g.XCy7zdTOSaPkVtgjfD.n8AB6q/FeR69Yyyw4.E.	STUDENT	2026-09-23 12:12:52.711	2026-09-23 12:12:52.711
b8cdd91f-3e1d-4e1a-bd65-65daf9608284	shelarhm23.mech@coeptech.ac.in	$2b$10$99nV5krpeqk3zHDLr9BjNejK6J0l9a3fNde17g.7eVQKktl3zhKL.	STUDENT	2026-09-23 12:12:52.782	2026-09-23 12:12:52.782
164423fe-d771-4985-af7c-f5316cc6a7d4	shendagevd23.mech@coep.ac.in	$2b$10$nFaFwa8W7OukXMvu.eZfw.SlxSL.IClFlT9d8qX1qcrfWRZH6H0vS	STUDENT	2026-09-23 12:12:52.854	2026-09-23 12:12:52.854
5982290b-a6b5-4c25-bf33-2aed1c5aef2c	shindeas23.mech@coep.ac.in	$2b$10$/AczDQQTGNh8SCP0S0fn.ute3EFpSwscHfsf8nxP89BQjnAO5cj4C	STUDENT	2026-09-23 12:12:52.928	2026-09-23 12:12:52.928
ce85a917-0754-4edc-8a76-831c20436fca	shindead23.mech@coeptech.ac.in	$2b$10$9q49DQP6.uSqC6bSIRXkk.T17nRJVpvEK4nsvv9awRlehRRdIRAfS	STUDENT	2026-09-23 12:12:53	2026-09-23 12:12:53
5b6f124a-7eed-4dc6-8baf-c4875a917521	shindeda23.mech@coeptech.ac.in	$2b$10$Vn/JZxQNdYVwPsGYEbqSm.9Ws1OcUJhakPWYBIvS.ValTgMHr2eSS	STUDENT	2026-09-23 12:12:53.072	2026-09-23 12:12:53.072
a85bb150-b8e9-41f9-ac01-e0f5197f9892	shindepr23.mech@coeptech.ac.in	$2b$10$ZZOjnVxtIwv.79Ov6ZnYTeh1l2YgqN7chrFx4A4JI34FWyWW.coR.	STUDENT	2026-09-23 12:12:53.146	2026-09-23 12:12:53.146
11b61313-b2ef-4f96-8294-51d3b4a29905	shingners23.mech@coeptech.ac.in	$2b$10$SOEdzFsHFLokMYIoy/Q8ROqFHyokfTODy4dPi/5dpiTEaW4PwKuGa	STUDENT	2026-09-23 12:12:53.219	2026-09-23 12:12:53.219
53d6a6b8-8276-4c12-93ac-ddd988499c19	shiragavess23.mech@coeptech.ac.in	$2b$10$6uDuI.PHFNtdep5AgDF3lekudUzzrx0M5Ef11wTIIUrD9WzsEwPNG	STUDENT	2026-09-23 12:12:53.292	2026-09-23 12:12:53.292
db3d8cd0-9237-4051-9a19-891828d99958	shreeramss23.mech@coeptech.ac.in	$2b$10$ssaZ3VSqTZw5OZT5JwWXJOo7LiuqplxFgT4aHjyMigejapKppsZHC	STUDENT	2026-09-23 12:12:53.366	2026-09-23 12:12:53.366
7594631e-0961-40ac-bb40-ecef0e372045	shreyasj23.mech@coeptech.ac.in	$2b$10$fHqMMCTFwS3K6V8QQFvxTerFSnR4WHJj0bi4EE2klPpWzTRputS7u	STUDENT	2026-09-23 12:12:53.439	2026-09-23 12:12:53.439
33ae652c-bdaa-417a-aa0d-954892040336	sidamks23.mech@coeptech.ac.in	$2b$10$PLg1EToP3FTo.F.OwwMIqOMYXCpJ8xJTeByKF9rViqnzQs9JVzhFe	STUDENT	2026-09-23 12:12:53.509	2026-09-23 12:12:53.509
5dc012f7-0f60-4964-891c-25182f1d2414	singhsr23.mech@coeptech.ac.in	$2b$10$9mhbG6tClotaeEV7DxMrIep4q4Yh15diQPOa/DnuubG70AhJhxZVy	STUDENT	2026-09-23 12:12:53.579	2026-09-23 12:12:53.579
3013b4cd-1230-44db-a526-fc5102f06d58	sontakkeak23.mech@coeptech.ac.in	$2b$10$zN4URFPaBED.H7OMO8Y2LeC.gUC0KRHRgDcf5owS1xd/xHEsSmSm.	STUDENT	2026-09-23 12:12:53.649	2026-09-23 12:12:53.649
0d1ed003-ca2a-4915-bdf1-8c067dbf2321	soumitd23.mech@coeptech.ac.in	$2b$10$2rXoJ5HRwe00.3dkQODN4uQLy5K/H7RmVtjPaKsKhj8K6sogvK/Wy	STUDENT	2026-09-23 12:12:53.722	2026-09-23 12:12:53.722
f68e0a95-d110-41a5-8186-a8f0aaac98c6	suryavanshiaa23.mech@coeptech.ac.in	$2b$10$XwI8axTyBddhs5zQ6Qs9X.a9LZVLxWMXayCICDfoKfEY8evYOcAwW	STUDENT	2026-09-23 12:12:53.792	2026-09-23 12:12:53.792
ea152779-2c41-4b4a-b224-882c3939f33e	teherevv23.mech@coeptech.ac.in	$2b$10$FL0CoMcFgWDNZPsJwGW0eeCOH1OgVx0OyEir7dE2ZArogtbQ4RIZS	STUDENT	2026-09-23 12:12:53.862	2026-09-23 12:12:53.862
48b6ed2c-1734-4e9e-8b73-293ceb9bef6f	thakarepp23.mech@coeptech.ac.in	$2b$10$WnRKvaEf2e6tzEVeRlz9dOYFRYMHhKDUDGNA10M/kmNBiVF6wf0P6	STUDENT	2026-09-23 12:12:53.936	2026-09-23 12:12:53.936
c0c47e6d-3804-4a14-b6eb-3a8b886547d8	thakarers23.mech@coeptech.ac.in	$2b$10$JOikjjlmxO.lB./LGVCPKeIwr9WAaHoTO4f1WDar4EaVGao5vlH1S	STUDENT	2026-09-23 12:12:54.007	2026-09-23 12:12:54.007
7e446567-2e58-4fed-b8a3-c4c0bb6918ab	thakurss23.mech@coeptech.ac.in	$2b$10$P7GBUy/fuQk0if4Qve0hLuSELKzSoisF/4C6aOLC7Ta4kxO0ApZAu	STUDENT	2026-09-23 12:12:54.078	2026-09-23 12:12:54.078
39aaf15c-2197-40c2-a9ed-1dcfea2fab50	612310173.mech@fims.local	$2b$10$owN88d0RXTSVzHOm8Qy4PuEQLYTBcSZ0v54qHdF0wF1wVuQF/GsnK	STUDENT	2026-09-23 12:12:54.15	2026-09-23 12:12:54.15
9debd1f1-ddeb-4630-b2cf-9d3ef53d77ac	umardandvv23.mech@coeptech.ac.in	$2b$10$44O1r6qbuOyIsRk5.wBiWeluktipsYMd2G7ttKVjvp2wK7/P0GXMq	STUDENT	2026-09-23 12:12:54.221	2026-09-23 12:12:54.221
277c4e86-1364-407c-be87-985a882b24b6	vedgj23.mech@coeptech.ac.in	$2b$10$HYml6adKRqRP/OdorAxCSuLMvKkcIm8Raoyl4if12ofhG01BwHtrq	STUDENT	2026-09-23 12:12:54.293	2026-09-23 12:12:54.293
121b27fe-c927-4d63-81ec-0584cf51e935	612310176.mech@fims.local	$2b$10$VJxcY05dE0Ebty1BgI7pB.D3l2nlWu1S.90suLyZ0DeMs6G4zPi5G	STUDENT	2026-09-23 12:12:54.364	2026-09-23 12:12:54.364
c612b3bc-7dfc-413b-bf7d-78665b08277a	vipulpd23.mech@coeptech.ac.in	$2b$10$6s0FSK6rIj2hoSgRngMyheidC8dBE4HzacjhJl46SqCd2DW56y2BC	STUDENT	2026-09-23 12:12:54.435	2026-09-23 12:12:54.435
c124b4d0-b340-4625-a03c-81a2f79ac231	virkardh23.mech@coeptech.ac.in	$2b$10$GhkAqFt.8a1GPTdoOAXelOON4wwhq.xxV5N1rbnvco/mvnDD7LmwG	STUDENT	2026-09-23 12:12:54.506	2026-09-23 12:12:54.506
83d22517-9a90-482d-80a0-d905118e9d8a	wasadeuj23.mech@coeptech.ac.in	$2b$10$hEIhIsWCibgnwVf.lLysceHwh8CklJ0.8RnvtO1kWpCnTucySDeZy	STUDENT	2026-09-23 12:12:54.581	2026-09-23 12:12:54.581
7ec788af-8f51-4e15-a8b4-575ebad660ba	watharkarsn23.mech@coeptech.ac.in	$2b$10$BREDwaLw3hZmC4WbRVhE0OB0ydygYgFj81mo2a6YP20XkqLGIuXs6	STUDENT	2026-09-23 12:12:54.656	2026-09-23 12:12:54.656
334fd159-a343-45de-9c90-91d36b96b69e	yashaw23.mech@coeptech.ac.in	$2b$10$kT.SfCodpneN67KxaWXUnOAvWgdLs91ygx66aMHDsMQtGhlfIxJui	STUDENT	2026-09-23 12:12:54.727	2026-09-23 12:12:54.727
e42ee997-441a-430b-aa05-312ea4e32955	yashc23.mech@coeptech.ac.in	$2b$10$rCiBvEz4Td5LG.B3rag.Melz64swqo5kRNYRcLzQ3yWkmnebj7Ca6	STUDENT	2026-09-23 12:12:54.798	2026-09-23 12:12:54.798
333397e8-ea23-4849-b6cd-fbcc7c7fae0f	yashgs23.mech@coeptech.ac.in	$2b$10$X9pGmFxFgacdyBx5ivc1gOxnES3F3Yqe1KSPRDtnA1KnSZYPp8wTa	STUDENT	2026-09-23 12:12:54.869	2026-09-23 12:12:54.869
dba974d1-4e12-439f-b0a5-c2b9fb3d1e13	yelanevs23.mech@coeptech.ac.in	$2b$10$OHj/0BZtF03/MOcn8TWxBOuEOwKA.ORmgFU20dpnvj4sMH0cy1m5u	STUDENT	2026-09-23 12:12:54.94	2026-09-23 12:12:54.94
b6df33a8-4c6b-4312-b3ca-267c97f6d120	yengandulsv23.mech@coeptech.ac.in	$2b$10$z2s8X9webnSfhKczAbLAvO.qW6Mkd6XkFXExn.5qrNBuCfkvF9NMm	STUDENT	2026-09-23 12:12:55.011	2026-09-23 12:12:55.011
56c3c549-9e23-4fe3-b40c-2eb7a971af48	zawareab23.mech@coeptech.ac.in	$2b$10$J2EBAhoqhCv6Rio3tP5emu0S1iDHb7n1XEi5tV.05pz6kzZYrbDyO	STUDENT	2026-09-23 12:12:55.095	2026-09-23 12:12:55.095
5812d3ea-159b-4f83-a088-1c58d6b2b1f6	zilmaryv23.mech@coeptech.ac.in	$2b$10$GgBNgxFUTWo2ND32ButZeOSV2lu.kWoATRu2kEn1CS6vtNbs4Eg3y	STUDENT	2026-09-23 12:12:55.17	2026-09-23 12:12:55.17
8588c9bb-20aa-4aa5-bbd3-d8a4ddbb8401	agrawalaa24.mech@coeptech.ac.in	$2b$10$.NM2QpU1aTdyZvljS.HmH.iKK0zjlMow8Ty0xLO1UNMAkUulSeltK	STUDENT	2026-09-23 12:12:55.241	2026-09-23 12:12:55.241
ec20ed8c-f0e2-4a60-a760-1b0e754ffc67	anaysr24.mech@coeptech.ac.in	$2b$10$sL7GyGaXiB3Jqcr22eGcoev8NbnqC/tK.39APPm7Ud9UkLPrdwyiW	STUDENT	2026-09-23 12:12:55.313	2026-09-23 12:12:55.313
c77f3592-eca3-4a9f-8118-8e0b3e828562	bhagureps24.mech@coeptech.ac.in	$2b$10$jAvhUUic98ppXlZanYBQy.A28wsEtQouVuYBs0JC.EydsCADMP7a6	STUDENT	2026-09-23 12:12:55.383	2026-09-23 12:12:55.383
260c5905-21d7-4c20-b6d7-d33dedac5d5a	bopcheay24.mech@coeptech.ac.in	$2b$10$Hb0gsx0qD6Hl7iLXRpsz5.z6DktBbRwHZ/9L/YgUus8/lOJ4CKMY.	STUDENT	2026-09-23 12:12:55.501	2026-09-23 12:12:55.501
9eb22173-2177-43db-b066-4391eb2562c6	borudesk24.mech@coeptech.ac.in	$2b$10$KTbj7YZpciFXNX1CzmqWwuycBfUgk282o4ASOyXjSN1pRCGmc267S	STUDENT	2026-09-23 12:12:55.581	2026-09-23 12:12:55.581
6c1da6f1-e488-4be1-86f8-444865eae46c	chandarsg24.mech@coeptech.ac.in	$2b$10$dWDLB7bC3JegLyZF2ADsVeNdSvc0u6k/n9sz2I5ouk0vsrfB6rp.y	STUDENT	2026-09-23 12:12:55.652	2026-09-23 12:12:55.652
c2ae959c-ddb3-4d75-b091-549e362ee804	642410007.mech@fims.local	$2b$10$dyGjcycOeNWivkE9KIQwmuQ6gx.iEc39q/43T9u5HFe5gg0T7ZqEe	STUDENT	2026-09-23 12:12:55.723	2026-09-23 12:12:55.723
484de8e6-9011-41db-84a3-11cd013f241f	deshmukhst24.mech@coeptech.ac.in	$2b$10$wZDurbq.wTIDOacgzfjW9ug74HIRIyDNk.VWdTcMEnZfn1aNrPwWC	STUDENT	2026-09-23 12:12:55.793	2026-09-23 12:12:55.793
c224b241-dc25-44e5-8371-1fb66fbe352e	gaddammp24.mech@coeptech.ac.in	$2b$10$IyIhr1huGTFT7fij5ySObORY5ewoo9LVCgIGphVHWQyB5tRfP4DAu	STUDENT	2026-09-23 12:12:55.865	2026-09-23 12:12:55.865
1f416e23-15d2-4f8d-8631-f07d1e7e8735	gaikwadvm24.mech@coeptech.ac.in	$2b$10$wqLEUrqPOEAFGAlz.Zw86u7IogX89avjVIRd0838izG27ExOp3uQK	STUDENT	2026-09-23 12:12:55.94	2026-09-23 12:12:55.94
a0cde490-bbb4-48d3-ba04-b213fc93a671	642410011.mech@fims.local	$2b$10$zEaLfKSBHmXzLmYEIodBoeWKpKr8oonEPLPOGrNCrp2NDR/ahLlE.	STUDENT	2026-09-23 12:12:56.013	2026-09-23 12:12:56.013
6e73c42a-2565-41bd-8c23-c92b464fdabc	ingaledb24.mech@coeptech.ac.in	$2b$10$Exru3Y3um5DVN3lgD02GmeXG1vqXOKLYZpVB/zzsxoIPUUILuBdpm	STUDENT	2026-09-23 12:12:56.083	2026-09-23 12:12:56.083
8104fb8c-5a68-4975-9a55-43c26ba9aa88	inglehp24.mech@coeptech.ac.in	$2b$10$5YPsyhTf.vCqUTjItNcek.szC//NfxaZ/naD784da95vRV6nyTwFC	STUDENT	2026-09-23 12:12:56.153	2026-09-23 12:12:56.153
b21bbfb6-8518-4134-a507-c4aaa77235a7	jangleas24.mech@coeptech.ac.in	$2b$10$H1b/EhlT6wFmqW8eaBK0qunVXnR1efJ/y9bBpG7Lmo51yTgGm7yqa	STUDENT	2026-09-23 12:12:56.223	2026-09-23 12:12:56.223
6999def5-4b92-4163-ac53-242a302e9959	kambless24.mech@coeptech.ac.in	$2b$10$9pYSKE.C/Zsnut9UE.BhIO2Y2o4bV4jr9tgU4naY08yjcg2CAeMYa	STUDENT	2026-09-23 12:12:56.295	2026-09-23 12:12:56.295
6b2af62f-3dee-411b-85d9-9e7d4b1046d9	khodakesv24.mech@coeptech.ac.in	$2b$10$Ji1BUiewMHtxbEig8fiTxuY/A0kVbXOl6G5LDb.kCnh2VJ9QujR1i	STUDENT	2026-09-23 12:12:56.365	2026-09-23 12:12:56.365
f3f694ed-f90e-4c09-b828-1c2a5d48e5c5	kulkarnics24.mech@coeptech.ac.in	$2b$10$5Tg.CUcY1ZAv97NJWrbUROaJj3sWmqIgOAFi2.Wzh3OGHSajT61Ua	STUDENT	2026-09-23 12:12:56.435	2026-09-23 12:12:56.435
87918cd9-be04-45c9-872a-7d2cfaf51425	mohanht24.mech@coeptech.ac.in	$2b$10$EX1PALTS9imJoybN2c5W5eXrJA6qRlP.qcf317vboEivhFtyqWC8S	STUDENT	2026-09-23 12:12:56.505	2026-09-23 12:12:56.505
7f98a5ea-747c-4ad2-9ef0-ee4415aa0ab6	moharenn24.mech@coeptech.ac.in	$2b$10$AD/fMQYHig0Ggz7BmvCw9u3BZ4VQtAEoc9uJQuHXbLfboB2vx0GzG	STUDENT	2026-09-23 12:12:56.576	2026-09-23 12:12:56.576
6bcc1a41-e578-485c-971a-be94067b8f19	potepatilvm24.mech@coeptech.ac.in	$2b$10$h0hq3yuqqhChpjcV1IwBGuWnbaE5IfRrQwA8CxggAyW0ojORmetbm	STUDENT	2026-09-23 12:12:56.649	2026-09-23 12:12:56.649
c53e0192-60be-45fc-b9e1-44c9485ad99c	ranshooraa24.mech@coeptech.ac.in	$2b$10$qLK4BaqWUzvmT9VxzFSWdehytIDVmR/WDaWIa9snEus.7gElhjEQ.	STUDENT	2026-09-23 12:12:56.724	2026-09-23 12:12:56.724
7df95e14-e7c9-4f17-aa16-0fb97c0f740f	satalepj24.mech@coeptech.ac.in	$2b$10$9PXznCziK.emxwBgYGOjouA2NlNwTOZkIIXlyckp4tcvyQbYzYV5.	STUDENT	2026-09-23 12:12:56.795	2026-09-23 12:12:56.795
26a21c1d-2e7f-4fbf-93e3-82c52e7d2558	satputerk24.mech@coeptech.ac.in	$2b$10$RVrHj77QywDbDy/comNuOuYMjMETP1vnhdthFj0HIm/CQ75dadAn6	STUDENT	2026-09-23 12:12:56.865	2026-09-23 12:12:56.865
40783a87-d161-46f2-be37-a18121d72460	suhanisb24.mech@coeptech.ac.in	$2b$10$73xjfcH2lLH8cT3fZ5KBaeDziVGam0OpYKyYfkyBqTP61yJ9ZKjWK	STUDENT	2026-09-23 12:12:56.934	2026-09-23 12:12:56.934
ae7f72fe-de93-4bd9-a704-596b4ac3e673	tamhankarav24.mech@coeptech.ac.in	$2b$10$EY3N3ElIxxjsWwNWD.Wxtu4LgZTgFuddVzQ.GE8TnJtgRLfqOdJGm	STUDENT	2026-09-23 12:12:57.007	2026-09-23 12:12:57.007
f36e108e-8811-4292-9fda-64420ed4746d	mukhtari24.mech@coeptech.ac.in	$2b$10$hlG/cMtKEFdW0.haKNhxrOWToAhsyEAZDIXMsSDnKNvKou/w2gqtq	STUDENT	2026-09-23 12:12:57.078	2026-09-23 12:12:57.078
01380050-e36a-4bdd-8fe6-2d33f9ec8d27	nabij24.mech@coeptech.ac.in	$2b$10$EYekElgfO6Bfg3B8PWAFgu5Hz3Rl69/nN3BN38BSX9GooUYVUXBN6	STUDENT	2026-09-23 12:12:57.148	2026-09-23 12:12:57.148
1f68088b-8ad9-494a-a919-aeab1c98546f	mudasirar24.mech@coeptech.ac.in	$2b$10$NtgdK6O0H9F1jCeMQat0y.qrCZp3tTC/HB2u08A0yzxOzqsFpBcx.	STUDENT	2026-09-23 12:12:57.218	2026-09-23 12:12:57.218
3e975b4b-ac7b-4d68-8e39-0b12a135b3f1	612210111.mech@fims.local	$2b$10$w.xsz0QiaVR6D2WZtwgAeeakFSb/bNEFguvVvjbN8xd2Vw3c3SC0y	STUDENT	2026-09-23 12:12:57.29	2026-09-23 12:12:57.29
0b7bf2db-275d-47b5-ae24-94c3c09cca03	rathiaa24.mech@coeptech.ac.in	$2b$10$zARilFqI/gpWkgvV1JEyEePaXRLAjddyfvTVD6kqb8.r8t9N/0VTC	STUDENT	2026-09-23 12:12:57.587	2026-09-23 12:12:57.587
4cc2fd7b-8552-49a1-ba0f-7d5591b69177	kasliwala24.mech@coeptech.ac.in	$2b$10$mmY4vyus7CFoaocwC8BhoucVsirMYbrEZMN8DARMzRlT//RgM49SC	STUDENT	2026-09-23 12:12:57.671	2026-09-23 12:12:57.671
cec9f1f7-341e-44c9-b325-ba1eace44d0f	am24.mech@coeptech.ac.in	$2b$10$AIitKFnz2pqsgvYDryMjKuvv/D.7a7gHtNODv08p3oD2PWNxNfivG	STUDENT	2026-09-23 12:12:57.745	2026-09-23 12:12:57.745
3f31ab7b-c156-4299-a231-f17718aaf893	chawhana24.mech@coeptech.ac.in	$2b$10$H33Na/oHbIuG3Rh17C/QheUEL.rraqm01WHPS7jixVAxzkH1G0vVG	STUDENT	2026-09-23 12:12:57.82	2026-09-23 12:12:57.82
e4d9089d-2bf8-4a01-a2d2-970b30a90ac7	pampattiwaraa24.mech@coeptech.ac.in	$2b$10$YiRcOrAf..zm//C/.Dsyne1GwHQ1lZRWlv0zsoV2oQfoa2HiQbN7i	STUDENT	2026-09-23 12:12:57.893	2026-09-23 12:12:57.893
77e9d490-436d-477b-964d-2289234463f4	bhosaleaj24.mech@coeptech.ac.in	$2b$10$kWM8X0dC71M/b0EHNmnFCubXAN1PDNf8CRUY6MB6CH3HQ4P7vRE0i	STUDENT	2026-09-23 12:12:57.965	2026-09-23 12:12:57.965
cb05fa4c-48e9-4739-99da-c75811c1ee40	kadamar24.mech@coeptech.ac.in	$2b$10$TZu/RIlSfyMJMQfDi70/1.MVdxZcmkyhZ5iNY9Ry6ScmNxSIOnLqq	STUDENT	2026-09-23 12:12:58.046	2026-09-23 12:12:58.046
47a8b390-7af8-4849-939e-81cfa474db79	modiap24.mech@coeptech.ac.in	$2b$10$LF9SDPXbMPErMB8j1z0JY.wEAmwHAVUaH/BjJRiDiM0/0u4cp4.EW	STUDENT	2026-09-23 12:12:58.132	2026-09-23 12:12:58.132
79efdcae-6715-47ea-9845-2004c2187526	panmandaa24.mech@coeptech.ac.in	$2b$10$fNJtMGbb9pJwuzLO47AZUeR9cECqX5hNYtn6PYB6DESJLz2psDEGy	STUDENT	2026-09-23 12:12:58.21	2026-09-23 12:12:58.21
2b81e81e-c002-468e-a198-7d8f6f28e675	pawaraa24.mech@coeptech.ac.in	$2b$10$J5jJIfBXbD9TybOTWMSeJ.GMmUbMtr8By4A3pi3512nGEdPnxXFHW	STUDENT	2026-09-23 12:12:58.283	2026-09-23 12:12:58.283
43fac96c-619e-42aa-bb47-6fefb664e2c8	pawaram24.mech@coeptech.ac.in	$2b$10$uIQajVTm9M/Bx5gADoY2k.pmmIkOmPWtPdlwvkvraa198v0b2uING	STUDENT	2026-09-23 12:12:58.353	2026-09-23 12:12:58.353
9dc73ed4-72b4-4f68-bb7f-f1e5e8e3d2a3	satishaa24.mech@coeptech.ac.in	$2b$10$7x5eUreHCYkENMN740q2Nevq/4YX/3S0u2kZb6QlAYLt.zsstqQFy	STUDENT	2026-09-23 12:12:58.426	2026-09-23 12:12:58.426
86e2b372-f50b-4222-a156-861810da57d1	kunkekaraa24.mech@coeptech.ac.in	$2b$10$5vYFRep3FNKDVo43Ue96x.kvAiIVJiVDv6QnoMxZ8qaPJw5r6d5uq	STUDENT	2026-09-23 12:12:58.498	2026-09-23 12:12:58.498
a9d303f1-f019-466a-b566-9d077ed056d5	wableam24.mech@coeptech.ac.in	$2b$10$B8kYdF24nMkdUXqfHJOTlOT5Hv5dNORTw4aRtIsYBife.V5TvLRf.	STUDENT	2026-09-23 12:12:58.579	2026-09-23 12:12:58.579
ebbc9fd3-1fdd-4ac8-9ec6-886945726bec	amleshaa24.mech@coeptech.ac.in	$2b$10$4FK/fVRanXmyi/9oU7L3d.AJRuhjk5nFbIbkD2MTbnuXxZ6mOBTSS	STUDENT	2026-09-23 12:12:58.651	2026-09-23 12:12:58.651
8b66624e-d2a6-4510-b568-0f37648ab2b2	moyala24.mech@coeptech.ac.in	$2b$10$4oa.FT2Z4s7Uz5jwYIQyKueZBZA0dT6gKCfZC0yDAbciU.t5o.6QC	STUDENT	2026-09-23 12:12:58.724	2026-09-23 12:12:58.724
dfc5227d-fa93-4a50-b1fd-b7b6db6c0bb8	vyasas24.mech@coeptech.ac.in	$2b$10$RSNUYP56E4i6d7MeCgmqfu6MLpdpArQMDi2lg.OgD.SHvrFBPx2uu	STUDENT	2026-09-23 12:12:58.794	2026-09-23 12:12:58.794
1ebd18bd-8127-41a1-8257-006c3ce6b63f	shaileshab24.mech@coeptech.ac.in	$2b$10$S.0N7ZxxzDNhDf/Jnpie/.FyFZHgsV0UJqNn.IstmsnImIE22FOBy	STUDENT	2026-09-23 12:12:58.864	2026-09-23 12:12:58.864
27382430-0482-424a-b40b-f187046e3864	shankarap24.mech@coeptech.ac.in	$2b$10$raULGBaDusWYxtwKm833rOZFiUJq30DmXc0/SdkWv6d6Ns/1YPxEK	STUDENT	2026-09-23 12:12:58.934	2026-09-23 12:12:58.934
98632976-97f0-4020-a017-2f6464343f0a	deolea24.mech@coeptech.ac.in	$2b$10$cOrQW2JPRex.eTQ0CqK8/.ntypv3ZR4tz8JvPp4RnZBJmwEAqjS..	STUDENT	2026-09-23 12:12:59.005	2026-09-23 12:12:59.005
7370db92-e384-447f-9c13-54b88612f6bc	lalitbs24.mech@coeptech.ac.in	$2b$10$mbarKLtndpJm//.IC08t5uIEVULUvsqggrwC/wfiR8Ipr4yaJeU1S	STUDENT	2026-09-23 12:12:59.078	2026-09-23 12:12:59.078
65708aca-4222-4bff-916d-b18c50adbbf8	riteshbk24.mech@coeptech.ac.in	$2b$10$b3234qN9df9sICdsxSln8OZsKH7y3TJV8.yk/CCii6KKztDLdAHw.	STUDENT	2026-09-23 12:12:59.152	2026-09-23 12:12:59.152
013f6288-5710-41a9-b269-6ed93578f84b	rajeshbu24.mech@coeptech.ac.in	$2b$10$BD1pRb52iWQktsCq3.Q/cO7FsAx/77akPrMUWHX2rDhEhfstNmJy.	STUDENT	2026-09-23 12:12:59.224	2026-09-23 12:12:59.224
ac486039-6db7-4962-aa1a-12a0666ccd0c	vijaybr24.mech@coeptech.ac.in	$2b$10$WxpwNGzKNr/mpEsgjnEjjemw5Jbn7QlFCTsSHiUlCncIGKA/nl/6C	STUDENT	2026-09-23 12:12:59.296	2026-09-23 12:12:59.296
8539fa23-3272-4906-8d61-21c712b62a4c	gajajanba24.mech@coeptech.ac.in	$2b$10$kIC3E.50p.s/Meepv4w8pO9CwhouS.EQ.H.sBLWNtXr/ZbwN1zzBS	STUDENT	2026-09-23 12:12:59.368	2026-09-23 12:12:59.368
0ffbf4f2-59de-4a0c-8b41-715f9329e8ff	bhushancm24.mech@coeptech.ac.in	$2b$10$fcn7bGhW/BuDsSECkn932.B/na.Wtv6EbNrvRXGT4tMLCoar36XC2	STUDENT	2026-09-23 12:12:59.439	2026-09-23 12:12:59.439
906eaae4-aa52-49dd-9043-5a814cc616ab	hemantcb24.mech@coeptech.ac.in	$2b$10$PeuOR6.vir0vRNGqSNAY.uOuDyt.d.qpYgwZOBRCENK9DhSwV93fi	STUDENT	2026-09-23 12:12:59.511	2026-09-23 12:12:59.511
eb37b632-48b1-4a9c-bf35-3f716f223117	mangeshck24.mech@coeptech.ac.in	$2b$10$OanR/tH0jAOZT3bIrMYqsez2Ym5z3lSBoZ8s4IvUduXivQfwpTs2q	STUDENT	2026-09-23 12:12:59.583	2026-09-23 12:12:59.583
079d9387-4c2f-4536-b366-ccc010743483	kishorda24.mech@coeptech.ac.in	$2b$10$ewesiMMCe4l/hXYhd19GSO6g2vhBBEtoDetxrYs8b6Ju9Z.ixIzqG	STUDENT	2026-09-23 12:12:59.655	2026-09-23 12:12:59.655
e992569c-6314-4c6b-9e51-b77a678d0788	ravindrada24.mech@coeptech.ac.in	$2b$10$nKjsXnkuN48qoqJKfE6DVuTDq61yyrmyPsXh2rlu8DQ0lwzb9vpEq	STUDENT	2026-09-23 12:12:59.725	2026-09-23 12:12:59.725
972dc405-2599-4104-88db-b4e17fc66641	amitds24.mech@coeptech.ac.in	$2b$10$3zWOEfJux7wcmucG/fwbMerZstCh2POHBCuW7iBOTCKxUXDfnMIjm	STUDENT	2026-09-23 12:12:59.796	2026-09-23 12:12:59.796
c24bf6a7-8182-4481-b1dc-6f525247236e	virendrada24.mech@coeptech.ac.in	$2b$10$3Goh74s3Lf7fxBI2c1bL9.j0UBxhAQVCySxRmXBo4eV/IT4iR.dk.	STUDENT	2026-09-23 12:12:59.865	2026-09-23 12:12:59.865
0c2a3490-54df-48a9-8796-18b1495a6bd2	yogeshds24.mech@coeptech.ac.in	$2b$10$ak0Kq0EyZIzWBXSO47tzq.AA396KI/5XTggvMBzdTYw8ao3i260U.	STUDENT	2026-09-23 12:12:59.935	2026-09-23 12:12:59.935
894d8248-ed02-4842-bf00-109be5307a92	santoshdr24.mech@coeptech.ac.in	$2b$10$gseOQ3lpPsNao0beNJrBqucmknRvLG6x5IMMgr0/VDBr69kRI5R12	STUDENT	2026-09-23 12:13:00.008	2026-09-23 12:13:00.008
58ede104-ddd8-4937-ae19-81b09d48153d	sachindh24.mech@coeptech.ac.in	$2b$10$yJRKgh6ySN4bcL9XEzBiSeBKtsszcOCf3/ceLQL1ROFWGGuhaIZ4u	STUDENT	2026-09-23 12:13:00.082	2026-09-23 12:13:00.082
5a17b6fb-c20d-484c-98c3-69cdcb57e695	shahajids24.mech@coeptech.ac.in	$2b$10$5shqwwjL3J3rx8xmUPxMiuondaeKcwNVCrQpmRhuqyrOsr4S3Jf7S	STUDENT	2026-09-23 12:13:00.152	2026-09-23 12:13:00.152
6ef64e92-b431-4381-bac5-2b119a33a848	gajanandk24.mech@coeptech.ac.in	$2b$10$GS0dc3l.OTuwLCxlTotHW.cy/kO9KhbYZIYmWdPE896NbKgoiWBea	STUDENT	2026-09-23 12:13:00.224	2026-09-23 12:13:00.224
ff653375-2a0c-46df-a3e1-422475a23097	kaleds24.mech@coeptech.ac.in	$2b$10$AwObJE09ZGaG22Q3e44E4O.fnIrYvemk4P6NVSxvgeI0BXTyYKnbG	STUDENT	2026-09-23 12:13:00.295	2026-09-23 12:13:00.295
12e0b29e-9bda-4187-a447-c6fae7dc6643	lyngdohf24.mech@coeptech.ac.in	$2b$10$5hqp3aPimaE/4g2n9o8sN..zFCRmkzNbkfeTlXPw4hRzVdarMvLZW	STUDENT	2026-09-23 12:13:00.371	2026-09-23 12:13:00.371
e5f6c8ac-f2bd-429c-a21d-a83b15e377c5	vilasgi24.mech@coeptech.ac.in	$2b$10$CQ5GnHZaWKBcFAc/hiDDyef3bfb13vaFQqaH1RzjduqkT5n8v3K.C	STUDENT	2026-09-23 12:13:00.441	2026-09-23 12:13:00.441
f86a8a74-b3b6-4151-b9ff-a424acf54e11	amodga24.mech@coeptech.ac.in	$2b$10$xw8qIKTtqWXuAoaRbJNW/.UWYymvspNP3JMncgAXJquQ0mNageNNq	STUDENT	2026-09-23 12:13:00.511	2026-09-23 12:13:00.511
f01b011d-2ac8-45ff-a454-77ea3ba0ed05	somnathga24.mech@coeptech.ac.in	$2b$10$8edwJBSPRVBd5gcBcx2yOuy8Z6zjlD.mp7DSf0ttS5a96dc2gJfmS	STUDENT	2026-09-23 12:13:00.582	2026-09-23 12:13:00.582
d37ee589-b68c-4d10-b0ef-6cae0c289295	rohitgs24.mech@coeptech.ac.in	$2b$10$10O3uOb.vfnOp8TgT7Nf9.wT4EDINBCInySkM6WAc7lU69Rj1OKQq	STUDENT	2026-09-23 12:13:00.655	2026-09-23 12:13:00.655
6dd1a4c0-f812-4a51-9757-c740cf91880a	nitingm24.mech@coeptech.ac.in	$2b$10$s6VYZjqelhQumutZErX1y.amywuB92nuL7rvDVW4KWSy3puIFrN1a	STUDENT	2026-09-23 12:13:00.728	2026-09-23 12:13:00.728
b50cdfa0-d60e-4c6d-8582-7d479914641d	vivekgn24.mech@coeptech.ac.in	$2b$10$h5p6dCEKLaFdSzgCeHHWeufDQVslD/VkU.7eg7iSz.X4ZwINk79Rq	STUDENT	2026-09-23 12:13:00.8	2026-09-23 12:13:00.8
1a8ba719-f100-42f0-bf00-0073a54bca52	rajaraogm24.mech@coeptech.ac.in	$2b$10$ogu/F1fTnxAQzTsgbKprnu09.c1h2gBYu6AzbLoL/2gD60dqwWZ3G	STUDENT	2026-09-23 12:13:00.871	2026-09-23 12:13:00.871
263e6659-b786-4103-8e80-91fc124684cb	shekargo24.mech@coeptech.ac.in	$2b$10$mIEi/LlQZUwp9iastEtR/OAVTZH.sJvLxp9p1nDxi/2g8oxgZiKtC	STUDENT	2026-09-23 12:13:00.942	2026-09-23 12:13:00.942
2ec06393-8029-4893-9264-cb92e1d57239	bhauraogg24.mech@coeptech.ac.in	$2b$10$y12AXmVJUwsG/RMcmVj9TOR0Kp7rsyC4q1Su6/v0XggnOcf2F3YVm	STUDENT	2026-09-23 12:13:01.013	2026-09-23 12:13:01.013
ec7efb3f-cb2f-4489-8531-24e8126cee63	sarangdhargv24.mech@coeptech.ac.in	$2b$10$jz.Xa.uMuqlsNMLXsJeVl.TheGNyYY2hwWOela0gsLveJaazwje.C	STUDENT	2026-09-23 12:13:01.083	2026-09-23 12:13:01.083
434c242c-69fa-4f8b-94fe-a404b4a33b34	satishga24.mech@coeptech.ac.in	$2b$10$rR5SvmWY0wxpOSdr/hygF.yjqbU51BY.fVz2iZ7c22DFiBRIvGAj2	STUDENT	2026-09-23 12:13:01.156	2026-09-23 12:13:01.156
0e65de7a-f36e-47e4-b868-541b45b74249	sanjayga24.mech@coeptech.ac.in	$2b$10$ukYNvq6rqcVW/L.V.Uy0vuUNibCeU4YNIWRx8CEy3Btt3X.j5f3ti	STUDENT	2026-09-23 12:13:01.229	2026-09-23 12:13:01.229
f823e77c-8f73-42eb-99fd-b57c12c6c306	nitings24.mech@coeptech.ac.in	$2b$10$PV87SHpdx0GQseVVMKRvZeP.TibNSYvvjlGMoGmIqrgwzHhvJzrzu	STUDENT	2026-09-23 12:13:01.303	2026-09-23 12:13:01.303
35ff05d8-10ad-4bee-8579-24c2b92fb41d	nitingp24.mech@coeptech.ac.in	$2b$10$kl8jYs/BLdgZ09jQRZjZau68lytMcawg5PLHMzci3/7Hay/Rl.2ue	STUDENT	2026-09-23 12:13:01.377	2026-09-23 12:13:01.377
ca077771-b537-4df8-bb84-50b44dc77fa1	vinobahv24.mech@coeptech.ac.in	$2b$10$bBeKrfIx2uHce2xfl.AXy.R37egJM4OSto1nfRjUX48.z2LCPNfgy	STUDENT	2026-09-23 12:13:01.449	2026-09-23 12:13:01.449
c372cee0-2c45-42b6-8568-75a5b8c2d188	derehv24.mech@coeptech.ac.in	$2b$10$znbJcqvtv2m2nOP7n1/AgeWiobglY7D8dNinB/rox9FgNaqp1CycW	STUDENT	2026-09-23 12:13:01.521	2026-09-23 12:13:01.521
830b36c5-ea3d-4e0d-9cd7-e5ae2367aa5e	suryawanshih24.mech@coeptech.ac.in	$2b$10$KZoaefRnmDdueAC9pfVNle/xZa8YxQksPF.OY7YiUVZxdLPkMWPT6	STUDENT	2026-09-23 12:13:01.596	2026-09-23 12:13:01.596
86d564ad-279d-4bc5-81b8-ee13b9101615	vrushalia24.mech@coeptech.ac.in	$2b$10$JqmVdtFOk.BV3mvSGS6a..4qecGAV/qelIU1PptXjpUoAxe2BkEi2	STUDENT	2026-09-23 12:13:01.672	2026-09-23 12:13:01.672
201ee144-b424-4303-a11e-8d4b0c1663a6	it24.mech@coeptech.ac.in	$2b$10$TYIEbZ08Gr3BGuLyJUlmKelSBgrvNxYwYzx35xqQZMkAfc7khCufa	STUDENT	2026-09-23 12:13:01.756	2026-09-23 12:13:01.756
24b4279a-8afd-490d-954d-ee597e1c9370	rumaneih24.mech@coeptech.ac.in	$2b$10$4EWNyks66zcVs393fXm4ruMI2V9BgpE6WWQaQkw0.DUzMpvQ8fkSi	STUDENT	2026-09-23 12:13:01.828	2026-09-23 12:13:01.828
4e62a510-2f60-4177-a894-93f944e25c48	kaziif24.mech@coeptech.ac.in	$2b$10$FOeOlhOpeHlWpSVbQVEWa.uzlO8Jn.NRKTvvq6JHIiY7uCSt3orVy	STUDENT	2026-09-23 12:13:01.899	2026-09-23 12:13:01.899
119c8989-cc5d-42d7-8324-6edb502e4a55	dhondibajs24.mech@coeptech.ac.in	$2b$10$Ki4.Mr/KsDi5FwZSh.nu7.lpfcUGnrbcgWd8P11vHCjmvR0sWaw.u	STUDENT	2026-09-23 12:13:01.976	2026-09-23 12:13:01.976
3971ada7-6299-4b86-bba5-cae6b2978545	dhananjayjd24.mech@coeptech.ac.in	$2b$10$0Cs7bmO/v3rAtIMHnV1dM.sx2ELf4cigwXGLkKCpnU.0io4kDcFUm	STUDENT	2026-09-23 12:13:02.05	2026-09-23 12:13:02.05
e4d60496-df75-4dbd-b777-1ec525b98df1	dippakja24.mech@coeptech.ac.in	$2b$10$CU1GcPp738FsteejlWNnmeDp8fiEsir5n5j.6.i/MWAlVUzuIffIS	STUDENT	2026-09-23 12:13:02.126	2026-09-23 12:13:02.126
73e1335d-c2c5-4782-b660-d32a85e00657	milindjv24.mech@coeptech.ac.in	$2b$10$AIje6/KMZIoYaoEKG7InJeQLqPyGjXb24qwRDVIEMuGMowkJOIGzi	STUDENT	2026-09-23 12:13:02.2	2026-09-23 12:13:02.2
c815c3e5-0dc4-48a6-8c3e-802e243e38d3	marutijv24.mech@coeptech.ac.in	$2b$10$qFQR6k8b6XqOB4xdpZ5Bxu55xZVr8KbUKlTR6yV68Y.5ukTEKj4oG	STUDENT	2026-09-23 12:13:02.282	2026-09-23 12:13:02.282
d585907c-9de1-4f3d-91dc-1a29533a952e	ravindrajs24.mech@coeptech.ac.in	$2b$10$Cg4OT5BV2G/HC0GVd15NZ.I9m3h.gLDiqcwr0n3i7k.95oOsX6zKu	STUDENT	2026-09-23 12:13:02.359	2026-09-23 12:13:02.359
4c4b7b2f-4ae9-458a-8f9d-7c9191391d77	jadhavjv24.mech@coeptech.ac.in	$2b$10$tR4UM6I5ahhgdHvRzMideu8Iu8z2n9lSzrcQ67l5/ihppSrxCWUe2	STUDENT	2026-09-23 12:13:02.433	2026-09-23 12:13:02.433
fc0c118a-27ab-4e43-81af-28397ff0b6df	raghavendraja24.mech@coeptech.ac.in	$2b$10$B7NTfpMttVWVtluK3868R.zszBOKeHgY6eLfrzWJgPZk4iI0Obocu	STUDENT	2026-09-23 12:13:02.508	2026-09-23 12:13:02.508
7680bde1-9f11-48d7-9b27-b55caaba4722	vishalja24.mech@coeptech.ac.in	$2b$10$50pmxSUdQK88FqRtf10rLeLWcNdAyjst6w7u2DHzigW1MIl81pQ72	STUDENT	2026-09-23 12:13:02.581	2026-09-23 12:13:02.581
6812d1f7-ee89-411c-b9a5-8d60a35cc87f	mandarjm24.mech@coeptech.ac.in	$2b$10$pz83YH9fXSJxqb5pD9t7FOm2NWOoPYbMuVzD8gccaCSuTY43niC/C	STUDENT	2026-09-23 12:13:02.656	2026-09-23 12:13:02.656
91e99ad0-c928-477b-9376-fa9f7b33649b	renukadasjr24.mech@coeptech.ac.in	$2b$10$QbbGxrOQaI7FmIpfxWJsROH.LlkB34MJvdH/Y8ilvF1aVerpTorz.	STUDENT	2026-09-23 12:13:02.731	2026-09-23 12:13:02.731
290f5055-49d3-4cf8-9d6b-f6e54622da30	narendrajv24.mech@coeptech.ac.in	$2b$10$IU5QPvCrbgHsHaGqnx87q.5j/jaK3NsfZcSMIJp.zuR3FsgP7bEba	STUDENT	2026-09-23 12:13:02.804	2026-09-23 12:13:02.804
87cea751-2f3c-4c18-b02b-7e16844b79a1	punamchandks24.mech@coeptech.ac.in	$2b$10$ViLOB7bIOmQDdwkd1zLuJuvkrxeDb9q65A4UukRshvMkZU.JW6WjC	STUDENT	2026-09-23 12:13:02.88	2026-09-23 12:13:02.88
a4118e49-8c7f-40b5-8a4b-93925fef83bb	sitaramka24.mech@coeptech.ac.in	$2b$10$3ePpty7ZX3A9SoM9LKxNt./9YalAVa5a1JKFlcddPXwirw4gFE7bK	STUDENT	2026-09-23 12:13:02.951	2026-09-23 12:13:02.951
c593f476-712b-4c1f-ab02-d2ea1c59fbc1	rajendraks24.mech@coeptech.ac.in	$2b$10$eh28QD5j0RvGHwsf.3Kz0umXkkXNPMIfolBl9jAjYkWzb4Yzodjci	STUDENT	2026-09-23 12:13:03.023	2026-09-23 12:13:03.023
8e4f4d2f-fdc4-40a0-8c50-de3ec3be5962	bharatkv24.mech@coeptech.ac.in	$2b$10$lnrXO61t0A4l0Advj.wzFeUk65keleDM.Gsbscnt0IsJJ.4Q.SDv.	STUDENT	2026-09-23 12:13:03.098	2026-09-23 12:13:03.098
f66430f7-7129-42fe-b959-f6bc2e0cc70d	nitinka24.mech@coeptech.ac.in	$2b$10$wEHRcAjUAKmAjK0VPc5pG.tz3dPovi8LStsXvmBPxfynfLUpkqCiS	STUDENT	2026-09-23 12:13:03.172	2026-09-23 12:13:03.172
e36e16db-0e64-42e2-98bc-d6a05695d54a	amitkv24.mech@coeptech.ac.in	$2b$10$AfJuplwZFI6zTn4HSqAn1uvKUm4jm8xPbDmuOkIxnDPzLypkhPxuO	STUDENT	2026-09-23 12:13:03.256	2026-09-23 12:13:03.256
456a3570-9a11-481b-909c-98ab95536ce6	harikk24.mech@coeptech.ac.in	$2b$10$56nQFOamw174OSp8f6nKLeghjVUiVl8Wb00MEvrPY9GdFo9oQZ4pK	STUDENT	2026-09-23 12:13:03.332	2026-09-23 12:13:03.332
1f5de294-da56-488a-8efe-35ec8b15d546	shreeharikm24.mech@coeptech.ac.in	$2b$10$NjxWQXagMNrjG5lssyPSw.tYDOfQbPpNvCXVlH1hLSUA9LuOEo7UW	STUDENT	2026-09-23 12:13:03.405	2026-09-23 12:13:03.405
0c3fa75d-3982-429f-8c26-6e32c72d610b	nayankd24.mech@coeptech.ac.in	$2b$10$OFLf6iRkqWWI9D1cfCC/7OzW3oBZFk4rXAMg5jOLLdMzJYxkOvVnC	STUDENT	2026-09-23 12:13:03.481	2026-09-23 12:13:03.481
2d9ac59e-5268-4a12-ae39-abee839ee83b	mahendraka24.mech@coeptech.ac.in	$2b$10$E.azcrk28WFuralVthoFTOKFIgZWRcfG3E/j1u3NuaMA8tX8ygYRi	STUDENT	2026-09-23 12:13:03.556	2026-09-23 12:13:03.556
bd3fbd6b-a182-43c8-9f8d-ace07ecdee1c	shivajiks24.mech@coeptech.ac.in	$2b$10$yju0t8j9vxsBENYT0/Q5cOEGdxmi6co378b.1ECUM8RlrZj4I9pwG	STUDENT	2026-09-23 12:13:03.632	2026-09-23 12:13:03.632
b873edda-930f-4e3f-86eb-8ead7f6aa44f	affanadilhasankm24.mech@coeptech.ac.in	$2b$10$qkk2TZ8TFRqrzZcvSWmcduU7a38muGRgv7tWO5gDe9lrQfc4200z.	STUDENT	2026-09-23 12:13:03.706	2026-09-23 12:13:03.706
651380eb-9f26-4775-90dd-37cf4681efe9	sandeepkr24.mech@coeptech.ac.in	$2b$10$FF8pFBn6prGwJahrfsi9mevboVhIhnuvAzxQvq3CVD9Pf97k1lJ2m	STUDENT	2026-09-23 12:13:03.777	2026-09-23 12:13:03.777
0c29ba6b-d7de-41f2-b893-a8eb9845e8d2	kishorkp24.mech@coeptech.ac.in	$2b$10$oVJopgmJLnjfH8tY0wJtz.S.lppmEL2imJOvlJBD6MEKLXz3oTTb.	STUDENT	2026-09-23 12:13:03.85	2026-09-23 12:13:03.85
c410fe0b-093e-4576-865a-e87be571e16a	yograjks24.mech@coeptech.ac.in	$2b$10$QWz9j0LtjAkgFeh8aduCcu65ULztfxuGYEBZRWj7Z9chsyXEJ5vou	STUDENT	2026-09-23 12:13:03.923	2026-09-23 12:13:03.923
c37350b2-fe46-4e0e-9304-fdd1f2dd3e3f	dhananjaykp24.mech@coeptech.ac.in	$2b$10$gHrbxRprDySeHAtcmfi4x.u9fvK/zxnhSGq2Bsg/ZlSDGt9nnfVya	STUDENT	2026-09-23 12:13:03.996	2026-09-23 12:13:03.996
27e1c567-ea56-4125-afdb-817239bdf6b2	parimalka24.mech@coeptech.ac.in	$2b$10$QpuyV0xpWlubT029A3VO7eg7obx0WyNVcEDn4.nORZoMGlTEpJf.2	STUDENT	2026-09-23 12:13:04.067	2026-09-23 12:13:04.067
07343392-3527-4da3-9852-64ea025ec571	santoshka24.mech@coeptech.ac.in	$2b$10$OLXbTeodpbmazk53xYQIOeRDrxZ8Gi6XBorNbJHjLsJWIspEroANK	STUDENT	2026-09-23 12:13:04.14	2026-09-23 12:13:04.14
fd2a3826-97e4-4b49-8244-49975c40df8a	kg24.mech@coeptech.ac.in	$2b$10$Y4oWJbrUjwJwxcCMeViVtudAhSQ6kN/DlOqw2W5SIZgHghDvXvPPm	STUDENT	2026-09-23 12:13:04.213	2026-09-23 12:13:04.213
a297bd82-bc37-41ec-9c82-110227019959	talkeriks24.mech@coeptech.ac.in	$2b$10$n988XdWjGvXDN1Idd1F2v.sMsi4hn0BwtxCfJbgw2OnLVALDemqQq	STUDENT	2026-09-23 12:13:04.294	2026-09-23 12:13:04.294
8b795771-4fe4-4691-b89a-285490a3d229	ramka24.mech@coeptech.ac.in	$2b$10$6B1WE5pheZJuOFH1K6QXt.PPhIRB2DxL0RbG7htTUa6KiJzQI0rzq	STUDENT	2026-09-23 12:13:04.377	2026-09-23 12:13:04.377
0c0ba950-7f35-46c5-accd-1081bd5aea46	amolka24.mech@coeptech.ac.in	$2b$10$XbEQ/P.S8DgiV/is55yuw.GNJofW4h5iN38hCiUy1W8urpnbu4zoa	STUDENT	2026-09-23 12:13:04.45	2026-09-23 12:13:04.45
62f9bcaa-4ce5-4cef-b1ad-c4afe877999e	ravindraks24.mech@coeptech.ac.in	$2b$10$HTpyKneo7dZWpMGNZMhHtegND.QKbx1iXW/4PzyQk2u5M4s5KiLRW	STUDENT	2026-09-23 12:13:04.527	2026-09-23 12:13:04.527
616d8d4a-c769-44b5-b79b-52463f38a268	chandrakantkr24.mech@coeptech.ac.in	$2b$10$ObaFeHwBrQ2dk.NVmqL0FuBGi4XYdCOlLcFQqdmfChRRM18fIN5Bm	STUDENT	2026-09-23 12:13:04.602	2026-09-23 12:13:04.602
eeee6da0-44d4-4968-8c53-abfc63e10451	pramodld24.mech@coeptech.ac.in	$2b$10$ZSaz.ICGHcRI6dhDUJU4CuYIxgBqEyeGLH2KkA8M2JJ0MNdR0mCLe	STUDENT	2026-09-23 12:13:04.677	2026-09-23 12:13:04.677
695f502e-5740-4e96-b3fd-a6ccd868a040	rameshlj24.mech@coeptech.ac.in	$2b$10$LuOvCWHkUwNuKrBSZCmEIOzyqFmtffVmcC9ICZMoNRExbOWYC/.Im	STUDENT	2026-09-23 12:13:04.753	2026-09-23 12:13:04.753
afe794bf-4894-4dbe-8b5c-17b04f12835d	arvindmk24.mech@coeptech.ac.in	$2b$10$JPw2ddT/sf45ldCrrFblc.vaYfCA1uiOE0mzlds538FYYlqlZSXNC	STUDENT	2026-09-23 12:13:04.829	2026-09-23 12:13:04.829
5e90e4ad-0535-47b9-bbcd-fe2acc7d5989	mukundms24.mech@coeptech.ac.in	$2b$10$5HlaYvD6Vrw2birowzJW0ucCYAcXWer/YSdloBwUECe/3EOjp54pC	STUDENT	2026-09-23 12:13:04.903	2026-09-23 12:13:04.903
013c0d56-0470-40a5-ab00-4ce6740bf16c	sachinmd24.mech@coeptech.ac.in	$2b$10$nMjANQtK/g3yWQgLIBxRDOXAh6MknOrz6xirP2iAGdJrymbiIyXFK	STUDENT	2026-09-23 12:13:04.977	2026-09-23 12:13:04.977
738f68f1-cae3-44a1-b192-17ba4ecb0286	mahuwalami24.mech@coeptech.ac.in	$2b$10$.rvpmEFS47Zsro52TbzUae5Sise/gTl5PpRY6QH9qkCtalnps2DhO	STUDENT	2026-09-23 12:13:05.052	2026-09-23 12:13:05.052
ad45e51e-5469-4310-ae34-adfd7b5c3736	pravinma24.mech@coeptech.ac.in	$2b$10$aaJtKtJ74uIyCvC0WKGULO9sfyLwGUMb2RvES8UOnGIr3Vb10KTjK	STUDENT	2026-09-23 12:13:05.128	2026-09-23 12:13:05.128
d03523cc-183e-4f52-8c32-2679c302ec56	prashantms24.mech@coeptech.ac.in	$2b$10$7zA2zpi2N6qRTTWjphPKIemrsk3T/xQlZ1xiYRl0aLO3DNTkWD4bC	STUDENT	2026-09-23 12:13:05.203	2026-09-23 12:13:05.203
36085a43-1110-456d-b9c7-37b3e4ee8346	pandurangms24.mech@coeptech.ac.in	$2b$10$f5Xky0KZipjC8V.1Txv..eaN.r5GNfNvTr26IGlD0UJnS6ZRES336	STUDENT	2026-09-23 12:13:05.276	2026-09-23 12:13:05.276
00106b21-57bb-45a8-8ff8-2d8c5c1814cd	jaywantmv24.mech@coeptech.ac.in	$2b$10$6myNbcOrNfsgoPxwo5v8he/Ctcv.xbhDIChFUf1FxOpME1Rh6lTLi	STUDENT	2026-09-23 12:13:05.409	2026-09-23 12:13:05.409
b9d4d4da-ef4e-4641-bf2c-9acdec6630ff	parigajananmp24.mech@coeptech.ac.in	$2b$10$KhvJrSUdcYtyuzJUGPPOm.XiJAMRCVj7xyW.KFYqagQRnd3Wtqd.K	STUDENT	2026-09-23 12:13:05.484	2026-09-23 12:13:05.484
273cf5f9-9d40-4dc8-82e3-c7f90154456e	ratnapalmv24.mech@coeptech.ac.in	$2b$10$uPhC13V3Bif2jD8Z5dCbCug2CmbnjtY2hI6PugMOhnIkOoQa4rtCG	STUDENT	2026-09-23 12:13:05.561	2026-09-23 12:13:05.561
8995a302-c66a-4917-84c2-089cd274bfb1	mz24.mech@coeptech.ac.in	$2b$10$xIOoGKKgnGqW/LnKRxV60uWyodAJBBbSL1e/3xBaBx4rb76rEDDa2	STUDENT	2026-09-23 12:13:05.638	2026-09-23 12:13:05.638
29407ad2-48ae-4477-8f7e-62c703f700d9	rahulmr24.mech@coeptech.ac.in	$2b$10$.HrC95tpCedqyuO3yRj6q.uRbfwMmd9YKaYAev/jf04iaeiomwNoq	STUDENT	2026-09-23 12:13:05.71	2026-09-23 12:13:05.71
6994699f-5816-402e-9033-3e9b1f01a3e4	gopinathnr24.mech@coeptech.ac.in	$2b$10$FBHIJFxSSl.CdSidOULukOHdMpPKk4PrbkildMlLlwhqKHonJrCnq	STUDENT	2026-09-23 12:13:05.78	2026-09-23 12:13:05.78
6ad18a82-7062-44e1-8eb3-bd30c885d31b	mahadevns24.mech@coeptech.ac.in	$2b$10$kgav.vTpV6Iu145lYlTGSeAjU8siEVZCK9lCidqk9C9A5kT9Q31Iq	STUDENT	2026-09-23 12:13:05.851	2026-09-23 12:13:05.851
daef8cfa-1d97-4f96-abf7-71fc55af056b	sunilni24.mech@coeptech.ac.in	$2b$10$78xtslb6qI6YirJIDPy3Ue4.10YWvhLJjj5p0AUdumdTQLrEjdTVC	STUDENT	2026-09-23 12:13:05.924	2026-09-23 12:13:05.924
9fc95c6b-1be7-426b-86c1-75db8c9d2f59	azadns24.mech@coeptech.ac.in	$2b$10$ozDyRQdWjqk6usoiNiDsqu6EuqxuBlkLg7cPiQHkTY2TBFhRnxzzu	STUDENT	2026-09-23 12:13:05.996	2026-09-23 12:13:05.996
69b920ef-6ca0-4331-98f0-ca82288dc321	udayna24.mech@coeptech.ac.in	$2b$10$F7BG9122eAGMx8WyHu2vge80tJ43zYyZzIh5vwo6V3iDQ2mF9muvy	STUDENT	2026-09-23 12:13:06.068	2026-09-23 12:13:06.068
804d1257-e21c-4c02-bfdf-b318b3448842	santoshns24.mech@coeptech.ac.in	$2b$10$hB4Xi0/NU3eIZ.b1ZrVsFOIrH/GI/CBw68GjMGHJxi/bTfcpr4/OG	STUDENT	2026-09-23 12:13:06.142	2026-09-23 12:13:06.142
38f0de4e-09ab-4210-b02b-4c9fc1470a5b	nileshnd24.mech@coeptech.ac.in	$2b$10$AKnFyjdNxfEOX90boPOKwuYIGWJkqaN0hHP0uyCQWoKaDHWHNf/ju	STUDENT	2026-09-23 12:13:06.213	2026-09-23 12:13:06.213
ce41675c-7ac7-45fd-8a0e-878ca6ff0fbb	nileshna24.mech@coeptech.ac.in	$2b$10$7q7ZIwvD8cTMW8i/Nmj7delJo.7H8EahcfqLCRUxcaVd2H8IEwIR6	STUDENT	2026-09-23 12:13:06.286	2026-09-23 12:13:06.286
a3df8a0b-72f8-4d28-a7f3-c4f6349f2e38	zingareor24.mech@coeptech.ac.in	$2b$10$k10mgogOgCUK0tm89rrGbuc4NILwD8BQd3eaJOZx55QO.sX7K5y7q	STUDENT	2026-09-23 12:13:06.359	2026-09-23 12:13:06.359
2d703d17-bfce-4b45-9470-70544864b8e9	mahadevpv24.mech@coeptech.ac.in	$2b$10$reLLcmNmCUc3kQT2WtoXCebIpkR1wxMmOzRdrGWQFsJwusjUOrQ6q	STUDENT	2026-09-23 12:13:06.437	2026-09-23 12:13:06.437
e2e623a0-f952-49e3-b8c7-74fe30ce8590	sandipps24.mech@coeptech.ac.in	$2b$10$vvoejBs4UmbXVg7JHySMZ.EYb4AvF3tzHq.zYFacKLuvNDsseyr5K	STUDENT	2026-09-23 12:13:06.514	2026-09-23 12:13:06.514
89399334-f526-4420-93d6-de11872981cf	bhardepa24.mech@coeptech.ac.in	$2b$10$DBILhmhloIGtMNYQ3614CeNzl/4gwARmm4Phik7HASe.6rdTiZX0W	STUDENT	2026-09-23 12:13:06.587	2026-09-23 12:13:06.587
e0941365-65ae-4472-8df9-3a306ccd6e27	dattatrayps24.mech@coeptech.ac.in	$2b$10$kn1ZAygt.R3L7ZG6MSbt.ekO.mNT95//WiFtWkOWuLd6E3J97/aTa	STUDENT	2026-09-23 12:13:06.663	2026-09-23 12:13:06.663
8d3a7c7c-2792-4e47-a770-47fb13629b21	milindpt24.mech@coeptech.ac.in	$2b$10$Xx0uA964T/mqCi9KdRJWGOJFR1G8ubPSBYgVlUCRmMqUmlOU2jrKy	STUDENT	2026-09-23 12:13:06.738	2026-09-23 12:13:06.738
80368f14-ace7-440c-83ac-42a06deed2e7	sandippp24.mech@coeptech.ac.in	$2b$10$iXh9bqWf1ix5RnwX0xzK0O32ZKvOxWa2bK0erkm8mAVgK/lYdwebm	STUDENT	2026-09-23 12:13:06.818	2026-09-23 12:13:06.818
eebb96c8-2456-49e9-a6b2-11ba559f23ac	hrishikeshpr24.mech@coeptech.ac.in	$2b$10$YfHWKPkMXJubyI1QKbaZpe/69fwynmRmTEWpjRFNYWi1Kayj08Xaa	STUDENT	2026-09-23 12:13:06.891	2026-09-23 12:13:06.891
a2fd4c00-39c4-4e9a-932c-d84451781109	shantaramps24.mech@coeptech.ac.in	$2b$10$E7pcBUTfHqzXGV2.Ubir2.1DdUg0fIl.S/8y6hfiGWcfWoBgu/oRa	STUDENT	2026-09-23 12:13:06.97	2026-09-23 12:13:06.97
a9284740-c406-4307-b0e4-8d3be3244963	mohanps24.mech@coeptech.ac.in	$2b$10$ZXnhNVIpWiHe0TR3cRaENuzR/ePTEERvRM/9NkBh01Xs25usbxO6O	STUDENT	2026-09-23 12:13:07.044	2026-09-23 12:13:07.044
172dfd2f-6470-4eab-b9f8-eae453e01cc3	rakeshps24.mech@coeptech.ac.in	$2b$10$yHUV7YHs4Ihpy6O/Cv9Fxe3xFBgw8lSoT4mMAlCofUPN0A8u5sOKe	STUDENT	2026-09-23 12:13:07.119	2026-09-23 12:13:07.119
a18a387a-a498-4366-8ede-a82a985dbda7	ajitkumarps24.mech@coeptech.ac.in	$2b$10$JF.PUCDgvsaIp1V.uxsJreNZCxwLcaxs82myxSiVfwcwkg6293Ara	STUDENT	2026-09-23 12:13:07.193	2026-09-23 12:13:07.193
85cf2ae0-87d6-4654-9db6-731d9fe81eb4	krishnatpv24.mech@coeptech.ac.in	$2b$10$3jZqF9L26BnLrZKrdxXp3eceEgIGZ1ha65iMAr0YKRZRiXacV/eV2	STUDENT	2026-09-23 12:13:07.268	2026-09-23 12:13:07.268
a0f7d400-aac0-4f95-b281-73a43147f3fb	anilpa24.mech@coeptech.ac.in	$2b$10$FyvDszTq0tEoM4ZMQzBJLOlF.ppHN6mNP4.VfT3dxn5KBAQCOZ0aW	STUDENT	2026-09-23 12:13:07.342	2026-09-23 12:13:07.342
5f3d1c78-2206-4fb2-bb0b-a0277bc39fb6	sameerps24.mech@coeptech.ac.in	$2b$10$Pur5cDW9V0NIYyJ3jd4zOusVnnTw.VXERFpuYl4UVTMNG9bt4/cty	STUDENT	2026-09-23 12:13:07.415	2026-09-23 12:13:07.415
041c7c03-a34b-4a21-829d-884be020a912	vishnupb24.mech@coeptech.ac.in	$2b$10$cLokn2MGj02JkSFwZ6FQSebQ5pn/qGdm8bFLkqkGMGsbfoFhfTZZO	STUDENT	2026-09-23 12:13:07.488	2026-09-23 12:13:07.488
174e6429-b31e-4541-8b2c-f38a6bce68f1	prakashpk24.mech@coeptech.ac.in	$2b$10$GVUkLcjwJfOifiuUAJHqtec9so7h2WXEGBSX9C9m42kAiKim4jzhu	STUDENT	2026-09-23 12:13:07.56	2026-09-23 12:13:07.56
8c89e355-9340-41b8-b56e-5de2c17d77a8	namadevpp24.mech@coeptech.ac.in	$2b$10$N4dGoEqxLWs.CKWx58qQweimv2ES9oO0xmrNsTVl.HAFaWZD.75Tu	STUDENT	2026-09-23 12:13:07.632	2026-09-23 12:13:07.632
93d4a413-db89-43b3-b04d-c99b8a8d620d	mahendrapv24.mech@coeptech.ac.in	$2b$10$OFLBKJxYF4XkHUv8P8V.xeZDJ5HcFuZP9/V4Sgi2galvJoOeHIsxu	STUDENT	2026-09-23 12:13:07.713	2026-09-23 12:13:07.713
9c1b4127-2bb6-4f81-9e34-fb35c4cc29e7	makarandpt24.mech@coeptech.ac.in	$2b$10$H1ew1lQpaLHuVMdbf7PNa.VF1wt71WgFlM3dFk6sPpLBVsIEhR3Le	STUDENT	2026-09-23 12:13:07.809	2026-09-23 12:13:07.809
b6381d15-fdb3-4269-baee-43bcaf345f6c	bavikarpn24.mech@coeptech.ac.in	$2b$10$ziAB0yJKDG5oF/oxUhZ4vu/1wlBu1aAhbhUNkY/l6dabUvtstwuii	STUDENT	2026-09-23 12:13:07.887	2026-09-23 12:13:07.887
97396849-7b81-4328-8166-404e04f4d474	rayp24.mech@coeptech.ac.in	$2b$10$u8VivgZGLuCFuA.xPgFsz.5inbB1NuVj1hZW7dAmidJ7f2XLzCzCC	STUDENT	2026-09-23 12:13:07.966	2026-09-23 12:13:07.966
5e697474-a651-4732-8a0a-e507392ddbdf	mehtar24.mech@coeptech.ac.in	$2b$10$zzO1V0eJM4VblscE2NStrORJTXFfYV.Tloaa8GeTOczFIr5d4Ynt6	STUDENT	2026-09-23 12:13:08.044	2026-09-23 12:13:08.044
182f7475-0b66-4b4c-b646-907602ca9596	vijayrr24.mech@coeptech.ac.in	$2b$10$czqbZ3SJJnh9xS8.zYheyOzhbRYrc4IFFJepfeYA/PL3K/z.YuJoi	STUDENT	2026-09-23 12:13:08.121	2026-09-23 12:13:08.121
606f8299-1baa-404d-91f0-9ba326ab2510	sarangpurer24.mech@coeptech.ac.in	$2b$10$GX04CpSWM8Pi0lU.Sy/CAe5cQBxLg5OEc6sSWQuox3R8GNWsKUg3K	STUDENT	2026-09-23 12:13:08.194	2026-09-23 12:13:08.194
2c7e11ba-5b20-41ac-b6b7-c3abc9193cff	rajeshra24.mech@coeptech.ac.in	$2b$10$QsKvppOyb.yX4Ff3UyQ5Peoul6SWTzmV21zougEEY.FwgFmxvCXMy	STUDENT	2026-09-23 12:13:08.267	2026-09-23 12:13:08.267
bee233e2-f99c-43c9-8b45-d86a94ed5edb	santoshrp24.mech@coeptech.ac.in	$2b$10$7bB2JzqYNHi0TIIbse4lnutogiJjtJGQPI1.tAGK6Zm4dC88VKoqa	STUDENT	2026-09-23 12:13:08.348	2026-09-23 12:13:08.348
3fe0c999-38c1-44ac-9227-708d7f0e4257	vijayra24.mech@coeptech.ac.in	$2b$10$btyvXmvNhtD/VE6JR/0YReHsrlYh0Gt8WXCqVPbNOl5MlgtmMMTam	STUDENT	2026-09-23 12:13:08.42	2026-09-23 12:13:08.42
20d858d0-ff86-4047-b0b7-f9fc3059a6c9	panchawatikarrp24.mech@coeptech.ac.in	$2b$10$jdbQHf6HfCGoftpbluPPlOKI6neEJl6B447LuhyGFynjyOmtrCofi	STUDENT	2026-09-23 12:13:08.494	2026-09-23 12:13:08.494
a74eac0e-247f-4bc5-b9f3-4f6c72966060	kangorr24.mech@coeptech.ac.in	$2b$10$P1s.S3NxZisXFKWdjy2juu8swXtlHxFZyHfngHYnU3qufHuAD2o.O	STUDENT	2026-09-23 12:13:08.567	2026-09-23 12:13:08.567
a122b508-b728-4fec-9ade-b29030a11264	patelrn24.mech@coeptech.ac.in	$2b$10$rncblpyXZtx9Xfc32/f9Dem2VQptqUJMb5zKg9pKjA0BXFgz1jAdi	STUDENT	2026-09-23 12:13:08.643	2026-09-23 12:13:08.643
4821a126-280e-44dd-8dfd-3977a2395ced	kamblerm24.mech@coeptech.ac.in	$2b$10$pSTUwcpssXtLRANyNuRLA.Pr6XxchGGZX.zGmFPOP7FMVUsa3PmQK	STUDENT	2026-09-23 12:13:08.716	2026-09-23 12:13:08.716
bd5e539a-9e64-4fb9-8444-a5d50d10a5ad	suradkarr24.mech@coeptech.ac.in	$2b$10$JKXONi5NR/WCcuJ0ePjRb.Xck7gvl1zPFNukFeNNKwuOAhT3IFLxW	STUDENT	2026-09-23 12:13:08.789	2026-09-23 12:13:08.789
73c25b86-7791-4d61-b908-b7a8c8e1e54d	subhashreesn24.mech@coeptech.ac.in	$2b$10$CUcvyyo8IMhYL520jhWW6Ol.Exy/0WeoTcRpJ5M7is70o9hpkMDyi	STUDENT	2026-09-23 12:13:08.86	2026-09-23 12:13:08.86
aaae3424-63b0-4264-b9dd-30aac87c6d86	rajendrass24.mech@coeptech.ac.in	$2b$10$hWKHbRIx9LHbF9PIjVxah.P2Y0QFWZQqsJw/6Jz3mtFRiWPIjmeCG	STUDENT	2026-09-23 12:13:08.932	2026-09-23 12:13:08.932
3ad69a14-c2c2-43a6-83dc-ed572d13e597	eknathsa24.mech@coeptech.ac.in	$2b$10$Iy9X4m9/6kvFOnthK/YpTOEwT2aIYD9isT1lhOAukyOsG9/wOZhTy	STUDENT	2026-09-23 12:13:09.003	2026-09-23 12:13:09.003
b9433d46-de57-4fa9-90cc-159ceeecc9ab	rameshss24.mech@coeptech.ac.in	$2b$10$v8yzdUa8XSMnPNQGuB695Oa345VTcZfrP44PMdSpE.zqKBReSx5P2	STUDENT	2026-09-23 12:13:09.075	2026-09-23 12:13:09.075
f19fd52f-a87e-4652-892b-f4840f685d21	khedkarss24.mech@coeptech.ac.in	$2b$10$3j8BNbozybUW9y7teClVbe09EXxmlONmsT9urxHC.UCTFmzNVNz8.	STUDENT	2026-09-23 12:13:09.15	2026-09-23 12:13:09.15
70c1f3ca-6030-4236-849f-3288d214051c	hegadess24.mech@coeptech.ac.in	$2b$10$3cRtsJgXuVARKisi96whY.mzzVADZx44fbjvLjYIiyoHD3B7fu1Kq	STUDENT	2026-09-23 12:13:09.229	2026-09-23 12:13:09.229
d7ab7be9-9540-44f3-9646-8c39e9ca198d	bhooshansp24.mech@coeptech.ac.in	$2b$10$/fyL5TuHEpH.56ni/lX1ReKybNns2zBNcCFbCNIpQ1cyTFigFP1dG	STUDENT	2026-09-23 12:13:09.301	2026-09-23 12:13:09.301
2ee8dba4-17a0-428e-a882-ae5ee63b5637	ashokraosa24.mech@coeptech.ac.in	$2b$10$laN.Q3TXCVG3MF3XoF4aWuO8ZWPpMxmWi7/wYd8ROmrdFU.MCrJ1K	STUDENT	2026-09-23 12:13:09.372	2026-09-23 12:13:09.372
a91239c4-37dd-413f-95c3-f2c43a3a5653	abhijeetsa24.mech@coeptech.ac.in	$2b$10$WUBDO8oAXG9vyXJAjyP23eoSnCf4buPIgqnPoaIbFP520m29zY.xS	STUDENT	2026-09-23 12:13:09.444	2026-09-23 12:13:09.444
019fa87d-e2c2-4828-a1b3-1b5252650653	saurav24.mech@coeptech.ac.in	$2b$10$dKXEI.47PeLVoZhvnN3RzOypm1PcDxjFYxrMc6QXtjGXcU0RlmuVC	STUDENT	2026-09-23 12:13:09.519	2026-09-23 12:13:09.519
ef65699c-2721-4916-8346-0e7a67b4f479	sudhakarans24.mech@coeptech.ac.in	$2b$10$yqLWSh.PJ9lGCjJNh8Z8E.Pa42iTJUS8dl57kRvz.m.LaOOtoAYNK	STUDENT	2026-09-23 12:13:09.59	2026-09-23 12:13:09.59
88915231-1e5d-438a-bfe9-b14afbf9c9f6	siddharthsp24.mech@coeptech.ac.in	$2b$10$c4AbxP9dvEwfFo0E7WkPKeYYisovgAjp6IctMIT/YeI/hkDUQ5EAC	STUDENT	2026-09-23 12:13:09.661	2026-09-23 12:13:09.661
de1b1b0e-4453-4fca-85d9-cafd4fd5ddd0	juberss24.mech@coeptech.ac.in	$2b$10$KYFEHUAPmv07qLU2ExsONu8HR0IEukDmqn.q09.JtBsSCvJ2jb3Ni	STUDENT	2026-09-23 12:13:09.734	2026-09-23 12:13:09.734
effd9a56-0155-441c-9b8b-2181f553e0ea	dasharathso24.mech@coeptech.ac.in	$2b$10$QaUdKsXjIX1PPdGe.uK73ORtpMYmhl.KnJfF3NlVUz80vROEE1b6e	STUDENT	2026-09-23 12:13:09.806	2026-09-23 12:13:09.806
9ec4007d-6066-4873-ace9-1911c82304e6	subhashss24.mech@coeptech.ac.in	$2b$10$wxq8sCWbBPdMWzPuboNwWeSVULsYh.7MH/jHGm0cjHC6WS9zqMC3q	STUDENT	2026-09-23 12:13:09.879	2026-09-23 12:13:09.879
b8bdf5e1-77e6-4f8a-b272-9c94be08d6fb	hanmantss24.mech@coeptech.ac.in	$2b$10$41cz8hppBqwXLTz6MFmaruYytLFDw4EsFW845NGkyZtS3SEJBsW2a	STUDENT	2026-09-23 12:13:09.95	2026-09-23 12:13:09.95
bfda10ab-2e59-4902-adf3-25ad15436fdd	rahulss24.mech@coeptech.ac.in	$2b$10$/6hyAwcI4FHRFnl4JRRL6u4v3hqfYrXrooNNvv347PNWn9LPt0FHK	STUDENT	2026-09-23 12:13:10.024	2026-09-23 12:13:10.024
57f53179-efd5-4bbc-841d-edd0c33f8b63	binusn24.mech@coeptech.ac.in	$2b$10$Dk6ZWvrI/kPmIRZIvCLENeEa7ozIRFq/xwMoy.aS7H23HSRlvvYb.	STUDENT	2026-09-23 12:13:10.095	2026-09-23 12:13:10.095
af7ac75a-eb9d-45a0-8002-30a7d56de034	pansaresy24.mech@coeptech.ac.in	$2b$10$I3xn3aqqI6943/nGC2gGPuWAT7uJd5cslk.kDWtY4KicaDU2Y5jW.	STUDENT	2026-09-23 12:13:10.168	2026-09-23 12:13:10.168
e3513294-ba09-4c45-ba9b-9fa65846b553	mundesn24.mech@coeptech.ac.in	$2b$10$/w.4OlsE27eKYyuN0JnzWueuPkyT0Gk3oJvCKTHP9ouHxvrK6G0gC	STUDENT	2026-09-23 12:13:10.739	2026-09-23 12:13:10.739
9ddc871b-cf3c-455b-87e0-eb60b1553269	reshmiss24.mech@coeptech.ac.in	$2b$10$1XhbGR7O5n04UtvGD8EXqukTE7LB.fjxzTA0pBf3U9xmE0NrJblpi	STUDENT	2026-09-23 12:13:10.812	2026-09-23 12:13:10.812
c69d4849-4007-4051-af03-14a18d818508	krishnakumarsa24.mech@coeptech.ac.in	$2b$10$KLuBee/s9qHOGn5Cu9NEsO6TUjyT6vy2IV.fr6c8ax26Z.0LaDF1W	STUDENT	2026-09-23 12:13:10.884	2026-09-23 12:13:10.884
dd4126f0-ecf4-4446-b17c-6f6fad1c13d3	satishsd24.mech@coeptech.ac.in	$2b$10$NJQsvYBpdyqoSMC88zM0VeYBP/MNOOGoyDB5QtVSR3jfMBqw8HyRq	STUDENT	2026-09-23 12:13:10.959	2026-09-23 12:13:10.959
0bb7c54e-f73c-4395-8b29-2f374dd93a00	sachinsa24.mech@coeptech.ac.in	$2b$10$cipnjctboL6hZ17O6m7SuuS6oKIbLRWyvYdpwRxjELKziOTGq7U5W	STUDENT	2026-09-23 12:13:11.032	2026-09-23 12:13:11.032
b14a703f-e26e-4038-a39d-1c3d5f339ce1	shindikarsr24.mech@coeptech.ac.in	$2b$10$qS2DbcroYyQ9UOFWGlvzF.EDDXL9RZTtKEm9tp76zLKuZOAoEnaJ.	STUDENT	2026-09-23 12:13:11.105	2026-09-23 12:13:11.105
7eee7b69-b1f3-492b-9673-1da69f6535fa	sitaramts24.mech@coeptech.ac.in	$2b$10$haQwq9LfMCzrX/ktRZ/gG.Vl88RA5SVQwbO3tlIYJdS5F1ozp9dem	STUDENT	2026-09-23 12:13:11.177	2026-09-23 12:13:11.177
ff72c004-d7e4-4691-a1fa-581c3099024d	hitents24.mech@coeptech.ac.in	$2b$10$yLudd4nRqIeYcy.3dMXEMuE.FrljiDkDNehCJ1DpESPwqy0ldYFXK	STUDENT	2026-09-23 12:13:11.249	2026-09-23 12:13:11.249
679fb184-1637-4c4c-aeb7-632562d48166	sanjaytp24.mech@coeptech.ac.in	$2b$10$7Tnnr7MztqQwJ/tnRdakKOAH7z.F6o3Bvmk09iHkRK/kLH6TDTIAy	STUDENT	2026-09-23 12:13:11.325	2026-09-23 12:13:11.325
a0a863d2-7ca6-44f9-95bb-01e399346c20	rajendrats24.mech@coeptech.ac.in	$2b$10$nM8wqeVV2DzVMF5KoQ0yNOPMR/WHButwCrcyZ8WuDpgk3VsewIce6	STUDENT	2026-09-23 12:13:11.397	2026-09-23 12:13:11.397
4bcf3539-99ce-458b-9d45-df31bf179e04	sunilts24.mech@coeptech.ac.in	$2b$10$v8K038Uu4sWMhkb10xmePOp/F7rklcQGVXDMJvtCsCevK9RQ9Yb/2	STUDENT	2026-09-23 12:13:11.47	2026-09-23 12:13:11.47
7f78936d-fcf2-4906-811e-8114dbd83869	satishta24.mech@coeptech.ac.in	$2b$10$4IMxQKIMqMe8QuKK2GMuiuODs./KO8buqdv/CvnU2MN.Y7QPGh5hG	STUDENT	2026-09-23 12:13:11.541	2026-09-23 12:13:11.541
9f6562b5-f755-4c61-a753-fe26f5fea824	aniltd24.mech@coeptech.ac.in	$2b$10$Pdq0m9djYdcvBy937Ke6H..AL2WZ6BQI64AvyFRLO.a19avbhp03u	STUDENT	2026-09-23 12:13:11.616	2026-09-23 12:13:11.616
afb0d15e-8e69-47f0-b013-a47e0b5512a5	shaht24.mech@coeptech.ac.in	$2b$10$R9GhSZiIzSrcapqev.ilqO6w4ZLSSnafmur38qslekZCnYBpg5aJ.	STUDENT	2026-09-23 12:13:11.691	2026-09-23 12:13:11.691
89854a40-f3f7-4cdd-8d01-2268950239f7	satishua24.mech@coeptech.ac.in	$2b$10$HLnLWVcA/ck0UTGX74l3I.yaauw7AIU9UMqdQKOCoobcdRghP/jF6	STUDENT	2026-09-23 12:13:11.769	2026-09-23 12:13:11.769
8c401368-8057-484a-bedc-0d365b1f9236	sanjayuc24.mech@coeptech.ac.in	$2b$10$lJtoqbJyon2gXsmjEL.Qu.EH0Lg0a.vTw2UvA0Itl7JFqzbNYcgTS	STUDENT	2026-09-23 12:13:11.846	2026-09-23 12:13:11.846
3679f51a-2aa2-40f2-b188-e856b205d059	vinayvs24.mech@coeptech.ac.in	$2b$10$2rdJZL7WZNFMa7cS0Rol.Og/4PdJGZnNPkEH22AyRBXw1Dn3nLOPW	STUDENT	2026-09-23 12:13:11.918	2026-09-23 12:13:11.918
af19f146-2906-4c41-b2b9-b0dd344fbba7	varudkars24.mech@coeptech.ac.in	$2b$10$E13wJEeQ9bM1km.sBRQGhO1ug89kzUoUc7LPxEDmuKDYPf7mcP2H2	STUDENT	2026-09-23 12:13:11.989	2026-09-23 12:13:11.989
3a0bb070-9fff-4f08-a9b6-7343b8fbd139	sachinvr24.mech@coeptech.ac.in	$2b$10$mgKeq0lHLJRqsZmrU1IPBedTciveIEr1xWDVBgc1hrZlpcyaEBi9.	STUDENT	2026-09-23 12:13:12.062	2026-09-23 12:13:12.062
02e8212c-343a-4c2c-a8e5-c8df3dd34d5e	balasahebwr24.mech@coeptech.ac.in	$2b$10$HuksC4ZZ6UnaznPX4Cs2AuQWjgbFz3QBwfVEBgB46o1ogXQJCPvIa	STUDENT	2026-09-23 12:13:12.135	2026-09-23 12:13:12.135
2a77738f-20fd-42a7-92d8-e9df28ca3cbe	vinayakwv24.mech@coeptech.ac.in	$2b$10$5VE3sBVoUOJNx2Fw6mLHZeJxTPk8OtS/iKkcoda9LWxeYmiiqWAY6	STUDENT	2026-09-23 12:13:12.206	2026-09-23 12:13:12.206
77f50f4c-ea90-4c34-a2b4-f9fb46440f4f	anilwo24.mech@coeptech.ac.in	$2b$10$XfYhBqyC/ziczsiMpNjPwuZ/YyEq3.Zt60Dtp9n4H/ImIuKKVCcz2	STUDENT	2026-09-23 12:13:12.278	2026-09-23 12:13:12.278
c8b0d1e6-a213-4a34-81b2-0ccf7fb5cb69	nitinyv24.mech@coeptech.ac.in	$2b$10$SIgnFdjZYUMMocmxteQ/2enwUAXZ04FPvcVwG7j8OK8NCSlYvn/ha	STUDENT	2026-09-23 12:13:12.351	2026-09-23 12:13:12.351
3877e9f4-2929-4971-8e3a-61a695347ba6	patkiyc24.mech@coeptech.ac.in	$2b$10$wsGIEgbnRwLs49TtcPHBhelLaTuUmlWU6LN.A/4AD0T4kC8LD5ETe	STUDENT	2026-09-23 12:13:12.424	2026-09-23 12:13:12.424
34dadcc9-d830-45fd-8e20-f49767403cfd	narvelzf24.mech@coeptech.ac.in	$2b$10$AGb0RzVP8aS.AEKUVIaeaOs0gAXveLQbmz7hmvgeOMWoGbD49oHTu	STUDENT	2026-09-23 12:13:12.497	2026-09-23 12:13:12.497
4627c602-8213-4e9c-af72-9b0ddf2853a6	abhaleyr23.rai@coeptech.ac.in	$2b$10$WIdNxcKE7S9KI4yMRXblSuHi1qk6UABPpxMgAryiWeBQOwBi6uTQa	STUDENT	2026-09-23 12:13:12.981	2026-09-23 12:13:12.981
845134cf-63ae-4978-b191-63330c457c29	adyagm23.rai@coeptech.ac.in	$2b$10$dox6Sj8v2z8cdyzDQIuKGueoUGBaipw9yG8/Z05EkYU5d257Xdx8a	STUDENT	2026-09-23 12:13:13.059	2026-09-23 12:13:13.059
18346c27-f374-43dc-a7d7-863e1b3183a2	ahermp23.rai@coeptech.ac.in	$2b$10$K.lY7MP.k5WVZ40DJ.sN.eE3HhpVx9ADe3YO45jUpWLIx/M74tqOq	STUDENT	2026-09-23 12:13:13.136	2026-09-23 12:13:13.136
b4e96970-22b8-497d-a71f-a10eaf58ffe2	athanikarks23.rai@coeptech.ac.in	$2b$10$SCaM7I71oL5rvS5KMshHi.Eb.ogVayMtDxG6QL/KOdTWpUeMD.GAS	STUDENT	2026-09-23 12:13:13.211	2026-09-23 12:13:13.211
953f2b7f-fce7-4f6d-91a4-e900e10d9a92	bhansalikp23.rai@coeptech.ac.in	$2b$10$/RpB3AD7oodGYl79pgjXjubHUva0JZGulWqrKbuhbL3tql9vpsM2a	STUDENT	2026-09-23 12:13:13.285	2026-09-23 12:13:13.285
24e3ac54-a605-4094-9a96-062576a5e7ac	bharitkarsj23.rai@coeptech.ac.in	$2b$10$Ap.kAh2oGUXVHa.N4IiwNOGqq0/ygjz1kf6uGEnpeBE7xvJPIDNfO	STUDENT	2026-09-23 12:13:13.357	2026-09-23 12:13:13.357
cf39f938-d260-472f-8844-ba3e471af285	bharoters23.rai@coeptech.ac.in	$2b$10$BhhYTAgC8utOBLm/uxCBtOmnUV8S2iTadz0lIY.5hOlUuWsWt.qWy	STUDENT	2026-09-23 12:13:13.428	2026-09-23 12:13:13.428
84dfa62f-0b9a-44b7-ba11-c15013f44b5a	bhoinwadnn23.rai@coeptech.ac.in	$2b$10$PhcGXdiUGFIndDeO2nMPouscwyMw9Lqr9bB4FyOaBXiPnA2drUKBG	STUDENT	2026-09-23 12:13:13.504	2026-09-23 12:13:13.504
9152a8a0-c568-495e-b1a1-87e32f6fd4c1	bhutadays23.rai@coeptech.ac.in	$2b$10$PrM5PWi.2ge6qrdZqIwR.uZHFGLXol43yc/mTP3B0EYfBXNhMMTfS	STUDENT	2026-09-23 12:13:13.575	2026-09-23 12:13:13.575
f113ff2d-4f99-4a89-b073-ec0c6b06dfc0	borkarom23.rai@coeptech.ac.in	$2b$10$9SiZOk.P0yX9tjYCX6cjdO2u0coyNR81d0QxVlQw/CsV3Ya88yTCm	STUDENT	2026-09-23 12:13:13.649	2026-09-23 12:13:13.649
29e8497a-ba4a-453f-8281-45e2cfc96f0f	chaudharias23.rai@coeptech.ac.in	$2b$10$rDtZXvZRcDQvKO09mk6gD.gHLfUTrTrGUtQMZHQAlMbojDYPcJfRu	STUDENT	2026-09-23 12:13:13.729	2026-09-23 12:13:13.729
abd0ef1c-ad54-4c89-80f7-25d873e8a837	chitnisrh23.rai@coeptech.ac.in	$2b$10$gg6.tAdRzDLVPKran3aQi.ha9p4YjgKF676WcsdEuB/gmWQOlndf.	STUDENT	2026-09-23 12:13:13.816	2026-09-23 12:13:13.816
1221841c-eba7-47bd-b52e-af4a214fd0a0	deshmukhma23.rai@coeptech.ac.in	$2b$10$zSwdQZlWEFbdb.gScCTsKOKrgmWvVtenmtU6COc2B5O/WTVl668qK	STUDENT	2026-09-23 12:13:13.919	2026-09-23 12:13:13.919
04d9ab6b-6086-4177-92d2-91381fddc7df	gadheaa23.rai@coeptech.ac.in	$2b$10$6gW/mC8WE.kwW0u2PkNOFOyvamYm5G4cStxyNtz60EdUgyKiQZS9i	STUDENT	2026-09-23 12:13:13.993	2026-09-23 12:13:13.993
11621c02-21dc-4955-931f-39709df28cd8	gangotriav23.rai@coeptech.ac.in	$2b$10$9Yiav4m5yywN4bxIOxiTeu4BFeZ4ihwf6eI1XTBss.MtfI7vnR6Ze	STUDENT	2026-09-23 12:13:14.066	2026-09-23 12:13:14.066
e4fd13bb-5278-41b5-85bd-b11403c3908c	gauranshk23.rai@coeptech.ac.in	$2b$10$qo8pHcGRQSXamuK.qk5C..qfB8vyoYmNon0zu9x/kz1LPQTkGfmVy	STUDENT	2026-09-23 12:13:14.139	2026-09-23 12:13:14.139
86800f45-2302-4919-8818-03b632aca4bd	ghugeap23.rai@coeptech.ac.in	$2b$10$dFHT/l.RFsZigP6Bw7g.SuGlBRyrjJlGfW3sn1YgtBpk8I8JYZ9hq	STUDENT	2026-09-23 12:13:14.209	2026-09-23 12:13:14.209
157a33ff-6b2d-4163-9290-921fec7821d9	gorevv23.rai@coeptech.ac.in	$2b$10$6R.xTRqkyarADib4oqD40eEDZQ8K2hXataIES6GgWuOptzzhj6jiS	STUDENT	2026-09-23 12:13:14.282	2026-09-23 12:13:14.282
097794ea-0197-4af8-81b8-40494b3b811b	jadhavgs23.rai@coeptech.ac.in	$2b$10$9NoQ8pPwKcHuSoM3CJw3tOt8KlvSItz.cNxuBjPvOkMXsApivqSTy	STUDENT	2026-09-23 12:13:14.355	2026-09-23 12:13:14.355
f0bac43e-74c2-4787-98b7-94d11288a5e4	jadhavpp23.rai@coeptech.ac.in	$2b$10$NBRAaKoFYHYKVGNNh1zv7OpCxno16dg.b6WyM52yiX5qRlRXU4VFS	STUDENT	2026-09-23 12:13:14.43	2026-09-23 12:13:14.43
048c3c76-52a4-47c6-aa72-bbed49da7c92	joshiaa23.rai@coeptech.ac.in	$2b$10$q8JzvwaoFEVLUh7Nms76Semj9YrA6/dvC8gVI/3iLMVXAfKMPZc3y	STUDENT	2026-09-23 12:13:14.502	2026-09-23 12:13:14.502
ae3b3044-d352-4cc9-b583-4c303d1e92d9	kadamas23.rai@coeptech.ac.in	$2b$10$vDkmLZ1PAQlJyqBa91LHjumYmUZVbMrlHqR7MxSgfvmS/4oHS0CuO	STUDENT	2026-09-23 12:13:14.575	2026-09-23 12:13:14.575
ac50370d-1a95-4fe1-a8f0-a4ebdea064a3	kasodav23.rai@coeptech.ac.in	$2b$10$olXF2nSd3WvPUxCC7rn5tO54Iwi2jxuGiH7QkDG9UwoIWI3VefB92	STUDENT	2026-09-23 12:13:14.647	2026-09-23 12:13:14.647
58d433be-16f7-469b-a522-f201c627eb02	kawarevr23.rai@coeptech.ac.in	$2b$10$EGkI0.OX/isHMrGDJzVqH.qkVUbqnuZ5hnUknq/LN1MK76LGY.iky	STUDENT	2026-09-23 12:13:14.719	2026-09-23 12:13:14.719
4c6647d0-b38d-47f3-bfe1-e20ba6fcb1a8	kawarkhevs23.rai@coeptech.ac.in	$2b$10$LgF43S42Un2fjijPLYh9lu.vsVEIKbgf5lp0gtgaXCIcKIYd80/F6	STUDENT	2026-09-23 12:13:14.791	2026-09-23 12:13:14.791
5b819044-6310-4008-8f66-2238e4375463	khadseam23.rai@coeptech.ac.in	$2b$10$zl6.swQzzpH8v5U3SCaenub9yr.hlm9xIJXNZ5yd96QvaTTyWlHkm	STUDENT	2026-09-23 12:13:14.864	2026-09-23 12:13:14.864
6cf7fdbc-3bf2-41ca-9eae-f9b5c5df9a83	khillarems23.rai@coeptech.ac.in	$2b$10$sU78mEWWoxo0CEa8sy9V3.cOaDPAmLeP7z8TAb5xm1SJINheHs.ta	STUDENT	2026-09-23 12:13:14.937	2026-09-23 12:13:14.937
d367f014-7c77-4bb3-a0bc-6a3f5a06b5b1	kolekarsb23.rai@coeptech.ac.in	$2b$10$Qdk4VhooHM5bPm.komzOTeBK721pGdja3oWHXHfMYNhxCkhsS0zNW	STUDENT	2026-09-23 12:13:15.008	2026-09-23 12:13:15.008
c8618b10-86b2-4c4a-a562-4ca85a63b531	kotechasp23.rai@coeptech.ac.in	$2b$10$sLSLns9ubWebbtomU0XpJOxs6hIWKeoZ3W8RLdLeMHwlDjT4k05je	STUDENT	2026-09-23 12:13:15.09	2026-09-23 12:13:15.09
e5607271-6631-4f72-bb90-d04fb77c663d	kulkarnisr23.rai@coeptech.ac.in	$2b$10$X/KIRDInXS60HCfoSMCQcexxikxLxBMihPC6N31YQPU1sMff/XTOK	STUDENT	2026-09-23 12:13:15.161	2026-09-23 12:13:15.161
9b71bb6e-e3fb-4c6c-b620-ffc7f4df3567	lakshyask23.rai@coeptech.ac.in	$2b$10$BupYfPtsQvOo8jEYjNf7L.GCcFl5H34Re6RUSqZugH.ctxK5yqffm	STUDENT	2026-09-23 12:13:15.24	2026-09-23 12:13:15.24
6be8c3e5-c0c2-410f-ada4-634dbd575b19	lavekarda23.rai@coeptech.ac.in	$2b$10$2WzZt9miUVpfgy9m/dLcwOQ2MOghcFZpsBELS/KP2UqIlKeyZYTxC	STUDENT	2026-09-23 12:13:15.309	2026-09-23 12:13:15.309
df0d0bb2-d1b7-4889-922a-fcdbbd820d3f	maneav23.rai@coeptech.ac.in	$2b$10$c5lbk1zBEyMMsbZf5LkTreILXVXTAnZe4oPFFt7DtPnA3Cij1PCoO	STUDENT	2026-09-23 12:13:15.383	2026-09-23 12:13:15.383
d1c91746-fb00-44c3-8029-e3f89ee5032d	mayekaram23.rai@coeptech.ac.in	$2b$10$HnXHNxef30LVMw252FPzN.0V7CMgakL1h.JlcpFWAn42To7qojYTC	STUDENT	2026-09-23 12:13:15.454	2026-09-23 12:13:15.454
9f71d6dd-0f72-42c1-9f19-b5ae3cac46f1	mohammedba23.rai@coeptech.ac.in	$2b$10$0jXOq8yZjX5hAmTosvMSv.Mfn3a1ChxiEJLyHJ1rfZCok/6up6dk2	STUDENT	2026-09-23 12:13:15.525	2026-09-23 12:13:15.525
bdbf8c8a-5d2a-4b1a-828e-e6e9d4db6ed6	morekj23.rai@coeptech.ac.in	$2b$10$qIts39fPrPeCOGdTIVqW0uIJ8cpAxOm9Xw8vLKZonD4R0IjvaSqm.	STUDENT	2026-09-23 12:13:15.597	2026-09-23 12:13:15.597
c9951076-be2e-4211-9ecf-295b8894b28a	mudkavihp23.rai@coeptech.ac.in	$2b$10$AULhC5XpwKB8Qy/8fwewW.44.xE9ODr9x12cVr58adMxEh7bjDnwK	STUDENT	2026-09-23 12:13:15.667	2026-09-23 12:13:15.667
5a8f8125-14de-487f-8da4-0ed848319d99	navghareak23.rai@coeptech.ac.in	$2b$10$ryoBWEuHQ1RE21n3dZSQxuY97/gO.CC/5xoo5PfL3ijsTpacZlUnC	STUDENT	2026-09-23 12:13:15.735	2026-09-23 12:13:15.735
f3088db9-ae5e-4356-b34f-89e5e603ec26	panchavishesa23.rai@coeptech.ac.in	$2b$10$9nWmxIPwgvH.X3u5Xm7IwuO1rTkON1LrORewH58jo7yDhVN1QUhs.	STUDENT	2026-09-23 12:13:15.803	2026-09-23 12:13:15.803
0e65413a-5482-4071-bbaa-8ce11d8caa4d	pasalkarsp23.rai@coeptech.ac.in	$2b$10$iWDnnCR2VxNeyZSI2Eo16e8YA5pX.5hlvmhf4i.jI0k9BMC.rQTea	STUDENT	2026-09-23 12:13:15.872	2026-09-23 12:13:15.872
3d03650d-c7fb-4fd8-be89-f2c884abba64	patadiyavs23.rai@coeptech.ac.in	$2b$10$lG1WCvG66Jl1BjsJjVGhSO.XZiLN6LT4IYyrgWKxKvWVt1DYx2aMi	STUDENT	2026-09-23 12:13:15.942	2026-09-23 12:13:15.942
bbe7cd50-17d1-4513-938f-2d7b0c882330	patilmg23.rai@coeptech.ac.in	$2b$10$u5tW8lYUek33QOFB/5/vyuqKIAEB7g8ClXG5OdsTEHDyLQnFYBOky	STUDENT	2026-09-23 12:13:16.01	2026-09-23 12:13:16.01
d66c457b-bcd6-476c-94a0-52daa6358e09	patilss23.rai@coeptech.ac.in	$2b$10$l7PaGjZNpmZPzuW4XpdSDOjJGAkorzMmnKKjR7nrMW8L.9zsxZKwO	STUDENT	2026-09-23 12:13:16.079	2026-09-23 12:13:16.079
6d2b43c9-0a67-499c-88c3-a4e19a34c65a	pranayk23.rai@coeptech.ac.in	$2b$10$ats9En8M5kTLEtVqhuo.q./1BHsn7QawHFr7xmNee.YgE9UOASbwO	STUDENT	2026-09-23 12:13:16.15	2026-09-23 12:13:16.15
f55ec1be-1095-41eb-92ae-ac38cdfa4177	prathmeshpl23.rai@coeptech.ac.in	$2b$10$Sj.bj9BsyXrzLj1knIVjC.hAirbOq2iuV1lzCGJMgG9FSnsSnWLu2	STUDENT	2026-09-23 12:13:16.22	2026-09-23 12:13:16.22
8059cd30-ec57-4c91-875b-03b9512e984a	purohitks23.rai@coeptech.ac.in	$2b$10$iDU1V1ZH9ItwwMwNA92GHee51fnB0Je72bgjoxSBTeKcirMiC4hne	STUDENT	2026-09-23 12:13:16.289	2026-09-23 12:13:16.289
ab3f5a49-fba0-4f28-8f24-90535b18ee0e	ramdhanikc23.rai@coeptech.ac.in	$2b$10$vDrUH6cXhE/fLwG3pP6xWe30r7/e3y3sa/Z52Al.JH25/.UkyX0Eq	STUDENT	2026-09-23 12:13:16.359	2026-09-23 12:13:16.359
fb95af08-b0d9-40ef-9a5c-366855ba5aaf	rathikv23.rai@coeptech.ac.in	$2b$10$IeyOVvna75JySxtXhQlI4.DCJV6AVBOMo3Molu.1S0yT1Fq1q9h72	STUDENT	2026-09-23 12:13:16.43	2026-09-23 12:13:16.43
8cb81c2a-b71a-4ff5-b5e4-a8601d9e3900	rathoreck23.rai@coeptech.ac.in	$2b$10$xVDzstekIZgPgCGDOTWr2eT1NMlEvQ38N.VD4lwYwJQlSZaU6P.MW	STUDENT	2026-09-23 12:13:16.503	2026-09-23 12:13:16.503
777dec66-a91d-4956-9ad9-4055f9908751	ridhimasn23.rai@coeptech.ac.in	$2b$10$zMNrFlYobBBgZ4yOQtIlrO3cJ6fMRwmrgtamf7rMtsFiKhK9/8GPC	STUDENT	2026-09-23 12:13:16.576	2026-09-23 12:13:16.576
e6a84426-60e3-463f-a762-832929ae71ba	rodedk23.rai@coeptech.ac.in	$2b$10$uiOjqqjRGk1S4c8JGxmVyuzn6OzVKcyZ7RPoCtFX3tkY4Bl.ZRnvK	STUDENT	2026-09-23 12:13:16.644	2026-09-23 12:13:16.644
462924c0-dff8-4968-95c3-fbafc5047e29	sahilhs23.rai@coeptech.ac.in	$2b$10$JId982ohCXJmwB6qsqJOieee2RQB2GnNGavDfwQQgXCj4wWTQgHTi	STUDENT	2026-09-23 12:13:16.714	2026-09-23 12:13:16.714
2c2fdc77-fcf7-4d22-a5c1-65969ec0c953	samitr23.rai@coeptech.ac.in	$2b$10$qv/84sxDIsFbfEwu2h1GxOu13A1TCET6NG4NuIiN8W0BNUOjrUdxa	STUDENT	2026-09-23 12:13:16.786	2026-09-23 12:13:16.786
6effcabf-16a7-4fba-b628-5505960c1661	saosakadehn23.rai@coeptech.ac.in	$2b$10$XOgLauxWhGuJeWVm6JxvhuruWqNwgDMfhkuUZ.X4WQdzJS9wsdMPa	STUDENT	2026-09-23 12:13:16.856	2026-09-23 12:13:16.856
1dd070fb-6109-42fe-a27d-0c04440a4bd1	shelaras23.rai@coeptech.ac.in	$2b$10$De248AoA/3Qf0yKOGIKvuu8yCjDM9HCnCf6deAebcTpGM68YvElYW	STUDENT	2026-09-23 12:13:16.925	2026-09-23 12:13:16.925
d7f28238-c318-4039-801c-41c8aef5688f	shidamms23.rai@coeptech.ac.in	$2b$10$fMJsfespy3RC9KNg7cSJVudz6H68RMdNaW6j2dxsBmeO9uNGhqYSe	STUDENT	2026-09-23 12:13:16.998	2026-09-23 12:13:16.998
f35e5bc0-c3bb-43b3-8cf1-a9918e02406c	shivprakashdc23.rai@coeptech.ac.in	$2b$10$4jhuMVamSIFYv4t.SKm.zeJnig/LoBmIcLZ6Oxn8QRbkNasZLtdS2	STUDENT	2026-09-23 12:13:17.069	2026-09-23 12:13:17.069
adaafee9-edaf-4e03-bf60-b5ff167e51ab	shreyasg23.rai@coeptech.ac.in	$2b$10$JpdiyLI78bTVPwtJNTEBE.RxqoyqfeQALvPNzc3lrdt7DdqLSlJpm	STUDENT	2026-09-23 12:13:17.139	2026-09-23 12:13:17.139
0cdcce83-7d46-4fcf-a6f5-d175691a27f0	sudhanshudb23.rai@coeptech.ac.in	$2b$10$mGPHO5R4Pk7LVCNe/mMqauF4tx.SqsoiNy5rNVdcLCNEEaSrL/UOa	STUDENT	2026-09-23 12:13:17.21	2026-09-23 12:13:17.21
2f4c5624-3039-407e-8f9e-0b77114978e8	tanpureav23.rai@coeptech.ac.in	$2b$10$unbwYaI4FDtqNG.NOnDIBudKUqRQhWnsnwZrXRWydXSDqUAwom5jS	STUDENT	2026-09-23 12:13:17.279	2026-09-23 12:13:17.279
47aa34be-50f1-405d-812e-132ffba17ed3	tejass23.rai@coeptech.ac.in	$2b$10$SBaMktRof8NX8ZtOAepYqeJqvxS/RaE0WkqijIz/HrPOumfHq4sv.	STUDENT	2026-09-23 12:13:17.352	2026-09-23 12:13:17.352
24924df8-5050-489e-9c6e-0862029d7bb2	ukhaderr23.rai@coeptech.ac.in	$2b$10$T/U.K3goEIf9Zcexx0AkZOpD4y.0HteJAr19MhFOduZul2r7o9lHC	STUDENT	2026-09-23 12:13:17.421	2026-09-23 12:13:17.421
fa365b3e-af41-4eaf-9d15-e1b9d0efc4a9	vairagisp23.rai@coeptech.ac.in	$2b$10$KP/fVN4BwXm6zwSK7b0xRe/QrNxWJMe/2Qz9FgGnInJ/872z1KKOq	STUDENT	2026-09-23 12:13:17.49	2026-09-23 12:13:17.49
91db9f7e-309d-4879-9f74-73affc85d0df	viveksk23.rai@coeptech.ac.in	$2b$10$5dZ2eIxjJnL32FQ.aLajXuIcqrGKyzPg1K.6bs3jwvVNs8yVS5QzS	STUDENT	2026-09-23 12:13:17.561	2026-09-23 12:13:17.561
f16d3c07-91d8-4d65-9728-da9ef319f051	waghchauresn23.rai@coeptech.ac.in	$2b$10$uiz73c4tlfrK0utXehJ2AeMIMh1yoKOpfoCPf5F2wbw4PnfG9yWS.	STUDENT	2026-09-23 12:13:17.631	2026-09-23 12:13:17.631
38b0549b-d9ab-4ad6-9d35-e62615bdf2e2	yalmalwadan23.rai@coeptech.ac.in	$2b$10$BLMtREMUMTP5os6T8lwtouDuYKNnhRL0tPHFL/E9b0k2394tb8hyW	STUDENT	2026-09-23 12:13:17.7	2026-09-23 12:13:17.7
bc484f31-2e0d-4d3a-809f-87fda5d3acf9	zadbukeis23.rai@coeptech.ac.in	$2b$10$n538ktoTDS6zIokWAtLaRud/mjuYMt1NgJ.YviDiiQJwzbg5DdMwq	STUDENT	2026-09-23 12:13:17.768	2026-09-23 12:13:17.768
27f6bc27-c5cf-468d-8017-abdd1552012b	bhamarepg24.rai@coeptech.ac.in	$2b$10$gSasJVBvzDJ3dua55TEU2..GU8O85h7hzrGPwP.RMln.micUIqO2W	STUDENT	2026-09-23 12:13:17.84	2026-09-23 12:13:17.84
c52e9fa3-48e0-4fe4-b36a-28ad8b226cfa	mayurisw24.rai@coeptech.ac.in	$2b$10$kaVXLa3Z1X4njmwWYU.tYueOf/E9a3hoN2r2lp9yX/zG1lzH.Wq3e	STUDENT	2026-09-23 12:13:17.911	2026-09-23 12:13:17.911
808ae6e0-bc96-450a-a98c-d219fef17c09	myakalvs24.rai@coeptech.ac.in	$2b$10$yJXwQOs2T6qE/yo66qPYi.KL9btyNWVcEj6tdNLeH1SOaKwDFqnpG	STUDENT	2026-09-23 12:13:17.982	2026-09-23 12:13:17.982
e80fb397-4d00-430d-a1f2-a1320b64a476	omprakashs24.rai@coeptech.ac.in	$2b$10$hastrumSzoagKOn62Pg/CeYYTaMGDndzQXTn5HxKN1FbT0BQIx1dW	STUDENT	2026-09-23 12:13:18.056	2026-09-23 12:13:18.056
b947cb19-fa64-4ec6-b072-e490a05509ab	pathareaj24.rai@coeptech.ac.in	$2b$10$EH18EAZnUd0uPlE0NxVfWuIV3LTixg8u1mglQ38pbl7TrAY9bXP/W	STUDENT	2026-09-23 12:13:18.125	2026-09-23 12:13:18.125
69f0985d-ed42-45ca-a1f2-0b1a806d6480	patilnv24.rai@coeptech.ac.in	$2b$10$R53g5V6da3X4rDFaMBnBLe5V3l9Pq7ZYfI9zX8h57rxVIHIo3yF2K	STUDENT	2026-09-23 12:13:18.194	2026-09-23 12:13:18.194
ebe6e0b7-b5e0-4efa-ac8e-8084628e59fb	pawarss24.rai@coeptech.ac.in	$2b$10$t.wcWqFa9KK1DHVSXJkAeeUAaRwFNaS9J7xTNYVP2QmK5R0cU6ygy	STUDENT	2026-09-23 12:13:18.303	2026-09-23 12:13:18.303
067f654e-21a3-4400-bb83-4566cb9b3374	samarthp24.rai@coeptech.ac.in	$2b$10$Q9vcO6/twMQLHVUeFkcGy.R1zHAsNyQ68IsC3NBLC7yKNrop.09sS	STUDENT	2026-09-23 12:13:18.4	2026-09-23 12:13:18.4
611075eb-7232-4612-ad73-fe2ba93431c9	sawantys24.rai@coeptech.ac.in	$2b$10$40wKUA3GpSGA9eJf67oxjukHO8tuppoSCQRKkrHzOWcuVktP2Iv5W	STUDENT	2026-09-23 12:13:18.47	2026-09-23 12:13:18.47
eeb38934-01bd-4cbf-8868-5e052f1b06bc	waghmareab24.rai@coeptech.ac.in	$2b$10$CtgmXRvp1J7D6EvbdyhsvuIa94GRLy.YUtAZS5oSHre4xnl72wIjS	STUDENT	2026-09-23 12:13:18.54	2026-09-23 12:13:18.54
49545a05-67fa-45bc-979e-b97814571fdd	wajeab24.rai@coeptech.ac.in	$2b$10$O0U8MN7al4U1wDoXLpaqZ.pokpgGzNHDS5boLZ8DGV7.L06DWu6Ni	STUDENT	2026-09-23 12:13:18.61	2026-09-23 12:13:18.61
85d0c73b-0173-4664-87ee-75e53935c13b	joshia24.rai@coeptech.ac.in	$2b$10$IjBgJmy8OsvziAmJBJeWl.8ImhzJCmhi6/surGrHWGhIb9eph4tmq	STUDENT	2026-09-23 12:13:18.899	2026-09-23 12:13:18.899
7d06c6d2-cca7-4dcb-9312-0f0315ea775c	satishak24.rai@coeptech.ac.in	$2b$10$h8LkBAp4ovlW9Lk9VsIRj.kFIJ3GNEJbMabY1P3CQEeYDvQ1/7gbG	STUDENT	2026-09-23 12:13:18.97	2026-09-23 12:13:18.97
8661aa65-6c94-42f3-ac28-b37e4384c479	vijayav24.rai@coeptech.ac.in	$2b$10$JUnIJyuP9xAiSzUdueqESOMMzX2LpqtTC4HFhum8JrxlvFDQAL6bu	STUDENT	2026-09-23 12:13:19.042	2026-09-23 12:13:19.042
f2f8eb40-0f4a-4944-85ac-2ad37ff8f035	subodhaj24.rai@coeptech.ac.in	$2b$10$2jfnf3od9VOMC0Ax4Sl2nedMQgMipFkhJkGeI31s5kwwQFAzobZOq	STUDENT	2026-09-23 12:13:19.114	2026-09-23 12:13:19.114
78c40ecd-e981-4655-943f-b13281a4ebb9	laxmanam24.rai@coeptech.ac.in	$2b$10$GEkEjA.mZpMT1NfRaCA9FeHK.v4k6OCVgkaGzzI4Kjqpfjq6Sq.LK	STUDENT	2026-09-23 12:13:19.227	2026-09-23 12:13:19.227
ca989185-c18b-489e-9a86-5bb5f820772a	koula24.rai@coeptech.ac.in	$2b$10$Lx3eS2gbpJmV/ul4PeqGGeS5/Aocw4IdFTfGdACY4H4Gr5dw5Y0Ke	STUDENT	2026-09-23 12:13:19.357	2026-09-23 12:13:19.357
505eb343-668c-4795-b279-8767b3f27e8f	gogateas24.rai@coeptech.ac.in	$2b$10$boICI.anR/hh4GW7rvbcROSvdX/iUMReIbOLNnpZWj9eBJ/Ofbqh2	STUDENT	2026-09-23 12:13:19.43	2026-09-23 12:13:19.43
b2d7bc1d-1576-4f31-bae7-1d04ec2bf4f5	prabhakaras24.rai@coeptech.ac.in	$2b$10$swfy0LI8PQv2ZZTWYmTl7u91RW.D0/IXSwPWQehC7Knaf5ybS8Dfy	STUDENT	2026-09-23 12:13:19.5	2026-09-23 12:13:19.5
4220446c-ddef-48ef-be7c-a19bb195a88a	sachinbt24.rai@coeptech.ac.in	$2b$10$YBmjFwnRP/kNeohgbZHz4O8sUuiz83p7i3oBu58AnWXwQZy9huTMO	STUDENT	2026-09-23 12:13:19.57	2026-09-23 12:13:19.57
8afefcc9-9bce-44bd-bd0b-1fa453848445	laxmanbm24.rai@coeptech.ac.in	$2b$10$SvDZlMcY7Mb.dmzvKuhwQehw7qv74y3gTR2ZkUvAoJmYTg9nrVuxe	STUDENT	2026-09-23 12:13:19.639	2026-09-23 12:13:19.639
52ad7b04-ea82-4fea-a829-d479f80a5a21	prakashbp24.rai@coeptech.ac.in	$2b$10$TxjMcpYXYXed7Obi4tIhCeD6WMUPyxCMWvI8qs.yJVOF6sUgafos6	STUDENT	2026-09-23 12:13:19.71	2026-09-23 12:13:19.71
696f8852-a8fd-452e-908f-5e9b60919a92	shankarbv24.rai@coeptech.ac.in	$2b$10$j9OdmBizGQMNBDO.AElyRexhbLxXzkg/tzpkF3JkqIus2SqvzkA8e	STUDENT	2026-09-23 12:13:19.784	2026-09-23 12:13:19.784
7b1a97b5-6b4b-4cb3-95d7-35c04a28bf86	sachinbs24.rai@coeptech.ac.in	$2b$10$rDwg8mqCioWGfp./wyV90OWLbsfTMnLuPVy8NGaJSxyaE50WjX..q	STUDENT	2026-09-23 12:13:19.864	2026-09-23 12:13:19.864
bbac852c-2904-4679-b48d-6f4b387c7574	gujrathicr24.rai@coeptech.ac.in	$2b$10$6gVvrxesye1crLi9txt.a.YVaSX0s2M17.vqPeqs8GhV6UEW8eGEC	STUDENT	2026-09-23 12:13:19.936	2026-09-23 12:13:19.936
aff7882c-8695-4564-a966-b7e3294daa89	milinddp24.rai@coeptech.ac.in	$2b$10$5ey9MDcfJ1evoA9avIaJWueYZ.zSd0ktD8hwzVexkUTQgQ/MhRwdm	STUDENT	2026-09-23 12:13:20.01	2026-09-23 12:13:20.01
15f71bd2-a63a-4c70-8511-c879a946fb77	ganpatidn24.rai@coeptech.ac.in	$2b$10$ukyWFJQWva9sOdh1A.oWounh6fue3JpPgmlPOt2.A3ww0RFcj039W	STUDENT	2026-09-23 12:13:20.082	2026-09-23 12:13:20.082
196f332e-54a6-49b4-9a28-382e1c525aac	sunildy24.rai@coeptech.ac.in	$2b$10$vGh3pIGILEr33raTfSUm7edLLiAgK0UMwaqBIWg3JMhPO3rdfStSe	STUDENT	2026-09-23 12:13:20.151	2026-09-23 12:13:20.151
80c583d1-a13a-443e-b60f-50fad97bc68e	prashantds24.rai@coeptech.ac.in	$2b$10$47z3tc6thsMBuh/7gtCWvOzaAVa51vtbI/Jgm.WZklpUMMJUhFKH2	STUDENT	2026-09-23 12:13:20.226	2026-09-23 12:13:20.226
1d7663fc-332b-407f-b3e9-7a2637e53ad3	girishdm24.rai@coeptech.ac.in	$2b$10$2//BiFkMbQmaJglr063kn.VxqdIzhpJUxXYd1.xat5JCvSi6WIP3K	STUDENT	2026-09-23 12:13:20.295	2026-09-23 12:13:20.295
e2a865fe-f122-4d04-ae68-98a41c7260b8	vishalfb24.rai@coeptech.ac.in	$2b$10$oeWFcI4Rse/08hflKxJ9r.2EJEOMFNoZxR1uKja.ZU2VO7ibXyEVS	STUDENT	2026-09-23 12:13:20.366	2026-09-23 12:13:20.366
95dc2e41-3fd0-4317-a6fd-f1982e87a1e7	shaileshgh24.rai@coeptech.ac.in	$2b$10$B7u6c3z9Cl3EgWlo4.WGeuy/erq79iHrLLvHiuhJrTyQLoITae5vy	STUDENT	2026-09-23 12:13:20.438	2026-09-23 12:13:20.438
fd9406eb-341c-42f9-a8cf-8cd4964f0b28	babanraogv24.rai@coeptech.ac.in	$2b$10$oDkbzIstaO8TUhrX0MPgUeUsermGM/4aUrySDBwUm9yqqOecCL/Mm	STUDENT	2026-09-23 12:13:20.506	2026-09-23 12:13:20.506
dd546d44-5746-4325-a6fe-6d8e4eb14766	sandipgm24.rai@coeptech.ac.in	$2b$10$WNRlk1hRl1e/JQ5d1EmJGO4hii7/XKszmJCBjlCzxRQ8KRp0rA2GS	STUDENT	2026-09-23 12:13:20.577	2026-09-23 12:13:20.577
9875e9ba-d4f0-4276-a0d2-2ed7d4e0cf16	tanajigp24.rai@coeptech.ac.in	$2b$10$9ku97ZNposY1GZN/zh5WvujQ3KjpXAyY683XBaPlwBko8VkX5XQX6	STUDENT	2026-09-23 12:13:20.645	2026-09-23 12:13:20.645
8aca403a-8e60-40d6-9eeb-3cebe5584478	sandipga24.rai@coeptech.ac.in	$2b$10$SU9abSF6nFixkD4H214AguKWfK4MYRbJMKdb.28kSMFEPIDKaSgLq	STUDENT	2026-09-23 12:13:20.719	2026-09-23 12:13:20.719
d9d6da96-8a83-456e-92d8-a55735e35746	rajaramgp24.rai@coeptech.ac.in	$2b$10$23r/84F6sc7y1QGtPxyZU.rLaCtIZdCpMkyj0dcQvvCTcBMR7giRq	STUDENT	2026-09-23 12:13:20.788	2026-09-23 12:13:20.788
883e68fe-6893-4688-9987-d66da03563f0	jairamgs24.rai@coeptech.ac.in	$2b$10$GOqXwUwxUQ1rsXp8sALZ/OFMOUPLM0kcJpB0R8.6yhFvuu4iMvSKa	STUDENT	2026-09-23 12:13:20.86	2026-09-23 12:13:20.86
e8490b32-5f10-4ce7-9151-7b4df7b3f5ab	dodejag24.rai@coeptech.ac.in	$2b$10$I2.yBfzX4vFFU1tfocWCauEMmnY9SVlgHKioD7WJjZ4Mg5Wj7yr5C	STUDENT	2026-09-23 12:13:20.938	2026-09-23 12:13:20.938
80eb5a06-b801-41b7-a2bf-a97bcb5087c7	kudmethegv24.rai@coeptech.ac.in	$2b$10$m/lPjkRPEnjLZWms7/eIBOoRUzi1gZKEcoH7skPiZFFbMya6QpMrC	STUDENT	2026-09-23 12:13:21.006	2026-09-23 12:13:21.006
41a5ba22-d1df-4f03-9531-21a1f70ddd84	ingaleh24.rai@coeptech.ac.in	$2b$10$mrs/EgRQIAAjff3E5F4pmu9a.UfMZ5rxosIiI0U/dzGMHlrR9FZn6	STUDENT	2026-09-23 12:13:21.075	2026-09-23 12:13:21.075
a0a5bd87-635e-4830-a0cf-914cf3e03c29	chinmalakondiahin24.rai@coeptech.ac.in	$2b$10$NP/2SaPxq6FP81hj1Eie1euwKkw/fsXx1MOBwiLF4MIGrrHeByKVS	STUDENT	2026-09-23 12:13:21.144	2026-09-23 12:13:21.144
a637907e-76c7-4934-8368-d05f72f2faca	ashokjs24.rai@coeptech.ac.in	$2b$10$GwNFeXhLhjJG6TQybxNbjOiZH7BwP76n7GRdc3JBpmbYKeepu1EfC	STUDENT	2026-09-23 12:13:21.213	2026-09-23 12:13:21.213
9862e234-f813-42c2-a53e-4dba1ca2036d	mukeshja24.rai@coeptech.ac.in	$2b$10$ujp8qsr4SbD6wDZcvmMwG.AYFfUnCVdHRqOC8vePNzTWFVyNIpVvW	STUDENT	2026-09-23 12:13:21.283	2026-09-23 12:13:21.283
9c4f4992-a031-4b66-a5b0-f90cdcc43aff	ajitja24.rai@coeptech.ac.in	$2b$10$qHPwPSlM.dHo7MFS25BJxuaMmSWlpjxI6WjrF0GVtyxsGVwzzcg2e	STUDENT	2026-09-23 12:13:21.353	2026-09-23 12:13:21.353
4603442c-ac41-405e-bd78-9dc2ccd3dd10	singhj24.rai@coeptech.ac.in	$2b$10$mnA2IP6HZ9eQ4J1nGhySWO1EXDOVS.flGJSu4w1Jj4FPmw.6app3a	STUDENT	2026-09-23 12:13:21.425	2026-09-23 12:13:21.425
9f5a0224-8dd2-477e-b723-0e8a8b423680	bramheshjs24.rai@coeptech.ac.in	$2b$10$px7sdtCld7jw.jGZZKswFec5YDtIjlPWZOj3eJ7h0./KcORXlROHa	STUDENT	2026-09-23 12:13:21.493	2026-09-23 12:13:21.493
f3ddd698-c587-418d-bf01-e683e2a92efe	vijaykumarks24.rai@coeptech.ac.in	$2b$10$6YQyiQfinw0DdklVJ7msceXXXyT19DuW4.QZjzaj7nwlIy3qhXzvy	STUDENT	2026-09-23 12:13:21.563	2026-09-23 12:13:21.563
22130b14-5a0f-42e3-9c24-5231933ff855	dilipkd24.rai@coeptech.ac.in	$2b$10$sEetgc.yFlgd.vxxiPKdR.cvsC3uBW2MkI1eXuA5Hfe1RzzR6jGzm	STUDENT	2026-09-23 12:13:21.632	2026-09-23 12:13:21.632
38bcf5c8-ec46-4047-873a-aca365a64ccc	namdevkm24.rai@coeptech.ac.in	$2b$10$Q6hrRE9Q71i84TVuLeP5mOeIwgx27ccLjf1IBepe8KBzTyLLYv1km	STUDENT	2026-09-23 12:13:21.703	2026-09-23 12:13:21.703
f65f2bd9-5c8f-467b-baed-7df61a0ea60d	jainkb24.rai@coeptech.ac.in	$2b$10$GnL9spe2m9kyC4gkYO8ntOV3iNfcUk/8pM9WxLv12knGXGnXSIeJy	STUDENT	2026-09-23 12:13:21.771	2026-09-23 12:13:21.771
c0f30704-f8cc-47f8-bebc-26a988d20450	dohareyk24.rai@coeptech.ac.in	$2b$10$6on.wLACvPRUjbUCiITBpO6letOYX6X8v0SinoCT9Q.MYBWGtFc8y	STUDENT	2026-09-23 12:13:21.841	2026-09-23 12:13:21.841
0ec71d53-619e-4df8-a093-6c13a780ff0c	ashokka24.rai@coeptech.ac.in	$2b$10$MhW9ECuIXoRtZot9Jh1gfurZbvYN8.12VJeJT2RhYwpmDnq4BLtiW	STUDENT	2026-09-23 12:13:21.911	2026-09-23 12:13:21.911
0c45a4d4-2aef-42c3-bc5d-3ad78c2112f7	madhukarkh24.rai@coeptech.ac.in	$2b$10$biIT0PQmayTB5Tiis3gELulOwgQV3oAYOLQMa4VSr4W1f7jwkjVi2	STUDENT	2026-09-23 12:13:21.979	2026-09-23 12:13:21.979
7f9eadd5-4801-4da4-af50-2947e4c0cd69	devanandkp24.rai@coeptech.ac.in	$2b$10$LW99MGQ3uuqlPhTykLLYEuVhG9Fye5LWufEZu612CoywtWsYBearO	STUDENT	2026-09-23 12:13:22.049	2026-09-23 12:13:22.049
31025aa0-c785-4076-8d86-c94e4f4243ab	ashoklp24.rai@coeptech.ac.in	$2b$10$zzS/3y4T.G.FOA9tQeJcZOTMLORABF6iTF3hZyEOuj1u9362HW9TW	STUDENT	2026-09-23 12:13:22.118	2026-09-23 12:13:22.118
94daed04-7ce8-44bc-ab68-1c2d7051b411	sunilms24.rai@coeptech.ac.in	$2b$10$.3jQwPoAUY0GmrpvZCNTRO70C5QtpXk6sjRieJVaW1gSIURFOsjwG	STUDENT	2026-09-23 12:13:22.185	2026-09-23 12:13:22.185
4232b480-6ee0-4a9f-9fee-8bd647eacdff	belemn24.rai@coeptech.ac.in	$2b$10$kecRFa8wEWrvtjULM86PIOU9Xo4j03HQJT95aIqHV8FV0.x563bR6	STUDENT	2026-09-23 12:13:22.256	2026-09-23 12:13:22.256
92af745d-38c6-40c1-97c2-3e55a08bf9e7	bhagwansingma24.rai@coeptech.ac.in	$2b$10$v39PDcern4LVtPvsdEW2.eI.zIBzDQG28QBImEmNW2BaQdbndr/mm	STUDENT	2026-09-23 12:13:22.329	2026-09-23 12:13:22.329
3caf2466-830f-42ac-97dc-723ac4c0e9e0	sanjayma24.rai@coeptech.ac.in	$2b$10$r.hgdgNj5bsXBoJItsUQOed.PVOEGr1s4SpD8ZfpJ7d2/0flOvdaC	STUDENT	2026-09-23 12:13:22.409	2026-09-23 12:13:22.409
33b25ace-e905-48c7-9673-e37b40390751	mahendrams24.rai@coeptech.ac.in	$2b$10$mgs33R6HqMT0JbVuooYZqexV1uR2f/U8tCq9SfzwUImx.rBWzLgmG	STUDENT	2026-09-23 12:13:22.482	2026-09-23 12:13:22.482
d0597a19-b2a6-4b7c-a7df-611312ae043b	genumu24.rai@coeptech.ac.in	$2b$10$kJoIh6WnJFH7AtYx167sLOycSV30iElejX7hPU9/cw9sGToqK93f2	STUDENT	2026-09-23 12:13:22.553	2026-09-23 12:13:22.553
73f8f98c-db46-4d30-b045-60abd32abca1	dnyaneshwarmy24.rai@coeptech.ac.in	$2b$10$6jXs3oOqjokxjK6Q08b6ue1A8Wn93q6kRtjGhrXTVXd3p5h685yfy	STUDENT	2026-09-23 12:13:22.623	2026-09-23 12:13:22.623
e124b711-e887-462d-9c54-d706a9700ffd	alokenr24.rai@coeptech.ac.in	$2b$10$0G7315Jdj.va4FUZNfDn8eBb9uQNvzBOgY3H6pwDniRrkV3OxASae	STUDENT	2026-09-23 12:13:22.696	2026-09-23 12:13:22.696
e76b2f7e-5fa1-4c93-aa0e-8a496e78957d	sanjivnh24.rai@coeptech.ac.in	$2b$10$dM0e3sTgjDmh9rd/dBYu6Om.JcXdeJf6D7A.bVuwQFMcdYtDvKZAW	STUDENT	2026-09-23 12:13:22.77	2026-09-23 12:13:22.77
738f7aba-283a-42df-a5be-aee83b259d52	amitpy24.rai@coeptech.ac.in	$2b$10$L0gkyFW.c5SZ9g8rpIlCiew.N.NaOogNOWWV8m.wv79lyeMO3Q86i	STUDENT	2026-09-23 12:13:22.843	2026-09-23 12:13:22.843
38ee725f-d394-4a7a-a6f4-207b7187fb7d	sawaimulpr24.rai@coeptech.ac.in	$2b$10$CZfRus6ZDy32uJXRMF12aekKlJ5BUEtz67H0wutyhHzVkbC6.psui	STUDENT	2026-09-23 12:13:22.912	2026-09-23 12:13:22.912
1e5bbaf1-5ae9-4a7c-9d62-6c114b2cd088	herambpi24.rai@coeptech.ac.in	$2b$10$oQyuGRwJ6s5t1vDLnV5Yqeobljj5UUImeLH3IgoTE9VYxela49LPS	STUDENT	2026-09-23 12:13:22.985	2026-09-23 12:13:22.985
78a01576-0d4a-4159-a56d-ff893c937b45	yuvrajph24.rai@coeptech.ac.in	$2b$10$UsALMFrPOiXeUkeAUhh2OONf6vECFEebhjVb9He7.Zf5Anp/QUyBa	STUDENT	2026-09-23 12:13:23.053	2026-09-23 12:13:23.053
2aeaf21b-6b40-441a-9771-415b0efd4197	rajendrapp24.rai@coeptech.ac.in	$2b$10$ro58t2ShR4oXRsEjE3HlAO8m265dljPZz4z9SLEnIXJIFKwmtZymm	STUDENT	2026-09-23 12:13:23.12	2026-09-23 12:13:23.12
9e7d6e33-28ef-4704-b234-8b81cff6e815	vijaysinghps24.rai@coeptech.ac.in	$2b$10$3ZAVsJ5TSzrQsUrlmUTgouiZKSmqXaSdsCfLjM5iTgHOk74pkmfJm	STUDENT	2026-09-23 12:13:23.191	2026-09-23 12:13:23.191
28f93617-e1b8-4f84-ac4d-328df21a3757	kiranpy24.rai@coeptech.ac.in	$2b$10$Jo6of/j5OzRyAQLep5dxxeHBosGahad5jiesoiERfsWk8i8lgDGc2	STUDENT	2026-09-23 12:13:23.26	2026-09-23 12:13:23.26
36e32258-537b-4738-b919-f570fca454fa	santoshpv24.rai@coeptech.ac.in	$2b$10$cf2SzoAasOqlVDPBREdjHu2lGnU2SQ7NlqTE.oIzviTylttCBI.Nm	STUDENT	2026-09-23 12:13:23.331	2026-09-23 12:13:23.331
dd4b9c7d-eea3-4c55-b1be-df4005401c13	rajendrapn24.rai@coeptech.ac.in	$2b$10$GQE980I7dylMM0xlLvGa.uNCVM8kCSpUA4793o9431SWrlgXyyMdW	STUDENT	2026-09-23 12:13:23.402	2026-09-23 12:13:23.402
2f9e2601-52d7-48c0-b306-6e0086e17588	kshirsagarpg24.rai@coeptech.ac.in	$2b$10$usHWbD8pi3REGUgneN/hsOnO6No5hwMtf/Gge.BH3F7mlYbX3hJbe	STUDENT	2026-09-23 12:13:23.475	2026-09-23 12:13:23.475
9dcd7a93-8a32-4602-af38-c4cb537b3949	ashokra24.rai@coeptech.ac.in	$2b$10$WjREEC9QiScast6.O.TTA.Cq3CWc0tonrRvnojykJxQsEd/9KhNja	STUDENT	2026-09-23 12:13:23.543	2026-09-23 12:13:23.543
193da11d-21a0-4d90-9c82-5d69295bbbd4	shripadrr24.rai@coeptech.ac.in	$2b$10$Uq6lSLj9xWjNxzDS3MUw2.R3Md6c5QFa3Y29/TDAQhFzwdiHEr63K	STUDENT	2026-09-23 12:13:23.611	2026-09-23 12:13:23.611
27eeffd9-2101-41cd-8352-1a618f9244ad	ghadgern24.rai@coeptech.ac.in	$2b$10$qi9Cxj3VCW7EkK9ZRUU0CeX.mQ78dOVst1M8q9dr8aFLDWTtmOUTC	STUDENT	2026-09-23 12:13:23.684	2026-09-23 12:13:23.684
1b0cb1ac-4fdb-4d94-acb6-3b46bfd9fdb3	senr24.rai@coeptech.ac.in	$2b$10$/uEEWabHTXcRnxSLFClG7O0cjROLzWHBWWOGLA1pd5HhwDvpnN.uO	STUDENT	2026-09-23 12:13:23.752	2026-09-23 12:13:23.752
5cdcdd77-28cf-4ccf-bc23-4896daefa770	rajrr24.rai@coeptech.ac.in	$2b$10$C5Mpe33Oz6Y7mfpHiexpZuCfPh8pBGCaRDd8xIqDb784Kbz22Y3/2	STUDENT	2026-09-23 12:13:23.82	2026-09-23 12:13:23.82
b779d748-c868-4fea-91b5-191339a421b0	nayars24.rai@coeptech.ac.in	$2b$10$.cXfUlEPAEG8y.iLedRrSuxhewdbyiDBDEQPZab/nNLMVsDLcOpY.	STUDENT	2026-09-23 12:13:23.889	2026-09-23 12:13:23.889
124006e0-d6eb-4694-8a8e-4f1d16ad5515	gopalsk24.rai@coeptech.ac.in	$2b$10$x1rqvw9oqu2s.3HsGXKGg.6jo67B/1zEbOXl2JspyGwXhTr0LMgLy	STUDENT	2026-09-23 12:13:23.96	2026-09-23 12:13:23.96
e99208ef-0e95-4094-a91e-d53b63db93b2	pradipsv24.rai@coeptech.ac.in	$2b$10$ihtXcjmfqb5A/G3enhHxGePREzRrchTdisTwZtoYRW6kMf2Z7rEV.	STUDENT	2026-09-23 12:13:24.03	2026-09-23 12:13:24.03
0479cdc4-7a7c-4836-89aa-c15470f1b62c	husainsy24.rai@coeptech.ac.in	$2b$10$cBjRYw92dLcmcOLOHswReu0vQyRQGUZcAWnspAn..yI1lazZl6mNm	STUDENT	2026-09-23 12:13:24.098	2026-09-23 12:13:24.098
1bed3bf7-1546-4180-82d9-4de8b49f906a	tusharss24.rai@coeptech.ac.in	$2b$10$JrH1WeFcHAtrtT4Zi6g38.HXFrbXfqVlAhhTFNJYhiJyCtyIQ73Ha	STUDENT	2026-09-23 12:13:24.165	2026-09-23 12:13:24.165
32f01826-a26c-42d3-85e3-5b34af0a8fa9	sajidalisa24.rai@coeptech.ac.in	$2b$10$YnTNXkM.nsLBDIS3zW31Ie1JufXgggC13G62K9Sq7uukJy5AQftD6	STUDENT	2026-09-23 12:13:24.235	2026-09-23 12:13:24.235
96405062-ccb0-4c28-9777-b389b19fe75d	shaikhmzi24.rai@coeptech.ac.in	$2b$10$YdW2HrWnVoSVPBkjSYSTDORRpPQIida7.yZ4aUXLPJPM6Q9dFnAVm	STUDENT	2026-09-23 12:13:24.306	2026-09-23 12:13:24.306
e52a1fa6-fd13-405b-a773-87d15967ae61	tarunsa24.rai@coeptech.ac.in	$2b$10$WzkJDWGz4jKfEgY5DAs5Muas/GKPPToIZdX/KgKFMtJ7vZzlIlKyi	STUDENT	2026-09-23 12:13:24.376	2026-09-23 12:13:24.376
9fb2f69f-6f8d-4238-b587-baffc214cae4	uddhavsr24.rai@coeptech.ac.in	$2b$10$Mb/Sd9Q0z5n3B2OpfFjkQuy0C9vEJWi/.50D3aqt.BgZ4EfGO80Gy	STUDENT	2026-09-23 12:13:24.446	2026-09-23 12:13:24.446
a6ec6864-75c7-4ad5-a35b-1b1a35b0142a	uttamraoss24.rai@coeptech.ac.in	$2b$10$iMPKJhF.gKe9h0DgZ7SRBec/MIPZ16LejYIcqaBPIIUvQLQi/6NLa	STUDENT	2026-09-23 12:13:24.515	2026-09-23 12:13:24.515
369cd9b6-4148-4268-b1a8-4c2fdf591212	jayeshsp24.rai@coeptech.ac.in	$2b$10$Tt/i/7euZWw02z2aCUsRj.sIUSwWyJH2kx83cryJ0UqTsZbtZ/LJi	STUDENT	2026-09-23 12:13:24.586	2026-09-23 12:13:24.586
370d4c70-fccc-4201-8864-bf09eb02038d	pagares24.rai@coeptech.ac.in	$2b$10$9oVw5tVd1Yo03gkvRgd6CuZBE.PrzcczLyvttIsAVO4hf1DS7jVq6	STUDENT	2026-09-23 12:13:24.655	2026-09-23 12:13:24.655
6bbbf4b7-2446-420c-aa9d-5fd10b5bb72d	joshiss24.rai@coeptech.ac.in	$2b$10$TVrozcrBGezsnrSM2PzU0OPtohDOqsCHv2m2GCqla3gqbSDf8R5su	STUDENT	2026-09-23 12:13:24.725	2026-09-23 12:13:24.725
6ef18793-096b-4302-98aa-5db859505619	namdevsp24.rai@coeptech.ac.in	$2b$10$P/Viyf3i2Zl0qxsBPS2gX.taSLOoOzQmp2yG5Foh6jVkCkC78ZE5G	STUDENT	2026-09-23 12:13:24.797	2026-09-23 12:13:24.797
546ecaa2-4834-407d-93d3-041b0ff20ca0	gaikwadtr24.rai@coeptech.ac.in	$2b$10$M99420f77oSDhN2D4IHeceDhEzOdEr.RZCfLXBNNwJBjKZLENSeHK	STUDENT	2026-09-23 12:13:24.868	2026-09-23 12:13:24.868
67a60fb6-66a4-4460-9009-9320a593c435	chandrakantta24.rai@coeptech.ac.in	$2b$10$kfELxH2w3fu8NGQQ3lbeHOaZ.6ynoH.W.M3Dbzgow97XVHVESVQAm	STUDENT	2026-09-23 12:13:24.94	2026-09-23 12:13:24.94
cc695136-f1d3-40e5-8f4c-91549081a42b	jaysingus24.rai@coeptech.ac.in	$2b$10$BUYqua2u2XAy6DWe6K5A/usJhAwHIKyzXSCfELq9EA0MfgLhfdwC2	STUDENT	2026-09-23 12:13:25.009	2026-09-23 12:13:25.009
ff0b677b-0122-4369-b6a5-158d9dce2376	shindeyv24.rai@coeptech.ac.in	$2b$10$bAyUH4UDWlxIRPgdZk0KquMVCurUVyIyPuF4FaOty6hIp9OE8dUde	STUDENT	2026-09-23 12:13:25.08	2026-09-23 12:13:25.08
ee2542b8-3156-472b-971b-be79305eab6c	642502001.rai@fims.local	$2b$10$zih61/4TUKoAlu23YniZr.I1Veb2UiaFZa1dJD0A3Tvj4Ce7C04me	STUDENT	2026-09-23 12:13:25.148	2026-09-23 12:13:25.148
360b2b23-99ab-4160-9136-4c62ea4c5f8b	642502002.rai@fims.local	$2b$10$uSDw2chdnWgin49phmxQJe1R/OEUc9/aTYR3qbxxbVzJs/o6ADMNi	STUDENT	2026-09-23 12:13:25.217	2026-09-23 12:13:25.217
dc648ff6-cdbb-4d9f-933b-90a2b5b76b79	642502003.rai@fims.local	$2b$10$vDyEGUhAzPxvk46ATW6MLedZQLFlViWKZCAJbH2SfWSN3lgX6FUUu	STUDENT	2026-09-23 12:13:25.285	2026-09-23 12:13:25.285
c92375fb-77b1-4700-b460-b228b60067a7	642502004.rai@fims.local	$2b$10$PElNhQefTaRbj3gZRi2sw..tK5W8Uyb1hCD1nu3haqGxN4eK2Rigm	STUDENT	2026-09-23 12:13:25.353	2026-09-23 12:13:25.353
c738bb44-d859-4d90-a7f0-adc63bb17335	642502005.rai@fims.local	$2b$10$fzXsKs63IJjPUvnTtvB2K.7Ox5th.2fLLy6nosQQX7esyvcO4/8iK	STUDENT	2026-09-23 12:13:25.423	2026-09-23 12:13:25.423
88823f5f-02f1-4f00-a986-a0839a7f042e	642502006.rai@fims.local	$2b$10$OA/RSxto55Tb3d1Xk4oblek0Lcvo/ZVOMRW2y.TDC9i44w6ANCh3y	STUDENT	2026-09-23 12:13:25.492	2026-09-23 12:13:25.492
aec85730-eae1-426b-a240-3ad4c00ee1b2	642502007.rai@fims.local	$2b$10$YL2I5KG7Ync2wRjgnXbG9.dltMHD3t/REXI3DIEQ9OPVh5YjMdoBW	STUDENT	2026-09-23 12:13:25.561	2026-09-23 12:13:25.561
65f7cb7d-b317-46fc-bb38-948fe6ff829f	642502008.rai@fims.local	$2b$10$kc0ke1fq.JK9LkwwQ7a62ujOd1pUVeECs9RZqy89DJ4KvBaBOS0iW	STUDENT	2026-09-23 12:13:25.628	2026-09-23 12:13:25.628
65f4cc16-46a8-4370-b2b8-933c08208965	642502009.rai@fims.local	$2b$10$3XE6/9mxNMlPZKSEWI4Jd.Yodb4jJWqkUIaAjf8nKOkpW24QYQv.a	STUDENT	2026-09-23 12:13:25.699	2026-09-23 12:13:25.699
40b9bb0e-a598-48ff-b45e-06c755adeae2	642502010.rai@fims.local	$2b$10$dmX3GVEJw4Em5HGA9eCsK.WoBx0w/kc4Y/WyMmof2EmU9BKewJHCO	STUDENT	2026-09-23 12:13:25.767	2026-09-23 12:13:25.767
09412524-2b64-47d6-b893-4c9a33de6f8b	mhy.mech@coeptech.ac.in	$2b$10$bWDD8GQFRG.xvrsWYbX13OQoQ9rXTfqoPaauG.moNSBkadjgoF/2C	FACULTY	2026-09-23 12:12:34.947	2026-09-23 12:13:59.612
731659ea-5e14-4f89-a146-c310da537800	vkt.mech@coep.ac.in	$2b$10$rYkhWhwj6TdwDmq4Rr6fX.CjjJRHa.JqGpUBMsp5qFir46oqi0TH6	FACULTY	2026-09-23 12:12:37.198	2026-09-23 12:14:01.841
8d5369de-4e38-4016-9c72-406b79ec5b42	emp-1790165643965-1592.mech@fims.local	$2b$10$1YJFjzwXivJjf2SY59c7Iub3eAdB3oyhgvd/PpdCi3xay/2Vd.e5u	FACULTY	2026-09-23 12:14:04.05	2026-09-23 12:14:04.05
5cdfafd0-3c84-4a5b-b4e6-522b1fe4bc87	emp-1790165644056-9055.mech@fims.local	$2b$10$9yy5.pHeBcxmS0qRiPb4jeS4M8cD9qQS/tCV5ZH4MkjOPx6aTNNyW	FACULTY	2026-09-23 12:14:04.124	2026-09-23 12:14:04.124
5d37acad-11c7-41e6-a9bc-07096c4cf610	emp-1790165644126-1313.mech@fims.local	$2b$10$tP1GV9LE5y.meTnB2VD/HOuCm9Iqkt7L6a8jddW4npuj5rUC2ynP.	FACULTY	2026-09-23 12:14:04.196	2026-09-23 12:14:04.196
af605be6-7f87-4d6e-aee5-659cad611e65	emp-1790165644197-3667.mech@fims.local	$2b$10$vrLgIaYWwPwN0EQjVVgjdezeAgEEjc7azUA9PTkaxnb8Td9ym6tBK	FACULTY	2026-09-23 12:14:04.268	2026-09-23 12:14:04.268
03b42fe2-bd74-402a-87f8-241a4a710741	emp-1790165644269-9685.mech@fims.local	$2b$10$s6I8MzBT9exdV3.hzytwDebsbfOh5424knLylR6FB4pGTEsCSDaZC	FACULTY	2026-09-23 12:14:04.338	2026-09-23 12:14:04.338
875cab11-b175-4a2c-926f-3c91facadead	emp-1790165644339-8732.mech@fims.local	$2b$10$SfC5IWIL.SKq37.N7v1hYe/1yNncjtb53vdiLsE4S4B0XC0941/au	FACULTY	2026-09-23 12:14:04.408	2026-09-23 12:14:04.408
e54f53da-1513-456b-be80-91c762b859f3	emp-1790165644410-4614.mech@fims.local	$2b$10$C7ipYkM.3doU7aQktT84t.z2CGugGljiUZZMg7uBIhhw88GjY7R3S	FACULTY	2026-09-23 12:14:04.482	2026-09-23 12:14:04.482
948174ac-6e90-4cb0-bdcc-46d53e46ac3c	emp-1790165644484-7188.mech@fims.local	$2b$10$fJ3Exc1fH3kG/mkXEIHKduDtBzxjHYxTVa1kHko/WFo7hnbvB7efi	FACULTY	2026-09-23 12:14:04.556	2026-09-23 12:14:04.556
9f348b55-a833-4a58-83a9-c28e0a5dd1a2	emp-1790165644557-9853.mech@fims.local	$2b$10$TvqqX0f7szoZMZqWCBUlsu5I1PZzy0xUzcgaoEYd2jA7bcziVMyVu	FACULTY	2026-09-23 12:14:04.626	2026-09-23 12:14:04.626
003290b5-2fbc-403f-862e-6596c4b24207	emp-1790165644627-5694.mech@fims.local	$2b$10$ZAgVEjc6IHspq818M5keT.XRQmo6VaV79VfLjkSMAtP8l.ejkA3Wa	FACULTY	2026-09-23 12:14:04.699	2026-09-23 12:14:04.699
cd4ad186-bc2c-46c3-a153-1822540083af	arunma25.mech@coeptech.ac.in	$2b$10$j2DODUir0/2CKa66uGzJNO4LD.4kCWiBxRp6sY9XWdWhl5Pk8fAdK	STUDENT	2026-09-23 12:14:06.754	2026-09-23 12:14:06.754
78a6c58e-3029-4beb-895c-59b6a210e588	nairaa25.mech@coeptech.ac.in	$2b$10$02I7Kdcvu67XnvET7dEXveC9TlmW5lfGvh.7kkdBpA3ywMwyHmt5W	STUDENT	2026-09-23 12:14:06.831	2026-09-23 12:14:06.831
56e8f496-03de-4c39-a7be-566b49e829cd	ganpatika25.mech@coeptech.ac.in	$2b$10$IyvjZj1aM3OV9GP2uGHSZeN7NYuThFxgkD3QgBS0YiPGuCudSq/72	STUDENT	2026-09-23 12:14:06.904	2026-09-23 12:14:06.904
923f6d9d-6368-4b88-8047-fe898719b0e1	nishikantka25.mech@coeptech.ac.in	$2b$10$Jj29B1ahR09TMmxiHXmMkOWmqiTyOHO7UGueSZebcOy1z5XlfbmkK	STUDENT	2026-09-23 12:14:06.98	2026-09-23 12:14:06.98
f4dff119-6438-4d2c-810e-4718551fe50d	pasteaa25.mech@coeptech.ac.in	$2b$10$o1JD9Iyyq6bL77Sn1GH01uE0e2cWs4T1pblEeVEC1WBQTtXbBfOke	STUDENT	2026-09-23 12:14:07.053	2026-09-23 12:14:07.053
5b1e76f4-d96f-4eb9-949f-54bf430758c0	kharatad25.mech@coeptech.ac.in	$2b$10$IyKSoc9TRyzCpWQUbSbfve9UQz2xlzrO7nf.8SbayLyDHhwYxeVf2	STUDENT	2026-09-23 12:14:07.125	2026-09-23 12:14:07.125
6c63dc8c-ce37-4ea7-8743-387a9b77485b	shindeav25.mech@coeptech.ac.in	$2b$10$bMwrn0qcmnobu0rOUww4Aut8ITVTuXecg3OhvEXHgEhxAeD85zL9u	STUDENT	2026-09-23 12:14:07.198	2026-09-23 12:14:07.198
a8610f93-bc54-405b-ae7a-1500a4cce5b2	bhadangaa25.mech@coeptech.ac.in	$2b$10$BMeHwDTgDXpOLntV2gnFkOBg3nY.r7H4yaqZcrr/D637TtiO4SK0O	STUDENT	2026-09-23 12:14:07.269	2026-09-23 12:14:07.269
59c5fc77-5681-4e10-aced-4b4bd26d60be	wandrekarap25.mech@coeptech.ac.in	$2b$10$4BlY.ULS5yZlakteX4KesOIqKhc0mxsGi/S0ZfDd3pFvB6C1leH1m	STUDENT	2026-09-23 12:14:07.341	2026-09-23 12:14:07.341
5e284e1f-ec10-4ef5-99aa-bab3a35e1042	dulaniav25.mech@coeptech.ac.in	$2b$10$dl/MkHzjEFOvvrGNyaE2BOmLYZMGI/NGPmLHmxaqLDLUpShqkwQm.	STUDENT	2026-09-23 12:14:07.413	2026-09-23 12:14:07.413
2e0884e6-c2a3-4130-a508-26a8a748b36d	udayma25.mech@coeptech.ac.in	$2b$10$sE6TemwYkqp3IS8Q39u0d.zwyWPAXRMdU//2P.IzwTvvIdJp.DlZm	STUDENT	2026-09-23 12:14:07.484	2026-09-23 12:14:07.484
ea967808-7724-4d39-9b2e-9bef748d0de5	kalead25.mech@coeptech.ac.in	$2b$10$NSZ/JSy1gmXiXKQGkgA0i.5k6xZXnmboEo.MfcAHuoTan88vAteqy	STUDENT	2026-09-23 12:14:07.555	2026-09-23 12:14:07.555
7af8515f-6a34-4b89-8033-93a93f5a3111	bhadikarad25.mech@coeptech.ac.in	$2b$10$ML61VrX/N5LljQ29TUe7ZOjkKkxm0AvyjSMO09lQ0SEpQaPGs6mGO	STUDENT	2026-09-23 12:14:07.627	2026-09-23 12:14:07.627
4849ac55-abea-46cd-811d-d77fb7f99851	patilav25.mech@coeptech.ac.in	$2b$10$fUYgn5yIiFYVEVDfWfr6AOuEqZigfpUvRPa.W43vfvWVwA8.Cwl1.	STUDENT	2026-09-23 12:14:07.699	2026-09-23 12:14:07.699
33830893-fe13-4d4b-a221-b1e62bfe5693	prasadaa25.mech@coeptech.ac.in	$2b$10$dgMx0Cf4pJz9wrRlaJSZ1uEOJCuch.VEfvrjrVeLE1wYWcatMwDRm	STUDENT	2026-09-23 12:14:07.772	2026-09-23 12:14:07.772
ae68892f-79cb-49a1-9b4b-f507e4036eb8	bhideac25.mech@coeptech.ac.in	$2b$10$K42J3U5omvnppAKlGMUQuOoELa97JF4LxqmHmuKm3eL22K/5XXySi	STUDENT	2026-09-23 12:14:07.844	2026-09-23 12:14:07.844
9e08e583-8574-4c85-8db3-1235eabb8cdb	pariharam25.mech@coeptech.ac.in	$2b$10$Mb.a2Btjem0OoH1vpuaX6ujqUf7cwqIXxI4bnEE1g1y7qD2ZpAnce	STUDENT	2026-09-23 12:14:07.921	2026-09-23 12:14:07.921
e838fd3f-5e41-45ff-bdfb-1b27ebb46f43	sadashivka25.mech@coeptech.ac.in	$2b$10$aLNXA6m0oGq99jTv7sYTneIPlQBbhoEMsdEW1NJSRLspJ1XXQXchG	STUDENT	2026-09-23 12:14:08.013	2026-09-23 12:14:08.013
414ba906-5236-4d14-8591-d24463a5c0f9	kulkarniaa25.mech@coeptech.ac.in	$2b$10$4gdPG/aCJkgWTBI7Vlg2leZbPerP2Ss2ph45Q7I9ewE/xeVOSJDMe	STUDENT	2026-09-23 12:14:08.087	2026-09-23 12:14:08.087
6b42ea42-7e3c-4789-9e65-faef7e8c6839	pravinba25.mech@coeptech.ac.in	$2b$10$pVJ7x3slHDzLTjep.7yTVuPGXcwxG468Jwnaoj6jvO4jJAXn5CEmC	STUDENT	2026-09-23 12:14:08.166	2026-09-23 12:14:08.166
21a7e126-86a6-402f-a715-3db13b33adf8	amitma25.mech@coeptech.ac.in	$2b$10$aFsqefz6dShjU6qX9jcG5.iKsO3zSfPIvnYzuHO0MMthW6McY6UfS	STUDENT	2026-09-23 12:14:08.242	2026-09-23 12:14:08.242
26d3c045-1acb-4feb-a50a-792626b39080	santoshha25.mech@coeptech.ac.in	$2b$10$IBuvDv8D7oeSebhBoR1Mfu0yOYxkrfNGcxGqlsH.TU4Oq3Hs.uqK2	STUDENT	2026-09-23 12:14:08.315	2026-09-23 12:14:08.315
27606f70-83ce-48e2-9c1e-f240a6e326f8	bandalag25.mech@coeptech.ac.in	$2b$10$CDHdo31Ax/2SMj/5ESuLLe.kzdB5y95OtSKF/TDsWPDEiE7ShnVna	STUDENT	2026-09-23 12:14:08.389	2026-09-23 12:14:08.389
f4e40c64-4b23-4596-b409-d151b87394f1	solunkeam25.mech@coeptech.ac.in	$2b$10$pwntIlLIzgySzKA9voErreAgBL8KYTSaexCtMysBL.6LfcLbS.CXG	STUDENT	2026-09-23 12:14:08.463	2026-09-23 12:14:08.463
21175847-2521-4a78-a5ac-e3466ce8a616	shelaras25.mech@coeptech.ac.in	$2b$10$WwmkUrqrxyfY6Qpd7pkikeyXwzDquRG0/DKU7lAl/7qkZkP3zvneS	STUDENT	2026-09-23 12:14:08.533	2026-09-23 12:14:08.533
1233ed73-090d-45e4-8a47-31adb956e522	tukaramja25.mech@coeptech.ac.in	$2b$10$hDy/We.EfznOj6TYxO6TdedCvqnczVxOJS1nOM6ukyxTH1s0SnFhq	STUDENT	2026-09-23 12:14:08.605	2026-09-23 12:14:08.605
b5f0c0dd-a3d0-45f9-a0c8-3a6b1ad046f4	kishorma25.mech@coeptech.ac.in	$2b$10$fpf5IV1OY8XKP/eXmHkRoOyEe4hpwQlVAG1C9om9Tw8iJSt8c7S9i	STUDENT	2026-09-23 12:14:08.677	2026-09-23 12:14:08.677
2b16b1d6-fa14-4047-9989-dbeeb25d7f40	deya25.mech@coeptech.ac.in	$2b$10$YqfWmyfNfcTV0WnNY4m8D.04DZrhMRFFhOiLE.8qmdKw.pBtsN.8a	STUDENT	2026-09-23 12:14:08.747	2026-09-23 12:14:08.747
d71c396b-684c-423e-a759-ef3b764f7297	adeshka25.mech@coeptech.ac.in	$2b$10$5Z7EKigjfHN0/M.MCk41eeIGitLS8pdSnQs/YQWr.IPtHHkfnP5Mu	STUDENT	2026-09-23 12:14:08.817	2026-09-23 12:14:08.817
bbb70e1b-8926-4ae2-a543-c3d5adf600e2	rainaa25.mech@coeptech.ac.in	$2b$10$PcpXupVzlZL3p6ZcqmSdFOY36ndRcimfRsG354gXVs6Oy0LOCiI06	STUDENT	2026-09-23 12:14:08.893	2026-09-23 12:14:08.893
f1f42210-7c02-41eb-898b-f02962956dde	kateas25.mech@coeptech.ac.in	$2b$10$uBw/IKoI/R17n/lyR64YF.74Es.a.JGOjl6phBvbE19lxI2vNpebe	STUDENT	2026-09-23 12:14:08.965	2026-09-23 12:14:08.965
17adc12d-a7df-44a3-82a6-a3773ed283da	kalrabr25.mech@coeptech.ac.in	$2b$10$XurG8TLhH958aWkOB0EMk.GGSqFCzUko/aRvj6bWBPcLFe544Iyz2	STUDENT	2026-09-23 12:14:09.038	2026-09-23 12:14:09.038
3353b9bc-2539-4218-80fe-26b99a270c54	chaudhariba25.mech@coeptech.ac.in	$2b$10$yvFRxBfYhaaP/Ery4ZqAJuSVOLJkJVoD75VrlxVXI/E4wkF1VFi5G	STUDENT	2026-09-23 12:14:09.108	2026-09-23 12:14:09.108
e20eabba-a48c-422a-8d7a-22415ba5558d	ajayjc25.mech@coeptech.ac.in	$2b$10$zu1rwncof2hl6vwO9T.S.u80hWf/QLQ5TE85szn/W2VcSAQJf1MPi	STUDENT	2026-09-23 12:14:09.18	2026-09-23 12:14:09.18
bade6c0f-6665-4f90-9296-82311c19455b	shantanudd25.mech@coeptech.ac.in	$2b$10$Kjld5fTiOrgOzFcoPab5QOcu9pguqrA9KqFsmRZFZmlC9nlH8bJPi	STUDENT	2026-09-23 12:14:09.254	2026-09-23 12:14:09.254
613968ca-cc9d-4464-8e04-9e4756561d72	thoratdp25.mech@coeptech.ac.in	$2b$10$tXh9HyHGC60gxr7iDQkM3.Qw6G8FsgwiUbRW0SgIHYYIrHre3xUGS	STUDENT	2026-09-23 12:14:09.325	2026-09-23 12:14:09.325
0b3736de-381b-4f88-89a2-ea843b7098b1	wankhededp25.mech@coeptech.ac.in	$2b$10$ogj3vzZoLRz5UU78ofxr5Ob7xOzfTIzXTbF2wGnx3MwBNBpycTtEO	STUDENT	2026-09-23 12:14:09.395	2026-09-23 12:14:09.395
34b61ef8-436d-427e-8fb4-561f21676dbe	dhananjaydd25.mech@coeptech.ac.in	$2b$10$WAXr3P3Qwe74ftAnR95qkOQl9eAtnpsnpRlf20Y6UxbzjZpge9UTC	STUDENT	2026-09-23 12:14:09.465	2026-09-23 12:14:09.465
dca840b1-b966-46af-8b0f-411002967b27	bakshies25.mech@coeptech.ac.in	$2b$10$9x9qJtmG522eZqrXwxpYpee0QQF1ou32ifz/5791d/rJYSSzYU0D6	STUDENT	2026-09-23 12:14:09.539	2026-09-23 12:14:09.539
3a278871-bc94-4083-99dd-27e7fa6bf803	nerlekarer25.mech@coeptech.ac.in	$2b$10$VsXeC0FA6JpnIsNEcEIYUO.qwTiG6ZKHh3ApKWM.JnnoiJFa5clz6	STUDENT	2026-09-23 12:14:09.611	2026-09-23 12:14:09.611
7ebe3e90-9101-4b77-91bb-8d58cecd5cd4	shivanandakg25.mech@coeptech.ac.in	$2b$10$0YRsEmZdZYKZY8NDhVmSqubHRsqAkHFtpxSAI8h1sXQ9vTno16mau	STUDENT	2026-09-23 12:14:09.682	2026-09-23 12:14:09.682
15dfcc1e-3b50-43cc-889f-0f562a745ddc	gahukarhs25.mech@coeptech.ac.in	$2b$10$Cn4Wc5COsa1Te8NuawctquzMWjZeHgib63QNnlSM.KcYx5rgCJ1L.	STUDENT	2026-09-23 12:14:09.752	2026-09-23 12:14:09.752
0fb4ebad-1eaf-44ea-9d60-4ae6f7681c37	suryawanshihv25.mech@coeptech.ac.in	$2b$10$j19aa9/rZbcI1Z.1CGtJ6.Jf85r.ziSP6YL.MRiYAYFJtfdsS9way	STUDENT	2026-09-23 12:14:09.823	2026-09-23 12:14:09.823
a53a8021-e282-4a59-b9da-8587e21652c3	boharih25.mech@coeptech.ac.in	$2b$10$EvdpWwCSCdJNm6SeVwJyjeQkHQjLYiWOypZOVrc6eu/WlCAPcho..	STUDENT	2026-09-23 12:14:09.895	2026-09-23 12:14:09.895
d1cbb0bf-4345-46af-ad23-30766fc92612	kamadiis25.mech@coeptech.ac.in	$2b$10$N34iOn40rYwkC7sx/ROKCOmv17YV1WeGaAT.T.QCWC.L2j0xiH4TO	STUDENT	2026-09-23 12:14:09.968	2026-09-23 12:14:09.968
9828151f-0eb9-4f9e-92c6-4efb12001ba2	thapajt25.mech@coeptech.ac.in	$2b$10$TGyXBNt53plXFhb6X.kWgu4UDgWK05tFtLyGW40Pqm2PD3Loo33pW	STUDENT	2026-09-23 12:14:10.039	2026-09-23 12:14:10.039
02490e3e-7d3a-45b3-8bb9-e4a801ac90e1	sawalwadejd25.mech@coeptech.ac.in	$2b$10$HIgy78Q8AEXttbjs51YmLuChL.0gWPSA.RJ543gP76P5ljdU/0uqa	STUDENT	2026-09-23 12:14:10.11	2026-09-23 12:14:10.11
b3a2f198-3672-414c-8f55-1003245162e3	mahadevkk25.mech@coeptech.ac.in	$2b$10$vOp4Mzkx6HV6RNd7t0MHOeBdXuh8UF4zggnu62kVam3tc3ryNAigK	STUDENT	2026-09-23 12:14:10.185	2026-09-23 12:14:10.185
1b4aef14-0cf0-4259-a808-3edb1dace79c	jagdalekr25.mech@coeptech.ac.in	$2b$10$AiT1sXAnteKFeOJxk3JvK.dMuO.gowFaBBrcp7Je8K6F9KazH17VS	STUDENT	2026-09-23 12:14:10.258	2026-09-23 12:14:10.258
367869ac-9fb6-4991-855f-2800d5ed9150	tusharjk25.mech@coeptech.ac.in	$2b$10$WlH8pP89wVpGj4ZaA/8f1eGTCdMwjxg9Mx2tRea4ViZLizrEXQfnm	STUDENT	2026-09-23 12:14:10.332	2026-09-23 12:14:10.332
e463bdc1-07e8-4f97-b4f3-a47e9410c17a	tatyabakk25.mech@coeptech.ac.in	$2b$10$r6HzBUvMBuuhOYZ4CWifmuOc80UH9M4m0oJNjb/UVxJPmQQ2bmkIS	STUDENT	2026-09-23 12:14:10.406	2026-09-23 12:14:10.406
7abc1f61-8d99-430d-82d9-6296f97831b5	gundakg25.mech@coeptech.ac.in	$2b$10$fCXR0i5mB.E2g2D4VAK3Ze6VrdmT8ERNXGJGEZmeZpoYujoFeUpvW	STUDENT	2026-09-23 12:14:10.479	2026-09-23 12:14:10.479
9978b68c-705c-4e81-a94a-d6de0785f2ff	khadekp25.mech@coeptech.ac.in	$2b$10$r4O1gBDlcLRfiXLS9n07ROQA5CNmA1xWVrE06eKbe7VB3em90DM2G	STUDENT	2026-09-23 12:14:10.551	2026-09-23 12:14:10.551
849ad861-a761-42a1-8f85-270f8dfcf2ff	gaikwadmm25.mech@coeptech.ac.in	$2b$10$m1LXvyfBNusAw1/fmbo/3.H66hACAT.yQmMCFsYiZxTvgapTGeQYC	STUDENT	2026-09-23 12:14:10.627	2026-09-23 12:14:10.627
71040b3d-7c0f-4b90-831a-113e22ff9ce7	manoharam25.mech@coeptech.ac.in	$2b$10$BK1/vO5O27MPlzqtprYyD.wa10j7yfcI3A87jjB6IqGnavENlpube	STUDENT	2026-09-23 12:14:10.698	2026-09-23 12:14:10.698
eecbbf83-3ed5-49a8-bc6a-5772f9575ec6	guptam25.mech@coeptech.ac.in	$2b$10$UnSENWa7O.KbX.VXsfiMl.0NYgPsRtYjHUfsrUpGlWR9urN0vW85O	STUDENT	2026-09-23 12:14:10.771	2026-09-23 12:14:10.771
ac13a46b-a70e-4ce6-a4b0-bd1218318bcf	punjabimp25.mech@coeptech.ac.in	$2b$10$DZkTKjUSNbchCdeA6J/EkOGxta01CAnQgWhPTtbEz1da9kp2Ef7eC	STUDENT	2026-09-23 12:14:10.843	2026-09-23 12:14:10.843
663df491-c849-49ed-a30a-df82e6bc5a27	donikardm25.mech@coeptech.ac.in	$2b$10$cw09khjSf7QpWt9Fg0Iu.uw7l./LG3WbqGfy0tEBhmuw2MkOQA8T2	STUDENT	2026-09-23 12:14:10.915	2026-09-23 12:14:10.915
3969e733-54f4-4515-92ff-8d4bffd1b896	umeshkn25.mech@coeptech.ac.in	$2b$10$sIj8rCnB7VQIQqWOMKPnB.SL1uhnmwpGl5jthXSNOlaoFs85jOy8K	STUDENT	2026-09-23 12:14:10.987	2026-09-23 12:14:10.987
5cc2c089-fadb-44f0-b87e-7848d3ec4c9d	milindap25.mech@coeptech.ac.in	$2b$10$jO3Fx4KVXt3MRN11Lb5XVO6mwoGBds1/KQU2yS8Bx2GdmHM7uRr.K	STUDENT	2026-09-23 12:14:11.058	2026-09-23 12:14:11.058
d25c7325-f129-41aa-9f9a-d1e5ab2093c8	nareshgp25.mech@coeptech.ac.in	$2b$10$cMtZQS91XrRnxGmvrE3xnOmGcssxnGiQSpsNdP4ZPUGq2kXPxKv3C	STUDENT	2026-09-23 12:14:11.128	2026-09-23 12:14:11.128
e3d2bfa7-e93f-4418-8336-6049d609e9af	sudhirbp25.mech@coeptech.ac.in	$2b$10$2KreMKVM1yMbKTk2MmtAJ.Zft6XYkn8h9yjy6.6iSLLi8fSKwQojC	STUDENT	2026-09-23 12:14:11.198	2026-09-23 12:14:11.198
607b632a-15d2-4b8a-8759-2760055037a8	sidharamfp25.mech@coeptech.ac.in	$2b$10$3Jxj9.MzbPuQadmkkwyFo.8eg4KgsE9XIiBJ1ellbF76siCI1aUd.	STUDENT	2026-09-23 12:14:11.271	2026-09-23 12:14:11.271
5984bd77-d726-4ad6-9f2b-e985ee017165	pundlikcp25.mech@coeptech.ac.in	$2b$10$7PSQKSiftufzzZjmtiv32.bffPeeP17F/rd39fP9/NO2Nv2cc3TZi	STUDENT	2026-09-23 12:14:11.34	2026-09-23 12:14:11.34
62436812-5024-4488-ad04-a2e4bb4d5d96	manojcp25.mech@coeptech.ac.in	$2b$10$a3ETw3U13BAH5mx2OHFG3e7gaYluB0Aj7rMXR/gzuyG7taKj5xuMC	STUDENT	2026-09-23 12:14:11.413	2026-09-23 12:14:11.413
5cff6662-f0db-45f0-b5b8-dfd72ec8aaef	rahuldr25.mech@coeptech.ac.in	$2b$10$hqmtGOM1ppIGoqT4PP/NPeaWXvUzXnsweC9MDiV/IynkXM7EV6hnO	STUDENT	2026-09-23 12:14:11.495	2026-09-23 12:14:11.495
b20c8753-5f80-46b1-a15a-0a7125f1ebc5	rahulgr25.mech@coeptech.ac.in	$2b$10$0n0Ue2Zwz1QMtPJoWVcx2eAPHAdiGdViA047usoTLN9ob4RXDvK.G	STUDENT	2026-09-23 12:14:11.574	2026-09-23 12:14:11.574
bd30cfe2-fcff-4533-a35c-8721fd6400b7	namdeodr25.mech@coeptech.ac.in	$2b$10$kOxz2HMpR4oLqxDWpBbFt.7igVOyxw5jwK9nl70KTyphWCsTb/6O6	STUDENT	2026-09-23 12:14:11.649	2026-09-23 12:14:11.649
4250dee9-5be9-4c6b-90d1-0f9d67b67785	vijaykr25.mech@coeptech.ac.in	$2b$10$NiBlUVSKxb8k3hmfbTStfOAkr2w3Qi84/qTYUGAlpQZFz//e6LtwS	STUDENT	2026-09-23 12:14:11.721	2026-09-23 12:14:11.721
92793cb4-13b6-4f1d-abbf-3c21f121184b	subhashbr25.mech@coeptech.ac.in	$2b$10$Z9aVrilOrkR1N5bqZYFn/OmdPh9Zty6v50hCRl27/YAKB5MN4EGd2	STUDENT	2026-09-23 12:14:11.795	2026-09-23 12:14:11.795
b4bc64eb-b435-4258-8648-67f1e1b2d194	navnathks25.mech@coeptech.ac.in	$2b$10$/IQnmjQj6UOfIZS3BezqmOb4jna17Z0yfur4NgVWugn2ZuEh8nA/2	STUDENT	2026-09-23 12:14:11.866	2026-09-23 12:14:11.866
dc9c9654-f564-4356-8db0-dbc2913db979	kedarjs25.mech@coeptech.ac.in	$2b$10$svQ329MARUNzU1f39jQe0OO1oYJB5pRDSTg.vBFiTqD.M5bOEgr/6	STUDENT	2026-09-23 12:14:11.942	2026-09-23 12:14:11.942
bf3fc0ec-426c-49c0-b096-155f1963121c	rupeshjs25.mech@coeptech.ac.in	$2b$10$cBNPNAaf4g478aZx.zPSh.OR1Cp32Z7WJ.4dU1bosAiL9bxEBF1.S	STUDENT	2026-09-23 12:14:12.017	2026-09-23 12:14:12.017
56261d4e-4806-49ab-b9de-3bfd333df3f1	marutids25.mech@coeptech.ac.in	$2b$10$4l7IHfni6I0HslUihfuLE.JmAEzvJfRFBf5DFgFmIJsyeFQexaHfK	STUDENT	2026-09-23 12:14:12.102	2026-09-23 12:14:12.102
841ae3b6-fb5f-4bb1-b412-83201553d986	manishms25.mech@coeptech.ac.in	$2b$10$u.LuqsI4p1KgY2fEjUYTbuF/XKqbhAVVL6uAiHS7HM1JnExCamdRa	STUDENT	2026-09-23 12:14:12.18	2026-09-23 12:14:12.18
61164f2b-385e-441b-ae82-1d6dfca8943b	bharatds25.mech@coeptech.ac.in	$2b$10$3tQZ2eHl/194fnkSeICnGefNtVKgOQK7EG4ljVzH0sbWX621g7SO.	STUDENT	2026-09-23 12:14:12.254	2026-09-23 12:14:12.254
dd062378-fc57-45fb-bb0c-91cdcfafd4e4	sandipgs25.mech@coeptech.ac.in	$2b$10$3dbxq5krp/k.X8o167ysaO4oP29wO95UYzxZVAg4UedSEy/yOITle	STUDENT	2026-09-23 12:14:12.327	2026-09-23 12:14:12.327
be0bdb4a-8c16-4c66-b254-30a3ee9c6bf7	sudhirbs25.mech@coeptech.ac.in	$2b$10$YMzr40Qz69LORA6GDTCI7OGgs/UcWjLx3n7tjQXk2UN60Y2PE0/p.	STUDENT	2026-09-23 12:14:12.398	2026-09-23 12:14:12.398
5c3007fd-2be4-4325-9a75-65cb1f28a159	pankajls25.mech@coeptech.ac.in	$2b$10$aHmlp94h3WxYA2xYLGqhn./I5yn992WpnUbD6N6bE./fKdlBh/Az.	STUDENT	2026-09-23 12:14:12.472	2026-09-23 12:14:12.472
29c0f58d-0676-4626-8139-c4b68e48bda9	sanjayds25.mech@coeptech.ac.in	$2b$10$WNeChSnu2XTNa1S..t.7KOeuuaDBjGuiKxMBovxL0OOp/pOGeN.PS	STUDENT	2026-09-23 12:14:12.544	2026-09-23 12:14:12.544
07b31bfb-7280-4347-b238-ab2fedc647a7	vikasls25.mech@coeptech.ac.in	$2b$10$5CYAzaDZcG8lg.RtgBMga.7nxgjic0IzCOPSbj/rcuzK96r.Mattq	STUDENT	2026-09-23 12:14:12.617	2026-09-23 12:14:12.617
0afa4e9a-c9d1-4ed0-92b0-ade7e62853cf	anuragcs25.mech@coeptech.ac.in	$2b$10$SnpWXAW8oOkB4zELK7cpyORZLz.xoq.9atL2sXRdoeWNT4QIUZ.la	STUDENT	2026-09-23 12:14:12.688	2026-09-23 12:14:12.688
45667a8d-e6b1-4a48-9148-5da7998454c1	raghunathds25.mech@coeptech.ac.in	$2b$10$uLdlY3fp42607K0sKoiOH.3SWMjJjvCjBp16rKNUTbEtOjNkEOW7q	STUDENT	2026-09-23 12:14:12.759	2026-09-23 12:14:12.759
dfcf2622-ed4c-4c0f-b8ed-655565b9a620	dnyaneshwarbs25.mech@coeptech.ac.in	$2b$10$/pw8Rlcj/qRkOXoJYq/KhuIJY.D9xYKUTi2Wo2NAg1n/QmDr.Sme2	STUDENT	2026-09-23 12:14:12.829	2026-09-23 12:14:12.829
e4d72e67-699a-411e-8fde-cb048f38e05b	nitinks25.mech@coeptech.ac.in	$2b$10$2MRuzxImZzIT8o858gEZ2eSQIQNu3WdfUV84OYLZLgEYvPzPAQK6u	STUDENT	2026-09-23 12:14:12.901	2026-09-23 12:14:12.901
6d477cb5-094f-4ab1-a980-99b0fad9bbbe	sanjaygs25.mech@coeptech.ac.in	$2b$10$U/wENsYSxdZDYQFipgtyC.ODi2qFuHIhwhvZWw7wDTE3FHIel2jC.	STUDENT	2026-09-23 12:14:12.974	2026-09-23 12:14:12.974
a85d7cad-b0e0-48f2-95d6-71fec68dd44f	santoshbs25.mech@coeptech.ac.in	$2b$10$y9tEzrnyhMQYqV07GAxcfOWPYtk4Lemh4JDbGGYFDIuiejp04KF5e	STUDENT	2026-09-23 12:14:13.045	2026-09-23 12:14:13.045
7d3cf675-e14b-43f0-b19f-0f493b41f910	amitbt25.mech@coeptech.ac.in	$2b$10$huWUsFDQgiQQ7hNFLDErZueUOIfimnDCux3rt2uRQcAekAcVftfZ6	STUDENT	2026-09-23 12:14:13.115	2026-09-23 12:14:13.115
786a18e5-4f13-4e7e-8cac-54f6e5278e92	rahulbt25.mech@coeptech.ac.in	$2b$10$/mEe8ooS4Ly6DBv403LCrehApqorvaCtAYmnAbhGFkWg6ozUv5zIO	STUDENT	2026-09-23 12:14:13.186	2026-09-23 12:14:13.186
19eee6cf-ce83-4cca-9c17-8492ae445416	shriramgt25.mech@coeptech.ac.in	$2b$10$rI3fieKPe.MGpGYZpbOGr.6YmLi7xI.25LNxx90E38ubmnqhGQnpa	STUDENT	2026-09-23 12:14:13.259	2026-09-23 12:14:13.259
5574f5bc-ec70-4320-a32d-81d069f3f1ad	maheshct25.mech@coeptech.ac.in	$2b$10$J4fy6q5qUldU77IuU/7w...nF0MrHB44VBwERQdBbPnn0FaPjv7XW	STUDENT	2026-09-23 12:14:13.329	2026-09-23 12:14:13.329
619879bd-a757-4098-be74-6c676ad6b9b3	ranjitmv25.mech@coeptech.ac.in	$2b$10$/XZmDbdmVuZ4C9AHCT42PuqufST9UT.gOaQSn4AE6.Jt9eXIu3jxq	STUDENT	2026-09-23 12:14:13.398	2026-09-23 12:14:13.398
024260f0-d1f0-4ba9-bfce-09e61d89ae6a	sachinmv25.mech@coeptech.ac.in	$2b$10$0gfS3dzuQ4dMO0kQnwsUq.ARrPzoczHPudzMOlPB.TaryaNSR4Lpi	STUDENT	2026-09-23 12:14:13.496	2026-09-23 12:14:13.496
6c7529d3-e00b-438a-a65a-ea7ee18dbf18	shaileshkv25.mech@coeptech.ac.in	$2b$10$vSWqElYSA.rKe6oaR6ISSOezLqN3onuR9vGuvNttUIhfDD1fQZQiC	STUDENT	2026-09-23 12:14:13.57	2026-09-23 12:14:13.57
e80e5207-4d3b-4ef9-9165-8c0582011cfe	prashantcv25.mech@coeptech.ac.in	$2b$10$wyEVnk5etJaMqCwgLZSRYe0jkT4/haLEYotfgTmoNVJxqZtKONWmm	STUDENT	2026-09-23 12:14:13.643	2026-09-23 12:14:13.643
a2fe5c46-9f29-4282-a8fd-19b866b32ec9	vilaskv25.mech@coeptech.ac.in	$2b$10$zp7x81YgTKO7aqEQ6Za2ueDIMiq/VmCz2493eYsdty7Rydz4EN9Cq	STUDENT	2026-09-23 12:14:13.714	2026-09-23 12:14:13.714
a7fb4095-19cf-4469-ad62-eb051f8b6f64	dinkarby25.mech@coeptech.ac.in	$2b$10$1gGVMA9rKsckpJVoRwWak.yQypiMDMZl/isogKZ2ol/kYM7dXsnMG	STUDENT	2026-09-23 12:14:13.785	2026-09-23 12:14:13.785
0e07dd55-5b90-45d5-8450-aec86bb84360	rajeshky25.mech@coeptech.ac.in	$2b$10$j/.9aZoTj9QRqnXHZkZ6Iuxf4cKhORhuEvKQAm0XhwZ7HjkejSqUC	STUDENT	2026-09-23 12:14:13.855	2026-09-23 12:14:13.855
1708b708-3254-44af-bb01-6e193f973f5f	sadananddy25.mech@coeptech.ac.in	$2b$10$7L7O9DD7Q5.yUR/mBQvDCe9EGiB8pJeXr4kKhR.UbkYMMY6adNYZO	STUDENT	2026-09-23 12:14:13.927	2026-09-23 12:14:13.927
fa7d25e9-874c-4261-964f-d0d5d33a2e6d	satishky25.mech@coeptech.ac.in	$2b$10$NH8q6y1M5se1SGfY/4TQ6eIdOY6d.spvTMgKiDouUbDy4KJAA4FXq	STUDENT	2026-09-23 12:14:13.996	2026-09-23 12:14:13.996
d7c40043-8ad7-4f5f-92e8-36cca3404ea2	rajeshpa25.mech@coeptech.ac.in	$2b$10$xffc7L9EMJ2MZDgIWZCMsOlfnxmrxwvbiRyhvOQDu.v.sN3XTLL0m	STUDENT	2026-09-23 12:14:14.067	2026-09-23 12:14:14.067
6026b9cb-d3c5-4625-86e1-05eeb903a698	deependrasa25.mech@coeptech.ac.in	$2b$10$RQMG0XeQDMDeSqdvdpuQbeDZMeH7rc6DrJV4nmF.NChH0YyEJkL1G	STUDENT	2026-09-23 12:14:14.142	2026-09-23 12:14:14.142
632b97c9-08d1-434e-ab70-f589f1eade0b	balasahebsa25.mech@coeptech.ac.in	$2b$10$qy99gMLFo6IwI7pjtB/BcesRHQhxJ489a4CJnYk5DPJ52K//t6Vba	STUDENT	2026-09-23 12:14:14.215	2026-09-23 12:14:14.215
52e28741-c0f7-41a8-a0e5-96d48319d38e	jaysingsa25.mech@coeptech.ac.in	$2b$10$Qln51/UOsNQHE9Hj1mHXUew8bnVlC65DswhNjsZDfATkO1tHU4xWu	STUDENT	2026-09-23 12:14:14.287	2026-09-23 12:14:14.287
ed72485b-2ccb-4f23-ae0e-f11c2e1bb50b	rauta25.mech@coeptech.ac.in	$2b$10$znrUG7vQaVikP4gHLarIsOaHbbs0c4UHfTBVBHkLcRSmv3AxaE4rm	STUDENT	2026-09-23 12:14:14.357	2026-09-23 12:14:14.357
86b9a0cd-afb7-4ae7-b1a8-9f38da22d221	sachinsa25.mech@coeptech.ac.in	$2b$10$VXRGIvin318adI84jtWfPeUQ0MyVIwmhwqhlMEZ9Yyl1W0bk0zQx.	STUDENT	2026-09-23 12:14:14.428	2026-09-23 12:14:14.428
8ffc6b9b-4ef7-49fc-9f15-f8ac7d01d465	amoloa25.mech@coeptech.ac.in	$2b$10$r1yaQgKyVTEB0FmtbSEIqeSfAXb..BFCz0rP8XZXqDRSW2ZwrMEjy	STUDENT	2026-09-23 12:14:14.499	2026-09-23 12:14:14.499
be5715d4-b334-44b8-acde-980d4b197027	nileshma25.mech@coeptech.ac.in	$2b$10$vWoTtZAnFyF9P8Ved5aepOtVD9TcBMhIsVInPTTXz/VBi24b06LYq	STUDENT	2026-09-23 12:14:14.571	2026-09-23 12:14:14.571
199666a3-d0ed-42fe-bd9f-ad697520fb49	milindnd25.mech@coeptech.ac.in	$2b$10$aETcqQs1B.DnVkO6J0.IuuRiSfQHYUfpwlrEQ6FNaUSt4Y0LS/BTS	STUDENT	2026-09-23 12:14:14.645	2026-09-23 12:14:14.645
a46e5f4f-5a4e-443e-b005-1887741668a7	gulabsg25.mech@coeptech.ac.in	$2b$10$WfwV1rOET.RXZM0aRakiBeZabVBP6Py4fzt9XANg32/ge/FtPd2U.	STUDENT	2026-09-23 12:14:14.716	2026-09-23 12:14:14.716
6e553950-e329-48ca-95a0-fb7bb73e6857	ambrishtg25.mech@coeptech.ac.in	$2b$10$FIHg7NxH99jKFuqd3bvxIO2iyyJuP6PXzobyGlaWhZKb7ZWg7oVsS	STUDENT	2026-09-23 12:14:14.787	2026-09-23 12:14:14.787
f595650d-c801-4689-8ee0-dcc5bc2e8a13	ashutoshwi25.mech@coeptech.ac.in	$2b$10$3LzRRjEEC9sby5rnl5dxGeMVp20Gd3N2Sbn1CtJYOzhBR/pR82JRq	STUDENT	2026-09-23 12:14:14.858	2026-09-23 12:14:14.858
89f14c40-864d-47c4-86a7-08e15d0546ba	sunilpi25.mech@coeptech.ac.in	$2b$10$fzkoLV1aGreaOInPXLHZnunkpb0rX9rzyJllKNbqPDHDfN928405a	STUDENT	2026-09-23 12:14:14.93	2026-09-23 12:14:14.93
785e1074-041b-4908-af43-dc5438d718b7	sunilvj25.mech@coeptech.ac.in	$2b$10$PqGQtZzPCjLw.dtb9Fkm4OhqseXNjGSXAlZzLnMMyayvtzeIF/38e	STUDENT	2026-09-23 12:14:15.004	2026-09-23 12:14:15.004
209eba86-c711-46bc-97fd-69d525abd928	vinayaknk25.mech@coeptech.ac.in	$2b$10$dLGFi.6w45NhQNcBc3guweS21e6NJax.ZD4aYvDw5DHGmY8bgURIS	STUDENT	2026-09-23 12:14:15.076	2026-09-23 12:14:15.076
ec3a96e5-6d16-44a5-ad78-06956e0770a2	rajendranl25.mech@coeptech.ac.in	$2b$10$5FtlXZRr/0jSD.60a56uaubuLtz6kpr9i2x.GUg2xL.lX7mMIu6oC	STUDENT	2026-09-23 12:14:15.153	2026-09-23 12:14:15.153
d02c93f2-fce4-474b-8f7c-27accf3d8026	dutemn25.mech@coeptech.ac.in	$2b$10$LHdgUwMruqmyTSJaKTQdOe3lZcnOpkiEcmb5a3VIeE0ZhkOCjHDOe	STUDENT	2026-09-23 12:14:15.223	2026-09-23 12:14:15.223
d882cc6a-2c47-4a11-b720-2a8138253f23	marutipm25.mech@coeptech.ac.in	$2b$10$IXWO9wTN27aj8hDGgVvY3u2fjnKk7wlfial.9no8hlNGLa5FDV3bi	STUDENT	2026-09-23 12:14:15.293	2026-09-23 12:14:15.293
614cf9e3-e8ef-4e78-9504-caa1fd57a3bd	prashantvm25.mech@coeptech.ac.in	$2b$10$FNnQkDU9PFbLs5W8hxw8F.0M/VlzaHVi69Su3FTbHPETHV7fzqSe2	STUDENT	2026-09-23 12:14:15.366	2026-09-23 12:14:15.366
30a2b2da-b810-4dc0-a7ff-ca382b51e7db	pandyanu25.mech@coeptech.ac.in	$2b$10$T9OIpI4LqNozCJ8yQcjjkefloykqifCSsazPNuf9av/cBOGAbnj0W	STUDENT	2026-09-23 12:14:15.439	2026-09-23 12:14:15.439
3fae01f0-6b7d-4524-97a1-c7401f0c36bc	vishwakarmanr25.mech@coeptech.ac.in	$2b$10$gmcFEMJPKvySyqF/deDz7.KRYkcho3OMVf/36o89CZOvGVFYDaIAG	STUDENT	2026-09-23 12:14:15.531	2026-09-23 12:14:15.531
7294fe69-f36f-4f62-b0dd-d3ce4f3248ed	narendrakumarpn25.mech@coeptech.ac.in	$2b$10$XoKRZin/8ZRDBBF5pSg03OTdU6ek41nQNpy/Cn0csL6jZj3sSy/Uu	STUDENT	2026-09-23 12:14:15.686	2026-09-23 12:14:15.686
6337e7b3-b68b-4c24-813b-3959973ad327	harishno25.mech@coeptech.ac.in	$2b$10$BcGSuwI635IiRRsqtqqdnOxquI6tn4B0s9rA6mb9pBL2gWxKnm6v.	STUDENT	2026-09-23 12:14:15.84	2026-09-23 12:14:15.84
1d3fc3ec-df58-4b29-a2d4-044017a78fca	salkuteo25.mech@coeptech.ac.in	$2b$10$5ceZ8hqI7IcU6AfU4BYBF.bYyuB9j1JFXck5uSfXa2VgaUDn2SftC	STUDENT	2026-09-23 12:14:15.956	2026-09-23 12:14:15.956
6a5cbffe-e5af-4d66-9a22-b74b0f2fcc28	siddheshwarno25.mech@coeptech.ac.in	$2b$10$O2Lkiu3Isf3fC3S3tSSde.WDJl6dsXjbJIbdfEacYtuGu6.fGJqe6	STUDENT	2026-09-23 12:14:16.03	2026-09-23 12:14:16.03
e346b3bc-dd7d-4524-a46d-9d91a427b7a6	sangadeoj25.mech@coeptech.ac.in	$2b$10$pweGn9twTWd.79lHhp5PLODECIve6ZrR/lMEUnh9ig/RxYo/ZLUvG	STUDENT	2026-09-23 12:14:16.102	2026-09-23 12:14:16.102
9f73adf0-56ab-45bb-a689-d277c0afedb0	bobadepm25.mech@coeptech.ac.in	$2b$10$rFAyQuuxkiXDJzIPZfRuFOSQioRv1u8hPYcKQBh8bdJtWescOdKmm	STUDENT	2026-09-23 12:14:16.174	2026-09-23 12:14:16.174
3f18bc9b-7e44-443b-b002-73d0b87cb5e3	kamblepp25.mech@coeptech.ac.in	$2b$10$ycSCpexa2FlUrG3sdkcEMuiTUsWUU8d6Yj4ksFSXY73lvsXrI2HbS	STUDENT	2026-09-23 12:14:16.249	2026-09-23 12:14:16.249
b93b2c1a-b195-453b-ad00-3313d72de3a3	srinivasanp25.mech@coeptech.ac.in	$2b$10$3gyIIRAWWSKMSCBIht.ljeFblNai.2E3uXFpnpnVKeWNmTLdfz8CW	STUDENT	2026-09-23 12:14:16.322	2026-09-23 12:14:16.322
cffef0aa-b30b-4519-9a74-b1abfb28eef1	harishpp25.mech@coeptech.ac.in	$2b$10$xBzYAizInCD7VNGnnJIe.uRstsFTYVjKdfT3/Tqq37lPZAOWGBqOC	STUDENT	2026-09-23 12:14:16.393	2026-09-23 12:14:16.393
57907cc4-254b-49fa-99b1-e85186d1d4cf	dhondiramsp25.mech@coeptech.ac.in	$2b$10$D4KTRSKMsYZnuMB2JmriS.yExPH7r5Gld8fl9fLIZK0DnRkDvmrDi	STUDENT	2026-09-23 12:14:16.466	2026-09-23 12:14:16.466
ed631c46-0f55-4b91-884e-ef3c960b116c	rautpn25.mech@coeptech.ac.in	$2b$10$lQq8Uqua7VqMjyFlRA2SruLO40HdH6esgNhVLfb990Po3SAHoR3Wy	STUDENT	2026-09-23 12:14:16.538	2026-09-23 12:14:16.538
05d7f503-8a80-4c77-acc0-6e8019161cf8	vinayakpp25.mech@coeptech.ac.in	$2b$10$5zK9T6pOCHDpJiVmjWW8zu.jMNmGaCXNiByVk7YKK78zOJ8UEI/.W	STUDENT	2026-09-23 12:14:16.612	2026-09-23 12:14:16.612
7364e5b6-78d1-4263-bf3d-6b8145385408	shinderd25.mech@coeptech.ac.in	$2b$10$7KclY2AvXnPR7P/Nu3ViUu/xYC.ySZ7dkEi9q9Y7uRM8XPcyiD5QW	STUDENT	2026-09-23 12:14:16.686	2026-09-23 12:14:16.686
8ba064c1-cc3d-4d4c-b8a2-046897f0a9b1	bhupendrarr25.mech@coeptech.ac.in	$2b$10$Tc2OFtiTi4xltV61KlVvwOA8LEJDTvvwATpeMp6KAdCM9HzyLV.Yy	STUDENT	2026-09-23 12:14:16.755	2026-09-23 12:14:16.755
24615b5e-489b-4c8f-9653-c61d308d5d8f	loharrs25.mech@coeptech.ac.in	$2b$10$yEIEpXnTyPKpyVbQ.wj3uuZWMK7NdkxLOxd6YePDVR00r37SDfKH6	STUDENT	2026-09-23 12:14:16.829	2026-09-23 12:14:16.829
f97029de-af92-43ad-8c43-fe4bf127b61e	karnikra25.mech@coeptech.ac.in	$2b$10$7q1rzzaZa3BqZoJnkL/8UuqeprDdMt3IsEmLxN9oG/XvCaugH0N2m	STUDENT	2026-09-23 12:14:16.9	2026-09-23 12:14:16.9
c945e141-f0e1-4fec-acbf-a89097c97a76	patilrs25.mech@coeptech.ac.in	$2b$10$MuTRUVfhDoSG/Y7aRTq/5.47K9UAcXWQiSGoaEP6520CKtmFC2Y2y	STUDENT	2026-09-23 12:14:16.972	2026-09-23 12:14:16.972
54c25724-5b9f-495d-ad38-2090b03dd482	xavierr25.mech@coeptech.ac.in	$2b$10$LV0P.Lr9m14CDk0FL3GzMeMrPB.xpRO726EBwkjDlM82uuB1DLGm6	STUDENT	2026-09-23 12:14:17.048	2026-09-23 12:14:17.048
75c59272-272a-493c-823a-3c22c9c39a75	santoshhr25.mech@coeptech.ac.in	$2b$10$r5viQBQZBlTIJ0re67fj1O1c9brtxWtbog3KHJ.BOa5bFV9F1DPz6	STUDENT	2026-09-23 12:14:17.118	2026-09-23 12:14:17.118
a6ab17fd-80ea-4fa5-a7cd-b356e1093d79	santoshsr25.mech@coeptech.ac.in	$2b$10$.siFopx1GylWsfI2JXvt/.TVTKSbpWxAYBXzYN3eIybaxjfi0EBti	STUDENT	2026-09-23 12:14:17.191	2026-09-23 12:14:17.191
696a0421-898a-49dd-9ce5-6f4d6cf3c989	vedantsl25.mech@coeptech.ac.in	$2b$10$/6p/XWtxYNXRv4RalqjQdOFq3./6E.reQ.59mCIT6B4TKJJLaDsfy	STUDENT	2026-09-23 12:14:17.264	2026-09-23 12:14:17.264
3fdde046-dbe2-41dc-a481-54fa41e57cf1	sachinks25.mech@coeptech.ac.in	$2b$10$KgpbnBPJmtBgEPgweHz.xe64PxA6/.pjGgRWmCXcqu9xlYr7zAPka	STUDENT	2026-09-23 12:14:17.336	2026-09-23 12:14:17.336
a75fe257-20e8-4b54-8d80-0714628a1015	shirsatss25.mech@coeptech.ac.in	$2b$10$J/yPy4woQqCY/S7Or7vB2uCacYDta8jrs1ZH1fMB.H/kLXW0kzOV.	STUDENT	2026-09-23 12:14:17.406	2026-09-23 12:14:17.406
c3bea5c2-4b6d-4919-acc1-c1a7ccef32a9	vinayakss25.mech@coeptech.ac.in	$2b$10$D29ya2euybL6GJKR5LmVq.nh36XXOwubcVDVthlxzX1WD1TjFBZV6	STUDENT	2026-09-23 12:14:17.476	2026-09-23 12:14:17.476
68cafe9c-e6bf-44b4-b4bb-6c78a4921326	anilks25.mech@coeptech.ac.in	$2b$10$hKHVMrP32FmFOaQczvCQ7eJaD99KXZjCFaZSmh.K0E/MEtY/akQZm	STUDENT	2026-09-23 12:14:17.552	2026-09-23 12:14:17.552
94ef56f7-bd1f-406e-b556-1259f1ed3b9d	patilsp25.mech@coeptech.ac.in	$2b$10$OHlakMxSkGRznR6/gIcuX.kjBOQKLWgEQaklHckzj/qikr2OPyTUi	STUDENT	2026-09-23 12:14:17.625	2026-09-23 12:14:17.625
9b0119fa-c35f-4c36-b414-c878c3b32fc9	khajasabss25.mech@coeptech.ac.in	$2b$10$VKzJdLufn7wIti7M7p6D.ua7corU9gd8XETxqkJ6fCy4GW./CdC7q	STUDENT	2026-09-23 12:14:17.709	2026-09-23 12:14:17.709
461b3d64-e38b-4430-a446-7f3ac5cc4eb0	ahmedso25.mech@coeptech.ac.in	$2b$10$hqgV9cFLUgyJ9lk6/peJW.p.a6mXtAxW5yonVb43aiQDkyhgj1qsG	STUDENT	2026-09-23 12:14:17.785	2026-09-23 12:14:17.785
543abcea-c4cb-4720-a8d1-fc9befbb4d71	vijayvs25.mech@coeptech.ac.in	$2b$10$bRuH/h7cEwyUmXAndGJtFeg3Aui4telndCC/bx737dVOc/VA/67VK	STUDENT	2026-09-23 12:14:17.857	2026-09-23 12:14:17.857
368121e2-f120-469d-a12a-3fc4091432e6	motesv25.mech@coeptech.ac.in	$2b$10$3Gg/fZWw1OtK5u26jsCll.EDkkwUCe6ni8c7nWRH3qnDem9077zFa	STUDENT	2026-09-23 12:14:17.928	2026-09-23 12:14:17.928
0bbc8bc9-5a0e-4306-b61a-e8930c7b23a0	pednekarsr25.mech@coeptech.ac.in	$2b$10$9IBiQbawPSu5UDIFBhVTxOVa6YCdhDZv.mG78RI90ew3BdevcbHJy	STUDENT	2026-09-23 12:14:18	2026-09-23 12:14:18
eef91be1-d9cf-4a49-8c36-e3a94b53058b	thakursv25.mech@coeptech.ac.in	$2b$10$nZJkDlGZVU9xgma1Z1MS4uU8yNrwduAi0GlIPM3GumNdN9bnWXSxy	STUDENT	2026-09-23 12:14:18.071	2026-09-23 12:14:18.071
82da68db-41cf-4fd9-8dc1-75162c51cf5d	anilts25.mech@coeptech.ac.in	$2b$10$MD3sOUq5rcu31/Z1bJ17VuTJWOjNSjGh0cLnkYBMJLuJrwvdmWRha	STUDENT	2026-09-23 12:14:18.142	2026-09-23 12:14:18.142
5b7f392f-3b7f-4664-9336-177dffba811c	sawarkarss25.mech@coeptech.ac.in	$2b$10$/RMhW6E1H7Db56/GXgy9CuXzutQglOa.X2Qo4XoREkp4oxTtIK8rm	STUDENT	2026-09-23 12:14:18.213	2026-09-23 12:14:18.213
431e7567-cbc7-4cdd-8440-3c99bbaea332	pramodcs25.mech@coeptech.ac.in	$2b$10$T2VOQy8NJ7PK4MYCjHJInu9sw7KWzuW2raVRZdiuIMInHIs0pu52O	STUDENT	2026-09-23 12:14:18.285	2026-09-23 12:14:18.285
ba2fe963-4e09-4c20-b2d4-af3379eef9e1	pitkarsy25.mech@coeptech.ac.in	$2b$10$WzRqFsBv7p6kkHPXDhqM8OZWUKw.oPsskktF6wROUkzreKhORdVxm	STUDENT	2026-09-23 12:14:18.357	2026-09-23 12:14:18.357
20167d28-54f1-4e79-8ac2-6185d67f4488	uttamps25.mech@coeptech.ac.in	$2b$10$ywyG9b9UChgawEd9H8vzjes5lwkH7Ke.0.A6f1EfOq5al49Tx7wHu	STUDENT	2026-09-23 12:14:18.428	2026-09-23 12:14:18.428
4dc07a41-66e1-4051-a273-6fe6d88cc8fe	akalpitsv25.mech@coeptech.ac.in	$2b$10$m0SlAF5zreoWnZNWb/KsXeigmovod0vdjF/tRqSOyBG8eVHiiF9zW	STUDENT	2026-09-23 12:14:18.503	2026-09-23 12:14:18.503
ef1639a4-0936-4c14-9f64-91c7f259f004	joshisa25.mech@coeptech.ac.in	$2b$10$9Dd5vKe7otNF0IzsJGrnqe8leMzKdxLBfsnMWJ.L5oic6LjoVMTA.	STUDENT	2026-09-23 12:14:18.578	2026-09-23 12:14:18.578
8dd932b6-df56-42e9-9971-4e3f73f65553	nitinzs25.mech@coeptech.ac.in	$2b$10$bD/jJscSOP7LymqPU79VVu9CuPXpHm.SjmFQbTYGPgMStSUt7ad4m	STUDENT	2026-09-23 12:14:18.658	2026-09-23 12:14:18.658
724e3c7b-ae98-4153-8249-dbc57852ac5f	nenesh25.mech@coeptech.ac.in	$2b$10$I3jdM.VchDoaPy6HO5B3xu7zTUpCN.pAQRevOqu47DcRj2oaLbhzi	STUDENT	2026-09-23 12:14:18.729	2026-09-23 12:14:18.729
2a84c7f7-ff1f-444f-af1c-867467620607	wanisn25.mech@coeptech.ac.in	$2b$10$SR/uuM4MyTyhdHWLWyYWHu.w6/CcRNSI/il0OR.FzgmrlFYKIAgau	STUDENT	2026-09-23 12:14:18.799	2026-09-23 12:14:18.799
6d84b737-793c-448d-b136-2d1ad970a68b	bhorss25.mech@coeptech.ac.in	$2b$10$80ae5LqMktnF/1zToX1yz.BalgmP/2/4ERP2GDzTQ.C2MOUgAEz7y	STUDENT	2026-09-23 12:14:18.87	2026-09-23 12:14:18.87
b0906376-cd3b-4e63-8043-f4e759eff8e5	bharatps25.mech@coeptech.ac.in	$2b$10$wwxfFpULvBo7bE9zWWqsuOYZDZ5odKeyXb002r4ncoFsjmXrprBOm	STUDENT	2026-09-23 12:14:18.942	2026-09-23 12:14:18.942
ca558e15-5080-4147-82a0-a9dc81bba216	maulalitt25.mech@coeptech.ac.in	$2b$10$PVLIzMojU2Ng6GnG48c5DecsTRUxW9I.5d9HK.Y4gauQO64sk8C8y	STUDENT	2026-09-23 12:14:19.013	2026-09-23 12:14:19.013
a3b38a4f-266b-4a29-b5eb-2eaad5964728	jhauk25.mech@coeptech.ac.in	$2b$10$EhcG6KRLiQ8OlzrdqY7nsehOLFyTINVw1pz3nRc5Ikvttg5EqFCZS	STUDENT	2026-09-23 12:14:19.084	2026-09-23 12:14:19.084
c24b1f93-e920-48d4-b8af-463a7d069a4a	tariangu25.mech@coeptech.ac.in	$2b$10$1WCNG323nrkz0DgObVn1LeHLn9FvmtMXLRfzqfw13LHn42Ai0cr/C	STUDENT	2026-09-23 12:14:19.155	2026-09-23 12:14:19.155
48d524d0-2be2-460e-8818-aff9602fe6fa	gaikwadvs25.mech@coeptech.ac.in	$2b$10$S0sPO7/6MQMgrtgpZXPT1.sH49WCsC2dmAJ5oZEKFaUINU0HbBE1G	STUDENT	2026-09-23 12:14:19.226	2026-09-23 12:14:19.226
7772009c-6fee-4a9a-b994-1af7d13c6c14	bargevh25.mech@coeptech.ac.in	$2b$10$/6b9QA1wFgU8JQnx6igT4.Es9Wq4P.LF3YfpIPkyPa8885FN7.YVC	STUDENT	2026-09-23 12:14:19.31	2026-09-23 12:14:19.31
fe02a09a-1e6a-4220-95a3-8c25eae847a7	sampathmv25.mech@coeptech.ac.in	$2b$10$z00Fkw98mdmzaHgkbkeRVO6BGoNHbRFGtZqbcA4DkzAoePCeFmL12	STUDENT	2026-09-23 12:14:19.381	2026-09-23 12:14:19.381
1f3736b0-afe5-454e-b9a3-a1dbc2611064	shettyv25.mech@coeptech.ac.in	$2b$10$OiSp589ZR3IREMpIGPGWzeOjmxe6qzDFA51q6jPscJKDYrvCWlJYu	STUDENT	2026-09-23 12:14:19.454	2026-09-23 12:14:19.454
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
64a0f69a-df05-4601-bf3c-e26bc6980577	225abb5230a528c4598fd75c9828e5c48b7061987b767ccc57846c5dff0aaed8	2026-09-19 15:10:15.442357+05:30	20260720172826_add_mooc_industry_project_category	\N	\N	2026-09-19 15:10:15.390076+05:30	1
b4c1ddd7-3be0-4ffe-b365-6a2e322cf948	4eff58f273a97e3b47d556d2053eb87569d11bc06c40d5b3f01d4ea117a4add5	2026-03-04 16:32:47.99626+05:30	20251218091434_init_schema	\N	\N	2026-03-04 16:32:47.95841+05:30	1
e4bdc08b-c342-429f-b8bc-36f16354449f	c8083c3740033de710eb2a0524f6321974977807795029327837231bb5a878b0	2026-03-04 16:32:48.038569+05:30	20251222054415_add_awards_memberships	\N	\N	2026-03-04 16:32:48.023662+05:30	1
e9de3c3c-e318-456a-a78c-16d9255258e9	b6b92a5c42a611b4a303c161359d6c998ab431c4d4b752382371c25243312b8c	2026-03-04 16:32:48.047578+05:30	20251223125702_add_nba_fields	\N	\N	2026-03-04 16:32:48.045416+05:30	1
72001b1a-0e95-4358-8c3a-61181777de3a	5766c6d72dd1b555f0f7aa6dbaa8a48f5eb6e4ed4cca30a388f26855da79c2a9	2026-09-19 15:10:15.468284+05:30	20260720175238_add_student_management_foundation	\N	\N	2026-09-19 15:10:15.449064+05:30	1
32b0bd9a-0908-49bc-9822-5af018c3ed4f	081091e326043a12420f09b96ee41921674ba276497b8c55fbc809aa006daf89	2026-03-04 16:32:48.056356+05:30	20251224055034_add_nba_fields_v2	\N	\N	2026-03-04 16:32:48.054543+05:30	1
ee09a3e6-dd52-4e6c-b92f-91850c5af886	a747ce1ba7872613484ba65025e9aed75ced5a5147a7f0f7c9240ba7c2982772	2026-03-04 16:32:48.071714+05:30	20260201105703_add_all_personal_fields	\N	\N	2026-03-04 16:32:48.067577+05:30	1
9330ef1a-774e-45a1-ae05-0a44d267cb59	40762772080f7d721d6e88333ff8e212fbe0c63c2cc3d78574f772dd26dee6d6	2026-09-19 15:10:15.668278+05:30	20260722111523_add_examination_coe	\N	\N	2026-09-19 15:10:15.653566+05:30	1
44806003-01fc-46a7-924f-a8004e22bce1	aca6852f5b91424a44d9570a399f364452023e2ffaf202592f1b8e6fe7c205ec	2026-03-04 16:32:48.093196+05:30	20260210045724_init	\N	\N	2026-03-04 16:32:48.072407+05:30	1
796fe83f-942d-4fc9-ae14-ec0d37786c9e	cfa4356856e811be07b4356c187478d9fa840fef049322951306223d4db1b5ee	2026-09-19 15:10:15.506773+05:30	20260720190814_add_student_academic_tracking	\N	\N	2026-09-19 15:10:15.474829+05:30	1
8d6fd4a8-cf18-4035-ac20-60174b07b86a	ed2afbf93fda096aba010bec7c9bcb8a7e71146d899b36ce93aa36716c9c1535	\N	20260720112455_add_superadmin_role	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20260720112455_add_superadmin_role\n\nDatabase error code: 42710\n\nDatabase error:\nERROR: enum label "SUPERADMIN" already exists\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42710), message: "enum label \\"SUPERADMIN\\" already exists", detail: None, hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("pg_enum.c"), line: Some(351), routine: Some("AddEnumLabel") }\n\n   0: sql_schema_connector::apply_migration::apply_script\n           with migration_name="20260720112455_add_superadmin_role"\n             at schema-engine\\connectors\\sql-schema-connector\\src\\apply_migration.rs:106\n   1: schema_core::commands::apply_migrations::Applying migration\n           with migration_name="20260720112455_add_superadmin_role"\n             at schema-engine\\core\\src\\commands\\apply_migrations.rs:91\n   2: schema_core::state::ApplyMigrations\n             at schema-engine\\core\\src\\state.rs:201	2026-09-19 15:10:03.116809+05:30	2026-09-19 15:09:34.912404+05:30	0
39faba07-78ee-420a-83dc-4f1ae4f7b3fb	ed2afbf93fda096aba010bec7c9bcb8a7e71146d899b36ce93aa36716c9c1535	2026-09-19 15:10:03.11894+05:30	20260720112455_add_superadmin_role		\N	2026-09-19 15:10:03.11894+05:30	0
77b42acc-acf6-4d23-a4fb-08012b2eaf2a	aedd6919f74a492870bae24fb25022108c0c5b5e8237fd40f991401bf483dfd0	2026-09-19 15:10:15.38264+05:30	20260720120353_add_hod_flag	\N	\N	2026-09-19 15:10:15.334912+05:30	1
52520707-7736-4308-9935-6f163c123b81	613bec4bb8b558df73b4f8f5ebc3fef9468efb688343c66fa98a382a35cb921e	2026-09-19 15:10:15.856591+05:30	20260802043829_add_placement_management	\N	\N	2026-09-19 15:10:15.840081+05:30	1
5efdfb44-c573-4a75-a634-52d74f17c34a	3f020add9bc17b50b77014336b1081aa8300cf6e22e16906418ab844272bfcd0	2026-09-19 15:10:15.540368+05:30	20260721080257_add_portfolios_labs_class_advisors	\N	\N	2026-09-19 15:10:15.512875+05:30	1
0c17ab64-fd39-4ec8-ae5a-6eb6743afbb6	6b3596c52db3e997e2e81f541db4061d8918ad644f9e4a6779cb80e41f62856c	2026-09-19 15:10:15.695843+05:30	20260722162256_add_admission_management	\N	\N	2026-09-19 15:10:15.676028+05:30	1
3ff7457c-311b-43ca-8c5b-634b745225e9	74a44745a1fbf50ee4829f52dcd2ed941c0ca7452d81f672d13d8f4c42113a3d	2026-09-19 15:10:15.591631+05:30	20260721132921_add_copo_attainment	\N	\N	2026-09-19 15:10:15.548267+05:30	1
fb97d128-b86a-45db-9942-8586ed04e565	920ca52a3a566a7131437af735ca5667b498398d034187b14fffbdc4c38f28e7	2026-09-19 15:10:15.608911+05:30	20260721151046_add_po_surveys	\N	\N	2026-09-19 15:10:15.597212+05:30	1
58a134ee-a57d-47aa-9cff-8459a3b6f702	b6d86a661f1dc998fa26455256f6adc10c36d6549a57d0ccfb83d85a35c733b2	2026-09-19 15:10:15.616368+05:30	20260722095452_add_course_division	\N	\N	2026-09-19 15:10:15.614774+05:30	1
e48e2a80-81d9-4106-ad3f-52f4ac87e0ad	f66610a8f164b614906035a28314443bb457a04074256b44dae35d88b5614174	2026-09-19 15:10:15.741821+05:30	20260723031020_add_fees_finance	\N	\N	2026-09-19 15:10:15.703686+05:30	1
ba1fcf36-6846-4af3-ba8e-f1f3ea6a9f8e	6fcecb357acfa89ad31e874a8365566d4e8787a9a28978e0014d3edc3ed79e8b	2026-09-19 15:10:15.647129+05:30	20260722110938_add_teaching_learning_management	\N	\N	2026-09-19 15:10:15.622897+05:30	1
2b3f658d-cc91-46ad-a896-856e1d3150c2	dc9d9d1b001e5bb54724257eff1e06c4ba7d083abdd6a33da8bc766b6f2094f5	2026-09-19 15:10:15.941645+05:30	20260802090212_add_infrastructure_laboratories	\N	\N	2026-09-19 15:10:15.923256+05:30	1
4dd02bcc-a453-4972-a159-c3b4128d6bd7	10e336ddb6c915b8fce58bf40fa38d273ac68fcfa8d7c981fc013181980e13b1	2026-09-19 15:10:15.797666+05:30	20260723054006_add_library_management	\N	\N	2026-09-19 15:10:15.751118+05:30	1
5ee0f63c-e73d-41b3-93a7-e37922be4224	6b4356076beacfa107925984fb6d949bbc7e7769f62feba4a05ddf3fb44218a8	2026-09-19 15:10:15.880814+05:30	20260802045251_add_hr_payroll_management	\N	\N	2026-09-19 15:10:15.864541+05:30	1
104c035b-b2f5-4992-98dd-6b752159ed47	dbe03ab3f1797f59de516ca78e024d8f2f70edc005880ccffb2991a6cd783bbe	2026-09-19 15:10:15.833133+05:30	20260802041642_add_hostel_management	\N	\N	2026-09-19 15:10:15.805913+05:30	1
8c2176d7-0425-4448-bf5d-3522b6f80818	6f4d16591e6ad9129640df1a3d10cea0c7fc023711cd348982f1de6d66fef2b4	2026-09-19 15:10:15.915832+05:30	20260802051143_add_purchase_store_management	\N	\N	2026-09-19 15:10:15.887654+05:30	1
7c27a619-6f0d-4e04-afb1-6b28c83d8562	fb2646ea7aba15be35de4f9df6b6e5cbd8165b58b51730031347ab0775a940c2	2026-09-19 15:10:15.981518+05:30	20260802095350_add_accreditation	\N	\N	2026-09-19 15:10:15.965387+05:30	1
cc00dad2-ce0f-46ae-aa42-7714f5786db7	debd6addc7f82c1a6e6cdd96cc7d2d0ab6686158d537e933a1636d65e62de300	2026-09-19 15:10:15.95794+05:30	20260802092337_add_research_innovation	\N	\N	2026-09-19 15:10:15.947726+05:30	1
01c62a36-9a7c-4c93-909c-a2c749d0e345	54622b0d660d42fcb553f4bfaf0137c706a4605f3dfd092a32b9f99c4ece5505	2026-09-19 15:10:15.999945+05:30	20260802110254_add_alumni_employer_portal	\N	\N	2026-09-19 15:10:15.989206+05:30	1
877bb5da-fd47-45e6-be12-6884ba93df61	cfdd3a1bce8d4b62b8fd9d88de471204eb3e748bb0701af62654d1c1f6475022	2026-09-19 15:10:16.009312+05:30	20260802144547_add_department_dean_roles	\N	\N	2026-09-19 15:10:16.007546+05:30	1
f20ffcce-0619-496b-9a6e-7755d2efa536	495596cdab59154fb9a0628caebc75515795f0cca6537d479fd2e688664ad97f	2026-09-19 15:10:16.325637+05:30	20260802154034_add_search_and_scoping_indexes	\N	\N	2026-09-19 15:10:16.016064+05:30	1
9f35bd0d-93dc-4fff-ab29-af61d5c17723	ed68b01a09107ace881698428448a0d7b9ec1f603eecd095d2e05e8865561aab	2026-09-19 15:10:16.513539+05:30	20260809070044_scope_down_and_add_fpms	\N	\N	2026-09-19 15:10:16.326321+05:30	1
5e6ec7b0-8479-4073-8f58-f1e13bff9d5f	db13b1789262ea921fbbf1b84568dc6dc4e8ddab5bcca2d77ffd4bbd0770057f	2026-09-19 15:10:16.521789+05:30	20260818214909_add_librarian_infra_staff_roles	\N	\N	2026-09-19 15:10:16.520372+05:30	1
d4065263-2bcf-4f1a-87ec-a6a69076e9a9	bed3582e2ead66849ddccc0f384d5cbe8a5e82f0d22a2a59e3bbe733f77e9bcb	2026-09-19 15:10:16.563327+05:30	20260818215216_revive_infrastructure_module	\N	\N	2026-09-19 15:10:16.530134+05:30	1
bcb2977f-f531-4478-b74d-74c46e2c83cf	567c36f906a6b2b1458acfb111ba16903430146d50ca6bbd5e6acb9338c03fe1	2026-09-19 15:10:16.594898+05:30	20260818215545_add_curriculum_design	\N	\N	2026-09-19 15:10:16.570569+05:30	1
24ccf300-9c5e-4918-9238-1a9dca8e6581	c04b80d4465ff9489f1fe719be06af0145a6dda624eef3dfd287aa91521394b2	2026-09-19 15:10:16.603379+05:30	20260818220058_add_department_profile_capacity	\N	\N	2026-09-19 15:10:16.600736+05:30	1
be2e3115-3852-41dc-9fe9-6034e1323e6e	2b09179b432c62a57c7eba163f486a864fac49743af67311284713b8a1e1a0e2	2026-09-19 15:10:16.635341+05:30	20260824220753_add_student_grievance	\N	\N	2026-09-19 15:10:16.612193+05:30	1
\.


--
-- Name: AcademicAudit AcademicAudit_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AcademicAudit"
    ADD CONSTRAINT "AcademicAudit_pkey" PRIMARY KEY (id);


--
-- Name: AdmissionApplication AdmissionApplication_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AdmissionApplication"
    ADD CONSTRAINT "AdmissionApplication_pkey" PRIMARY KEY (id);


--
-- Name: ApplicationDocument ApplicationDocument_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ApplicationDocument"
    ADD CONSTRAINT "ApplicationDocument_pkey" PRIMARY KEY (id);


--
-- Name: AttendanceRecord AttendanceRecord_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AttendanceRecord"
    ADD CONSTRAINT "AttendanceRecord_pkey" PRIMARY KEY (id);


--
-- Name: Award Award_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Award"
    ADD CONSTRAINT "Award_pkey" PRIMARY KEY (id);


--
-- Name: BookIssue BookIssue_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BookIssue"
    ADD CONSTRAINT "BookIssue_pkey" PRIMARY KEY (id);


--
-- Name: Book Book_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Book"
    ADD CONSTRAINT "Book_pkey" PRIMARY KEY (id);


--
-- Name: COPOMapping COPOMapping_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."COPOMapping"
    ADD CONSTRAINT "COPOMapping_pkey" PRIMARY KEY (id);


--
-- Name: ClassAdvisor ClassAdvisor_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ClassAdvisor"
    ADD CONSTRAINT "ClassAdvisor_pkey" PRIMARY KEY (id);


--
-- Name: CoExitFeedback CoExitFeedback_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CoExitFeedback"
    ADD CONSTRAINT "CoExitFeedback_pkey" PRIMARY KEY (id);


--
-- Name: CourseActivity CourseActivity_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseActivity"
    ADD CONSTRAINT "CourseActivity_pkey" PRIMARY KEY (id);


--
-- Name: CourseEnrollment CourseEnrollment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseEnrollment"
    ADD CONSTRAINT "CourseEnrollment_pkey" PRIMARY KEY (id);


--
-- Name: CourseMaterial CourseMaterial_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseMaterial"
    ADD CONSTRAINT "CourseMaterial_pkey" PRIMARY KEY (id);


--
-- Name: CourseOutcome CourseOutcome_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseOutcome"
    ADD CONSTRAINT "CourseOutcome_pkey" PRIMARY KEY (id);


--
-- Name: Course Course_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Course"
    ADD CONSTRAINT "Course_pkey" PRIMARY KEY (id);


--
-- Name: CurriculumCourseEntry CurriculumCourseEntry_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CurriculumCourseEntry"
    ADD CONSTRAINT "CurriculumCourseEntry_pkey" PRIMARY KEY (id);


--
-- Name: CurriculumPlan CurriculumPlan_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CurriculumPlan"
    ADD CONSTRAINT "CurriculumPlan_pkey" PRIMARY KEY (id);


--
-- Name: DepartmentProfile DepartmentProfile_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."DepartmentProfile"
    ADD CONSTRAINT "DepartmentProfile_pkey" PRIMARY KEY (id);


--
-- Name: Event Event_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Event"
    ADD CONSTRAINT "Event_pkey" PRIMARY KEY (id);


--
-- Name: ExamQuestion ExamQuestion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExamQuestion"
    ADD CONSTRAINT "ExamQuestion_pkey" PRIMARY KEY (id);


--
-- Name: ExamSeatAllocation ExamSeatAllocation_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExamSeatAllocation"
    ADD CONSTRAINT "ExamSeatAllocation_pkey" PRIMARY KEY (id);


--
-- Name: Exam Exam_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Exam"
    ADD CONSTRAINT "Exam_pkey" PRIMARY KEY (id);


--
-- Name: Experience Experience_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Experience"
    ADD CONSTRAINT "Experience_pkey" PRIMARY KEY (id);


--
-- Name: ExtracurricularActivity ExtracurricularActivity_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExtracurricularActivity"
    ADD CONSTRAINT "ExtracurricularActivity_pkey" PRIMARY KEY (id);


--
-- Name: FacultyProfile FacultyProfile_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FacultyProfile"
    ADD CONSTRAINT "FacultyProfile_pkey" PRIMARY KEY (id);


--
-- Name: FeePayment FeePayment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FeePayment"
    ADD CONSTRAINT "FeePayment_pkey" PRIMARY KEY (id);


--
-- Name: FeeStructure FeeStructure_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FeeStructure"
    ADD CONSTRAINT "FeeStructure_pkey" PRIMARY KEY (id);


--
-- Name: FpmsAppraisal FpmsAppraisal_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsAppraisal"
    ADD CONSTRAINT "FpmsAppraisal_pkey" PRIMARY KEY (id);


--
-- Name: FpmsCycle FpmsCycle_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsCycle"
    ADD CONSTRAINT "FpmsCycle_pkey" PRIMARY KEY (id);


--
-- Name: FpmsGrievance FpmsGrievance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsGrievance"
    ADD CONSTRAINT "FpmsGrievance_pkey" PRIMARY KEY (id);


--
-- Name: FpmsKpiScore FpmsKpiScore_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsKpiScore"
    ADD CONSTRAINT "FpmsKpiScore_pkey" PRIMARY KEY (id);


--
-- Name: FpmsQualitativeScore FpmsQualitativeScore_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsQualitativeScore"
    ADD CONSTRAINT "FpmsQualitativeScore_pkey" PRIMARY KEY (id);


--
-- Name: GrievanceNotification GrievanceNotification_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."GrievanceNotification"
    ADD CONSTRAINT "GrievanceNotification_pkey" PRIMARY KEY (id);


--
-- Name: IndustryCollaboration IndustryCollaboration_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."IndustryCollaboration"
    ADD CONSTRAINT "IndustryCollaboration_pkey" PRIMARY KEY (id);


--
-- Name: InfrastructureAsset InfrastructureAsset_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."InfrastructureAsset"
    ADD CONSTRAINT "InfrastructureAsset_pkey" PRIMARY KEY (id);


--
-- Name: LabAssignment LabAssignment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabAssignment"
    ADD CONSTRAINT "LabAssignment_pkey" PRIMARY KEY (id);


--
-- Name: LabEquipment LabEquipment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabEquipment"
    ADD CONSTRAINT "LabEquipment_pkey" PRIMARY KEY (id);


--
-- Name: Laboratory Laboratory_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Laboratory"
    ADD CONSTRAINT "Laboratory_pkey" PRIMARY KEY (id);


--
-- Name: LessonPlanEntry LessonPlanEntry_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LessonPlanEntry"
    ADD CONSTRAINT "LessonPlanEntry_pkey" PRIMARY KEY (id);


--
-- Name: MaintenanceRequest MaintenanceRequest_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MaintenanceRequest"
    ADD CONSTRAINT "MaintenanceRequest_pkey" PRIMARY KEY (id);


--
-- Name: Membership Membership_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Membership"
    ADD CONSTRAINT "Membership_pkey" PRIMARY KEY (id);


--
-- Name: MoocRecord MoocRecord_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MoocRecord"
    ADD CONSTRAINT "MoocRecord_pkey" PRIMARY KEY (id);


--
-- Name: Patent Patent_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Patent"
    ADD CONSTRAINT "Patent_pkey" PRIMARY KEY (id);


--
-- Name: PoSurveyConfig PoSurveyConfig_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PoSurveyConfig"
    ADD CONSTRAINT "PoSurveyConfig_pkey" PRIMARY KEY (id);


--
-- Name: PoSurveyResponse PoSurveyResponse_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PoSurveyResponse"
    ADD CONSTRAINT "PoSurveyResponse_pkey" PRIMARY KEY (id);


--
-- Name: PortfolioAssignment PortfolioAssignment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PortfolioAssignment"
    ADD CONSTRAINT "PortfolioAssignment_pkey" PRIMARY KEY (id);


--
-- Name: Portfolio Portfolio_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Portfolio"
    ADD CONSTRAINT "Portfolio_pkey" PRIMARY KEY (id);


--
-- Name: ProgramEducationalObjective ProgramEducationalObjective_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProgramEducationalObjective"
    ADD CONSTRAINT "ProgramEducationalObjective_pkey" PRIMARY KEY (id);


--
-- Name: ProgramOutcome ProgramOutcome_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProgramOutcome"
    ADD CONSTRAINT "ProgramOutcome_pkey" PRIMARY KEY (id);


--
-- Name: Project Project_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_pkey" PRIMARY KEY (id);


--
-- Name: Publication Publication_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Publication"
    ADD CONSTRAINT "Publication_pkey" PRIMARY KEY (id);


--
-- Name: Qualification Qualification_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Qualification"
    ADD CONSTRAINT "Qualification_pkey" PRIMARY KEY (id);


--
-- Name: QuestionBankItem QuestionBankItem_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."QuestionBankItem"
    ADD CONSTRAINT "QuestionBankItem_pkey" PRIMARY KEY (id);


--
-- Name: RevaluationRequest RevaluationRequest_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."RevaluationRequest"
    ADD CONSTRAINT "RevaluationRequest_pkey" PRIMARY KEY (id);


--
-- Name: SeatMatrix SeatMatrix_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SeatMatrix"
    ADD CONSTRAINT "SeatMatrix_pkey" PRIMARY KEY (id);


--
-- Name: SemesterResult SemesterResult_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SemesterResult"
    ADD CONSTRAINT "SemesterResult_pkey" PRIMARY KEY (id);


--
-- Name: StudentGrievance StudentGrievance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentGrievance"
    ADD CONSTRAINT "StudentGrievance_pkey" PRIMARY KEY (id);


--
-- Name: StudentInnovation StudentInnovation_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentInnovation"
    ADD CONSTRAINT "StudentInnovation_pkey" PRIMARY KEY (id);


--
-- Name: StudentMark StudentMark_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentMark"
    ADD CONSTRAINT "StudentMark_pkey" PRIMARY KEY (id);


--
-- Name: StudentProfile StudentProfile_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentProfile"
    ADD CONSTRAINT "StudentProfile_pkey" PRIMARY KEY (id);


--
-- Name: SyllabusUnit SyllabusUnit_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SyllabusUnit"
    ADD CONSTRAINT "SyllabusUnit_pkey" PRIMARY KEY (id);


--
-- Name: ThesisSupervision ThesisSupervision_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ThesisSupervision"
    ADD CONSTRAINT "ThesisSupervision_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: AcademicAudit_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AcademicAudit_department_idx" ON public."AcademicAudit" USING btree (department);


--
-- Name: AcademicAudit_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AcademicAudit_status_idx" ON public."AcademicAudit" USING btree (status);


--
-- Name: AdmissionApplication_admissionYear_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AdmissionApplication_admissionYear_idx" ON public."AdmissionApplication" USING btree ("admissionYear");


--
-- Name: AdmissionApplication_applicationNo_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "AdmissionApplication_applicationNo_key" ON public."AdmissionApplication" USING btree ("applicationNo");


--
-- Name: AdmissionApplication_confirmedStudentId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "AdmissionApplication_confirmedStudentId_key" ON public."AdmissionApplication" USING btree ("confirmedStudentId");


--
-- Name: AdmissionApplication_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AdmissionApplication_department_idx" ON public."AdmissionApplication" USING btree (department);


--
-- Name: AdmissionApplication_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AdmissionApplication_status_idx" ON public."AdmissionApplication" USING btree (status);


--
-- Name: ApplicationDocument_applicationId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ApplicationDocument_applicationId_idx" ON public."ApplicationDocument" USING btree ("applicationId");


--
-- Name: AttendanceRecord_studentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AttendanceRecord_studentId_idx" ON public."AttendanceRecord" USING btree ("studentId");


--
-- Name: Award_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Award_facultyId_idx" ON public."Award" USING btree ("facultyId");


--
-- Name: BookIssue_bookId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "BookIssue_bookId_idx" ON public."BookIssue" USING btree ("bookId");


--
-- Name: BookIssue_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "BookIssue_facultyId_idx" ON public."BookIssue" USING btree ("facultyId");


--
-- Name: BookIssue_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "BookIssue_status_idx" ON public."BookIssue" USING btree (status);


--
-- Name: BookIssue_studentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "BookIssue_studentId_idx" ON public."BookIssue" USING btree ("studentId");


--
-- Name: Book_author_trgm_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Book_author_trgm_idx" ON public."Book" USING gin (author public.gin_trgm_ops);


--
-- Name: Book_title_trgm_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Book_title_trgm_idx" ON public."Book" USING gin (title public.gin_trgm_ops);


--
-- Name: COPOMapping_courseOutcomeId_poId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "COPOMapping_courseOutcomeId_poId_key" ON public."COPOMapping" USING btree ("courseOutcomeId", "poId");


--
-- Name: COPOMapping_poId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "COPOMapping_poId_idx" ON public."COPOMapping" USING btree ("poId");


--
-- Name: ClassAdvisor_academicYear_className_division_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "ClassAdvisor_academicYear_className_division_key" ON public."ClassAdvisor" USING btree ("academicYear", "className", division);


--
-- Name: ClassAdvisor_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ClassAdvisor_department_idx" ON public."ClassAdvisor" USING btree (department);


--
-- Name: ClassAdvisor_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ClassAdvisor_facultyId_idx" ON public."ClassAdvisor" USING btree ("facultyId");


--
-- Name: CoExitFeedback_courseOutcomeId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "CoExitFeedback_courseOutcomeId_idx" ON public."CoExitFeedback" USING btree ("courseOutcomeId");


--
-- Name: CoExitFeedback_studentId_courseOutcomeId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "CoExitFeedback_studentId_courseOutcomeId_key" ON public."CoExitFeedback" USING btree ("studentId", "courseOutcomeId");


--
-- Name: CourseActivity_courseId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "CourseActivity_courseId_idx" ON public."CourseActivity" USING btree ("courseId");


--
-- Name: CourseEnrollment_courseId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "CourseEnrollment_courseId_idx" ON public."CourseEnrollment" USING btree ("courseId");


--
-- Name: CourseEnrollment_studentId_courseId_academicYear_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "CourseEnrollment_studentId_courseId_academicYear_key" ON public."CourseEnrollment" USING btree ("studentId", "courseId", "academicYear");


--
-- Name: CourseMaterial_courseId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "CourseMaterial_courseId_idx" ON public."CourseMaterial" USING btree ("courseId");


--
-- Name: CourseOutcome_courseId_coNumber_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "CourseOutcome_courseId_coNumber_key" ON public."CourseOutcome" USING btree ("courseId", "coNumber");


--
-- Name: Course_courseCode_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Course_courseCode_key" ON public."Course" USING btree ("courseCode");


--
-- Name: Course_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Course_department_idx" ON public."Course" USING btree (department);


--
-- Name: Course_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Course_facultyId_idx" ON public."Course" USING btree ("facultyId");


--
-- Name: CurriculumCourseEntry_planId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "CurriculumCourseEntry_planId_idx" ON public."CurriculumCourseEntry" USING btree ("planId");


--
-- Name: CurriculumCourseEntry_semester_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "CurriculumCourseEntry_semester_idx" ON public."CurriculumCourseEntry" USING btree (semester);


--
-- Name: CurriculumPlan_department_academicYear_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "CurriculumPlan_department_academicYear_key" ON public."CurriculumPlan" USING btree (department, "academicYear");


--
-- Name: CurriculumPlan_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "CurriculumPlan_department_idx" ON public."CurriculumPlan" USING btree (department);


--
-- Name: DepartmentProfile_department_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "DepartmentProfile_department_key" ON public."DepartmentProfile" USING btree (department);


--
-- Name: Event_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Event_facultyId_idx" ON public."Event" USING btree ("facultyId");


--
-- Name: ExamQuestion_courseOutcomeId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ExamQuestion_courseOutcomeId_idx" ON public."ExamQuestion" USING btree ("courseOutcomeId");


--
-- Name: ExamQuestion_examId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ExamQuestion_examId_idx" ON public."ExamQuestion" USING btree ("examId");


--
-- Name: ExamSeatAllocation_studentId_academicYear_semester_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "ExamSeatAllocation_studentId_academicYear_semester_key" ON public."ExamSeatAllocation" USING btree ("studentId", "academicYear", semester);


--
-- Name: Exam_courseId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Exam_courseId_idx" ON public."Exam" USING btree ("courseId");


--
-- Name: Exam_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Exam_status_idx" ON public."Exam" USING btree (status);


--
-- Name: Experience_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Experience_facultyId_idx" ON public."Experience" USING btree ("facultyId");


--
-- Name: ExtracurricularActivity_studentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ExtracurricularActivity_studentId_idx" ON public."ExtracurricularActivity" USING btree ("studentId");


--
-- Name: FacultyProfile_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FacultyProfile_department_idx" ON public."FacultyProfile" USING btree (department);


--
-- Name: FacultyProfile_empId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FacultyProfile_empId_key" ON public."FacultyProfile" USING btree ("empId");


--
-- Name: FacultyProfile_empId_trgm_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FacultyProfile_empId_trgm_idx" ON public."FacultyProfile" USING gin ("empId" public.gin_trgm_ops);


--
-- Name: FacultyProfile_name_trgm_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FacultyProfile_name_trgm_idx" ON public."FacultyProfile" USING gin (((("firstName" || ' '::text) || "lastName")) public.gin_trgm_ops);


--
-- Name: FacultyProfile_userId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FacultyProfile_userId_key" ON public."FacultyProfile" USING btree ("userId");


--
-- Name: FeePayment_academicYear_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FeePayment_academicYear_idx" ON public."FeePayment" USING btree ("academicYear");


--
-- Name: FeePayment_receiptNo_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FeePayment_receiptNo_key" ON public."FeePayment" USING btree ("receiptNo");


--
-- Name: FeePayment_studentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FeePayment_studentId_idx" ON public."FeePayment" USING btree ("studentId");


--
-- Name: FeeStructure_department_program_academicYear_semester_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FeeStructure_department_program_academicYear_semester_key" ON public."FeeStructure" USING btree (department, program, "academicYear", semester);


--
-- Name: FpmsAppraisal_cycleId_facultyId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FpmsAppraisal_cycleId_facultyId_key" ON public."FpmsAppraisal" USING btree ("cycleId", "facultyId");


--
-- Name: FpmsAppraisal_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FpmsAppraisal_facultyId_idx" ON public."FpmsAppraisal" USING btree ("facultyId");


--
-- Name: FpmsAppraisal_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FpmsAppraisal_status_idx" ON public."FpmsAppraisal" USING btree (status);


--
-- Name: FpmsCycle_appraisalPeriod_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FpmsCycle_appraisalPeriod_key" ON public."FpmsCycle" USING btree ("appraisalPeriod");


--
-- Name: FpmsGrievance_appraisalId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FpmsGrievance_appraisalId_idx" ON public."FpmsGrievance" USING btree ("appraisalId");


--
-- Name: FpmsGrievance_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FpmsGrievance_status_idx" ON public."FpmsGrievance" USING btree (status);


--
-- Name: FpmsKpiScore_appraisalId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FpmsKpiScore_appraisalId_idx" ON public."FpmsKpiScore" USING btree ("appraisalId");


--
-- Name: FpmsKpiScore_appraisalId_kpiId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FpmsKpiScore_appraisalId_kpiId_key" ON public."FpmsKpiScore" USING btree ("appraisalId", "kpiId");


--
-- Name: FpmsQualitativeScore_appraisalId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FpmsQualitativeScore_appraisalId_idx" ON public."FpmsQualitativeScore" USING btree ("appraisalId");


--
-- Name: FpmsQualitativeScore_appraisalId_parameterId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FpmsQualitativeScore_appraisalId_parameterId_key" ON public."FpmsQualitativeScore" USING btree ("appraisalId", "parameterId");


--
-- Name: GrievanceNotification_grievanceId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "GrievanceNotification_grievanceId_idx" ON public."GrievanceNotification" USING btree ("grievanceId");


--
-- Name: IndustryCollaboration_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IndustryCollaboration_facultyId_idx" ON public."IndustryCollaboration" USING btree ("facultyId");


--
-- Name: InfrastructureAsset_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "InfrastructureAsset_department_idx" ON public."InfrastructureAsset" USING btree (department);


--
-- Name: InfrastructureAsset_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "InfrastructureAsset_status_idx" ON public."InfrastructureAsset" USING btree (status);


--
-- Name: LabAssignment_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "LabAssignment_facultyId_idx" ON public."LabAssignment" USING btree ("facultyId");


--
-- Name: LabAssignment_labId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "LabAssignment_labId_idx" ON public."LabAssignment" USING btree ("labId");


--
-- Name: LabEquipment_labId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "LabEquipment_labId_idx" ON public."LabEquipment" USING btree ("labId");


--
-- Name: LabEquipment_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "LabEquipment_status_idx" ON public."LabEquipment" USING btree (status);


--
-- Name: Laboratory_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Laboratory_department_idx" ON public."Laboratory" USING btree (department);


--
-- Name: LessonPlanEntry_courseId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "LessonPlanEntry_courseId_idx" ON public."LessonPlanEntry" USING btree ("courseId");


--
-- Name: MaintenanceRequest_equipmentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "MaintenanceRequest_equipmentId_idx" ON public."MaintenanceRequest" USING btree ("equipmentId");


--
-- Name: MaintenanceRequest_reportedById_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "MaintenanceRequest_reportedById_idx" ON public."MaintenanceRequest" USING btree ("reportedById");


--
-- Name: MaintenanceRequest_reportedByStudentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "MaintenanceRequest_reportedByStudentId_idx" ON public."MaintenanceRequest" USING btree ("reportedByStudentId");


--
-- Name: MaintenanceRequest_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "MaintenanceRequest_status_idx" ON public."MaintenanceRequest" USING btree (status);


--
-- Name: Membership_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Membership_facultyId_idx" ON public."Membership" USING btree ("facultyId");


--
-- Name: MoocRecord_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "MoocRecord_facultyId_idx" ON public."MoocRecord" USING btree ("facultyId");


--
-- Name: Patent_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Patent_facultyId_idx" ON public."Patent" USING btree ("facultyId");


--
-- Name: PoSurveyConfig_department_academicYear_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "PoSurveyConfig_department_academicYear_key" ON public."PoSurveyConfig" USING btree (department, "academicYear");


--
-- Name: PoSurveyResponse_department_academicYear_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "PoSurveyResponse_department_academicYear_idx" ON public."PoSurveyResponse" USING btree (department, "academicYear");


--
-- Name: PortfolioAssignment_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "PortfolioAssignment_facultyId_idx" ON public."PortfolioAssignment" USING btree ("facultyId");


--
-- Name: PortfolioAssignment_portfolioId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "PortfolioAssignment_portfolioId_idx" ON public."PortfolioAssignment" USING btree ("portfolioId");


--
-- Name: Portfolio_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Portfolio_department_idx" ON public."Portfolio" USING btree (department);


--
-- Name: ProgramEducationalObjective_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ProgramEducationalObjective_department_idx" ON public."ProgramEducationalObjective" USING btree (department);


--
-- Name: ProgramEducationalObjective_peoId_department_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "ProgramEducationalObjective_peoId_department_key" ON public."ProgramEducationalObjective" USING btree ("peoId", department);


--
-- Name: ProgramOutcome_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ProgramOutcome_department_idx" ON public."ProgramOutcome" USING btree (department);


--
-- Name: ProgramOutcome_poId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "ProgramOutcome_poId_key" ON public."ProgramOutcome" USING btree ("poId");


--
-- Name: Project_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Project_facultyId_idx" ON public."Project" USING btree ("facultyId");


--
-- Name: Publication_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Publication_facultyId_idx" ON public."Publication" USING btree ("facultyId");


--
-- Name: Qualification_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Qualification_facultyId_idx" ON public."Qualification" USING btree ("facultyId");


--
-- Name: QuestionBankItem_courseId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "QuestionBankItem_courseId_idx" ON public."QuestionBankItem" USING btree ("courseId");


--
-- Name: RevaluationRequest_courseId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "RevaluationRequest_courseId_idx" ON public."RevaluationRequest" USING btree ("courseId");


--
-- Name: RevaluationRequest_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "RevaluationRequest_status_idx" ON public."RevaluationRequest" USING btree (status);


--
-- Name: RevaluationRequest_studentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "RevaluationRequest_studentId_idx" ON public."RevaluationRequest" USING btree ("studentId");


--
-- Name: SeatMatrix_department_academicYear_program_category_quota_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "SeatMatrix_department_academicYear_program_category_quota_key" ON public."SeatMatrix" USING btree (department, "academicYear", program, category, quota);


--
-- Name: SemesterResult_studentId_semester_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "SemesterResult_studentId_semester_key" ON public."SemesterResult" USING btree ("studentId", semester);


--
-- Name: StudentGrievance_category_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentGrievance_category_idx" ON public."StudentGrievance" USING btree (category);


--
-- Name: StudentGrievance_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentGrievance_status_idx" ON public."StudentGrievance" USING btree (status);


--
-- Name: StudentGrievance_studentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentGrievance_studentId_idx" ON public."StudentGrievance" USING btree ("studentId");


--
-- Name: StudentInnovation_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentInnovation_status_idx" ON public."StudentInnovation" USING btree (status);


--
-- Name: StudentInnovation_studentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentInnovation_studentId_idx" ON public."StudentInnovation" USING btree ("studentId");


--
-- Name: StudentMark_questionId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentMark_questionId_idx" ON public."StudentMark" USING btree ("questionId");


--
-- Name: StudentMark_studentId_questionId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "StudentMark_studentId_questionId_key" ON public."StudentMark" USING btree ("studentId", "questionId");


--
-- Name: StudentProfile_department_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentProfile_department_idx" ON public."StudentProfile" USING btree (department);


--
-- Name: StudentProfile_facultyAdvisorId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentProfile_facultyAdvisorId_idx" ON public."StudentProfile" USING btree ("facultyAdvisorId");


--
-- Name: StudentProfile_name_trgm_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentProfile_name_trgm_idx" ON public."StudentProfile" USING gin (((("firstName" || ' '::text) || "lastName")) public.gin_trgm_ops);


--
-- Name: StudentProfile_prn_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "StudentProfile_prn_key" ON public."StudentProfile" USING btree (prn);


--
-- Name: StudentProfile_prn_trgm_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentProfile_prn_trgm_idx" ON public."StudentProfile" USING gin (prn public.gin_trgm_ops);


--
-- Name: StudentProfile_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "StudentProfile_status_idx" ON public."StudentProfile" USING btree (status);


--
-- Name: StudentProfile_userId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "StudentProfile_userId_key" ON public."StudentProfile" USING btree ("userId");


--
-- Name: SyllabusUnit_courseEntryId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "SyllabusUnit_courseEntryId_idx" ON public."SyllabusUnit" USING btree ("courseEntryId");


--
-- Name: SyllabusUnit_courseEntryId_unitNumber_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "SyllabusUnit_courseEntryId_unitNumber_key" ON public."SyllabusUnit" USING btree ("courseEntryId", "unitNumber");


--
-- Name: ThesisSupervision_facultyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ThesisSupervision_facultyId_idx" ON public."ThesisSupervision" USING btree ("facultyId");


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: User_role_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "User_role_idx" ON public."User" USING btree (role);


--
-- Name: AdmissionApplication AdmissionApplication_confirmedStudentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AdmissionApplication"
    ADD CONSTRAINT "AdmissionApplication_confirmedStudentId_fkey" FOREIGN KEY ("confirmedStudentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: AdmissionApplication AdmissionApplication_verifiedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AdmissionApplication"
    ADD CONSTRAINT "AdmissionApplication_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ApplicationDocument ApplicationDocument_applicationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ApplicationDocument"
    ADD CONSTRAINT "ApplicationDocument_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES public."AdmissionApplication"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AttendanceRecord AttendanceRecord_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AttendanceRecord"
    ADD CONSTRAINT "AttendanceRecord_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Award Award_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Award"
    ADD CONSTRAINT "Award_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: BookIssue BookIssue_bookId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BookIssue"
    ADD CONSTRAINT "BookIssue_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES public."Book"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: BookIssue BookIssue_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BookIssue"
    ADD CONSTRAINT "BookIssue_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: BookIssue BookIssue_issuedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BookIssue"
    ADD CONSTRAINT "BookIssue_issuedById_fkey" FOREIGN KEY ("issuedById") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: BookIssue BookIssue_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BookIssue"
    ADD CONSTRAINT "BookIssue_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: COPOMapping COPOMapping_courseOutcomeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."COPOMapping"
    ADD CONSTRAINT "COPOMapping_courseOutcomeId_fkey" FOREIGN KEY ("courseOutcomeId") REFERENCES public."CourseOutcome"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: COPOMapping COPOMapping_poId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."COPOMapping"
    ADD CONSTRAINT "COPOMapping_poId_fkey" FOREIGN KEY ("poId") REFERENCES public."ProgramOutcome"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ClassAdvisor ClassAdvisor_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ClassAdvisor"
    ADD CONSTRAINT "ClassAdvisor_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: CoExitFeedback CoExitFeedback_courseOutcomeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CoExitFeedback"
    ADD CONSTRAINT "CoExitFeedback_courseOutcomeId_fkey" FOREIGN KEY ("courseOutcomeId") REFERENCES public."CourseOutcome"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: CoExitFeedback CoExitFeedback_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CoExitFeedback"
    ADD CONSTRAINT "CoExitFeedback_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: CourseActivity CourseActivity_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseActivity"
    ADD CONSTRAINT "CourseActivity_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: CourseEnrollment CourseEnrollment_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseEnrollment"
    ADD CONSTRAINT "CourseEnrollment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: CourseEnrollment CourseEnrollment_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseEnrollment"
    ADD CONSTRAINT "CourseEnrollment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: CourseMaterial CourseMaterial_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseMaterial"
    ADD CONSTRAINT "CourseMaterial_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: CourseOutcome CourseOutcome_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CourseOutcome"
    ADD CONSTRAINT "CourseOutcome_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Course Course_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Course"
    ADD CONSTRAINT "Course_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: CurriculumCourseEntry CurriculumCourseEntry_planId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."CurriculumCourseEntry"
    ADD CONSTRAINT "CurriculumCourseEntry_planId_fkey" FOREIGN KEY ("planId") REFERENCES public."CurriculumPlan"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Event Event_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Event"
    ADD CONSTRAINT "Event_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ExamQuestion ExamQuestion_courseOutcomeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExamQuestion"
    ADD CONSTRAINT "ExamQuestion_courseOutcomeId_fkey" FOREIGN KEY ("courseOutcomeId") REFERENCES public."CourseOutcome"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ExamQuestion ExamQuestion_examId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExamQuestion"
    ADD CONSTRAINT "ExamQuestion_examId_fkey" FOREIGN KEY ("examId") REFERENCES public."Exam"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ExamSeatAllocation ExamSeatAllocation_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExamSeatAllocation"
    ADD CONSTRAINT "ExamSeatAllocation_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Exam Exam_approvedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Exam"
    ADD CONSTRAINT "Exam_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Exam Exam_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Exam"
    ADD CONSTRAINT "Exam_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Experience Experience_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Experience"
    ADD CONSTRAINT "Experience_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ExtracurricularActivity ExtracurricularActivity_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExtracurricularActivity"
    ADD CONSTRAINT "ExtracurricularActivity_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: FacultyProfile FacultyProfile_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FacultyProfile"
    ADD CONSTRAINT "FacultyProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: FeePayment FeePayment_recordedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FeePayment"
    ADD CONSTRAINT "FeePayment_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: FeePayment FeePayment_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FeePayment"
    ADD CONSTRAINT "FeePayment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: FpmsAppraisal FpmsAppraisal_cycleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsAppraisal"
    ADD CONSTRAINT "FpmsAppraisal_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES public."FpmsCycle"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: FpmsAppraisal FpmsAppraisal_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsAppraisal"
    ADD CONSTRAINT "FpmsAppraisal_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: FpmsGrievance FpmsGrievance_appraisalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsGrievance"
    ADD CONSTRAINT "FpmsGrievance_appraisalId_fkey" FOREIGN KEY ("appraisalId") REFERENCES public."FpmsAppraisal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: FpmsGrievance FpmsGrievance_resolvedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsGrievance"
    ADD CONSTRAINT "FpmsGrievance_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: FpmsGrievance FpmsGrievance_submittedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsGrievance"
    ADD CONSTRAINT "FpmsGrievance_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: FpmsKpiScore FpmsKpiScore_appraisalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsKpiScore"
    ADD CONSTRAINT "FpmsKpiScore_appraisalId_fkey" FOREIGN KEY ("appraisalId") REFERENCES public."FpmsAppraisal"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: FpmsQualitativeScore FpmsQualitativeScore_appraisalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FpmsQualitativeScore"
    ADD CONSTRAINT "FpmsQualitativeScore_appraisalId_fkey" FOREIGN KEY ("appraisalId") REFERENCES public."FpmsAppraisal"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: GrievanceNotification GrievanceNotification_grievanceId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."GrievanceNotification"
    ADD CONSTRAINT "GrievanceNotification_grievanceId_fkey" FOREIGN KEY ("grievanceId") REFERENCES public."StudentGrievance"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: IndustryCollaboration IndustryCollaboration_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."IndustryCollaboration"
    ADD CONSTRAINT "IndustryCollaboration_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: LabAssignment LabAssignment_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabAssignment"
    ADD CONSTRAINT "LabAssignment_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: LabAssignment LabAssignment_labId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabAssignment"
    ADD CONSTRAINT "LabAssignment_labId_fkey" FOREIGN KEY ("labId") REFERENCES public."Laboratory"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: LabEquipment LabEquipment_labId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabEquipment"
    ADD CONSTRAINT "LabEquipment_labId_fkey" FOREIGN KEY ("labId") REFERENCES public."Laboratory"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: LessonPlanEntry LessonPlanEntry_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LessonPlanEntry"
    ADD CONSTRAINT "LessonPlanEntry_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: LessonPlanEntry LessonPlanEntry_courseOutcomeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LessonPlanEntry"
    ADD CONSTRAINT "LessonPlanEntry_courseOutcomeId_fkey" FOREIGN KEY ("courseOutcomeId") REFERENCES public."CourseOutcome"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: MaintenanceRequest MaintenanceRequest_equipmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MaintenanceRequest"
    ADD CONSTRAINT "MaintenanceRequest_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES public."LabEquipment"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: MaintenanceRequest MaintenanceRequest_reportedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MaintenanceRequest"
    ADD CONSTRAINT "MaintenanceRequest_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: MaintenanceRequest MaintenanceRequest_reportedByStudentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MaintenanceRequest"
    ADD CONSTRAINT "MaintenanceRequest_reportedByStudentId_fkey" FOREIGN KEY ("reportedByStudentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Membership Membership_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Membership"
    ADD CONSTRAINT "Membership_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: MoocRecord MoocRecord_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MoocRecord"
    ADD CONSTRAINT "MoocRecord_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Patent Patent_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Patent"
    ADD CONSTRAINT "Patent_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: PortfolioAssignment PortfolioAssignment_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PortfolioAssignment"
    ADD CONSTRAINT "PortfolioAssignment_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: PortfolioAssignment PortfolioAssignment_portfolioId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PortfolioAssignment"
    ADD CONSTRAINT "PortfolioAssignment_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES public."Portfolio"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Project Project_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Publication Publication_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Publication"
    ADD CONSTRAINT "Publication_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Qualification Qualification_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Qualification"
    ADD CONSTRAINT "Qualification_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: QuestionBankItem QuestionBankItem_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."QuestionBankItem"
    ADD CONSTRAINT "QuestionBankItem_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: QuestionBankItem QuestionBankItem_courseOutcomeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."QuestionBankItem"
    ADD CONSTRAINT "QuestionBankItem_courseOutcomeId_fkey" FOREIGN KEY ("courseOutcomeId") REFERENCES public."CourseOutcome"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: RevaluationRequest RevaluationRequest_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."RevaluationRequest"
    ADD CONSTRAINT "RevaluationRequest_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RevaluationRequest RevaluationRequest_examId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."RevaluationRequest"
    ADD CONSTRAINT "RevaluationRequest_examId_fkey" FOREIGN KEY ("examId") REFERENCES public."Exam"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: RevaluationRequest RevaluationRequest_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."RevaluationRequest"
    ADD CONSTRAINT "RevaluationRequest_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: SemesterResult SemesterResult_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SemesterResult"
    ADD CONSTRAINT "SemesterResult_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: StudentGrievance StudentGrievance_deadlineSetById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentGrievance"
    ADD CONSTRAINT "StudentGrievance_deadlineSetById_fkey" FOREIGN KEY ("deadlineSetById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: StudentGrievance StudentGrievance_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentGrievance"
    ADD CONSTRAINT "StudentGrievance_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: StudentInnovation StudentInnovation_mentorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentInnovation"
    ADD CONSTRAINT "StudentInnovation_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: StudentInnovation StudentInnovation_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentInnovation"
    ADD CONSTRAINT "StudentInnovation_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: StudentMark StudentMark_questionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentMark"
    ADD CONSTRAINT "StudentMark_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES public."ExamQuestion"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: StudentMark StudentMark_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentMark"
    ADD CONSTRAINT "StudentMark_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."StudentProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: StudentProfile StudentProfile_facultyAdvisorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentProfile"
    ADD CONSTRAINT "StudentProfile_facultyAdvisorId_fkey" FOREIGN KEY ("facultyAdvisorId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: StudentProfile StudentProfile_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."StudentProfile"
    ADD CONSTRAINT "StudentProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: SyllabusUnit SyllabusUnit_courseEntryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SyllabusUnit"
    ADD CONSTRAINT "SyllabusUnit_courseEntryId_fkey" FOREIGN KEY ("courseEntryId") REFERENCES public."CurriculumCourseEntry"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ThesisSupervision ThesisSupervision_facultyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ThesisSupervision"
    ADD CONSTRAINT "ThesisSupervision_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES public."FacultyProfile"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict z8mW4TKHuvgwJSXeANqQleNjBmXukoMNWrWZHn5q50ODnlUbgl8Ug7fLVb9XoAN

