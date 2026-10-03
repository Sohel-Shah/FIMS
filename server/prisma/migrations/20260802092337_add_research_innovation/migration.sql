-- CreateTable
CREATE TABLE "StudentInnovation" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT,
    "academicYear" TEXT NOT NULL,
    "mentorId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Submitted',
    "reviewRemarks" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "ipFiled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentInnovation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "StudentInnovation" ADD CONSTRAINT "StudentInnovation_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "StudentProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentInnovation" ADD CONSTRAINT "StudentInnovation_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "FacultyProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
