-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "poDirectWeight" INTEGER NOT NULL DEFAULT 80,
ADD COLUMN     "poIndirectWeight" INTEGER NOT NULL DEFAULT 20;

-- CreateTable
CREATE TABLE "PoSurveyConfig" (
    "id" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "scale" INTEGER NOT NULL DEFAULT 5,
    "alumniWeight" INTEGER NOT NULL DEFAULT 34,
    "employerWeight" INTEGER NOT NULL DEFAULT 33,
    "graduateWeight" INTEGER NOT NULL DEFAULT 33,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PoSurveyConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoSurveyResponse" (
    "id" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "surveyType" TEXT NOT NULL,
    "respondentName" TEXT,
    "ratings" JSONB NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoSurveyResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PoSurveyConfig_department_academicYear_key" ON "PoSurveyConfig"("department", "academicYear");
