// server/scripts/backfill_encrypt_pii.ts
// One-time backfill: encrypts existing plaintext PII values (imported before
// encryptionExtension.ts existed) in place. Uses a RAW, unextended
// PrismaClient for both reads and writes - the extended singleton in
// lib/prisma.ts would re-encrypt on write and decrypt-then-mismatch on read,
// so this script deliberately bypasses it.
//
// Usage:
//   npx ts-node scripts/backfill_encrypt_pii.ts --dry-run   (report only, no writes)
//   npx ts-node scripts/backfill_encrypt_pii.ts              (actually encrypt)
import { PrismaClient } from "@prisma/client";
import { encryptField, ENCRYPTED_FIELDS } from "../src/lib/encryptionExtension";

const DRY_RUN = process.argv.includes("--dry-run");
const prisma = new PrismaClient();

const MODEL_TABLE: Record<string, { table: string; client: keyof PrismaClient }> = {
  facultyProfile: { table: "FacultyProfile", client: "facultyProfile" },
  studentProfile: { table: "StudentProfile", client: "studentProfile" },
  admissionApplication: { table: "AdmissionApplication", client: "admissionApplication" },
};

async function backfillModel(modelKey: string) {
  const fields = ENCRYPTED_FIELDS[modelKey];
  const { table, client } = MODEL_TABLE[modelKey];
  const rows: any[] = await (prisma as any)[client].findMany({ select: { id: true, ...Object.fromEntries(fields.map((f) => [f, true])) } });

  let rowsTouched = 0;
  let fieldsTouched = 0;

  for (const row of rows) {
    const updates: Record<string, string> = {};
    for (const f of fields) {
      const value = row[f];
      if (typeof value === "string" && value.length > 0 && !value.startsWith("enc:v1:")) {
        updates[f] = encryptField(value);
        fieldsTouched++;
      }
    }
    if (Object.keys(updates).length === 0) continue;
    rowsTouched++;

    if (!DRY_RUN) {
      const setClauses = Object.keys(updates).map((f, i) => `"${f}" = $${i + 2}`).join(", ");
      const values = Object.values(updates);
      await prisma.$executeRawUnsafe(
        `UPDATE "${table}" SET ${setClauses} WHERE id = $1`,
        row.id,
        ...values
      );
    }
  }

  console.log(`${table}: ${rowsTouched} row(s) ${DRY_RUN ? "would be" : "were"} updated, ${fieldsTouched} field value(s) total.`);
}

async function main() {
  console.log(DRY_RUN ? "=== DRY RUN (no writes) ===" : "=== LIVE RUN (writing to DB) ===");
  for (const modelKey of Object.keys(ENCRYPTED_FIELDS)) {
    await backfillModel(modelKey);
  }
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
