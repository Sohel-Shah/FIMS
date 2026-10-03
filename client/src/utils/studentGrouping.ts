// client/src/utils/studentGrouping.ts
// Shared Department > Branch > Year grouping for student listings. The
// Mechanical department currently runs two branches (Mechanical Engineering
// and Robotics & Artificial Intelligence) under one StudentProfile.department
// value ("Mechanical Engineering") - the branch split lives in `program`
// instead, so it has to be derived rather than queried directly.
export const YEAR_ORDER = ["First Year", "Second Year", "Third Year", "Final Year"];

export function getBranchLabel(department: string, program?: string | null): string {
  if (department === "Mechanical Engineering") {
    if (program && program.toLowerCase().includes("robotics")) return "Robotics & Artificial Intelligence";
    return "Mechanical Engineering";
  }
  return department;
}

export interface StudentGroup<T> {
  branch: string;
  year: string;
  students: T[];
}

export function groupStudents<T extends { department: string; program?: string | null; currentYear: string }>(
  students: T[]
): StudentGroup<T>[] {
  const buckets = new Map<string, T[]>();
  for (const s of students) {
    const branch = getBranchLabel(s.department, s.program);
    const key = `${branch}::${s.currentYear}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(s);
  }

  const branches = [...new Set(students.map((s) => getBranchLabel(s.department, s.program)))].sort();
  const groups: StudentGroup<T>[] = [];
  for (const branch of branches) {
    for (const year of YEAR_ORDER) {
      const key = `${branch}::${year}`;
      if (buckets.has(key)) groups.push({ branch, year, students: buckets.get(key)! });
    }
    for (const [key, list] of buckets) {
      const [b, y] = key.split("::");
      if (b === branch && !YEAR_ORDER.includes(y)) groups.push({ branch, year: y, students: list });
    }
  }
  return groups;
}
