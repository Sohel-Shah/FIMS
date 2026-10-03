-- CreateEnum
CREATE TYPE "AssignmentRole" AS ENUM ('INCHARGE', 'SUPPORT');

-- CreateEnum
CREATE TYPE "PortfolioCategory" AS ENUM ('ACADEMIC', 'ADMINISTRATIVE', 'STUDENT_DEVELOPMENT', 'DEPARTMENT_COORDINATOR');

-- CreateTable
CREATE TABLE "ClassAdvisor" (
    "id" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "department" TEXT NOT NULL DEFAULT 'Mechanical Engineering',
    "className" TEXT NOT NULL,
    "division" TEXT,
    "facultyId" TEXT NOT NULL,
    "mobileNo" TEXT,
    "email" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClassAdvisor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Portfolio" (
    "id" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "department" TEXT NOT NULL DEFAULT 'Mechanical Engineering',
    "category" "PortfolioCategory" NOT NULL,
    "name" TEXT NOT NULL,
    "responsibilities" TEXT,
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Portfolio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortfolioAssignment" (
    "id" TEXT NOT NULL,
    "portfolioId" TEXT NOT NULL,
    "facultyId" TEXT,
    "nameText" TEXT,
    "role" "AssignmentRole" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PortfolioAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Laboratory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "department" TEXT NOT NULL DEFAULT 'Mechanical Engineering',
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Laboratory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabAssignment" (
    "id" TEXT NOT NULL,
    "labId" TEXT NOT NULL,
    "facultyId" TEXT,
    "nameText" TEXT,
    "role" "AssignmentRole" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LabAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClassAdvisor_academicYear_className_division_key" ON "ClassAdvisor"("academicYear", "className", "division");

-- AddForeignKey
ALTER TABLE "ClassAdvisor" ADD CONSTRAINT "ClassAdvisor_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "FacultyProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioAssignment" ADD CONSTRAINT "PortfolioAssignment_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioAssignment" ADD CONSTRAINT "PortfolioAssignment_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "FacultyProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabAssignment" ADD CONSTRAINT "LabAssignment_labId_fkey" FOREIGN KEY ("labId") REFERENCES "Laboratory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabAssignment" ADD CONSTRAINT "LabAssignment_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "FacultyProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
