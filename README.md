# FIMS — Faculty & Institute Management System

A full-stack ERP for an engineering institute covering the complete student
and faculty lifecycle: admissions, academics (CO-PO/NBA outcome attainment),
fees, library, research, accreditation (NBA/NAAC), and a Faculty Performance
Management System (FPMS) with a multi-stage appraisal workflow.

Originally scoped as a 20-module institute-wide ERP, later deliberately
narrowed to **Student + Faculty only** at the HOD's direction — the
narrowing itself (cleanly removing ~15 Prisma models, 9 route files, and
every related nav/role reference without breaking what remained) is one of
the more interesting engineering exercises in this project; see below.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express, TypeScript |
| ORM / DB | Prisma, PostgreSQL |
| Frontend | React, TypeScript, MUI (Material UI), Redux Toolkit, Vite |
| Auth | JWT (role-based access control) |
| Security | AES-256-GCM field-level encryption, bcrypt, express-rate-limit, helmet |

## Architecture

- **Role-based access control**: `ADMIN`, `SUPERADMIN`, `FACULTY`, `STUDENT`
  roles, enforced via Express middleware (`protect` + `authorize(...roles)`)
  and, for department-authority actions (leave/exam/appraisal approval), a
  shared `checkHodOrAdminAccess()` helper keyed off `FacultyProfile.isHOD`.
- **Single shared Prisma client** (`server/src/lib/prisma.ts`) wrapped in a
  **Prisma Client Extension** that transparently encrypts/decrypts sensitive
  PII fields on every read/write — no controller code needs to know
  encryption exists.
- **Migrations**: hand-authored SQL under `prisma/migrations/`, applied via
  `prisma migrate deploy` (see "Problems Encountered" — `migrate dev`
  doesn't work in this environment).
- **Frontend**: two separate authenticated shells (`Layout.tsx` for
  faculty/admin, `StudentLayout.tsx` for students), grouped/labeled sidebar
  navigation, MUI throughout.

## Core Modules

- **Academics**: courses, CO-PO/PSO mapping, exam question tagging, direct +
  indirect (student exit-survey) outcome attainment calculation, 3-year
  attainment trend, printable IQAC report.
- **Admissions**: application intake → document verification → merit list →
  seat allocation → fee gate → confirmation (auto-creates the student's
  login), category-wise seat matrix with live vacancy counts.
- **Fees**: department/program/semester fee structure, per-student payment
  ledger (payments/scholarships/refunds), auto-generated receipt numbers.
- **Library**: catalog, issue/return desk, computed availability, overdue
  fine calculation.
- **Research**: student innovation submission → faculty/admin review
  pipeline.
- **Accreditation**: Vision/Mission, Program Educational Objectives, Academic
  Audits, and the existing NBA SAR PDF report generator — all the raw data
  NBA/NAAC compliance actually needs.
- **FPMS (Faculty Performance Management System)**: annual appraisal cycles
  covering all 35 KPIs across 5 categories (Teaching, Research, Professional
  Growth, Student Mentorship, Institutional Contribution) with real
  cadre-specific weightages from the university's own scoring manual, plus 8
  qualitative parameters. State machine: `Draft → SelfAppraised →
  RptOReviewed (HOD) → RevOFinalized (Admin) → Communicated`, with a
  grievance redressal flow layered on top.

---

## Problems Encountered & How They Were Solved

This is the part most relevant to an interview — real bugs and design
tensions found and resolved during development, not a feature list.

### 1. `prisma migrate dev` doesn't work in a non-interactive shell
**Problem**: Every schema change needs a migration, but `prisma migrate dev`
prompts interactively and just hangs/fails in this environment (CI-like,
non-TTY).
**Solution**: Standardized on a manual workflow — generate the SQL diff with
`prisma migrate diff --from-url <db> --to-schema-datamodel schema.prisma
--script`, hand-review it (see problem #2 below for why review matters),
drop it into a timestamped `prisma/migrations/<ts>_<name>/migration.sql`
folder, then apply with `prisma migrate deploy` (which is non-interactive-safe)
followed by `prisma generate`. Used consistently across 30+ migrations.

### 2. Auto-generated migration almost dropped indexes it didn't know about
**Problem**: PostgreSQL trigram (`pg_trgm`) GIN indexes for fuzzy name/title
search had been added via raw SQL in an earlier migration, since Prisma has
no schema syntax for expression indexes. When a later schema change
(enum shrink + dropping 15 unused models) was diffed automatically, the
generated migration script included `DROP INDEX` statements for all six
trigram indexes — Prisma's diff tool saw indexes that didn't exist in
`schema.prisma` and assumed they should be removed.
**Solution**: Hand-reviewing every auto-generated migration (established
practice, not optional) caught this before it ran. Stripped the six
`DROP INDEX` lines before applying. Verified post-migration that all six
indexes were still present with a direct `pg_indexes` query.

### 3. Critical auth bypass: hardcoded JWT secret fallback
**Problem**: A security audit found `JWT_SECRET` was never set in `.env`,
so the app was running on a hardcoded fallback string baked into two source
files. Confirmed exploitable by forging a token offline with that exact
string, claiming `role: "SUPERADMIN"` for a fake user ID — it returned all
761 real student records with zero real credentials.
**Solution**: Generated a real secret via `crypto.randomBytes(48)`, removed
every hardcoded fallback, and made the secret's absence a **fail-fast startup
error** instead of a silent insecure default — the app now refuses to boot
without a real secret, so this class of bug can't reappear silently.

### 4. 38 separate `PrismaClient` instances
**Problem**: Every controller file independently did `new PrismaClient()`.
Each instance opens its own DB connection pool — under load, or with
multiple server processes, this risks exhausting Postgres's
`max_connections`.
**Solution**: Consolidated to one shared singleton (`lib/prisma.ts`),
mechanically converted all 38 files via a scripted find-and-replace, verified
with `grep -c "new PrismaClient("` returning zero outside the singleton file.

### 5. Zero database indexes anywhere
**Problem**: Every one of the ~28 existing indexes was a `@unique`
constraint — not a single plain filter/foreign-key index existed, despite
dozens of controllers filtering by `department`, `status`, `studentId`, etc.
**Solution**: Scripted an 85-index bulk addition based on real controller
`where`-clause patterns, plus the trigram indexes (problem #2) for
substring/fuzzy name search that a plain B-tree index can't serve.

### 6. File upload validation was silently disabled
**Problem**: `uploadMiddleware.ts`'s file-type filter had a comment reading
*"Corrected: ALLOWING upload for debugging"* — it always called
`cb(null, true)`, accepting **every** file regardless of the validation
result. This also surfaced a second, deeper gap: there was no global Express
error handler at all, so if the filter had rejected a file, multer's
rejection would have fallen through to Express's default HTML/stack-trace
error page instead of a clean JSON response.
**Solution**: Fixed the filter to actually reject on failure, and added the
missing global error-handling middleware (first one in the codebase) so
rejections — and any other unhandled error — return a clean JSON message
instead of leaking a stack trace.

### 7. Encrypting PII broke a filter nobody thought to check first
**Problem**: While adding AES-256-GCM field-level encryption for
Aadhar/PAN/contact/address fields, `category` (OBC/SC/ST/etc.) on admission
applications was initially included in the encrypted-field list. It wasn't
until testing the admissions module specifically that this surfaced as a
real bug: `category` is filtered on directly (`where: { category }`),
grouped by (`groupBy(["category","status"])` for the category report), and
cross-matched against the seat-matrix table to compute live vacancy counts.
Ciphertext never equals a plaintext filter value, so encrypting it would have
silently broken seat-matrix vacancy counts and category reporting — the kind
of bug that doesn't throw an error, it just quietly returns wrong numbers.
**Solution**: Grepped every controller for `where`/`groupBy` usage on each
candidate field *before* finalizing the encrypted-field list, found this one
conflict, and excluded `category` from encryption (kept the rest). Caught
during a deliberate verification pass, not in production.

### 8. A "security improvement" that would have silently corrupted data
**Problem**: Planned field-level access redaction — hide contact info from
plain `ADMIN` callers, only `SUPERADMIN` sees full detail — mirroring an
existing pattern used for the faculty directory. Implemented it, then
traced how the frontend's edit forms actually populate: `StudentDirectory.tsx`
prefills its edit dialog directly from the (would-be-redacted) list row, with
no separate fetch. If `ADMIN` had received a redacted list, opening a
student to edit their record and clicking Save would have **silently wiped
their phone number and address**, because the form never saw those values in
the first place. The existing "safe" precedent this was modeled on worked
specifically because that endpoint is a read-only directory listing, never
used to populate an editable form — a distinction that wasn't obvious until
tracing the actual data flow.
**Solution**: Reverted the redaction. `ADMIN` has genuine, intended CRUD
authority over exactly these fields in this app's role model, so the
underlying premise ("ADMIN shouldn't see this") didn't hold — the real fix
was recognizing the feature didn't fit, not forcing it in and papering over
the edit-form conflict with a special case. Documented the reasoning
directly in code/handoff rather than silently dropping it.

### 9. Postgres pointed at the wrong (empty) database mid-demo
**Problem**: Right before a live demo, login started failing with `User
"postgres" was denied access` — then, seconds later, a *different* error:
`role "postgres" does not exist`. Two different failure modes for the same
connection string in quick succession pointed at something changing
underneath the app, not an app bug.
**Solution**: `lsof -iTCP:5432` showed a Postgres process running from
`/opt/homebrew/opt/postgresql@16`. `brew list --formula` revealed **three**
separate Postgres installations on the machine (14, 16, 18) — the real
project data had always lived under `postgresql@14`, but `@16` had somehow
ended up bound to port 5432 with a completely fresh, empty data directory
(no `fims_db`, no `postgres` role). Compared data-directory sizes
(`postgresql@14` at 135 MB vs. ~39 MB for the other two, untouched since
install) to confirm which instance actually held the real data before
touching anything. Stopped the two empty instances, started `@14`, confirmed
`SELECT count(*) FROM "User"` returned 844 (matching the real imported
dataset), then restarted the app servers.

### 10. A crash only found by testing with a real HTTP client, not the app's own frontend
**Problem**: The FPMS appraisal-review "submit" endpoint threw
`Cannot read properties of undefined (reading 'rptoComments')` — but only
when called with `curl` and no request body. The frontend always sends
`axios.post(url, {})`, which sets `Content-Type: application/json`
automatically, so this path never triggers from the actual UI.
**Solution**: Found during deliberate end-to-end `curl` verification of the
full appraisal state machine (self-appraise → HOD review → admin finalize →
communicate → grievance), which is exactly the kind of edge case that a
"click through the UI" test would never exercise. Fixed with optional
chaining (`req.body?.rptoComments`) so a missing/empty body degrades
gracefully instead of crashing — the fix costs nothing and closes off a
whole class of "malformed request" 500s, not just this one endpoint.

---

## Key Design Decisions

- **Migrations are hand-authored SQL, always reviewed before applying** —
  never trust an auto-generated diff blindly (problem #2 is exactly why).
- **Encryption via Prisma Client Extensions**, not the deprecated `$use`
  middleware API — the modern, supported approach for this Prisma version,
  and it means encryption is invisible to every controller.
- **Every database change is preceded by a `pg_dump` backup** when it's
  destructive (dropping tables, shrinking an enum) — cheap insurance against
  an irreversible mistake on a real, 700+ row production dataset.
- **Verification means hitting the real running server**, not just
  `tsc --noEmit` — most of the bugs above (problems 7, 9, 10) were only
  found because of curl/database-level checks, not because the code failed
  to compile.
