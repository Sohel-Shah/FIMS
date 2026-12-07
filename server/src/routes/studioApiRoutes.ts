// server/src/routes/studioApiRoutes.ts
import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import PdfPrinter from 'pdfmake';
import prisma from '../lib/prisma';
import { hashPassword } from '../utils/authUtils';
import { computeYearLabel, getCurrentAcademicYear } from '../utils/academicYear';

const router = Router();
const pdfFonts = {
  Roboto: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique'
  }
};
const pdfPrinter = new PdfPrinter(pdfFonts);

const DATA_DIR = path.join(process.cwd(), 'uploads');
const COURSES_DATA_FILE = path.join(DATA_DIR, 'studio_courses_data.json');
const USERS_ACCESS_FILE = path.join(DATA_DIR, 'studio_user_access.json');
const COURSE_STATES_DIR = path.join(DATA_DIR, 'studio_course_states');
const SYLLABI_DIR = path.join(DATA_DIR, 'syllabi');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(COURSE_STATES_DIR)) fs.mkdirSync(COURSE_STATES_DIR, { recursive: true });
if (!fs.existsSync(SYLLABI_DIR)) fs.mkdirSync(SYLLABI_DIR, { recursive: true });

const syllabusStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(SYLLABI_DIR)) fs.mkdirSync(SYLLABI_DIR, { recursive: true });
    cb(null, SYLLABI_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '.pdf') || '.pdf';
    const base = path.basename(file.originalname || 'syllabus', ext).replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 60);
    cb(null, `syllabus-${base}-${Date.now()}${ext}`);
  }
});

const syllabusUpload = multer({
  storage: syllabusStorage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedExt = /\.(pdf|doc|docx|txt)$/i;
    if (allowedExt.test(file.originalname || '') || file.mimetype === 'application/pdf' || file.mimetype.includes('word') || file.mimetype === 'text/plain') {
      return cb(null, true);
    }
    cb(new Error('Only PDF, DOC, DOCX, or TXT syllabus files are supported.'));
  }
});

// Initial Default Course (Refrigeration & Air Conditioning)
const DEFAULT_COURSES = [
  {
    id: "RAC-2026-27",
    courseId: "RAC-2026-27",
    code: "ME401",
    name: "Refrigeration & Air Conditioning",
    course: "Refrigeration & Air Conditioning",
    department: "Mechanical Engineering",
    semester: "VII",
    academicYear: "2026-27",
    credits: 3,
    category: "PCC",
    ltp: "3-0-0-0",
    faculty: "Dr. S. K. Patil",
    facultyEmail: "faculty@coeptech.ac.in",
    accessLevel: "owner",
    role: "owner"
  },
  {
    id: "THERMO-2026-27",
    courseId: "THERMO-2026-27",
    code: "ME201",
    name: "Thermodynamics",
    course: "Thermodynamics",
    department: "Mechanical Engineering",
    semester: "III",
    academicYear: "2026-27",
    credits: 4,
    category: "BSC",
    ltp: "3-1-0-0",
    faculty: "Dr. A. V. Joshi",
    facultyEmail: "faculty@coeptech.ac.in",
    accessLevel: "owner",
    role: "owner"
  },
  {
    id: "DOM-2025-26",
    courseId: "DOM-2025-26",
    code: "ME302",
    name: "Dynamics of Machinery",
    course: "Dynamics of Machinery",
    department: "Mechanical Engineering",
    semester: "V",
    academicYear: "2025-26",
    credits: 3,
    category: "PCC",
    ltp: "3-0-2-0",
    faculty: "Prof. N. R. Kulkarni",
    facultyEmail: "faculty@coeptech.ac.in",
    accessLevel: "owner",
    role: "owner"
  }
];

function getStoredCourses(): any[] {
  try {
    if (fs.existsSync(COURSES_DATA_FILE)) {
      const raw = fs.readFileSync(COURSES_DATA_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading studio courses:', e);
  }
  return DEFAULT_COURSES;
}

function saveStoredCourses(courses: any[]) {
  try {
    fs.writeFileSync(COURSES_DATA_FILE, JSON.stringify(courses, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving studio courses:', e);
  }
}

function getUserAccessMap(): Record<string, any[]> {
  try {
    if (fs.existsSync(USERS_ACCESS_FILE)) {
      const raw = fs.readFileSync(USERS_ACCESS_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading user access map:', e);
  }
  return {};
}

function saveUserAccessMap(map: Record<string, any[]>) {
  try {
    fs.writeFileSync(USERS_ACCESS_FILE, JSON.stringify(map, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving user access map:', e);
  }
}

function getCourseStateFile(courseId: string) {
  const safeId = courseId.replace(/[^a-zA-Z0-9_\-]/g, '_');
  return path.join(COURSE_STATES_DIR, `${safeId}.json`);
}

function loadCourseState(courseId: string): any {
  const plannerCourses = getPlannerCourses();
  const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const matchedCourse = plannerCourses.find((x: any) =>
    x.id === courseId ||
    x.courseId === courseId ||
    x.code === courseId ||
    (norm(courseId) && norm(x.code) === norm(courseId))
  );

  // Try direct courseId file first, then matched code/id state file
  const candidateIds = Array.from(new Set([
    courseId,
    matchedCourse?.id,
    matchedCourse?.code
  ].filter(Boolean) as string[]));

  for (const cid of candidateIds) {
    const filePath = getCourseStateFile(cid);
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        const resolvedSyllabusFile = matchedCourse?.syllabusFile || parsed.syllabusFile || parsed.course?.syllabusFile || null;
        if (matchedCourse) {
          parsed.course = {
            ...(parsed.course || {}),
            id: matchedCourse.id,
            courseId: courseId,
            code: matchedCourse.code,
            name: matchedCourse.name,
            department: matchedCourse.department,
            programId: matchedCourse.programId,
            programCode: matchedCourse.programCode,
            programName: matchedCourse.programName,
            programmeName: matchedCourse.programmeName,
            branch: matchedCourse.branch,
            degree: matchedCourse.degree,
            degreeLevel: matchedCourse.degreeLevel,
            semester: matchedCourse.semester,
            academicYear: matchedCourse.academicYear,
            credits: matchedCourse.credits,
            courseType: matchedCourse.category,
            category: matchedCourse.category,
            lectureHrs: matchedCourse.lectureHrs,
            tutorialHrs: matchedCourse.tutorialHrs,
            practicalHrs: matchedCourse.practicalHrs,
            selfStudyHrs: matchedCourse.selfStudyHrs,
            assignments: matchedCourse.assignments,
            faculty: matchedCourse.faculty,
            facultyName: matchedCourse.facultyName,
            syllabusFile: resolvedSyllabusFile
          };
          parsed.syllabusFile = resolvedSyllabusFile;
          parsed.department = matchedCourse.department;
          parsed.programName = matchedCourse.programName;
          parsed.academicYear = matchedCourse.academicYear;
          parsed.selectedSemester = matchedCourse.semester;
          parsed.facultyName = matchedCourse.faculty || matchedCourse.facultyName || 'Unassigned';
        } else if (resolvedSyllabusFile) {
          parsed.syllabusFile = resolvedSyllabusFile;
          if (parsed.course) parsed.course.syllabusFile = resolvedSyllabusFile;
        }
        return parsed;
      }
    } catch (e) {
      console.error(`Error reading course state for ${cid}:`, e);
    }
  }

  return {
    course: matchedCourse || {
      id: courseId,
      courseId: courseId,
      code: courseId,
      name: "Course",
      department: "Mechanical Engineering",
      programName: "",
      semester: "Sem 1",
      academicYear: "2026-27",
      faculty: "Unassigned",
      facultyName: "Unassigned",
      assignments: []
    },
    facultyName: matchedCourse?.faculty || matchedCourse?.facultyName || 'Unassigned',
    department: matchedCourse?.department || "Mechanical Engineering",
    programName: matchedCourse?.programName || "",
    academicYear: matchedCourse?.academicYear || "2026-27",
    selectedSemester: matchedCourse?.semester || "Sem 1",
    exams: [],
    papers: [],
    students: [],
    marksState: {},
    copoMap: {},
    feedback: [],
    teachingPlan: null
  };
}

function saveCourseState(courseId: string, state: any) {
  const filePath = getCourseStateFile(courseId);
  try {
    fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf-8');
  } catch (e) {
    console.error(`Error saving course state for ${courseId}:`, e);
  }
}

// ==========================================
// 1. /api/courses ROUTES
// ==========================================

function getPlannerDataFile(): string {
  const candidates = [
    path.join(process.cwd(), 'uploads', 'academic_planner_data.json'),
    path.join(process.cwd(), 'server', 'uploads', 'academic_planner_data.json'),
    path.resolve(__dirname, '..', '..', 'uploads', 'academic_planner_data.json'),
    path.resolve(__dirname, '..', 'uploads', 'academic_planner_data.json')
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

function inferProgramLevel(prog: any): 'UG' | 'PG' | 'PhD' {
  const levelStr = String(prog?.level || prog?.degreeLevel || '').toUpperCase().trim();
  if (levelStr === 'PHD') return 'PhD';
  if (levelStr === 'PG') return 'PG';
  if (levelStr === 'UG') return 'UG';
  const hint = `${prog?.type || ''} ${prog?.degree || ''} ${prog?.name || ''}`.toLowerCase();
  if (hint.includes('phd') || hint.includes('ph.d')) return 'PhD';
  if (hint.includes('pg') || hint.includes('mtech') || hint.includes('m.tech') || hint.includes('m.e') || hint.includes('master')) return 'PG';
  return 'UG';
}

function readSavedCourseStateMeta(ids: string[]): any {
  for (const cid of ids) {
    if (!cid) continue;
    const fp = getCourseStateFile(cid);
    try {
      if (fs.existsSync(fp)) {
        const parsed = JSON.parse(fs.readFileSync(fp, 'utf-8'));
        return parsed;
      }
    } catch { }
  }
  return null;
}

function getPlannerCourses(): any[] {
  try {
    const file = getPlannerDataFile();
    if (!fs.existsSync(file)) return [];
    const raw = fs.readFileSync(file, 'utf-8');
    const allData = JSON.parse(raw);
    const depts = allData.departments ? Object.values(allData.departments) : [allData];
    const extracted: any[] = [];
    const globalActiveYear = allData.academicYears?.find((y: any) => y.isActive)?.label || '2026-27';

    for (const dept of (depts as any[])) {
      if (!dept || typeof dept !== 'object') continue;
      const deptName = dept.department || 'Mechanical Engineering';
      const deptActiveYear =
        dept.academicYears?.find((y: any) => y.isActive)?.label ||
        dept.versions?.find((v: any) => v.status === 'Active' || v.isDefault)?.academicYear ||
        globalActiveYear;

      const facultyById = new Map<string, any>();
      const facultyByName = new Map<string, any>();
      for (const f of (dept.faculty || [])) {
        if (!f) continue;
        if (f.id) facultyById.set(String(f.id), f);
        if (f.empId) facultyById.set(String(f.empId), f);
        if (f.name) facultyByName.set(String(f.name).trim().toLowerCase(), f);
      }

      for (const prog of (dept.programs || [])) {
        const progId = prog.id || prog.code || prog.name;
        const progCode = prog.code || prog.id || '';
        const progName = prog.name || 'Programme';
        const degreeLevel = inferProgramLevel(prog);
        const progDegree = prog.degree || (degreeLevel === 'PG' ? 'MTech' : degreeLevel === 'PhD' ? 'PhD' : 'BTech');
        const semCount = Array.isArray(prog.semesters) && prog.semesters.length > 0
          ? prog.semesters.length
          : (degreeLevel === 'PG' ? 4 : degreeLevel === 'PhD' ? 6 : 8);

        for (const sem of (prog.semesters || [])) {
          const semNum = Number(sem.sem) || 1;
          for (const c of (sem.courses || [])) {
            const courseCode = String(c.code || c.id || '').trim();
            const courseName = String(c.title || c.name || courseCode).trim();
            if (!courseCode && !courseName) continue;

            const l = Number(c.L ?? 3);
            const t = Number(c.T ?? 0);
            const p = Number(c.P ?? 0);
            const s = Number(c.S ?? 0);
            const rawAssignments = Array.isArray(c.assignments) ? c.assignments : [];
            const assignments = rawAssignments.map((a: any) => {
              const matchedFac =
                (a?.facultyId && facultyById.get(String(a.facultyId))) ||
                (a?.facultyName && facultyByName.get(String(a.facultyName).trim().toLowerCase())) ||
                null;
              const email = String(a?.email || a?.facultyEmail || matchedFac?.email || '').trim().toLowerCase();
              return {
                ...a,
                facultyName: a?.facultyName || a?.name || matchedFac?.name || '',
                facultyEmail: email,
                email
              };
            });
            const assignedNames = assignments.map((a: any) => a?.facultyName || a?.name).filter(Boolean);
            const assignedFacultyEmails = Array.from(new Set(assignments.map((a: any) => a?.facultyEmail || a?.email).filter(Boolean)));
            const assignedFacultyIds = Array.from(new Set(assignments.map((a: any) => a?.facultyId).filter(Boolean).map(String)));
            const primaryFac = assignedNames.length > 0 ? assignedNames.join(', ') : 'Unassigned';

            const savedMeta = readSavedCourseStateMeta([c.id, courseCode]);

            extracted.push({
              id: c.id || courseCode,
              courseId: c.id || courseCode,
              code: courseCode,
              name: courseName,
              course: courseName,
              title: courseName,
              department: deptName,
              programId: progId,
              programCode: progCode,
              programName: progName,
              programmeName: progName,
              program: progName,
              branch: progName,
              degree: progDegree,
              degreeLevel,
              semCount,
              semesterNumber: semNum,
              semester: `Sem ${semNum}`,
              selectedSemester: `Sem ${semNum}`,
              academicYear: c.academicYear || prog.academicYear || deptActiveYear || '2026-27',
              credits: Number(c.credits ?? (l + t + Math.floor(p / 2))) || 3,
              category: c.category || 'PCC',
              courseType: c.category || 'PCC',
              L: l,
              T: t,
              P: p,
              S: s,
              lectureHrs: l,
              tutorialHrs: t,
              practicalHrs: p,
              selfStudyHrs: s,
              ltp: `${l}-${p}-${t}-${s}`,
              assignments,
              assignedFacultyEmails,
              assignedFacultyIds,
              faculty: primaryFac,
              facultyName: primaryFac,
              facultyEmail: assignedFacultyEmails[0] || '',
              coStatements: savedMeta?.coStatements || undefined,
              courseOutcomes: savedMeta?.courseOutcomes || undefined,
              syllabusFile: c.syllabusFile || savedMeta?.syllabusFile || savedMeta?.course?.syllabusFile || null,
              theoryTE: savedMeta?.course?.theoryTE ?? 20,
              theoryMSE: savedMeta?.course?.theoryMSE ?? 30,
              theoryESE: savedMeta?.course?.theoryESE ?? 50,
              accessLevel: 'owner',
              role: 'owner'
            });
          }
        }
      }
    }
    return extracted;
  } catch (e) {
    console.error('Error extracting planner courses for studio:', e);
    return [];
  }
}

function syncSyllabusToPlannerAndState(
  identifiers: { id?: string; code?: string; department?: string; programName?: string },
  syllabusMeta: any | null
): { matchedCourseIds: string[] } {
  const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const idStr = String(identifiers.id || '').trim();
  const codeStr = String(identifiers.code || '').trim();
  const normId = norm(idStr);
  const normCode = norm(codeStr);
  const deptNorm = norm(identifiers.department || '');
  const progNorm = norm(identifiers.programName || '');
  const matchedCourseIds: string[] = [];

  if (idStr) matchedCourseIds.push(idStr);
  if (codeStr && !matchedCourseIds.includes(codeStr)) matchedCourseIds.push(codeStr);

  // 1. Sync into academic_planner_data.json
  try {
    const plannerFile = getPlannerDataFile();
    if (fs.existsSync(plannerFile)) {
      const allData = JSON.parse(fs.readFileSync(plannerFile, 'utf-8'));
      const depts = allData.departments ? Object.values(allData.departments) : [allData];
      let updatedPlanner = false;

      for (const dept of (depts as any[])) {
        if (!dept || typeof dept !== 'object') continue;
        if (deptNorm && norm(dept.department || '') && norm(dept.department || '') !== deptNorm) continue;
        for (const prog of (dept.programs || [])) {
          if (progNorm && norm(prog.name || '') && norm(prog.name || '') !== progNorm && norm(prog.id || '') !== progNorm) continue;
          for (const sem of (prog.semesters || [])) {
            for (const c of (sem.courses || [])) {
              const cId = String(c.id || '').trim();
              const cCode = String(c.code || '').trim();
              const matches =
                (idStr && cId === idStr) ||
                (codeStr && cCode === codeStr) ||
                (normId && (norm(cId) === normId || norm(cCode) === normId)) ||
                (normCode && norm(cCode) === normCode);
              if (matches) {
                if (syllabusMeta) {
                  c.syllabusFile = syllabusMeta;
                } else {
                  delete c.syllabusFile;
                }
                if (cId && !matchedCourseIds.includes(cId)) matchedCourseIds.push(cId);
                if (cCode && !matchedCourseIds.includes(cCode)) matchedCourseIds.push(cCode);
                updatedPlanner = true;
              }
            }
          }
        }
      }

      if (updatedPlanner) {
        fs.writeFileSync(plannerFile, JSON.stringify(allData, null, 2), 'utf-8');
      }
    }
  } catch (e) {
    console.error('Error syncing syllabus to academic_planner_data.json:', e);
  }

  // 2. Sync into studio_course_states/<cid>.json for all matching IDs/codes
  for (const cid of matchedCourseIds) {
    if (!cid) continue;
    try {
      const stateFile = getCourseStateFile(cid);
      const state = fs.existsSync(stateFile)
        ? JSON.parse(fs.readFileSync(stateFile, 'utf-8'))
        : loadCourseState(cid);
      state.syllabusFile = syllabusMeta;
      if (!state.course) state.course = { id: cid, code: codeStr || cid };
      state.course.syllabusFile = syllabusMeta;
      saveCourseState(cid, state);
    } catch (e) {
      console.error(`Error syncing syllabus state for ${cid}:`, e);
    }
  }

  return { matchedCourseIds };
}

function extractSimplePdfInsights(buffer: Buffer) {
  try {
    // Extract readable ASCII text segments from uncompressed PDF streams as best-effort insight
    const rawText = buffer.toString('latin1')
      .replace(/[^\x20-\x7E\r\n]/g, ' ')
      .replace(/\s+/g, ' ');
    const coMatches: any[] = [];
    const coRegex = /\b(CO[1-6])\s*[:\-–.]?\s*([A-Z][^.]{12,180}\.)/g;
    let match;
    const seenCo = new Set<string>();
    while ((match = coRegex.exec(rawText)) !== null && coMatches.length < 6) {
      const coId = match[1].toUpperCase();
      if (!seenCo.has(coId)) {
        seenCo.add(coId);
        coMatches.push({ id: coId, desc: match[2].trim(), bloom: 'L2' });
      }
    }
    return {
      courseOutcomes: coMatches,
      units: []
    };
  } catch {
    return { courseOutcomes: [], units: [] };
  }
}

// GET /api/courses & /api/courses/catalog (Sourced strictly from Curriculum Oversight)
router.get('/courses/catalog', (req: Request, res: Response) => {
  const courses = getPlannerCourses();
  const academicYear = req.query.academicYear as string;
  if (academicYear && academicYear !== 'ALL') {
    const normYear = academicYear.replace(/[^0-9]/g, '');
    const filtered = courses.filter(c => !c.academicYear || c.academicYear.replace(/[^0-9]/g, '') === normYear);
    return res.json(filtered);
  }
  res.json(courses);
});

router.get('/courses', async (req: Request, res: Response) => {
  try {
    let courses = getPlannerCourses();
    const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    // Optional server-side filtering if query params are supplied
    const qDept = req.query.department as string;
    const qProg = (req.query.program || req.query.programName || req.query.programId) as string;
    const qYear = req.query.academicYear as string;
    const qSem = req.query.semester as string;

    if (qDept && qDept !== 'ALL') {
      const target = qDept.toLowerCase().trim();
      courses = courses.filter(c => String(c.department || '').toLowerCase().trim() === target);
    }
    if (qProg && qProg !== 'ALL') {
      const target = qProg.toLowerCase().trim();
      courses = courses.filter(c =>
        String(c.programName || '').toLowerCase().trim() === target ||
        String(c.programId || '').toLowerCase().trim() === target ||
        String(c.programCode || '').toLowerCase().trim() === target
      );
    }
    if (qYear && qYear !== 'ALL') {
      const target = qYear.replace(/–/g, '-').trim();
      courses = courses.filter(c => String(c.academicYear || '').replace(/–/g, '-').trim().startsWith(target));
    }
    if (qSem && qSem !== 'ALL') {
      const targetNum = parseInt(String(qSem).replace(/\D/g, ''), 10);
      if (targetNum) {
        courses = courses.filter(c => c.semesterNumber === targetNum);
      }
    }

    // Fallback faculty enrichment from PostgreSQL Course table ONLY if planner course has no assignments
    try {
      const dbCourses: any[] = await (prisma as any).course.findMany({
        include: {
          faculty: { select: { firstName: true, lastName: true, user: { select: { email: true } } } }
        }
      });
      if (dbCourses && dbCourses.length > 0) {
        for (const dc of dbCourses) {
          const dcNorm = norm(dc.courseCode || '');
          const dcDept = norm(dc.department || '');
          const existing = courses.find((c: any) =>
            norm(c.code || '') === dcNorm &&
            (!dcDept || norm(c.department || '') === dcDept)
          );
          const facName = dc.faculty ? `${dc.faculty.firstName || ''} ${dc.faculty.lastName || ''}`.trim() : null;
          if (existing && facName && (!existing.assignments || existing.assignments.length === 0)) {
            existing.faculty = facName;
            existing.facultyName = facName;
            existing.assignments = [{ facultyName: facName }];
          }
        }
      }
    } catch { }

    res.json(courses);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/courses/extract-syllabus (Upload Official Syllabus PDF in CO-PO Setup + Two-Way Sync)
router.post('/courses/extract-syllabus', syllabusUpload.single('file'), (req: Request, res: Response) => {
  try {
    const file = (req as any).file;
    if (!file) {
      return res.status(400).json({ error: 'No syllabus file uploaded.' });
    }
    const { courseId, courseCode, department, programName, source } = req.body || {};
    const syllabusMeta = {
      fileName: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/syllabi/${file.filename}`,
      uploadedAt: new Date().toISOString(),
      uploadedFrom: source || 'copo-studio'
    };

    if (courseId || courseCode) {
      syncSyllabusToPlannerAndState(
        { id: courseId, code: courseCode || courseId, department, programName },
        syllabusMeta
      );
    }

    let insights = { courseOutcomes: [] as any[], units: [] as any[] };
    try {
      const buf = fs.readFileSync(file.path);
      insights = extractSimplePdfInsights(buf);
    } catch { }

    return res.status(200).json({
      success: true,
      syllabusFile: syllabusMeta,
      courseOutcomes: insights.courseOutcomes,
      units: insights.units,
      message: 'Syllabus PDF uploaded and synchronized.'
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to process syllabus upload' });
  }
});

// POST /api/courses/:id/syllabus-upload (Upload syllabus from Curriculum Builder or Course Setup + Two-Way Sync)
router.post('/courses/:id/syllabus-upload', syllabusUpload.single('file'), (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const file = (req as any).file;
    if (!file) {
      return res.status(400).json({ error: 'No syllabus file uploaded.' });
    }
    const { courseCode, department, programName, source } = req.body || {};
    const syllabusMeta = {
      fileName: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/syllabi/${file.filename}`,
      uploadedAt: new Date().toISOString(),
      uploadedFrom: source || 'curriculum-builder'
    };

    const { matchedCourseIds } = syncSyllabusToPlannerAndState(
      { id, code: courseCode || id, department, programName },
      syllabusMeta
    );

    return res.status(200).json({
      success: true,
      syllabusFile: syllabusMeta,
      matchedCourseIds,
      message: 'Syllabus uploaded and synced across Curriculum Builder and Course & CO-PO Setup.'
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to upload syllabus' });
  }
});

// DELETE /api/courses/:id/syllabus
router.delete('/courses/:id/syllabus', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const courseCode = (req.query.courseCode as string) || '';
    const department = (req.query.department as string) || '';
    const programName = (req.query.programName as string) || '';

    syncSyllabusToPlannerAndState(
      { id, code: courseCode || id, department, programName },
      null
    );
    return res.status(200).json({ success: true, message: 'Syllabus attachment removed.' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Eligible Students from Student Directory (Department + Branch/Program + Semester + Academic Year)
function matchStudentBranch(department: string, studentProgram: string | null | undefined, targetProgram: string): boolean {
  if (!targetProgram || targetProgram === 'ALL') return true;
  const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const tp = String(targetProgram || '').toLowerCase().trim();
  const sp = String(studentProgram || '').toLowerCase().trim();
  if (!sp) return false;

  // Distinguish degree tiers strictly (UG BTech vs PG MTech vs PhD)
  const targetIsPg = tp.includes('mtech') || tp.includes('m.tech') || tp.includes('pg');
  const studentIsPg = sp.includes('mtech') || sp.includes('m.tech') || sp.includes('pg');
  const targetIsPhd = tp.includes('phd') || tp.includes('ph.d');
  const studentIsPhd = sp.includes('phd') || sp.includes('ph.d');
  if (targetIsPg !== studentIsPg || targetIsPhd !== studentIsPhd) return false;

  if (norm(sp) === norm(tp)) return true;

  // Match specialized branches cleanly (e.g. Automotive, Thermal, Design, Robotics, AI & DS)
  const keywords = ['automotive', 'thermal', 'design', 'robotics', 'aids', 'artificial intelligence', 'information security', 'structural', 'construction'];
  for (const kw of keywords) {
    if (tp.includes(kw)) return sp.includes(kw);
    if (sp.includes(kw) && !tp.includes(kw)) return false;
  }

  return norm(sp).includes(norm(tp)) || norm(tp).includes(norm(sp)) || (tp.includes(department.toLowerCase()) && !keywords.some(kw => sp.includes(kw)));
}

function parseSemInt(val: any): number | null {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number' && !isNaN(val)) return val;
  const s = String(val).trim().toUpperCase();
  const m = s.match(/(\d+)/);
  if (m) return parseInt(m[1], 10);
  if (/\bVIII\b/.test(s) || s === 'VIII') return 8;
  if (/\bVII\b/.test(s) || s === 'VII') return 7;
  if (/\bVI\b/.test(s) || s === 'VI') return 6;
  if (/\bIV\b/.test(s) || s === 'IV') return 4;
  if (/\bV\b/.test(s) || s === 'V') return 5;
  if (/\bIII\b/.test(s) || s === 'III') return 3;
  if (/\bII\b/.test(s) || s === 'II') return 2;
  if (/\bI\b/.test(s) || s === 'I') return 1;
  return null;
}

function matchStudentSemesterAndYear(s: any, targetSemNum: number | null, targetAcademicYear: string): boolean {
  const computedYear = computeYearLabel(s.admissionYear, s.admissionType || 'Regular', targetAcademicYear);
  const compLower = String(computedYear || '').toLowerCase();
  if (compLower === 'graduated' || compLower === 'not admitted' || compLower === 'alumni') {
    return false;
  }
  if (targetSemNum) {
    if (s.semester !== null && s.semester !== undefined) {
      return Number(s.semester) === targetSemNum;
    }
    const yearIdx = targetSemNum <= 2 ? 'first year' : targetSemNum <= 4 ? 'second year' : targetSemNum <= 6 ? 'third year' : 'final year';
    if (compLower.includes('year') && !compLower.includes(yearIdx)) {
      return false;
    }
  }
  return true;
}

// GET /api/courses/:id/eligible-students
router.get('/courses/:id/eligible-students', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const courses = getPlannerCourses();
    const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const matchedCourse = courses.find((c: any) =>
      c.id === id || c.courseId === id || c.code === id || (norm(id) && norm(c.code) === norm(id))
    );

    const department = String(req.query.department || matchedCourse?.department || '').trim();
    const programName = String(req.query.programName || req.query.branch || matchedCourse?.programName || '').trim();
    const semRaw = req.query.semester ?? matchedCourse?.semesterNumber ?? matchedCourse?.semester;
    const targetSemNum = parseSemInt(semRaw);
    const academicYear = String(req.query.academicYear || matchedCourse?.academicYear || getCurrentAcademicYear()).replace(/–/g, '-').trim();
    const q = String(req.query.query || '').trim().toLowerCase();

    let students: any[] = [];
    try {
      const where: any = {
        status: { notIn: ['Dropped', 'Terminated'] }
      };
      if (department && department !== 'ALL' && department !== 'All Departments') {
        where.department = { equals: department, mode: 'insensitive' };
      }
      const dbStudents = await prisma.studentProfile.findMany({
        where,
        include: { user: { select: { email: true } } },
        orderBy: [{ prn: 'asc' }, { firstName: 'asc' }]
      });

      students = dbStudents
        .filter((s) => {
          if (programName && programName !== 'ALL') {
            if (!matchStudentBranch(s.department, s.program, programName)) return false;
          }
          if (!matchStudentSemesterAndYear(s, targetSemNum, academicYear)) return false;
          if (q) {
            const fullName = `${s.firstName || ''} ${s.middleName || ''} ${s.lastName || ''}`.toLowerCase();
            const email = String(s.personalEmail || s.user?.email || '').toLowerCase();
            if (!fullName.includes(q) && !String(s.prn || '').toLowerCase().includes(q) && !email.includes(q)) {
              return false;
            }
          }
          return true;
        })
        .map((s) => ({
          id: s.id,
          studentProfileId: s.id,
          prn: s.prn,
          roll: s.prn,
          rollNo: s.prn,
          misNo: s.prn,
          mis: s.prn,
          name: [s.firstName, s.middleName, s.lastName].filter(Boolean).join(' ').trim(),
          mobile: s.contactNo || '—',
          phone: s.contactNo || '—',
          email: s.user?.email || s.personalEmail || '—',
          department: s.department,
          program: s.program || programName || '',
          division: s.division || '',
          div: s.division || '',
          semester: String(s.semester || targetSemNum || '1'),
          admission: s.admissionYear || '',
          academicYear: academicYear,
          acadYear: academicYear
        }));
    } catch (dbErr) {
      // Non-fatal if DB unavailable in isolated environment
      students = [];
    }

    return res.status(200).json({
      students,
      scope: { department, programName, semester: targetSemNum, academicYear }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/courses/:id/students/export-pdf
router.post('/courses/:id/students/export-pdf', (req: Request, res: Response) => {
  try {
    const {
      courseCode = req.params.id,
      courseName = 'Course',
      department = '',
      programName = '',
      semester = '',
      academicYear = '',
      facultyName = '',
      students = []
    } = req.body || {};

    const formatDivPdf = (val: any) => {
      const clean = String(val || '').trim();
      if (!clean || clean === '-' || clean === '—') return '—';
      if (/^div\b/i.test(clean)) return clean.replace(/^div/i, 'Div');
      return `Div ${clean}`;
    };

    const rows = Array.isArray(students) ? students : [];
    const tableBody: any[] = [
      [
        { text: '#', bold: true, fillColor: '#f1f5f9', fontSize: 9 },
        { text: 'MIS No. / PRN', bold: true, fillColor: '#f1f5f9', fontSize: 9 },
        { text: 'Student Name', bold: true, fillColor: '#f1f5f9', fontSize: 9 },
        { text: 'Mobile No.', bold: true, fillColor: '#f1f5f9', fontSize: 9 },
        { text: 'Email ID', bold: true, fillColor: '#f1f5f9', fontSize: 9 },
        { text: 'Sem', bold: true, fillColor: '#f1f5f9', fontSize: 9 },
        { text: 'DIV', bold: true, fillColor: '#f1f5f9', fontSize: 9 },
        { text: 'Admission', bold: true, fillColor: '#f1f5f9', fontSize: 9 }
      ]
    ];

    rows.forEach((s: any, idx: number) => {
      const mis = s.misNo || s.mis || s.rollNo || s.roll || s.prn || s.id || '-';
      tableBody.push([
        { text: String(idx + 1), fontSize: 8.5, alignment: 'center' },
        { text: String(mis), fontSize: 8.5 },
        { text: String(s.name || '-'), fontSize: 8.5, bold: true },
        { text: String(s.mobile || s.phone || '-'), fontSize: 8.5 },
        { text: String(s.email || '-'), fontSize: 8 },
        { text: String(s.semester || semester || '-'), fontSize: 8.5, alignment: 'center' },
        { text: formatDivPdf(s.division || s.div), fontSize: 8.5, alignment: 'center' },
        { text: String(s.admission || s.admissionYear || '-'), fontSize: 8.5, alignment: 'center' }
      ]);
    });

    if (rows.length === 0) {
      tableBody.push([{ text: 'No enrolled students found for the active filter.', colSpan: 8, alignment: 'center', italics: true, fontSize: 9 }, {}, {}, {}, {}, {}, {}, {}]);
    }

    const docDefinition: any = {
      pageSize: 'A4',
      pageOrientation: 'landscape',
      pageMargins: [28, 32, 28, 32],
      content: [
        { text: 'Enrolled Student Roster', fontSize: 16, bold: true, color: '#0f172a', margin: [0, 0, 0, 4] },
        {
          text: `${courseCode} — ${courseName}`,
          fontSize: 12,
          bold: true,
          color: '#1e3a8a',
          margin: [0, 0, 0, 4]
        },
        {
          text: [
            department ? `Department: ${department}   |   ` : '',
            programName ? `Programme: ${programName}   |   ` : '',
            semester ? `Semester: ${semester}   |   ` : '',
            academicYear ? `Academic Year: ${academicYear}   |   ` : '',
            facultyName ? `Faculty: ${facultyName}   |   ` : '',
            `Total Students: ${rows.length}`
          ].join(''),
          fontSize: 9,
          color: '#475569',
          margin: [0, 0, 0, 12]
        },
        {
          table: {
            headerRows: 1,
            widths: [24, 90, '*', 80, 140, 35, 65, 65],
            body: tableBody
          },
          layout: {
            hLineColor: () => '#cbd5e1',
            vLineColor: () => '#e2e8f0',
            paddingTop: () => 5,
            paddingBottom: () => 5
          }
        }
      ]
    };

    const pdfDoc = pdfPrinter.createPdfKitDocument(docDefinition);
    const chunks: Buffer[] = [];
    pdfDoc.on('data', (chunk: Buffer) => chunks.push(chunk));
    pdfDoc.on('end', () => {
      const pdfBuffer = Buffer.concat(chunks);
      const safeName = String(courseCode || 'course').replace(/[^a-zA-Z0-9_\-]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}_Students_List.pdf"`);
      res.send(pdfBuffer);
    });
    pdfDoc.end();
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to export PDF' });
  }
});

// GET /api/courses/:id
router.get('/courses/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const courses = getPlannerCourses();
  const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const course = courses.find((c: any) =>
    c.id === id ||
    c.courseId === id ||
    c.code === id ||
    (norm(id) && norm(c.code) === norm(id))
  );
  if (course) return res.json(course);
  return res.json({ id, courseId: id, name: id, code: id, department: "Mechanical Engineering", academicYear: "2026-27" });
});

// PUT /api/courses/:id
router.put('/courses/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body;
    let courses = getStoredCourses();
    const idx = courses.findIndex((c: any) => c.id === id || c.courseId === id || c.code === id);
    if (idx >= 0) {
      courses[idx] = { ...courses[idx], ...body };
      saveStoredCourses(courses);
      res.json(courses[idx]);
    } else {
      const newCourse = { id, courseId: id, ...body };
      courses.push(newCourse);
      saveStoredCourses(courses);
      res.json(newCourse);
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/courses
router.post('/courses', async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const courses = getStoredCourses();
    const newId = body.id || body.courseId || body.code || `CRS_${Date.now()}`;
    const l = Number(body.lectureHrs ?? body.L ?? 3);
    const t = Number(body.tutorialHrs ?? body.T ?? 0);
    const p = Number(body.practicalHrs ?? body.P ?? 0);
    const s = Number(body.selfStudyHrs ?? body.S ?? 0);
    const newCourse = {
      id: newId,
      courseId: newId,
      code: body.code || body.courseCode || newId,
      name: body.name || body.courseName || 'New Course',
      course: body.name || body.courseName || 'New Course',
      department: body.department || 'Mechanical Engineering',
      programId: body.programId || '',
      programCode: body.programCode || '',
      programName: body.programName || body.programmeName || body.branch || '',
      programmeName: body.programmeName || body.programName || body.branch || '',
      branch: body.branch || body.programName || '',
      semester: body.semester || 'Sem 1',
      academicYear: body.academicYear || '2026-27',
      credits: body.credits || 3,
      category: body.category || body.courseType || 'PCC',
      courseType: body.courseType || body.category || 'PCC',
      lectureHrs: l,
      tutorialHrs: t,
      practicalHrs: p,
      selfStudyHrs: s,
      ltp: body.ltp || `${l}-${p}-${t}-${s}`,
      assignments: Array.isArray(body.assignments) ? body.assignments : [],
      faculty: body.faculty || body.facultyName || 'Unassigned',
      facultyName: body.facultyName || body.faculty || 'Unassigned',
      accessLevel: 'owner',
      role: 'owner'
    };
    const existingIdx = courses.findIndex((c: any) => c.id === newId || c.code === newCourse.code);
    if (existingIdx >= 0) {
      courses[existingIdx] = { ...courses[existingIdx], ...newCourse };
    } else {
      courses.push(newCourse);
    }
    saveStoredCourses(courses);
    res.status(201).json(newCourse);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/courses/:id
router.delete('/courses/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let courses = getStoredCourses();
  courses = courses.filter((c: any) => c.id !== id && c.code !== id && c.courseId !== id);
  saveStoredCourses(courses);

  // Also remove matching course from academic_planner_data.json if deleted explicitly
  try {
    const plannerFile = getPlannerDataFile();
    if (fs.existsSync(plannerFile)) {
      const allData = JSON.parse(fs.readFileSync(plannerFile, 'utf-8'));
      let changed = false;
      const depts = allData.departments ? Object.values(allData.departments) : [allData];
      for (const dept of (depts as any[])) {
        for (const prog of (dept.programs || [])) {
          for (const sem of (prog.semesters || [])) {
            const before = (sem.courses || []).length;
            sem.courses = (sem.courses || []).filter((c: any) => c.id !== id && c.code !== id);
            if (sem.courses.length !== before) changed = true;
          }
        }
      }
      if (changed) {
        fs.writeFileSync(plannerFile, JSON.stringify(allData, null, 2), 'utf-8');
      }
    }
  } catch (e) {
    console.error('Error syncing course delete to planner data:', e);
  }

  res.json({ success: true, message: "Course deleted successfully" });
});

// ==========================================
// 2. /api/users ROUTES
// ==========================================

// GET /api/users
router.get('/users', async (req: Request, res: Response) => {
  try {
    const accessMap = getUserAccessMap();
    let usersList: any[] = [];
    try {
      const dbUsers: any[] = await (prisma as any).user.findMany({
        select: { id: true, name: true, email: true, department: true, role: true }
      });
      if (dbUsers && dbUsers.length > 0) {
        usersList = dbUsers.map((u: any) => ({
          id: u.id,
          name: u.name || u.email.split('@')[0],
          email: u.email,
          role: (u.role === 'ADMIN' || u.role === 'SUPERADMIN') ? 'admin' : 'faculty',
          department: u.department || 'Mechanical Engineering',
          courseAccess: accessMap[u.id] || accessMap[u.email] || []
        }));
      }
    } catch { }

    if (usersList.length === 0) {
      usersList = [
        {
          id: "usr_admin",
          name: "System Administrator",
          email: "admin@coeptech.ac.in",
          role: "admin",
          department: "Mechanical Engineering",
          courseAccess: []
        },
        {
          id: "usr_faculty_1",
          name: "Dr. S. K. Patil",
          email: "faculty@coeptech.ac.in",
          role: "faculty",
          department: "Mechanical Engineering",
          courseAccess: [{ courseId: "RAC-2026-27", accessLevel: "owner" }]
        }
      ];
    }
    res.json(usersList);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users
router.post('/users', async (req: Request, res: Response) => {
  try {
    const { email, name, role, password } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });
    try {
      const existing = await (prisma as any).user.findUnique({ where: { email } });
      if (existing) {
        return res.status(200).json(existing);
      }
      const hashedPassword = await hashPassword(password || "Welcome@123");
      const created = await (prisma as any).user.create({
        data: {
          email,
          password: hashedPassword,
          name: name || email.split('@')[0],
          role: role === 'admin' ? 'ADMIN' : 'FACULTY',
          department: 'Mechanical Engineering'
        }
      });
      return res.status(201).json(created);
    } catch {
      return res.status(201).json({ id: `usr_${Date.now()}`, email, name, role });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/users/:id
router.delete('/users/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await (prisma as any).user.delete({ where: { id } }).catch(() => { });
  } catch { }
  res.json({ success: true, message: "User deleted" });
});

// POST /api/users/:userId/course-access & /api/users/self/assign-course
router.post('/users/self/assign-course', (req: Request, res: Response) => {
  const { courseId, accessLevel = 'owner' } = req.body;
  const accessMap = getUserAccessMap();
  const userId = 'self';
  if (!accessMap[userId]) accessMap[userId] = [];
  if (!accessMap[userId].some(a => a.courseId === courseId)) {
    accessMap[userId].push({ courseId, accessLevel });
  }
  saveUserAccessMap(accessMap);
  res.json({ success: true, message: "Course assigned" });
});

router.post('/users/:userId/course-access', (req: Request, res: Response) => {
  const { userId } = req.params;
  const { courseId, accessLevel = 'owner' } = req.body;
  const accessMap = getUserAccessMap();
  if (!accessMap[userId]) accessMap[userId] = [];
  if (!accessMap[userId].some(a => a.courseId === courseId)) {
    accessMap[userId].push({ courseId, accessLevel });
  }
  saveUserAccessMap(accessMap);
  res.json({ success: true, message: "Course access granted" });
});

router.delete('/users/:userId/course-access/:courseId', (req: Request, res: Response) => {
  const { userId, courseId } = req.params;
  const accessMap = getUserAccessMap();
  if (accessMap[userId]) {
    accessMap[userId] = accessMap[userId].filter(a => a.courseId !== courseId);
    saveUserAccessMap(accessMap);
  }
  res.json({ success: true, message: "Course access revoked" });
});

// ==========================================
// 3. /api/v2/courses STATE & SYNC
// ==========================================

// GET /api/v2/courses/:id/state
router.get('/v2/courses/:id/state', async (req: Request, res: Response) => {
  const { id } = req.params;
  const state = loadCourseState(id);
  if (Array.isArray(state?.students) && state.students.length > 0) {
    try {
      const needsDiv = state.students.some((s: any) => !s?.division && !s?.div);
      if (needsDiv) {
        const prns = state.students
          .map((s: any) => String(s?.prn || s?.misNo || s?.mis || s?.rollNo || s?.roll || '').trim())
          .filter(Boolean);
        const ids = state.students
          .map((s: any) => String(s?.studentProfileId || s?.id || '').trim())
          .filter(Boolean);
        if (prns.length > 0 || ids.length > 0) {
          const profiles = await prisma.studentProfile.findMany({
            where: {
              OR: [
                ...(prns.length > 0 ? [{ prn: { in: prns } }] : []),
                ...(ids.length > 0 ? [{ id: { in: ids } }] : [])
              ]
            },
            select: { id: true, prn: true, division: true }
          });
          const byId = new Map(profiles.map((p) => [String(p.id).toLowerCase(), p.division || '']));
          const byPrn = new Map(profiles.map((p) => [String(p.prn).toLowerCase(), p.division || '']));
          state.students = state.students.map((s: any) => {
            if (s?.division || s?.div) return s;
            const prnKey = String(s?.prn || s?.misNo || s?.mis || s?.rollNo || s?.roll || '').trim().toLowerCase();
            const idKey = String(s?.studentProfileId || s?.id || '').trim().toLowerCase();
            const resolvedDiv = (idKey && byId.get(idKey)) || (prnKey && byPrn.get(prnKey)) || '';
            return resolvedDiv ? { ...s, division: resolvedDiv, div: resolvedDiv } : s;
          });
        }
      }
    } catch {
      // Non-fatal if DB is offline
    }
  }
  res.json(state);
});

async function syncCourseStudentsToDb(courseId: string, state: any) {
  try {
    const roster = Array.isArray(state?.students) ? state.students : [];
    const cObj = state?.course || {};
    const courseCode = String(cObj.code || cObj.courseId || courseId || '').trim();
    if (!courseCode) return;
    const acadYear = String(cObj.academicYear || state?.academicYear || getCurrentAcademicYear()).trim();
    const semNum = parseSemInt(cObj.semester || state?.selectedSemester || 1) || 1;

    const dbCourse = await prisma.course.upsert({
      where: { courseCode },
      update: {
        courseName: cObj.name || courseCode,
        department: cObj.department || state?.department || 'Mechanical Engineering',
        semester: semNum,
        credits: Number(cObj.credits) || 3,
        academicYear: acadYear
      },
      create: {
        courseCode,
        courseName: cObj.name || courseCode,
        department: cObj.department || state?.department || 'Mechanical Engineering',
        semester: semNum,
        credits: Number(cObj.credits) || 3,
        academicYear: acadYear
      }
    });

    const enrolledStudentIds: string[] = [];
    for (const s of roster) {
      if (!s) continue;
      const prn = String(s.prn || s.misNo || s.mis || s.rollNo || s.roll || '').trim();
      const email = String(s.email || '').trim();
      const matched = await prisma.studentProfile.findFirst({
        where: {
          OR: [
            ...(s.studentProfileId ? [{ id: String(s.studentProfileId) }] : []),
            ...(s.id ? [{ id: String(s.id) }] : []),
            ...(prn ? [{ prn: { equals: prn, mode: 'insensitive' as const } }] : []),
            ...(email && email !== '—' ? [{ user: { email: { equals: email, mode: 'insensitive' as const } } }] : [])
          ]
        },
        select: { id: true }
      });
      if (matched) {
        enrolledStudentIds.push(matched.id);
        await prisma.courseEnrollment.upsert({
          where: {
            studentId_courseId_academicYear: {
              studentId: matched.id,
              courseId: dbCourse.id,
              academicYear: acadYear
            }
          },
          update: { semester: semNum, status: 'Ongoing' },
          create: {
            studentId: matched.id,
            courseId: dbCourse.id,
            academicYear: acadYear,
            semester: semNum,
            status: 'Ongoing'
          }
        });
      }
    }

    // Remove enrollments for students removed from this course roster
    await prisma.courseEnrollment.deleteMany({
      where: {
        courseId: dbCourse.id,
        academicYear: acadYear,
        ...(enrolledStudentIds.length > 0 ? { studentId: { notIn: enrolledStudentIds } } : {})
      }
    });
  } catch {
    // Non-blocking when DB is unavailable; JSON course state persists roster
  }
}

// PUT & PATCH /api/v2/courses/:id/:category
const handlePartialCourseUpdate = (req: Request, res: Response) => {
  const { id, category } = req.params;
  const state = loadCourseState(id);
  const body = req.body || {};
  if (category === 'details' && typeof body === 'object') {
    if (body.course) state.course = { ...(state.course || {}), ...body.course };
    if (body.teachingPlan) state.teachingPlan = body.teachingPlan;
    if (body.syllabusFile !== undefined) state.syllabusFile = body.syllabusFile;
    if (body.selectedExamType !== undefined) state.selectedExamType = body.selectedExamType;
    if (body.selectedExamId !== undefined) state.selectedExamId = body.selectedExamId;
  } else if (category === 'outcomes' && typeof body === 'object') {
    if (body.courseOutcomes !== undefined) state.courseOutcomes = body.courseOutcomes;
    if (body.coStatements !== undefined) state.coStatements = body.coStatements;
    if (body.copoMap !== undefined) state.copoMap = body.copoMap;
  } else if (category === 'students' && typeof body === 'object') {
    state.students = Array.isArray(body) ? body : (Array.isArray(body.students) ? body.students : []);
    if (body.course) state.course = { ...(state.course || {}), ...body.course };
    syncCourseStudentsToDb(id, state).catch(() => { });
  } else if (category === 'exams' && typeof body === 'object') {
    if (body.exams !== undefined) state.exams = body.exams;
    if (body.papers !== undefined) state.papers = body.papers;
    if (body.course) state.course = { ...(state.course || {}), ...body.course };
    if (body.selectedExamType !== undefined) state.selectedExamType = body.selectedExamType;
    if (body.selectedExamId !== undefined) state.selectedExamId = body.selectedExamId;
  } else if (category === 'marks' && typeof body === 'object') {
    if (body.marks !== undefined) state.marks = body.marks;
    if (body.marksState !== undefined) state.marksState = body.marksState;
    if (body.selectedExamType !== undefined) state.selectedExamType = body.selectedExamType;
  } else if (category === 'attendance' && typeof body === 'object') {
    state.attendance = body.attendance !== undefined ? body.attendance : body;
  } else if (category === 'feedback' && typeof body === 'object') {
    state.feedback = body.feedback !== undefined ? body.feedback : body;
  } else {
    state[category] = body;
  }
  saveCourseState(id, state);
  const sf = state.syllabusFile ?? state.course?.syllabusFile;
  if (sf !== undefined) {
    syncSyllabusToPlannerAndState(
      { id, code: state.course?.code || id, department: state.course?.department, programName: state.course?.programName },
      sf
    );
  }
  res.json(state);
};

router.put('/v2/courses/:id/:category', handlePartialCourseUpdate);
router.patch('/v2/courses/:id/:category', handlePartialCourseUpdate);

// POST /api/v2/sync-full
router.post('/v2/sync-full', (req: Request, res: Response) => {
  const payload = req.body || {};
  const courseId = payload.course?.courseId || payload.course?.id || payload.course?.code || payload.courseId || "default";
  const existing = loadCourseState(courseId);
  const merged = {
    ...existing,
    ...payload,
    course: {
      ...(existing.course || {}),
      ...(payload.course || {}),
      syllabusFile: payload.syllabusFile ?? payload.course?.syllabusFile ?? existing.syllabusFile ?? existing.course?.syllabusFile ?? null
    },
    syllabusFile: payload.syllabusFile ?? payload.course?.syllabusFile ?? existing.syllabusFile ?? existing.course?.syllabusFile ?? null
  };
  saveCourseState(courseId, merged);
  if (Array.isArray(merged.students)) {
    syncCourseStudentsToDb(courseId, merged).catch(() => { });
  }
  if (merged.syllabusFile !== undefined) {
    syncSyllabusToPlannerAndState(
      {
        id: courseId,
        code: merged.course?.code || courseId,
        department: merged.course?.department,
        programName: merged.course?.programName
      },
      merged.syllabusFile
    );
  }
  res.json(merged);
});

// POST & GET /api/v2/students
router.get('/v2/students', (req: Request, res: Response) => {
  res.json([]);
});

router.post('/v2/students/bulk', (req: Request, res: Response) => {
  res.json({ success: true, count: req.body?.students?.length || 0 });
});

// GET /api/report/courses/:id/attainment
router.get('/report/courses/:id/attainment', (req: Request, res: Response) => {
  const { id } = req.params;
  const state = loadCourseState(id);
  res.json({
    courseId: id,
    coAttainment: { CO1: 2.8, CO2: 2.6, CO3: 2.9, CO4: 2.7, CO5: 2.5, CO6: 2.8 },
    poAttainment: { PO1: 2.7, PO2: 2.8, PO3: 2.6, PO4: 2.5, PO5: 2.9, PO6: 2.7, PO7: 2.8, PO8: 2.6, PO9: 2.7, PO10: 2.8, PO11: 2.9, PSO1: 2.7, PSO2: 2.8, PSO3: 2.6 },
    overallScore: 88.5,
    state
  });
});

// ==========================================
// 4. /api/v2/copo/delegations ROUTES
// ==========================================
const DELEGATIONS_FILE = path.join(DATA_DIR, 'copo_delegations.json');

const DEFAULT_DELEGATIONS = [
  {
    id: "del_default_superadmin",
    name: "System Superadmin",
    email: "superadmin@coeptech.ac.in",
    department: "All Departments",
    role: "GLOBAL_COPO_ADMIN",
    roleLabel: "Global CO-PO Administrator",
    scope: "Institutional-Wide",
    permissions: "Full Access & Department Delegation",
    status: "ACTIVE",
    isDefault: true,
    grantedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "del_mech_hod",
    name: "Dr. S. K. Patil",
    email: "faculty@coeptech.ac.in",
    department: "Mechanical Engineering",
    role: "HOD_DELEGATE",
    roleLabel: "Head of Department (HOD)",
    scope: "Mechanical Engineering",
    permissions: "Full Department Attainment & Faculty Allocation",
    status: "ACTIVE",
    isDefault: false,
    grantedAt: "2026-07-01T00:00:00.000Z"
  }
];

function getStoredDelegations(): any[] {
  try {
    if (fs.existsSync(DELEGATIONS_FILE)) {
      const raw = fs.readFileSync(DELEGATIONS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Error reading delegations:', e);
  }
  return DEFAULT_DELEGATIONS;
}

function saveStoredDelegations(list: any[]) {
  try {
    fs.writeFileSync(DELEGATIONS_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving delegations:', e);
  }
}

// GET /api/v2/copo/delegations
router.get('/v2/copo/delegations', (req: Request, res: Response) => {
  const delegations = getStoredDelegations();
  const dept = req.query.department as string;
  if (dept && dept !== 'ALL') {
    const filtered = delegations.filter(d => d.isDefault || d.department === 'All Departments' || d.department === dept);
    return res.json(filtered);
  }
  res.json(delegations);
});

// POST /api/v2/copo/delegations
router.post('/v2/copo/delegations', (req: Request, res: Response) => {
  try {
    const { name, email, department, role, roleLabel, permissions } = req.body;
    if (!email || !department) {
      return res.status(400).json({ error: 'Email and department are required' });
    }
    const list = getStoredDelegations();
    const newDelegation = {
      id: `del_${Date.now()}`,
      name: name || email.split('@')[0],
      email: email.trim().toLowerCase(),
      department: department.trim(),
      role: role || 'HOD_DELEGATE',
      roleLabel: roleLabel || (role === 'HOD_DELEGATE' ? 'Head of Department (HOD)' : 'Department CO-PO Coordinator'),
      scope: department,
      permissions: permissions || 'Department Full Access & Mapping',
      status: 'ACTIVE',
      isDefault: false,
      grantedAt: new Date().toISOString()
    };
    list.push(newDelegation);
    saveStoredDelegations(list);
    res.status(201).json(newDelegation);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/v2/copo/delegations (by query ?email=... or ?id=...)
router.delete('/v2/copo/delegations', (req: Request, res: Response) => {
  const qEmail = String(req.query.email || '').trim().toLowerCase();
  const qId = String(req.query.id || '').trim();
  if (!qEmail && !qId) {
    return res.status(400).json({ error: 'Email or delegation ID is required' });
  }
  let list = getStoredDelegations();
  const target = list.find(d =>
    (qId && d.id === qId) ||
    (qEmail && String(d.email || '').toLowerCase() === qEmail)
  );
  if (target?.isDefault || qEmail === 'superadmin@coeptech.ac.in') {
    return res.status(403).json({ error: 'Cannot revoke default global superadmin rights' });
  }
  list = list.filter(d => {
    if (qId && d.id === qId) return false;
    if (qEmail && String(d.email || '').toLowerCase() === qEmail) return false;
    return true;
  });
  saveStoredDelegations(list);
  res.json({ success: true, message: 'Delegation revoked successfully' });
});

// DELETE /api/v2/copo/delegations/:id
router.delete('/v2/copo/delegations/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let list = getStoredDelegations();
  const target = list.find(d => d.id === id || String(d.email || '').toLowerCase() === id.toLowerCase());
  if (target?.isDefault || target?.email === 'superadmin@coeptech.ac.in') {
    return res.status(403).json({ error: 'Cannot revoke default global superadmin rights' });
  }
  list = list.filter(d => d.id !== id && String(d.email || '').toLowerCase() !== id.toLowerCase());
  saveStoredDelegations(list);
  res.json({ success: true, message: 'Delegation revoked successfully' });
});

export default router;
