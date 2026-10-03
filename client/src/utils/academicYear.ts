// client/src/utils/academicYear.ts
// Mirrors server/src/utils/academicYear.ts's getCurrentAcademicYear() so the
// "new academic year starts once the month is past May" rule lives in one
// place on the client instead of being reimplemented per page.

export function getCurrentAcademicYear(): string {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() > 5 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

// Generates a descending list of academic-year strings for select dropdowns:
// next year down to `yearsBack` years ago (default 15).
export function getAcademicYears(yearsBack: number = 15): string[] {
  const years: string[] = [];
  const current = new Date().getFullYear();
  for (let i = -1; i < yearsBack; i++) {
    years.push(`${current - i}-${current - i + 1}`);
  }
  return years;
}
