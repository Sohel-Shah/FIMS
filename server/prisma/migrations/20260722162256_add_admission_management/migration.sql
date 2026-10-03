-- CreateTable
CREATE TABLE "AdmissionApplication" (
    "id" TEXT NOT NULL,
    "applicationNo" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "middleName" TEXT,
    "lastName" TEXT NOT NULL,
    "gender" TEXT,
    "dob" TIMESTAMP(3),
    "contactNo" TEXT,
    "personalEmail" TEXT,
    "address" TEXT,
    "guardianName" TEXT,
    "guardianContact" TEXT,
    "department" TEXT NOT NULL,
    "program" TEXT,
    "admissionYear" TEXT NOT NULL,
    "admissionType" TEXT NOT NULL DEFAULT 'Regular',
    "quota" TEXT NOT NULL,
    "category" TEXT,
    "income" DOUBLE PRECISION,
    "previousInstitute" TEXT,
    "previousPercentage" DOUBLE PRECISION,
    "entranceExamName" TEXT,
    "entranceExamScore" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'Submitted',
    "verifiedById" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "verificationRemarks" TEXT,
    "meritScore" DOUBLE PRECISION,
    "meritRank" INTEGER,
    "allocatedDivision" TEXT,
    "allocatedRollNo" TEXT,
    "admissionFeeAmount" DOUBLE PRECISION,
    "admissionFeePaid" BOOLEAN NOT NULL DEFAULT false,
    "admissionFeePaidAt" TIMESTAMP(3),
    "confirmedStudentId" TEXT,
    "confirmedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "cancellationReason" TEXT,
    "migratedTo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdmissionApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationDocument" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "docType" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApplicationDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeatMatrix" (
    "id" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "program" TEXT,
    "category" TEXT NOT NULL,
    "quota" TEXT NOT NULL,
    "totalSeats" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeatMatrix_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdmissionApplication_applicationNo_key" ON "AdmissionApplication"("applicationNo");

-- CreateIndex
CREATE UNIQUE INDEX "AdmissionApplication_confirmedStudentId_key" ON "AdmissionApplication"("confirmedStudentId");

-- CreateIndex
CREATE UNIQUE INDEX "SeatMatrix_department_academicYear_program_category_quota_key" ON "SeatMatrix"("department", "academicYear", "program", "category", "quota");

-- AddForeignKey
ALTER TABLE "AdmissionApplication" ADD CONSTRAINT "AdmissionApplication_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "FacultyProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdmissionApplication" ADD CONSTRAINT "AdmissionApplication_confirmedStudentId_fkey" FOREIGN KEY ("confirmedStudentId") REFERENCES "StudentProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationDocument" ADD CONSTRAINT "ApplicationDocument_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "AdmissionApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;
