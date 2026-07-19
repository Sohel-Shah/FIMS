/*
  Warnings:

  - You are about to drop the column `date` on the `Patent` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Patent` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Patent` table. All the data in the column will be lost.
  - You are about to drop the column `duration` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `startYear` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `citationCount` on the `Publication` table. All the data in the column will be lost.
  - You are about to drop the column `isbnIssn` on the `Publication` table. All the data in the column will be lost.
  - You are about to drop the column `journalName` on the `Publication` table. All the data in the column will be lost.
  - You are about to drop the column `publicationDate` on the `Publication` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Publication` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `Award` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Experience` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `FacultyProfile` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Membership` table without a default value. This is not possible if the table is not empty.
  - Added the required column `academicYear` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `currentStatus` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `department` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `details` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `facultyPI` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fileDate` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `patentAgency` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `patentTitle` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `patentType` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `registrationType` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Patent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `academicYear` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `durationFrom` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `durationTo` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `facultyIncharge` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `projectTitle` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `academicYear` to the `Publication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dateOfPublication` to the `Publication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `facultyName` to the `Publication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `publicationName` to the `Publication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `publicationType` to the `Publication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Publication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `year` to the `Publication` table without a default value. This is not possible if the table is not empty.
  - Made the column `indexing` on table `Publication` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `updatedAt` to the `Qualification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `ThesisSupervision` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Award" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Experience" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "FacultyProfile" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Membership" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Patent" DROP COLUMN "date",
DROP COLUMN "status",
DROP COLUMN "title",
ADD COLUMN     "academicYear" TEXT NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "currentStatus" TEXT NOT NULL,
ADD COLUMN     "department" TEXT NOT NULL,
ADD COLUMN     "details" TEXT NOT NULL,
ADD COLUMN     "facultyPI" TEXT NOT NULL,
ADD COLUMN     "fileDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "grantedDate" TIMESTAMP(3),
ADD COLUMN     "grantedReference" TEXT,
ADD COLUMN     "patentAgency" TEXT NOT NULL,
ADD COLUMN     "patentNo" TEXT,
ADD COLUMN     "patentTitle" TEXT NOT NULL,
ADD COLUMN     "patentType" TEXT NOT NULL,
ADD COLUMN     "publishedDate" TIMESTAMP(3),
ADD COLUMN     "publishedReference" TEXT,
ADD COLUMN     "refLink" TEXT,
ADD COLUMN     "registrationType" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Project" DROP COLUMN "duration",
DROP COLUMN "startYear",
DROP COLUMN "title",
ADD COLUMN     "academicYear" TEXT NOT NULL,
ADD COLUMN     "coPiFaculty" TEXT,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "donorContactName" TEXT,
ADD COLUMN     "donorDesignation" TEXT,
ADD COLUMN     "donorEmail" TEXT,
ADD COLUMN     "donorMobile" TEXT,
ADD COLUMN     "durationFrom" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "durationTo" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "facultyIncharge" TEXT NOT NULL,
ADD COLUMN     "firstInstallment" TEXT,
ADD COLUMN     "hyperlinkDoc" TEXT,
ADD COLUMN     "letterNo" TEXT,
ADD COLUMN     "otherFaculty" TEXT,
ADD COLUMN     "photos" TEXT[],
ADD COLUMN     "projectTitle" TEXT NOT NULL,
ADD COLUMN     "riilNo" TEXT,
ADD COLUMN     "sanctionDate" TIMESTAMP(3),
ADD COLUMN     "secondInstallment" TEXT,
ADD COLUMN     "thirdInstallment" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Publication" DROP COLUMN "citationCount",
DROP COLUMN "isbnIssn",
DROP COLUMN "journalName",
DROP COLUMN "publicationDate",
DROP COLUMN "type",
ADD COLUMN     "academicYear" TEXT NOT NULL,
ADD COLUMN     "apaCitation" TEXT,
ADD COLUMN     "coAuthors" TEXT,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "dateOfPublication" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "facultyName" TEXT NOT NULL,
ADD COLUMN     "hIndex" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "i10Index" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "issn" TEXT,
ADD COLUMN     "issue" TEXT,
ADD COLUMN     "link" TEXT,
ADD COLUMN     "mlaCitation" TEXT,
ADD COLUMN     "pages" TEXT,
ADD COLUMN     "publicationName" TEXT NOT NULL,
ADD COLUMN     "publicationType" TEXT NOT NULL,
ADD COLUMN     "quartile" TEXT,
ADD COLUMN     "sponsoredBy" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "volume" TEXT,
ADD COLUMN     "year" INTEGER NOT NULL,
ALTER COLUMN "indexing" SET NOT NULL;

-- AlterTable
ALTER TABLE "Qualification" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "ThesisSupervision" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
