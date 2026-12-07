-- AlterTable
ALTER TABLE "StudentProfile" ADD COLUMN IF NOT EXISTS "birthPlaceCity" TEXT;
ALTER TABLE "StudentProfile" ADD COLUMN IF NOT EXISTS "birthPlaceState" TEXT;
ALTER TABLE "StudentProfile" ADD COLUMN IF NOT EXISTS "motherTongue" TEXT;
ALTER TABLE "StudentProfile" ADD COLUMN IF NOT EXISTS "identificationMark" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "StudentChangeRequest" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "fieldName" TEXT NOT NULL,
    "fieldLabel" TEXT NOT NULL,
    "oldValue" TEXT,
    "newValue" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedById" TEXT,
    "reviewedByName" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewerComments" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentChangeRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "StudentChangeRequest_studentId_idx" ON "StudentChangeRequest"("studentId");
CREATE INDEX IF NOT EXISTS "StudentChangeRequest_status_idx" ON "StudentChangeRequest"("status");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'StudentChangeRequest_studentId_fkey'
    ) THEN
        ALTER TABLE "StudentChangeRequest" ADD CONSTRAINT "StudentChangeRequest_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "StudentProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

