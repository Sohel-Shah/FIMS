// client/src/utils/studentGrouping.ts
// Shared Department > Branch > Year grouping for student listings. The
// Mechanical department currently runs two branches (Mechanical Engineering
// and Robotics & Artificial Intelligence) under one StudentProfile.department
// value ("Mechanical Engineering") - the branch split lives in `program`
// instead, so it has to be derived rather than queried directly.
export const YEAR_ORDER = ["First Year", "Second Year", "Third Year", "Final Year"];

export function getBranchLabel(department: string, program?: string | null): string {
  if (!program) return department;
  const p = program.trim();
  const pl = p.toLowerCase();
  
  if (department === "Mechanical Engineering") {
    if (pl.includes("robotics") || pl.includes("r&ai")) return "Robotics & Artificial Intelligence";
    if (pl.includes("thermal")) return "MTech - Thermal Engineering";
    if (pl.includes("design")) return "MTech - Design Engineering";
    if (pl.includes("automotive") || pl.includes("auto")) return "MTech - Automotive Engineering";
    if (pl.includes("phd") || pl.includes("ph.d") || pl.includes("doctoral")) return "PhD in Mechanical Engineering";
    return "Mechanical Engineering";
  }
  
  if (department === "Computer Engineering") {
    if (pl.includes("ai & ds") || pl.includes("data science") || pl.includes("artificial intelligence")) {
      if (pl.includes("mtech") || pl.includes("m.tech")) return "MTech - Artificial Intelligence";
      return "BTech Artificial Intelligence & Data Science";
    }
    if (pl.includes("mtech") || pl.includes("m.tech")) return "MTech - Computer Engineering";
    if (pl.includes("phd") || pl.includes("ph.d") || pl.includes("doctoral")) return "PhD in Computer Engineering";
    return "Computer Engineering";
  }

  return p || department;
}

export function matchBranch(
  selectedBranch: string,
  department: string,
  studentProgram?: string | null
): boolean {
  if (!selectedBranch || selectedBranch === "All Branches") return true;
  const branchLabel = getBranchLabel(department, studentProgram);
  if (branchLabel === selectedBranch) return true;
  if (studentProgram && studentProgram === selectedBranch) return true;
  if (studentProgram && studentProgram.toLowerCase().includes(selectedBranch.toLowerCase())) return true;
  if (selectedBranch.toLowerCase().includes((studentProgram || '').toLowerCase())) return true;
  return false;
}

export interface StudentGroup<T> {
  branch: string;
  year: string;
  students: T[];
}

export const ACADEMIC_LEVELS = [
  "All Levels",
  "Undergraduate (UG)",
  "Postgraduate (PG)",
  "Doctoral (PhD)",
  "Diploma"
];

export function getLevelCategory(levelOrProgramStr?: string | null): string {
  if (!levelOrProgramStr) return "Undergraduate (UG)";
  const s = levelOrProgramStr.trim().toLowerCase();
  if (s.includes("phd") || s.includes("ph.d") || s.includes("doctoral")) return "Doctoral (PhD)";
  if (
    (s.includes("pg") || s.includes("postgraduate") || s.includes("mtech") || s.includes("m.tech") || s.includes("master") || s.includes("m.e") || s.includes("me ") || s.includes("msc") || s.includes("m.sc") || s.includes("mba")) &&
    !s.includes("btech") && !s.includes("b.tech")
  ) {
    return "Postgraduate (PG)";
  }
  if (s.includes("diploma") || s.includes("polytechnic")) return "Diploma";
  return "Undergraduate (UG)";
}

export function matchAcademicLevel(
  selectedLevel: string,
  studentProgram?: string | null,
  programLevel?: string | null
): boolean {
  if (!selectedLevel || selectedLevel === "All Levels") return true;
  
  if (programLevel) {
    const categoryFromProg = getLevelCategory(programLevel);
    if (categoryFromProg === selectedLevel) return true;
  }

  const categoryFromStudent = getLevelCategory(studentProgram);
  return categoryFromStudent === selectedLevel;
}

export function getAvailableYearLevels(
  academicLevel: string,
  branch: string,
  programs: any[]
): string[] {
  let duration = 4;
  if (branch && branch !== 'All Branches') {
    const prog = programs.find(
      (p) =>
        p.name === branch ||
        getBranchLabel(p.department, p.name) === branch ||
        p.code === branch ||
        p.specialization === branch
    );
    if (prog && prog.durationYears) {
      duration = prog.durationYears;
    } else {
      const cat = getLevelCategory(branch);
      if (cat === 'Postgraduate (PG)') duration = 2;
      else if (cat === 'Diploma') duration = 3;
      else if (cat === 'Doctoral (PhD)') duration = 3;
      else duration = 4;
    }
  } else if (academicLevel && academicLevel !== 'All Levels') {
    const cat = getLevelCategory(academicLevel);
    if (cat === 'Postgraduate (PG)') duration = 2;
    else if (cat === 'Diploma') duration = 3;
    else if (cat === 'Doctoral (PhD)') duration = 3;
    else duration = 4;
  }

  if (duration === 2) {
    return ["All Years", "First Year", "Second Year", "Graduated"];
  }
  if (duration === 3) {
    return ["All Years", "First Year", "Second Year", "Third Year", "Graduated"];
  }
  return ["All Years", "First Year", "Second Year", "Third Year", "Final Year", "Graduated"];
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
