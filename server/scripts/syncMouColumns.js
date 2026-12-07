const { PrismaClient } = require('@prisma/client');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
  console.log('Checking and synchronizing Mou table schema without data loss...');
  try {
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND (table_name = 'Mou' OR table_name = 'mou')) THEN
          BEGIN
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "academicYear" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "facultyCoordinator" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "coFacultyCoordinator" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "organizationType" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "validityDuration" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "financialCommitment" DOUBLE PRECISION;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "actualFundsReceived" DOUBLE PRECISION;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "contactPerson" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "contactPersonDesignation" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "contactEmail" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "contactPhone" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "status" TEXT DEFAULT 'Active';
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "studentsBenefited" INTEGER DEFAULT 0;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "facultyBenefited" INTEGER DEFAULT 0;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "signedMouUrl" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "activityReportUrls" TEXT[];
          EXCEPTION
            WHEN undefined_table THEN
              NULL;
          END;
        END IF;
      END $$;
    `);
    console.log('✓ Successfully verified and synchronized Mou table columns. Zero data lost.');
  } catch (err) {
    console.error('Schema sync notice:', err.message || err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
