// server/src/utils/academicYear.ts
// Computes a student's current year label (First/Second/Third/Final Year) on the
// fly from their admission batch relative to a selected academic year, instead of
// trusting a static stored string that would otherwise need manual correction every
// July when every cohort rolls forward one year.

const YEAR_LABELS = ["First Year", "Second Year", "Third Year", "Final Year"];

export function getCurrentAcademicYear(): string {
  const now = new Date();
  const y = now.getFullYear();
  // Same convention already used in FacultySearch.tsx: new academic year starts once
  // the current month is past May (index 5).
  return now.getMonth() > 5 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

function parseAcademicYearStart(ay?: string | null): number | null {
  if (!ay) return null;
  const m = ay.match(/^(\d{4})-(\d{4})$/);
  if (!m) return null;
  return parseInt(m[1], 10);
}

/**
 * Lateral-entry / DSY students join directly into the 2nd year, so they're one
 * year further along than a "Regular" student admitted in the same batch year.
 */
export function computeYearLabel(
  admissionYear: string | null | undefined,
  admissionType: string | null | undefined,
  targetAcademicYear: string
): string {
  const admitStart = parseAcademicYearStart(admissionYear);
  const targetStart = parseAcademicYearStart(targetAcademicYear);
  if (admitStart === null || targetStart === null) return "Unknown";

  const isLateral = (admissionType || "").toLowerCase().includes("lateral");
  const effectiveStart = admitStart - (isLateral ? 1 : 0);
  const yearsElapsed = targetStart - effectiveStart;

  if (yearsElapsed < 0) return "Not Yet Admitted";
  if (yearsElapsed >= YEAR_LABELS.length) return "Graduated";
  return YEAR_LABELS[yearsElapsed];
}
