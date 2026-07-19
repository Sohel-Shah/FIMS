/*
  Warnings:

  - You are about to drop the column `phone` on the `FacultyProfile` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "FacultyProfile" DROP COLUMN "phone",
ADD COLUMN     "aadharNo" TEXT,
ADD COLUMN     "aadharUrl" TEXT,
ADD COLUMN     "aicteId" TEXT,
ADD COLUMN     "areaOfSpecialization" TEXT,
ADD COLUMN     "bloodGroup" TEXT,
ADD COLUMN     "caste" TEXT,
ADD COLUMN     "contactNo" TEXT,
ADD COLUMN     "dateOfRetirement" TIMESTAMP(3),
ADD COLUMN     "dob" TIMESTAMP(3),
ADD COLUMN     "dteId" TEXT,
ADD COLUMN     "epicNo" TEXT,
ADD COLUMN     "gender" TEXT,
ADD COLUMN     "gmailAccount" TEXT,
ADD COLUMN     "gpfNo" TEXT,
ADD COLUMN     "highestQualYear" TEXT,
ADD COLUMN     "highestQualification" TEXT,
ADD COLUMN     "initialDateOfJoining" TIMESTAMP(3),
ADD COLUMN     "intercomNo" TEXT,
ADD COLUMN     "maritalStatus" TEXT,
ADD COLUMN     "middleName" TEXT,
ADD COLUMN     "misNo" TEXT,
ADD COLUMN     "motherName" TEXT,
ADD COLUMN     "panUrl" TEXT,
ADD COLUMN     "passportNo" TEXT,
ADD COLUMN     "payScale" TEXT,
ADD COLUMN     "permanentAddress" TEXT,
ADD COLUMN     "presentAddress" TEXT,
ADD COLUMN     "promotionDate" TIMESTAMP(3),
ADD COLUMN     "spouseName" TEXT,
ADD COLUMN     "universityEmail" TEXT;
