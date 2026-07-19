-- AlterTable
ALTER TABLE "FacultyProfile" ADD COLUMN     "currentlyAssociated" TEXT NOT NULL DEFAULT 'Yes',
ADD COLUMN     "dateDesignatedAsProfessor" TIMESTAMP(3);
