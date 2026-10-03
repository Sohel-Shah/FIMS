-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('ADMIN', 'FACULTY', 'SUPERADMIN', 'STUDENT');
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "Role_old";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'FACULTY';
COMMIT;

-- DropForeignKey
ALTER TABLE "AlumniProfile" DROP CONSTRAINT "AlumniProfile_studentId_fkey";

-- DropForeignKey
ALTER TABLE "Company" DROP CONSTRAINT "Company_userId_fkey";

-- DropForeignKey
ALTER TABLE "Hostel" DROP CONSTRAINT "Hostel_wardenId_fkey";

-- DropForeignKey
ALTER TABLE "HostelAllocation" DROP CONSTRAINT "HostelAllocation_roomId_fkey";

-- DropForeignKey
ALTER TABLE "HostelAllocation" DROP CONSTRAINT "HostelAllocation_studentId_fkey";

-- DropForeignKey
ALTER TABLE "HostelRoom" DROP CONSTRAINT "HostelRoom_hostelId_fkey";

-- DropForeignKey
ALTER TABLE "LabEquipment" DROP CONSTRAINT "LabEquipment_labId_fkey";

-- DropForeignKey
ALTER TABLE "LeaveRequest" DROP CONSTRAINT "LeaveRequest_approvedById_fkey";

-- DropForeignKey
ALTER TABLE "LeaveRequest" DROP CONSTRAINT "LeaveRequest_facultyId_fkey";

-- DropForeignKey
ALTER TABLE "MaintenanceRequest" DROP CONSTRAINT "MaintenanceRequest_equipmentId_fkey";

-- DropForeignKey
ALTER TABLE "MaintenanceRequest" DROP CONSTRAINT "MaintenanceRequest_reportedById_fkey";

-- DropForeignKey
ALTER TABLE "PlacementApplication" DROP CONSTRAINT "PlacementApplication_driveId_fkey";

-- DropForeignKey
ALTER TABLE "PlacementApplication" DROP CONSTRAINT "PlacementApplication_studentId_fkey";

-- DropForeignKey
ALTER TABLE "PlacementDrive" DROP CONSTRAINT "PlacementDrive_companyId_fkey";

-- DropForeignKey
ALTER TABLE "PurchaseRequisition" DROP CONSTRAINT "PurchaseRequisition_approvedById_fkey";

-- DropForeignKey
ALTER TABLE "PurchaseRequisition" DROP CONSTRAINT "PurchaseRequisition_requestedById_fkey";

-- DropForeignKey
ALTER TABLE "PurchaseRequisition" DROP CONSTRAINT "PurchaseRequisition_vendorId_fkey";

-- DropForeignKey
ALTER TABLE "RequisitionItem" DROP CONSTRAINT "RequisitionItem_requisitionId_fkey";

-- DropForeignKey
ALTER TABLE "SalaryRecord" DROP CONSTRAINT "SalaryRecord_facultyId_fkey";

-- DropForeignKey
ALTER TABLE "StockMovement" DROP CONSTRAINT "StockMovement_itemId_fkey";

-- DropForeignKey
ALTER TABLE "StockMovement" DROP CONSTRAINT "StockMovement_recordedById_fkey";

-- DropForeignKey
ALTER TABLE "TransportAllocation" DROP CONSTRAINT "TransportAllocation_routeId_fkey";

-- DropForeignKey
ALTER TABLE "TransportAllocation" DROP CONSTRAINT "TransportAllocation_studentId_fkey";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "department";

-- DropTable
DROP TABLE "AlumniProfile";

-- DropTable
DROP TABLE "Company";

-- DropTable
DROP TABLE "Hostel";

-- DropTable
DROP TABLE "HostelAllocation";

-- DropTable
DROP TABLE "HostelRoom";

-- DropTable
DROP TABLE "InfrastructureAsset";

-- DropTable
DROP TABLE "LabEquipment";

-- DropTable
DROP TABLE "LeaveRequest";

-- DropTable
DROP TABLE "MaintenanceRequest";

-- DropTable
DROP TABLE "PlacementApplication";

-- DropTable
DROP TABLE "PlacementDrive";

-- DropTable
DROP TABLE "PurchaseRequisition";

-- DropTable
DROP TABLE "RequisitionItem";

-- DropTable
DROP TABLE "SalaryRecord";

-- DropTable
DROP TABLE "StockMovement";

-- DropTable
DROP TABLE "StoreItem";

-- DropTable
DROP TABLE "TransportAllocation";

-- DropTable
DROP TABLE "TransportRoute";

-- DropTable
DROP TABLE "Vendor";

-- CreateTable
CREATE TABLE "FpmsCycle" (
    "id" TEXT NOT NULL,
    "appraisalPeriod" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'Open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FpmsCycle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FpmsAppraisal" (
    "id" TEXT NOT NULL,
    "cycleId" TEXT NOT NULL,
    "facultyId" TEXT NOT NULL,
    "cadre" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "finalQuantScore" DOUBLE PRECISION,
    "finalQualScore" DOUBLE PRECISION,
    "finalScore" DOUBLE PRECISION,
    "finalGrade" TEXT,
    "performanceStanding" TEXT,
    "rptoUserId" TEXT,
    "rptoComments" TEXT,
    "rptoReviewedAt" TIMESTAMP(3),
    "revoUserId" TEXT,
    "revoJustification" TEXT,
    "revoFinalizedAt" TIMESTAMP(3),
    "communicatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FpmsAppraisal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FpmsKpiScore" (
    "id" TEXT NOT NULL,
    "appraisalId" TEXT NOT NULL,
    "kpiId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "selfClaimedPct" INTEGER,
    "selfScore" DOUBLE PRECISION,
    "evidenceUrl" TEXT,
    "evidenceNote" TEXT,
    "rptoAwardedPct" INTEGER,
    "rptoScore" DOUBLE PRECISION,
    "rptoRemark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FpmsKpiScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FpmsQualitativeScore" (
    "id" TEXT NOT NULL,
    "appraisalId" TEXT NOT NULL,
    "parameterId" TEXT NOT NULL,
    "parameterName" TEXT NOT NULL,
    "selfScore" INTEGER,
    "selfNarrative" TEXT,
    "rptoScore" INTEGER,
    "rptoRemark" TEXT,
    "revoScore" INTEGER,
    "revoRemark" TEXT,

    CONSTRAINT "FpmsQualitativeScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FpmsGrievance" (
    "id" TEXT NOT NULL,
    "appraisalId" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolvedById" TEXT,
    "remarks" TEXT,

    CONSTRAINT "FpmsGrievance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FpmsCycle_appraisalPeriod_key" ON "FpmsCycle"("appraisalPeriod");

-- CreateIndex
CREATE INDEX "FpmsAppraisal_facultyId_idx" ON "FpmsAppraisal"("facultyId");

-- CreateIndex
CREATE INDEX "FpmsAppraisal_status_idx" ON "FpmsAppraisal"("status");

-- CreateIndex
CREATE UNIQUE INDEX "FpmsAppraisal_cycleId_facultyId_key" ON "FpmsAppraisal"("cycleId", "facultyId");

-- CreateIndex
CREATE INDEX "FpmsKpiScore_appraisalId_idx" ON "FpmsKpiScore"("appraisalId");

-- CreateIndex
CREATE UNIQUE INDEX "FpmsKpiScore_appraisalId_kpiId_key" ON "FpmsKpiScore"("appraisalId", "kpiId");

-- CreateIndex
CREATE INDEX "FpmsQualitativeScore_appraisalId_idx" ON "FpmsQualitativeScore"("appraisalId");

-- CreateIndex
CREATE UNIQUE INDEX "FpmsQualitativeScore_appraisalId_parameterId_key" ON "FpmsQualitativeScore"("appraisalId", "parameterId");

-- CreateIndex
CREATE INDEX "FpmsGrievance_appraisalId_idx" ON "FpmsGrievance"("appraisalId");

-- CreateIndex
CREATE INDEX "FpmsGrievance_status_idx" ON "FpmsGrievance"("status");

-- AddForeignKey
ALTER TABLE "FpmsAppraisal" ADD CONSTRAINT "FpmsAppraisal_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "FpmsCycle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FpmsAppraisal" ADD CONSTRAINT "FpmsAppraisal_facultyId_fkey" FOREIGN KEY ("facultyId") REFERENCES "FacultyProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FpmsKpiScore" ADD CONSTRAINT "FpmsKpiScore_appraisalId_fkey" FOREIGN KEY ("appraisalId") REFERENCES "FpmsAppraisal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FpmsQualitativeScore" ADD CONSTRAINT "FpmsQualitativeScore_appraisalId_fkey" FOREIGN KEY ("appraisalId") REFERENCES "FpmsAppraisal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FpmsGrievance" ADD CONSTRAINT "FpmsGrievance_appraisalId_fkey" FOREIGN KEY ("appraisalId") REFERENCES "FpmsAppraisal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FpmsGrievance" ADD CONSTRAINT "FpmsGrievance_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "FacultyProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FpmsGrievance" ADD CONSTRAINT "FpmsGrievance_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "FacultyProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
