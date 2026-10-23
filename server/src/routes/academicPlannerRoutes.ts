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
    const reqDept = req.query.department as string;

    if (reqDept && reqDept !== 'ALL') {
      data.department = reqDept;
    }

    // Auto-populate programs from database or default registry if empty
    if (!data.programs || data.programs.length === 0) {
      try {
        const dbPrograms: any[] = await (prisma as any).program.findMany({
          where: reqDept && reqDept !== 'ALL' ? { department: reqDept } : undefined
        });
        if (dbPrograms && dbPrograms.length > 0) {
          data.programs = dbPrograms.map((p: any) => ({
            id: p.id || `prog_${p.code}`,
            name: p.name,
            type: p.level === 'PG' ? 'PG2' : p.level === 'PHD' ? 'PhD' : 'UG4',
            major: p.specialization || p.name,
            minor: '',
            degree: p.degree,
            totalTarget: p.level === 'PG' ? 80 : 160,
            semMin: p.level === 'PG' ? 18 : 20,
            semMax: p.level === 'PG' ? 24 : 26,
            divisions: p.divisions?.length || 1,
            semesters: Array.from({ length: p.durationYears ? p.durationYears * 2 : 8 }, (_, i) => ({
              sem: i + 1,
              courses: []
            }))
          }));
        }
      } catch {}
    }

    // Provide default initial curriculum versions if none exist
    if (!data.versions || data.versions.length === 0) {
      data.versions = [
        {
          id: "ver_rev2026",
          versionTag: "v1.0 (Revision 2026)",
          academicYear: "2026-27",
          status: "Active",
          effectiveDate: "2026-07-01",
          createdBy: "Dean Academics / Board of Studies",
          notes: "Approved autonomous curriculum aligned with NEP 2020 credit framework",
          isDefault: true
        },
        {
          id: "ver_rev2025",
          versionTag: "v1.1 (Revision 2025)",
          academicYear: "2025-26",
          status: "Archived",
          effectiveDate: "2025-07-01",
          createdBy: "Academic Council",
          notes: "Legacy curriculum cycle with previous elective basket structure",
          isDefault: false
        }
      ];
    }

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

// 2a. POST /api/v2/academic-planner/versions (Create Curriculum Version)
router.post('/versions', async (req: Request, res: Response) => {
  try {
    const { versionTag, academicYear, notes, status, createdBy } = req.body;
    if (!versionTag) return res.status(400).json({ error: "Version tag is required" });

    const current = getPlannerData();
    const newVersion = {
      id: `ver_${Date.now()}`,
      versionTag: versionTag.trim(),
      academicYear: academicYear || "2026-27",
      status: status || "Draft",
      effectiveDate: new Date().toISOString().split('T')[0],
      createdBy: createdBy || "Administrator",
      notes: notes || "New curriculum iteration",
      isDefault: false,
      createdAt: new Date().toISOString()
    };

    if (status === 'Active') {
      current.versions = (current.versions || []).map((v: any) => ({
        ...v,
        status: v.status === 'Active' ? 'Archived' : v.status
      }));
    }

    current.versions = [newVersion, ...(current.versions || [])];
    savePlannerData(current);
    return res.status(201).json({ success: true, message: 'Version created', data: newVersion, versions: current.versions });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 2b. PUT /api/v2/academic-planner/versions/:id/activate
router.put('/versions/:id/activate', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const current = getPlannerData();
    let activated: any = null;

    current.versions = (current.versions || []).map((v: any) => {
      if (v.id === id) {
        activated = { ...v, status: 'Active' };
        return activated;
      }
      return { ...v, status: v.status === 'Active' ? 'Archived' : v.status };
    });

    if (!activated) return res.status(404).json({ error: "Version not found" });

    savePlannerData(current);
    return res.status(200).json({ success: true, message: `Version ${activated.versionTag} marked active`, data: activated, versions: current.versions });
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
    const dept = req.query.department as string;
    let profiles: any[] = [];
    try {
      profiles = await (prisma as any).facultyProfile.findMany({
        where: dept && dept !== 'ALL' ? {
          department: {
            contains: dept,
            mode: 'insensitive'
          }
        } : undefined,
        select: {
          id: true,
          userId: true,
          empId: true,
          firstName: true,
          middleName: true,
          lastName: true,
          designation: true,
          department: true,
          areaOfSpecialization: true,
          universityEmail: true,
          user: {
            select: { id: true, email: true, role: true }
          }
        },
        orderBy: { firstName: 'asc' }
      });
    } catch (e) {
      console.warn("Could not query facultyProfile, falling back to user", e);
    }

    if (profiles && profiles.length > 0) {
      return res.status(200).json(profiles.map((p: any) => ({
        id: p.userId || p.id,
        empId: p.empId || '—',
        name: `${p.firstName || ''} ${p.lastName || ''}`.trim() || p.user?.email || 'Faculty Member',
        email: p.universityEmail || p.user?.email || '—',
        department: p.department || dept || 'Mechanical Engineering',
        designation: p.designation || 'Assistant Professor',
        specialization: p.areaOfSpecialization || '—',
        maxLoad: 16
      })));
    }

    // Fallback to User table if no profiles match
    const dbUsers: any[] = await (prisma as any).user.findMany({
      where: dept && dept !== 'ALL' ? {
        department: {
          contains: dept,
          mode: 'insensitive'
        }
      } : undefined,
      select: { id: true, name: true, email: true, department: true, role: true }
    });
    return res.status(200).json(dbUsers.map((u: any) => ({
      id: u.id,
      empId: u.id.slice(0, 8).toUpperCase(),
      name: u.name || u.email,
      email: u.email,
      department: u.department || dept || 'Mechanical Engineering',
      designation: u.role === 'ADMIN' ? 'Professor & Head' : 'Assistant Professor',
      specialization: 'General',
      maxLoad: 16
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
