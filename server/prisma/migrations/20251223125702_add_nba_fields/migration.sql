-- AlterTable
ALTER TABLE "FacultyProfile" ADD COLUMN     "apaarId" TEXT,
ADD COLUMN     "contractType" TEXT,
ADD COLUMN     "dateOfLeaving" TIMESTAMP(3),
ADD COLUMN     "designationAtJoining" TEXT,
ADD COLUMN     "natureOfAssociation" TEXT NOT NULL DEFAULT 'Regular',
ADD COLUMN     "panNo" TEXT;
