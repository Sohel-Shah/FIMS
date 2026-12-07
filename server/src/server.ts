import dotenv from "dotenv";
dotenv.config();


process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION:', reason);
});

import os from "os";
import app from "./app";
import prisma from "./lib/prisma";

// Safe, non-destructive schema verification: ensures required columns exist without data loss
async function ensureDatabaseSchema() {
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
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "collaboratingOrg" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "signingDate" TIMESTAMP(3);
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "validityDuration" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "expiryDate" TIMESTAMP(3);
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "description" TEXT;
            ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "scope" TEXT;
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
    console.log("✓ Database schema verified: Mou columns verified and synced.");
  } catch (err: any) {
    // Non-blocking if database is offline or initializing
  }
}

const PORT = Number(process.env.PORT) || 5001;
const HOST = process.env.HOST || '0.0.0.0';

function getLocalIpAddress(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

app.listen(PORT, HOST, () => {
  const lanIp = getLocalIpAddress();
  console.log(`-----------------------------------------------`);
  console.log(`🚀 Server is LIVE!`);
  console.log(`🏠 Local:   http://localhost:${PORT}`);
  console.log(`🌐 Network: http://${lanIp}:${PORT}`);
  console.log(`-----------------------------------------------`);

  // Verify and sync database schema safely without data loss
  ensureDatabaseSchema();

  // Keep the process alive explicitly
  setInterval(() => {
    // console.log('Heartbeat'); // Uncomment for debugging
  }, 10000);
});