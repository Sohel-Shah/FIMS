-- CreateTable
CREATE TABLE "CurriculumPlan" (
    "id" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CurriculumPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumCourseEntry" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "semester" INTEGER NOT NULL,
    "courseCode" TEXT NOT NULL,
    "courseName" TEXT NOT NULL,
    "credits" DOUBLE PRECISION NOT NULL DEFAULT 3,
    "type" TEXT NOT NULL DEFAULT 'Core',
    "category" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CurriculumCourseEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyllabusUnit" (
    "id" TEXT NOT NULL,
    "courseEntryId" TEXT NOT NULL,
    "unitNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "topics" TEXT NOT NULL,
    "hours" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SyllabusUnit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CurriculumPlan_department_idx" ON "CurriculumPlan"("department");

-- CreateIndex
CREATE UNIQUE INDEX "CurriculumPlan_department_academicYear_key" ON "CurriculumPlan"("department", "academicYear");

-- CreateIndex
CREATE INDEX "CurriculumCourseEntry_planId_idx" ON "CurriculumCourseEntry"("planId");

-- CreateIndex
CREATE INDEX "CurriculumCourseEntry_semester_idx" ON "CurriculumCourseEntry"("semester");

-- CreateIndex
CREATE INDEX "SyllabusUnit_courseEntryId_idx" ON "SyllabusUnit"("courseEntryId");

-- CreateIndex
CREATE UNIQUE INDEX "SyllabusUnit_courseEntryId_unitNumber_key" ON "SyllabusUnit"("courseEntryId", "unitNumber");

-- AddForeignKey
ALTER TABLE "CurriculumCourseEntry" ADD CONSTRAINT "CurriculumCourseEntry_planId_fkey" FOREIGN KEY ("planId") REFERENCES "CurriculumPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyllabusUnit" ADD CONSTRAINT "SyllabusUnit_courseEntryId_fkey" FOREIGN KEY ("courseEntryId") REFERENCES "CurriculumCourseEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
