// server/src/routes/academicPlannerRoutes.ts
import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import prisma from '../lib/prisma';
import { DEFAULT_PROGRAMS } from '../controllers/programController';

const router = Router();
const PLANNER_DATA_FILE = path.join(process.cwd(), 'uploads', 'academic_planner_data.json');
const SNAPSHOTS_DIR = path.join(process.cwd(), 'uploads', 'planner_snapshots');

function ensureSnapshotsDir() {
  if (!fs.existsSync(SNAPSHOTS_DIR)) {
    fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
  }
}

export function createPlannerSnapshot(dept: string, reason: string = 'Pre-Import Backup'): { snapshotId: string; filePath: string; timestamp: string } {
  try {
    ensureSnapshotsDir();
    const current = getPlannerData(dept);
    const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
    const cleanDept = (dept || 'General').replace(/[^a-zA-Z0-9]/g, '_');
    const snapshotId = `snap_${cleanDept}_${dateStr}`;
    const filePath = path.join(SNAPSHOTS_DIR, `${snapshotId}.json`);

    const snapshotData = {
      id: snapshotId,
      department: dept,
      createdAt: new Date().toISOString(),
      reason,
      programsCount: (current.programs || []).length,
      programNames: (current.programs || []).map((p: any) => p.name),
      facultyCount: (current.faculty || []).length,
      data: current
    };

    fs.writeFileSync(filePath, JSON.stringify(snapshotData, null, 2), 'utf-8');
    return { snapshotId, filePath, timestamp: snapshotData.createdAt };
  } catch (err) {
    console.error('Failed to create planner snapshot:', err);
    return { snapshotId: '', filePath: '', timestamp: '' };
  }
}

const DEFAULT_ACADEMIC_YEARS = [
  { id: "ay_2026_27", label: "2026-27", isActive: true, status: "Active", startDate: "2026-07-01", endDate: "2027-06-30" },
  { id: "ay_2025_26", label: "2025-26", isActive: false, status: "Completed", startDate: "2025-07-01", endDate: "2026-06-30" },
  { id: "ay_2024_25", label: "2024-25", isActive: false, status: "Archived", startDate: "2024-07-01", endDate: "2025-06-30" },
  { id: "ay_2023_24", label: "2023-24", isActive: false, status: "Archived", startDate: "2023-07-01", endDate: "2024-06-30" }
];

function getPlannerData(dept?: string): any {
  try {
    if (fs.existsSync(PLANNER_DATA_FILE)) {
      const raw = fs.readFileSync(PLANNER_DATA_FILE, 'utf-8');
      const allData = JSON.parse(raw);
      // Support per-department store: allData[dept] or legacy flat structure
      if (dept && allData && typeof allData === 'object' && allData.departments && allData.departments[dept]) {
        const { departments: _drop, ...clean } = allData.departments[dept];
        return clean;
      }
      if (dept && allData && allData.department === dept) {
        const { departments: _drop, ...clean } = allData;
        return clean;
      }
      // If dept requested but not yet in departments map, return clean template for that department
      if (dept) {
        return {
          department: dept,
          programs: [],
          faculty: [],
          timetable: [],
          academicYears: allData.academicYears || DEFAULT_ACADEMIC_YEARS,
          versions: allData.versions || [],
          framework: allData.framework || null,
          calendar: allData.calendar || []
        };
      }
      const { departments: _drop, ...clean } = allData;
      return clean;
    }
  } catch (e) {
    console.error('Error reading academic planner file:', e);
  }
  return {
    department: dept || "Mechanical Engineering",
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
    
    // Read existing store
    let existingRoot: any = {};
    if (fs.existsSync(PLANNER_DATA_FILE)) {
      try {
        existingRoot = JSON.parse(fs.readFileSync(PLANNER_DATA_FILE, 'utf-8'));
      } catch {}
    }
    if (!existingRoot.departments) {
      existingRoot.departments = {};
    }

    const cleanDept = data.department || 'Mechanical Engineering';
    const { departments: _ignore, ...deptPayload } = data;

    // Safeguard: detect accidental program wipeout and automatically create emergency snapshot
    const previousPrograms = existingRoot.departments?.[cleanDept]?.programs || (existingRoot.department === cleanDept ? existingRoot.programs : []);
    const incomingPrograms = deptPayload.programs || [];
    if (previousPrograms.length >= 2 && incomingPrograms.length <= 1 && !data._forceOverwrite) {
      console.warn(`[SAFEGUARD] Potential program wipeout detected for ${cleanDept}! Previous count: ${previousPrograms.length}, incoming: ${incomingPrograms.length}. Triggering emergency snapshot.`);
      createPlannerSnapshot(cleanDept, `Emergency Safeguard: Detected program drop from ${previousPrograms.length} to ${incomingPrograms.length}`);
    }

    existingRoot.departments[cleanDept] = deptPayload;

    // keep active department at top level
    existingRoot.department = cleanDept;
    existingRoot.programs = deptPayload.programs || [];
    existingRoot.faculty = deptPayload.faculty || [];
    existingRoot.academicYears = deptPayload.academicYears || existingRoot.academicYears || DEFAULT_ACADEMIC_YEARS;
    existingRoot.versions = deptPayload.versions || existingRoot.versions || [];
    existingRoot.framework = deptPayload.framework || existingRoot.framework || null;

    fs.writeFileSync(PLANNER_DATA_FILE, JSON.stringify(existingRoot, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error('Error saving academic planner file:', e);
    return false;
  }
}

// 0. GET /api/v2/academic-planner/health
router.get('/health', (_req: Request, res: Response) => {
  return res.status(200).json({ status: 'ok', service: 'academic-planner', timestamp: new Date().toISOString() });
});

// 1. GET /api/v2/academic-planner
router.get('/', async (req: Request, res: Response) => {
  try {
    const reqDept = (req.query.department as string) || 'Mechanical Engineering';
    const data = getPlannerData(reqDept && reqDept !== 'ALL' ? reqDept : 'Mechanical Engineering');

    if (reqDept && reqDept !== 'ALL') {
      data.department = reqDept;
    }

    // Auto-populate programs from database or default registry if empty
    if (!data.programs || data.programs.length === 0) {
      try {
        const dbPrograms: any[] = await (prisma as any).departmentProgram.findMany({
          where: reqDept && reqDept !== 'ALL' ? {
            OR: [
              { department: { equals: reqDept, mode: 'insensitive' } },
              { department: { contains: reqDept, mode: 'insensitive' } }
            ]
          } : undefined
        });
        if (dbPrograms && dbPrograms.length > 0) {
          data.programs = dbPrograms.map((p: any) => ({
            id: p.id || `prog_${p.code}`,
            name: p.name,
            type: p.level === 'PG' ? 'PG2' : (p.level === 'PHD' || p.level === 'PhD') ? 'PhD' : 'UG4',
            major: p.specialization || p.name,
            minor: '',
            degree: p.degree,
            totalTarget: p.level === 'PG' ? 80 : (p.level === 'PHD' || p.level === 'PhD') ? 54 : 160,
            semMin: p.level === 'PG' ? 18 : (p.level === 'PHD' || p.level === 'PhD') ? 12 : 20,
            semMax: p.level === 'PG' ? 24 : (p.level === 'PHD' || p.level === 'PhD') ? 18 : 26,
            divisions: p.divisions?.length || 1,
            semesters: Array.from({ length: p.durationYears ? p.durationYears * 2 : 8 }, (_, i) => ({
              sem: i + 1,
              courses: []
            }))
          }));
        }
      } catch (err) {
        // Fallback to department catalogue defaults when DB is unreachable
        const matched = DEFAULT_PROGRAMS.filter(p => {
          if (!reqDept || reqDept === 'ALL') return true;
          const d = (p.department || '').toLowerCase().trim();
          const target = reqDept.toLowerCase().trim();
          return d === target || d.includes(target) || target.includes(d);
        });
        if (matched.length > 0) {
          data.programs = matched.map(p => {
            const isPg = (p.level || '').toUpperCase() === 'PG';
            const isPhd = (p.level || '').toUpperCase() === 'PHD';
            return {
              id: `prog_${p.code}`,
              code: p.code,
              name: p.name,
              type: isPg ? 'PG2' : isPhd ? 'PhD' : 'UG4',
              major: p.specialization || p.name,
              minor: '',
              degree: p.degree,
              totalTarget: isPg ? 80 : isPhd ? 54 : 160,
              semMin: isPg ? 18 : isPhd ? 12 : 20,
              semMax: isPg ? 24 : isPhd ? 18 : 26,
              divisions: (p.divisions && p.divisions.length) || 1,
              semesters: Array.from({ length: p.durationYears ? p.durationYears * 2 : (isPg ? 4 : isPhd ? 6 : 8) }, (_, i) => ({
                sem: i + 1,
                courses: []
              }))
            };
          });
        }
      }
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
    // Hydrate course faculty assignments from PostgreSQL Course table if empty in JSON
    for (const prog of data.programs || []) {
      for (const sem of prog.semesters || []) {
        for (const c of sem.courses || []) {
          if ((!c.assignments || c.assignments.length === 0) && c.code) {
            try {
              const dbCourse = await (prisma as any).course.findUnique({
                where: { courseCode: c.code },
                select: {
                  facultyId: true,
                  faculty: {
                    select: {
                      id: true,
                      userId: true,
                      firstName: true,
                      lastName: true,
                      designation: true
                    }
                  }
                }
              });
              if (dbCourse?.facultyId) {
                const facId = dbCourse.faculty?.userId || dbCourse.faculty?.id || dbCourse.facultyId;
                const facName = `${dbCourse.faculty?.firstName || ''} ${dbCourse.faculty?.lastName || ''}`.trim() || 'Assigned Faculty';
                c.assignments = [{
                  facultyId: facId,
                  facultyName: facName,
                  L: c.L || 3,
                  T: c.T || 0,
                  P: c.P || 0,
                  total: (c.L || 3) + (c.T || 0) + (c.P || 0)
                }];
              }
            } catch {}
          }
          // Hydrate syllabus file from studio course state if not yet stored on planner course
          if (!c.syllabusFile) {
            const stateDir = path.join(process.cwd(), 'uploads', 'studio_course_states');
            const candidateIds = [c.id, c.code].filter(Boolean);
            for (const cid of candidateIds) {
              const safeId = String(cid).replace(/[^a-zA-Z0-9_\-]/g, '_');
              const stateFile = path.join(stateDir, `${safeId}.json`);
              try {
                if (fs.existsSync(stateFile)) {
                  const stParsed = JSON.parse(fs.readFileSync(stateFile, 'utf-8'));
                  const sf = stParsed?.syllabusFile || stParsed?.course?.syllabusFile;
                  if (sf && sf.url) {
                    c.syllabusFile = sf;
                    break;
                  }
                }
              } catch {}
            }
          }
        }
      }
    }

    return res.status(200).json(data);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Helper to synchronize CurriculumPlan and Course entries to PostgreSQL via Prisma
async function syncCurriculumPlanToDatabase(dept: string, academicYear: string, programs: any[]) {
  try {
    const cleanYear = academicYear || '2026-27';
    const plan = await (prisma as any).curriculumPlan.upsert({
      where: {
        department_academicYear: {
          department: dept,
          academicYear: cleanYear
        }
      },
      update: {
        status: 'Draft',
        updatedAt: new Date()
      },
      create: {
        department: dept,
        academicYear: cleanYear,
        status: 'Draft'
      }
    });

    for (const prog of programs || []) {
      for (const sem of prog.semesters || []) {
        for (const c of sem.courses || []) {
          if (!c.code) continue;
          try {
            await (prisma as any).curriculumCourseEntry.upsert({
              where: { id: c.id || `cce_${c.code}` },
              update: {
                courseName: c.title || c.name || c.code,
                courseCode: c.code,
                semester: Number(sem.sem) || 1,
                credits: Number(c.credits) || 3,
                type: c.category || 'PCC',
                category: prog.name
              },
              create: {
                id: c.id || `cce_${c.code}`,
                planId: plan.id,
                semester: Number(sem.sem) || 1,
                courseCode: c.code,
                courseName: c.title || c.name || c.code,
                credits: Number(c.credits) || 3,
                type: c.category || 'PCC',
                category: prog.name
              }
            });
          } catch {}

          // Resolve faculty profile ID for PostgreSQL Course foreign key
          let resolvedFacultyProfileId: string | null = null;
          if (c.assignments && c.assignments.length > 0) {
            const fId = c.assignments[0]?.facultyId;
            if (fId) {
              try {
                const facProfile = await (prisma as any).facultyProfile.findFirst({
                  where: {
                    OR: [
                      { id: fId },
                      { userId: fId }
                    ]
                  },
                  select: { id: true }
                });
                resolvedFacultyProfileId = facProfile?.id || null;
              } catch {}
            }
          }

          try {
            await (prisma as any).course.upsert({
              where: { courseCode: c.code },
              update: {
                courseName: c.title || c.name || c.code,
                department: dept,
                semester: Number(sem.sem) || 1,
                credits: Number(c.credits) || 3,
                academicYear: cleanYear,
                facultyId: resolvedFacultyProfileId
              },
              create: {
                courseCode: c.code,
                courseName: c.title || c.name || c.code,
                department: dept,
                semester: Number(sem.sem) || 1,
                credits: Number(c.credits) || 3,
                academicYear: cleanYear,
                facultyId: resolvedFacultyProfileId
              }
            });
          } catch {}
        }
      }
    }
  } catch (err: any) {
    // Database sync is non-blocking; JSON file provides guaranteed persistence
  }
}

// 2. PUT /api/v2/academic-planner
router.put('/', async (req: Request, res: Response) => {
  try {
    const targetDept = req.body?.department || 'Mechanical Engineering';
    const current = getPlannerData(targetDept);
    const updated = {
      ...current,
      ...req.body
    };
    const saved = savePlannerData(updated);
    if (!saved) {
      return res.status(500).json({ success: false, error: 'Failed to write planner data to storage' });
    }

    const activeYear = updated.academicYears?.find((y: any) => y.isActive)?.label || req.body?.academicYear || '2026-27';
    syncCurriculumPlanToDatabase(targetDept, activeYear, updated.programs).catch(() => {});

    return res.status(200).json({ success: true, message: 'Academic plan saved successfully', data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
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

// 2c. POST /api/v2/academic-planner/snapshot (Create pre-import or on-demand backup snapshot)
router.post('/snapshot', async (req: Request, res: Response) => {
  try {
    const { department, reason } = req.body;
    const targetDept = department || 'Mechanical Engineering';
    const snapshot = createPlannerSnapshot(targetDept, reason || 'Manual User Backup');
    if (!snapshot.snapshotId) {
      return res.status(500).json({ error: 'Failed to create snapshot' });
    }

    const current = getPlannerData(targetDept);
    const newVersion = {
      id: `ver_${snapshot.snapshotId}`,
      versionTag: `Snapshot: ${reason || 'Pre-Import'}`,
      academicYear: current.academicYears?.find((y: any) => y.isActive)?.label || "2026-27",
      status: "Archived",
      effectiveDate: new Date().toISOString().split('T')[0],
      createdBy: "System Backup Guard",
      notes: reason || "Auto-saved snapshot prior to change",
      isDefault: false,
      isSnapshot: true,
      snapshotId: snapshot.snapshotId,
      createdAt: snapshot.timestamp
    };
    current.versions = [newVersion, ...(current.versions || [])];
    savePlannerData(current);

    return res.status(201).json({
      success: true,
      message: 'Snapshot created successfully',
      snapshotId: snapshot.snapshotId,
      versions: current.versions
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 2d. GET /api/v2/academic-planner/snapshots (List available snapshots for rollback)
router.get('/snapshots', async (req: Request, res: Response) => {
  try {
    ensureSnapshotsDir();
    const reqDept = req.query.department as string;
    const files = fs.readdirSync(SNAPSHOTS_DIR).filter(f => f.endsWith('.json'));
    const snapshots: any[] = [];

    for (const f of files) {
      try {
        const content = JSON.parse(fs.readFileSync(path.join(SNAPSHOTS_DIR, f), 'utf-8'));
        if (!reqDept || reqDept === 'ALL' || content.department === reqDept) {
          snapshots.push({
            id: content.id,
            department: content.department,
            createdAt: content.createdAt,
            reason: content.reason,
            programsCount: content.programsCount,
            programNames: content.programNames,
            facultyCount: content.facultyCount
          });
        }
      } catch {}
    }

    snapshots.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return res.status(200).json({ success: true, snapshots });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 2e. POST /api/v2/academic-planner/snapshots/:id/restore (Rollback to a snapshot)
router.post('/snapshots/:id/restore', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    ensureSnapshotsDir();
    const snapshotFile = path.join(SNAPSHOTS_DIR, `${id}.json`);
    if (!fs.existsSync(snapshotFile)) {
      return res.status(404).json({ error: 'Snapshot not found' });
    }

    const content = JSON.parse(fs.readFileSync(snapshotFile, 'utf-8'));
    if (!content.data) {
      return res.status(400).json({ error: 'Invalid snapshot data' });
    }

    const restoredData = content.data;
    // Save safety snapshot of current state before restoring
    createPlannerSnapshot(restoredData.department, `Pre-Rollback Backup before restoring ${id}`);

    // Mark restored version active in versions
    restoredData.versions = [
      {
        id: `ver_restored_${Date.now()}`,
        versionTag: `Restored: ${content.reason || id}`,
        academicYear: restoredData.academicYears?.find((y: any) => y.isActive)?.label || "2026-27",
        status: "Active",
        effectiveDate: new Date().toISOString().split('T')[0],
        createdBy: "Administrator (Rollback)",
        notes: `Restored from snapshot ${id} created at ${content.createdAt}`,
        isDefault: true
      },
      ...(restoredData.versions || []).map((v: any) => ({
        ...v,
        status: v.status === 'Active' ? 'Archived' : v.status
      }))
    ];

    savePlannerData(restoredData);
    return res.status(200).json({
      success: true,
      message: `Successfully rolled back to snapshot ${id}`,
      data: restoredData
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 2f. POST /api/v2/academic-planner/import (Safe Excel/JSON Import with Guaranteed Protection)
router.post('/import', async (req: Request, res: Response) => {
  try {
    const { department, mode, importData, versionTag } = req.body;
    const targetDept = department || 'Mechanical Engineering';
    const importMode = mode === 'new_version' ? 'new_version' : 'merge'; // default to safe merge!

    // 1. Take automatic pre-import snapshot
    const snapshot = createPlannerSnapshot(
      targetDept,
      `Auto Pre-Import Backup: ${importMode === 'new_version' ? 'New Draft Version' : 'Merge'} (${new Date().toLocaleString()})`
    );

    const current = getPlannerData(targetDept);
    const existingPrograms = Array.isArray(current.programs) ? [...current.programs] : [];
    const incomingPrograms = Array.isArray(importData?.programs) ? importData.programs : [];

    let updatedPrograms = [...existingPrograms];

    if (importMode === 'new_version') {
      const newVerTag = versionTag || `v${(current.versions?.length || 1) + 1}.0 (Draft - Imported)`;
      const newVersion = {
        id: `ver_${Date.now()}`,
        versionTag: newVerTag,
        academicYear: current.academicYears?.find((y: any) => y.isActive)?.label || "2026-27",
        status: "Draft",
        effectiveDate: new Date().toISOString().split('T')[0],
        createdBy: "Excel Import",
        notes: `Imported via safe draft mode from Excel / JSON file`,
        isDefault: false
      };
      current.versions = [newVersion, ...(current.versions || [])];
    }

    // Safe Merge Logic: NEVER overwrite or wipe out existing programmes!
    incomingPrograms.forEach((inProg: any) => {
      const inNameNorm = String(inProg.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const inCodeNorm = String(inProg.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');

      const existingIndex = updatedPrograms.findIndex((ep: any) => {
        const epNameNorm = String(ep.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const epCodeNorm = String(ep.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return (inCodeNorm && epCodeNorm === inCodeNorm) ||
               (inNameNorm && (epNameNorm === inNameNorm || epNameNorm.includes(inNameNorm) || inNameNorm.includes(epNameNorm)));
      });

      if (existingIndex >= 0) {
        // Merge into existing programme: keep programme metadata, merge semesters and courses
        const targetProg = { ...updatedPrograms[existingIndex] };
        const targetSemesters = Array.isArray(targetProg.semesters) ? [...targetProg.semesters] : [];

        (inProg.semesters || []).forEach((inSem: any) => {
          const semNum = Number(inSem.sem);
          let semObj = targetSemesters.find((s: any) => s.sem === semNum);
          if (!semObj) {
            semObj = { sem: semNum, courses: [] };
            targetSemesters.push(semObj);
          }
          const existingCourses = Array.isArray(semObj.courses) ? [...semObj.courses] : [];

          (inSem.courses || []).forEach((inCourse: any) => {
            const courseCodeNorm = String(inCourse.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const courseTitleNorm = String(inCourse.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');

            const courseIdx = existingCourses.findIndex((ec: any) => {
              const ecCodeNorm = String(ec.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
              const ecTitleNorm = String(ec.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
              return (courseCodeNorm && ecCodeNorm === courseCodeNorm) ||
                     (courseTitleNorm && ecTitleNorm === courseTitleNorm);
            });

            if (courseIdx >= 0) {
              existingCourses[courseIdx] = { ...existingCourses[courseIdx], ...inCourse };
            } else {
              existingCourses.push(inCourse);
            }
          });

          semObj.courses = existingCourses;
        });

        targetSemesters.sort((a, b) => a.sem - b.sem);
        targetProg.semesters = targetSemesters;
        updatedPrograms[existingIndex] = targetProg;
      } else {
        // New programme from Excel: append safely without modifying others
        updatedPrograms.push(inProg);
      }
    });

    current.programs = updatedPrograms;

    // Merge faculty safely: add only non-existing faculty members
    const existingFaculty = Array.isArray(current.faculty) ? [...current.faculty] : [];
    const incomingFaculty = Array.isArray(importData?.faculty) ? importData.faculty : [];
    incomingFaculty.forEach((inFac: any) => {
      const inEmail = String(inFac.email || '').toLowerCase().trim();
      const inName = String(inFac.name || '').toLowerCase().trim();
      const exists = existingFaculty.some((ef: any) =>
        (inEmail && String(ef.email || '').toLowerCase().trim() === inEmail) ||
        (inName && String(ef.name || '').toLowerCase().trim() === inName)
      );
      if (!exists && inFac.name) {
        existingFaculty.push(inFac);
      }
    });
    current.faculty = existingFaculty;

    // Merge timetable safely
    if (Array.isArray(importData?.timetable) && importData.timetable.length > 0) {
      current.timetable = [...(current.timetable || []), ...importData.timetable];
    }

    savePlannerData(current);

    return res.status(200).json({
      success: true,
      message: importMode === 'new_version'
        ? `Curriculum imported into new version draft. Previous active version preserved.`
        : `Curriculum imported and safely merged. All ${existingPrograms.length} existing programmes preserved.`,
      snapshotId: snapshot.snapshotId,
      data: current
    });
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
    const academicYear = req.query.academicYear as string;
    const cleanYear = academicYear ? academicYear.replace(/\s*\(CAY\)/i, '').trim() : undefined;

    const whereClause: any = {};
    if (dept && dept !== 'ALL') {
      whereClause.department = {
        contains: dept,
        mode: 'insensitive'
      };
    }

    if (cleanYear) {
      const [startYearStr] = cleanYear.split('-');
      const startYear = parseInt(startYearStr);
      if (!isNaN(startYear)) {
        const yearStart = new Date(`${startYear}-06-01`);
        const yearEnd = new Date(`${startYear + 1}-05-31`);
        whereClause.AND = [
          { dateOfJoining: { lte: yearEnd } },
          {
            OR: [
              { dateOfLeaving: null },
              { dateOfLeaving: { gte: yearStart } }
            ]
          }
        ];
      }
    }

    let profiles: any[] = [];
    try {
      profiles = await (prisma as any).facultyProfile.findMany({
        where: Object.keys(whereClause).length > 0 ? whereClause : undefined,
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
          dateOfJoining: true,
          dateOfLeaving: true,
          user: {
            select: { id: true, email: true, role: true }
          }
        },
        orderBy: { firstName: 'asc' }
      });
    } catch (e) {
      console.warn("Could not query facultyProfile, falling back to user", e);
    }

    // Explicit Teaching Faculty filter: exclude Lab Assistants, Tech Assistants, Non-Teaching Staff
    const nonTeachingKeywords = [
      'lab assistant',
      'laboratory assistant',
      'technical assistant',
      'tech assistant',
      'lab attendant',
      'lab instructor',
      'workshop instructor',
      'non-teaching',
      'non teaching',
      'administrative',
      'office assistant',
      'library assistant',
      'storekeeper',
      'technician',
      'clerk',
      'accountant',
      'peon',
      'attendant'
    ];

    const isTeachingRole = (desigRaw: string) => {
      const d = String(desigRaw || '').trim().toLowerCase();
      if (!d) return false;
      if (nonTeachingKeywords.some(p => d.includes(p))) return false;
      if (d.includes('assistant') && !d.includes('assistant professor') && !d.includes('asst professor') && !d.includes('asst. prof')) {
        return false;
      }
      const teachingKeywords = [
        'professor',
        'associate professor',
        'assistant professor',
        'adjunct',
        'practice',
        'lecturer',
        'visiting',
        'faculty',
        'dean',
        'director',
        'hod',
        'head of department',
        'chairperson'
      ];
      return teachingKeywords.some(p => d.includes(p));
    };

    if (profiles && profiles.length > 0) {
      const teachingProfiles = profiles.filter((p: any) => isTeachingRole(p.designation));
      return res.status(200).json(teachingProfiles.map((p: any) => ({
        id: p.userId || p.id,
        empId: p.empId || '—',
        name: `${p.firstName || ''} ${p.lastName || ''}`.trim() || p.user?.email || 'Faculty Member',
        email: p.universityEmail || p.user?.email || '—',
        department: p.department || dept || 'Mechanical Engineering',
        designation: p.designation || 'Assistant Professor',
        specialization: p.areaOfSpecialization || '—',
        academicYear: cleanYear || '2026-27',
        dateOfJoining: p.dateOfJoining,
        dateOfLeaving: p.dateOfLeaving,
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
    const teachingUsers = dbUsers.filter((u: any) => u.role !== 'STAFF' && u.role !== 'STUDENT');
    return res.status(200).json(teachingUsers.map((u: any) => ({
      id: u.id,
      empId: u.id.slice(0, 8).toUpperCase(),
      name: u.name || u.email,
      email: u.email,
      department: u.department || dept || 'Mechanical Engineering',
      designation: u.role === 'ADMIN' ? 'Professor & Head' : 'Assistant Professor',
      specialization: 'General',
      academicYear: cleanYear || '2026-27',
      maxLoad: 16
    })));
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// 5. GET /api/v2/academic-planner/categories
router.get('/categories', (req: Request, res: Response) => {
  const DEFAULT_CATEGORIES = [
    { id: 'PCC', name: 'Programme Core Courses', category: 'PCC', label: 'Programme Core Courses' },
    { id: 'PEC', name: 'Programme Elective Courses', category: 'PEC', label: 'Programme Elective Courses' },
    { id: 'OE', name: 'Open Elective Courses', category: 'OE', label: 'Open Elective Courses' },
    { id: 'OEC', name: 'Open Elective Course', category: 'OEC', label: 'Open Elective Course' },
    { id: 'PSMC', name: 'Program Specific Mathematics Course', category: 'PSMC', label: 'Program Specific Mathematics Course' },
    { id: 'PSBC', name: 'Program Specific Bridge Course', category: 'PSBC', label: 'Program Specific Bridge Course' },
    { id: 'LC', name: 'Laboratory Course', category: 'LC', label: 'Laboratory Course' },
    { id: 'MLC', name: 'Mandatory Learning Course', category: 'MLC', label: 'Mandatory Learning Course' },
    { id: 'SLC', name: 'Self-Learning Course', category: 'SLC', label: 'Self-Learning Course' },
    { id: 'AEC', name: 'Ability Enhancement Course', category: 'AEC', label: 'Ability Enhancement Course' },
    { id: 'ELC', name: 'Experiential Learning Course', category: 'ELC', label: 'Experiential Learning Course' },
    { id: 'CCA', name: 'Co-Curricular & Extra', category: 'CCA', label: 'Co-Curricular & Extra' },
    { id: 'BSC', name: 'Basic Science Courses', category: 'BSC', label: 'Basic Science Courses' },
    { id: 'ESC', name: 'Engineering Science Courses', category: 'ESC', label: 'Engineering Science Courses' },
    { id: 'MDM', name: 'Multidisciplinary Minor', category: 'MDM', label: 'Multidisciplinary Minor' },
    { id: 'VSEC', name: 'Vocational & Skill Enhancement Course', category: 'VSEC', label: 'Vocational & Skill Enhancement Course' },
    { id: 'HSS', name: 'Humanities & Social Sciences', category: 'HSS', label: 'Humanities & Social Sciences' },
    { id: 'HSMC', name: 'Humanities and Social Sciences', category: 'HSMC', label: 'Humanities and Social Sciences' },
    { id: 'IKS', name: 'Indian Knowledge System', category: 'IKS', label: 'Indian Knowledge System' },
    { id: 'PROJ', name: 'Project / Dissertation', category: 'PROJ', label: 'Project / Dissertation' },
    { id: 'SEMINAR', name: 'Seminar / Lab', category: 'SEMINAR', label: 'Seminar / Lab' },
    { id: 'AUDIT', name: 'Audit / MOOC Courses', category: 'AUDIT', label: 'Audit / MOOC Courses' },
    { id: 'RPE', name: 'Research & Publication Ethics', category: 'RPE', label: 'Research & Publication Ethics' },
    { id: 'RM', name: 'Research Methodology & Statistics', category: 'RM', label: 'Research Methodology & Statistics' },
    { id: 'ADV', name: 'Advanced Domain Specialization Core', category: 'ADV', label: 'Advanced Domain Specialization Core' },
    { id: 'COLL', name: 'Doctoral Seminar & Colloquium', category: 'COLL', label: 'Doctoral Seminar & Colloquium' },
    { id: 'THESIS', name: 'Doctoral Dissertation & Research Work', category: 'THESIS', label: 'Doctoral Dissertation & Research Work' }
  ];

  try {
    const reqDept = (req.query.department as string) || '';
    const reqProg = (req.query.programName as string) || (req.query.programId as string) || '';
    const data = getPlannerData(reqDept || undefined);
    const fw = data?.framework || {};
    const map = new Map<string, any>();

    const addCat = (c: any) => {
      const code = String(c?.category || c?.id || '').trim();
      if (!code) return;
      const lbl = String(c?.label || c?.name || code).trim();
      if (!map.has(code)) {
        map.set(code, {
          id: code,
          name: lbl,
          category: code,
          label: lbl,
          minCredits: c?.minCredits ?? 0
        });
      }
    };

    // Prioritize exact programme framework if found
    if (reqProg && Array.isArray(data?.programs)) {
      const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const matchedProg = data.programs.find((p: any) =>
        norm(p.name) === norm(reqProg) || norm(p.id) === norm(reqProg) || norm(p.code) === norm(reqProg)
      );
      if (matchedProg) {
        const progKey = `prog_${matchedProg.id || matchedProg.code}`;
        if (Array.isArray(fw[progKey])) {
          fw[progKey].forEach(addCat);
        }
        const hint = `${matchedProg.type || ''} ${matchedProg.degree || ''} ${matchedProg.name || ''}`.toLowerCase();
        const tier = hint.includes('phd') ? 'phd' : (hint.includes('pg') || hint.includes('mtech')) ? 'pg' : 'ug';
        if (Array.isArray(fw[tier])) fw[tier].forEach(addCat);
      }
    }

    // Add remaining department framework tiers
    ['ug', 'pg', 'phd'].forEach(tier => {
      if (Array.isArray(fw[tier])) fw[tier].forEach(addCat);
    });
    Object.keys(fw).forEach(k => {
      if (k.startsWith('prog_') && Array.isArray(fw[k])) fw[k].forEach(addCat);
    });

    // Ensure all standard categories are available as fallback
    DEFAULT_CATEGORIES.forEach(addCat);

    return res.status(200).json(Array.from(map.values()));
  } catch {
    return res.status(200).json(DEFAULT_CATEGORIES);
  }
});

export default router;
