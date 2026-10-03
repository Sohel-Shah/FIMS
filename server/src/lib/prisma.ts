// server/src/lib/prisma.ts
// Single shared PrismaClient for the whole process. Every controller
// previously created its own `new PrismaClient()` (38 separate instances) -
// each one opens its own connection pool against Postgres, which multiplies
// unnecessarily and risks exhausting the DB's max_connections under load.
// Import this instead of instantiating a new client per file.
//
// Wrapped with encryptionExtension so FacultyProfile/StudentProfile/
// AdmissionApplication PII fields are transparently encrypted on write and
// decrypted on read for every caller - see lib/encryptionExtension.ts.
import { PrismaClient } from "@prisma/client";
import { encryptionExtension } from "./encryptionExtension";

const prisma = new PrismaClient().$extends(encryptionExtension);

export default prisma;
