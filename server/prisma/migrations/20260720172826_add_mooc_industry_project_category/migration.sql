-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "location" TEXT,
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'Organizer';

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "amountUtilized" DOUBLE PRECISION,
ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'Sponsored Research',
ADD COLUMN     "outcomes" TEXT;

-- CreateTable
CREATE TABLE "MoocRecord" (
    "id" TEXT NOT NULL,
    "facultyId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "courseName" TEXT NOT NULL,
    "platform" TEXT,
    "offeredBy" TEXT,
    "gradeObtained" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MoocRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IndustryCollaboration" (
    "id" TEXT NOT NULL,
    "facultyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "place" TEXT,
    "duration" TEXT,
    "outcomes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IndustryCollaboration_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "MoocRecord" ADD CONSTRAINT "MoocRecord_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "FacultyProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IndustryCollaboration" ADD CONSTRAINT "IndustryCollaboration_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "FacultyProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
