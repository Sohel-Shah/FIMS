// server/src/routes/academicPlannerRoutes.ts
import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import prisma from '../lib/prisma';

const router = Router();
const PLANNER_DATA_FILE = path.join(process.cwd(), 'uploads', 'academic_planner_data.json');

const DEFAULT_ACADEMIC_YEARS = [
  { id: "ay_2026_27", label: "2026-27", isActive: true, status: "Active", startDate: "2026-07-01", endDate: "2027-06-30" },
  { id: "ay_2025_26", label: "2025-26", isActive: false, status: "Completed", startDate: "2025-07-01", endDate: "2026-06-30" },
  { id: "ay_2024_25", label: "2024-25", isActive: false, status: "Archived", startDate: "2024-07-01", endDate: "2025-06-30" },
  { id: "ay_2023_24", label: "2023-24", isActive: false, status: "Archived", startDate: "2023-07-01", endDate: "2024-06-30" }
];

function getPlannerData(): any {
  try {
    if (fs.existsSync(PLANNER_DATA_FILE)) {
      const raw = fs.readFileSync(PLANNER_DATA_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading academic planner file:', e);
  }
  return {
    department: "Mechanical Engineering",
    programs: [],
    faculty: [],
    timetable: [],
    academicYears: DEFAULT_ACADEMIC_YEARS,
    versions: [],
    framework: null,
    calendar: []
  };
}

function savePlannerData(data: any): boolean {
  try {
    const dir = path.dirname(PLANNER_DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(PLANNER_DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error('Error saving academic planner file:', e);
    return false;
  }
}

// 1. GET /api/v2/academic-planner
router.get('/', async (req: Request, res: Response) => {
  try {
    const data = getPlannerData();
    // Also fetch registered faculty from DB if planner has none
    if (!data.faculty || data.faculty.length === 0) {
      try {
        const dbUsers: any[] = await (prisma as any).user.findMany({
          select: { id: true, name: true, email: true, department: true, role: true }
        });
        if (dbUsers && dbUsers.length > 0) {
          data.faculty = dbUsers.map((u: any) => ({
            id: u.id,
            name: u.name || u.email,
            email: u.email,
            department: u.department || 'Mechanical Engineering',
            designation: u.role === 'ADMIN' ? 'Professor & Head' : 'Assistant Professor'
          }));
        }
      } catch {}
    }
    return res.status(200).json(data);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 2. PUT /api/v2/academic-planner
router.put('/', async (req: Request, res: Response) => {
  try {
    const current = getPlannerData();
    const updated = {
      ...current,
      ...req.body
    };
    savePlannerData(updated);
    return res.status(200).json({ success: true, message: 'Academic plan saved successfully', data: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 3. POST /api/v2/academic-planner/set-active-year
router.post('/set-active-year', async (req: Request, res: Response) => {
  try {
    const { year, yearId } = req.body;
    const current = getPlannerData();
    const targetNorm = String(year || yearId || '').replace(/[^0-9]/g, '');

    let found = false;
    current.academicYears = (current.academicYears || DEFAULT_ACADEMIC_YEARS).map((y: any) => {
      const yNorm = String(y.label || y.id).replace(/[^0-9]/g, '');
      const match = yNorm === targetNorm || y.id === yearId || y.label === year;
      if (match) found = true;
      return { ...y, isActive: match };
    });

    if (!found && year) {
      current.academicYears.push({
        id: `ay_${String(year).replace(/[^a-zA-Z0-9]/g, '_')}`,
        label: year,
        isActive: true,
        status: 'Active'
      });
    }

    savePlannerData(current);
    return res.status(200).json({ success: true, message: 'Active academic year updated' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 4. GET /api/v2/academic-planner/faculty
router.get('/faculty', async (req: Request, res: Response) => {
  try {
    const dbUsers: any[] = await (prisma as any).user.findMany({
      select: { id: true, name: true, email: true, department: true, role: true }
    });
    return res.status(200).json(dbUsers.map((u: any) => ({
      id: u.id,
      name: u.name || u.email,
      email: u.email,
      department: u.department || 'Mechanical Engineering',
      designation: u.role === 'ADMIN' ? 'Professor & Head' : 'Assistant Professor'
    })));
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 5. GET /api/v2/academic-planner/categories
router.get('/categories', (req: Request, res: Response) => {
  return res.status(200).json([
    { id: 'PCC', name: 'Professional Core Course' },
    { id: 'PEC', name: 'Professional Elective Course' },
    { id: 'OEC', name: 'Open Elective Course' },
    { id: 'BSC', name: 'Basic Science Course' },
    { id: 'ESC', name: 'Engineering Science Course' },
    { id: 'HSMC', name: 'Humanities and Social Sciences' },
    { id: 'PROJ', name: 'Project / Dissertation' }
  ]);
});

export default router;
