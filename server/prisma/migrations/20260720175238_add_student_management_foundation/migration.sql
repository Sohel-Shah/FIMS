-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'STUDENT';

-- CreateTable
CREATE TABLE "StudentProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "prn" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "middleName" TEXT,
    "lastName" TEXT NOT NULL,
    "gender" TEXT,
    "dob" TIMESTAMP(3),
    "photoUrl" TEXT,
    "contactNo" TEXT,
    "personalEmail" TEXT,
    "address" TEXT,
    "guardianName" TEXT,
    "guardianContact" TEXT,
    "department" TEXT NOT NULL,
    "program" TEXT,
    "admissionYear" TEXT NOT NULL,
    "currentYear" TEXT NOT NULL,
    "division" TEXT,
    "semester" INTEGER,
    "admissionType" TEXT NOT NULL DEFAULT 'Regular',
    "status" TEXT NOT NULL DEFAULT 'Active',
    "dateOfAdmission" TIMESTAMP(3),
    "dateOfLeaving" TIMESTAMP(3),
    "facultyAdvisorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StudentProfile_userId_key" ON "StudentProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "StudentProfile_prn_key" ON "StudentProfile"("prn");

-- AddForeignKey
ALTER TABLE "StudentProfile" ADD CONSTRAINT "StudentProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentProfile" ADD CONSTRAINT "StudentProfile_facultyAdvisorId_fkey" FOREIGN KEY ("facultyAdvisorId") REFERENCES "FacultyProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
