-- CreateTable
CREATE TABLE "DepartmentProfile" (
    "id" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "vision" TEXT,
    "mission" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DepartmentProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramEducationalObjective" (
    "id" TEXT NOT NULL,
    "peoId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProgramEducationalObjective_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicAudit" (
    "id" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "auditDate" TIMESTAMP(3) NOT NULL,
    "auditors" TEXT,
    "findings" TEXT NOT NULL,
    "actionTaken" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicAudit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DepartmentProfile_department_key" ON "DepartmentProfile"("department");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramEducationalObjective_peoId_department_key" ON "ProgramEducationalObjective"("peoId", "department");
