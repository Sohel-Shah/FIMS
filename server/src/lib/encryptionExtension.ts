// server/src/lib/encryptionExtension.ts
// Field-level encryption at rest for the most sensitive PII columns, via a
// Prisma Client Extension (the modern replacement for the deprecated $use
// middleware API, matching the installed ^5.10.0 client). Encrypts on every
// write, decrypts on every read, transparent to callers.
//
// Scope note: only String-typed columns are encrypted here. `dob`
// (DateTime) and `income` (Float) on these same models are equally
// sensitive but can't hold ciphertext without changing their column type -
// that's a larger, separate migration than field-level encryption alone,
// so they're deliberately left out of this pass rather than silently
// broken.
import crypto from "crypto";
import { Prisma } from "@prisma/client";

if (!process.env.PII_ENCRYPTION_KEY) {
  throw new Error(
    "PII_ENCRYPTION_KEY environment variable is not set. Generate one (e.g. `node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"`) and add it to server/.env before starting the server."
  );
}
const KEY = Buffer.from(process.env.PII_ENCRYPTION_KEY, "base64");
if (KEY.length !== 32) {
  throw new Error(
    "PII_ENCRYPTION_KEY must decode to exactly 32 bytes (AES-256). Generate one with `node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"`."
  );
}

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
// Marks a value as encrypted by this scheme, so reading a not-yet-backfilled
// plaintext row (see scripts/backfill_encrypt_pii.ts) decrypts as a no-op
// instead of throwing.
const ENC_PREFIX = "enc:v1:";

export function encryptField(plaintext: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return ENC_PREFIX + Buffer.concat([iv, authTag, encrypted]).toString("base64");
}

export function decryptField(value: string): string {
  if (!value.startsWith(ENC_PREFIX)) return value;
  const raw = Buffer.from(value.slice(ENC_PREFIX.length), "base64");
  const iv = raw.subarray(0, IV_LENGTH);
  const authTag = raw.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const encrypted = raw.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString("utf8");
}

export const ENCRYPTED_FIELDS: Record<string, string[]> = {
  facultyProfile: [
    "caste", "contactNo", "intercomNo", "address", "presentAddress", "permanentAddress",
    "aadharNo", "aadharUrl", "panNo", "panUrl", "epicNo", "passportNo",
    "spouseName", "motherName", "bloodGroup",
  ],
  studentProfile: ["contactNo", "personalEmail", "address", "guardianName", "guardianContact"],
  // category deliberately excluded: admissionController.ts filters on it directly
  // (getApplications' `where.category`), groups by it (getCategoryReport's
  // groupBy(["category","status"])), and cross-matches it against SeatMatrix rows
  // in getSeatMatrix's per-row filled-count query - encrypting it would silently
  // break all three (ciphertext never matches a plaintext filter/group value).
  admissionApplication: ["contactNo", "personalEmail", "address", "guardianName", "guardianContact"],
};

function encryptData(model: string, data: any) {
  const fields = ENCRYPTED_FIELDS[model];
  if (!fields || !data) return data;
  const out = { ...data };
  for (const f of fields) {
    if (typeof out[f] === "string" && out[f].length > 0) out[f] = encryptField(out[f]);
  }
  return out;
}

function decryptResult(model: string, result: any): any {
  const fields = ENCRYPTED_FIELDS[model];
  if (!fields || !result) return result;
  if (Array.isArray(result)) return result.map((r) => decryptResult(model, r));
  const out = { ...result };
  for (const f of fields) {
    if (typeof out[f] === "string" && out[f].length > 0) {
      try {
        out[f] = decryptField(out[f]);
      } catch {
        // Leave as-is rather than fail the whole request over one bad value.
      }
    }
  }
  return out;
}

function modelExtension(model: string) {
  return {
    async create({ args, query }: any) {
      args.data = encryptData(model, args.data);
      return decryptResult(model, await query(args));
    },
    async update({ args, query }: any) {
      if (args.data) args.data = encryptData(model, args.data);
      return decryptResult(model, await query(args));
    },
    async upsert({ args, query }: any) {
      if (args.create) args.create = encryptData(model, args.create);
      if (args.update) args.update = encryptData(model, args.update);
      return decryptResult(model, await query(args));
    },
    async findUnique({ args, query }: any) {
      return decryptResult(model, await query(args));
    },
    async findFirst({ args, query }: any) {
      return decryptResult(model, await query(args));
    },
    async findMany({ args, query }: any) {
      return decryptResult(model, await query(args));
    },
  };
}

export const encryptionExtension = Prisma.defineExtension((client) =>
  client.$extends({
    name: "pii-encryption",
    query: {
      facultyProfile: modelExtension("facultyProfile"),
      studentProfile: modelExtension("studentProfile"),
      admissionApplication: modelExtension("admissionApplication"),
    },
  })
);
