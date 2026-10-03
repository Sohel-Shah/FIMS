-- CreateTable
CREATE TABLE "StudentGrievance" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Open',
    "deadline" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deadlineSetAt" TIMESTAMP(3),
    "deadlineSetById" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "resolutionNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentGrievance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GrievanceNotification" (
    "id" TEXT NOT NULL,
    "grievanceId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "recipients" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL DEFAULT true,
    "errorMessage" TEXT,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GrievanceNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StudentGrievance_studentId_idx" ON "StudentGrievance"("studentId");

-- CreateIndex
CREATE INDEX "StudentGrievance_status_idx" ON "StudentGrievance"("status");

-- CreateIndex
CREATE INDEX "StudentGrievance_category_idx" ON "StudentGrievance"("category");

-- CreateIndex
CREATE INDEX "GrievanceNotification_grievanceId_idx" ON "GrievanceNotification"("grievanceId");

-- AddForeignKey
ALTER TABLE "StudentGrievance" ADD CONSTRAINT "StudentGrievance_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "StudentProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentGrievance" ADD CONSTRAINT "StudentGrievance_deadlineSetById_fkey" FOREIGN KEY ("deadlineSetById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GrievanceNotification" ADD CONSTRAINT "GrievanceNotification_grievanceId_fkey" FOREIGN KEY ("grievanceId") REFERENCES "StudentGrievance"("id") ON DELETE CASCADE ON UPDATE CASCADE;
