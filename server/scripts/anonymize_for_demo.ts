// server/scripts/anonymize_for_demo.ts
// One-time/on-demand tool: overwrites personal/contact PII fields on
// FacultyProfile, StudentProfile, and AdmissionApplication with
// faker-generated equivalents, while preserving structural fields
// (department, designation, empId/PRN, admissionYear, status, etc.) so the
// data still "looks real" for a demo. Does NOT touch User.email (login
// credentials follow this project's separate, disclosed demo-account
// convention - see project history) or any non-personal/operational field.
//
// SAFETY: refuses to run unless DATABASE_URL points at a database whose
// name contains "demo" - this must NEVER be pointed at production. Intended
// workflow:
//   pg_dump <production> | pg_restore --dbname=fims_demo
//   DATABASE_URL=".../fims_demo" npx ts-node scripts/anonymize_for_demo.ts
import { PrismaClient } from "@prisma/client";
import { encryptionExtension } from "../src/lib/encryptionExtension";
import { faker } from "@faker-js/faker";

const rawUrl = process.env.DATABASE_URL || "";
const dbNameMatch = rawUrl.match(/\/([^/?]+)(\?|$)/);
const dbName = dbNameMatch ? dbNameMatch[1] : "";
if (!dbName.toLowerCase().includes("demo")) {
  console.error(
    `Refusing to run: DATABASE_URL's database name ("${dbName}") does not contain "demo".\n` +
    `This script overwrites PII and must only ever run against a demo copy, never production.\n` +
    `Point DATABASE_URL at a database named like "fims_demo" before running this script.`
  );
  process.exit(1);
}

const prisma = new PrismaClient().$extends(encryptionExtension);

function fakePhone(): string {
  return "9" + faker.string.numeric(9);
}

async function anonymizeFaculty() {
  const rows = await prisma.facultyProfile.findMany({ select: { id: true, gender: true } });
  for (const row of rows) {
    const sex = row.gender === "Female" ? "female" : row.gender === "Male" ? "male" : undefined;
    const firstName = faker.person.firstName(sex as any);
    const lastName = faker.person.lastName();
    await prisma.facultyProfile.update({
      where: { id: row.id },
      data: {
        firstName,
        lastName,
        middleName: null,
        spouseName: faker.datatype.boolean() ? faker.person.fullName() : null,
        motherName: faker.person.fullName({ sex: "female" }),
        contactNo: fakePhone(),
        intercomNo: null,
        universityEmail: null,
        gmailAccount: null,
        address: faker.location.streetAddress({ useFullAddress: true }),
        presentAddress: faker.location.streetAddress({ useFullAddress: true }),
        permanentAddress: faker.location.streetAddress({ useFullAddress: true }),
        aadharNo: faker.string.numeric(12),
        panNo: faker.string.alpha({ length: 5, casing: "upper" }) + faker.string.numeric(4) + faker.string.alpha({ length: 1, casing: "upper" }),
        epicNo: null,
        passportNo: null,
      },
    });
  }
  console.log(`FacultyProfile: anonymized ${rows.length} row(s).`);
}

async function anonymizeStudents() {
  const rows = await prisma.studentProfile.findMany({ select: { id: true, gender: true } });
  for (const row of rows) {
    const sex = row.gender === "Female" ? "female" : row.gender === "Male" ? "male" : undefined;
    const firstName = faker.person.firstName(sex as any);
    const lastName = faker.person.lastName();
    await prisma.studentProfile.update({
      where: { id: row.id },
      data: {
        firstName,
        lastName,
        middleName: null,
        contactNo: fakePhone(),
        personalEmail: faker.internet.email({ firstName, lastName }).toLowerCase(),
        address: faker.location.streetAddress({ useFullAddress: true }),
        guardianName: faker.person.fullName(),
        guardianContact: fakePhone(),
      },
    });
  }
  console.log(`StudentProfile: anonymized ${rows.length} row(s).`);
}

async function anonymizeAdmissions() {
  const rows = await prisma.admissionApplication.findMany({ select: { id: true, gender: true } });
  for (const row of rows) {
    const sex = row.gender === "Female" ? "female" : row.gender === "Male" ? "male" : undefined;
    const firstName = faker.person.firstName(sex as any);
    const lastName = faker.person.lastName();
    await prisma.admissionApplication.update({
      where: { id: row.id },
      data: {
        firstName,
        lastName,
        middleName: null,
        contactNo: fakePhone(),
        personalEmail: faker.internet.email({ firstName, lastName }).toLowerCase(),
        address: faker.location.streetAddress({ useFullAddress: true }),
        guardianName: faker.person.fullName(),
        guardianContact: fakePhone(),
      },
    });
  }
  console.log(`AdmissionApplication: anonymized ${rows.length} row(s).`);
}

async function main() {
  console.log(`Anonymizing PII in database "${dbName}"...`);
  await anonymizeFaculty();
  await anonymizeStudents();
  await anonymizeAdmissions();
  console.log("Done. Structural fields (department, designation, empId/PRN, admissionYear, status, etc.) were left untouched.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
