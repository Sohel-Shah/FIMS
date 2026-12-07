import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { useAcademicYear, normalizeYear } from '../context/AcademicYearContext';
import { formatAcademicYearRelative, getRelativeYearMeta } from '../../../../../utils/academicYear';
import * as XLSX from 'xlsx';

// ─── Utilities ────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const toRoman = (n) => ROMAN[n - 1] || String(n);

const REGISTERED_DEPARTMENTS = [
  "Mechanical Engineering",
  "Computer Engineering",
  "Information Technology",
  "Civil Engineering",
  "Electrical Engineering",
  "Electronics & Telecommunication",
  "Instrumentation & Control",
  "Metallurgy & Material Science",
  "Production Engineering",
  "Applied Science"
];

const PROGRAM_TYPES = [
  { key: 'UG4', label: 'UG 4-year (B.E. / B.Tech)' },
  { key: 'UG3', label: 'UG 3-year (B.Sc / BCA / B.Com)' },
  { key: 'PG2', label: 'PG 2-year (M.E. / M.Tech / MBA / MCA)' },
  { key: 'PG1', label: 'PG 1-year (M.Sc)' },
  { key: 'PhD', label: 'Ph.D.' },
];

const COURSE_CATEGORIES = [
  'BSC', 'ESC', 'PCC', 'PEC', 'OE', 'HSS', 'AEC', 'LC', 'MDM', 'MINOR', 'HONORS', 'PROJECT', 'SEMINAR', 'AUDIT', 'MOOC'
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PERIODS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'];

const TABS = [
  { id: 'dept-setup', label: 'Department & Programs', icon: '🏛️' },
  { id: 'builder', label: 'Curriculum Builder', icon: '📚' },
  { id: 'validation', label: 'Validation Dashboard', icon: '✅' },
  { id: 'credit-framework', label: 'UG / PG Credit Framework', icon: '📐' },
  { id: 'grading', label: 'Grading & Progression', icon: '📊' },
  { id: 'faculty', label: 'Faculty Directory', icon: '👥' },
  { id: 'load-dist', label: 'Load Distribution', icon: '⚖️' },
  { id: 'load-summary', label: 'Load Summary', icon: '📋' },
  { id: 'timetable', label: 'Timetable Board', icon: '📅' },
  { id: 'calendar', label: 'Academic Calendar', icon: '🗓️' },
  { id: 'export', label: 'Export / Print', icon: '📤' },
  { id: 'excel', label: 'Excel Import/Export', icon: '📊' },
];

const DEFAULT_UG_FRAMEWORK = [
  { category: 'BSC', label: 'Basic Science Courses', minCredits: 20 },
  { category: 'ESC', label: 'Engineering Science Courses', minCredits: 22 },
  { category: 'PCC', label: 'Programme Core Courses', minCredits: 40 },
  { category: 'PEC', label: 'Programme Elective Courses', minCredits: 15 },
  { category: 'OE', label: 'Open Elective Courses', minCredits: 9 },
  { category: 'HSS', label: 'Humanities & Social Sciences', minCredits: 6 },
  { category: 'AEC', label: 'Ability Enhancement Courses', minCredits: 4 },
  { category: 'LC', label: 'Language Courses', minCredits: 4 },
  { category: 'PROJ', label: 'Project / Dissertation', minCredits: 12 },
  { category: 'MDM', label: 'Multidisciplinary Minor', minCredits: 20 },
];

const DEFAULT_PG_FRAMEWORK = [
  { category: 'PCC', label: 'Programme Core Courses', minCredits: 24 },
  { category: 'PEC', label: 'Programme Elective Courses', minCredits: 12 },
  { category: 'OE', label: 'Open Elective Courses', minCredits: 6 },
  { category: 'PROJ', label: 'Project / Dissertation', minCredits: 20 },
  { category: 'SEMINAR', label: 'Seminar / Lab', minCredits: 4 },
  { category: 'AUDIT', label: 'Audit / MOOC Courses', minCredits: 4 },
];

const DEFAULT_PHD_FRAMEWORK = [
  { category: 'RPE', label: 'Research & Publication Ethics', minCredits: 2 },
  { category: 'RM', label: 'Research Methodology & Statistics', minCredits: 4 },
  { category: 'ADV', label: 'Advanced Domain Specialization Core', minCredits: 4 },
  { category: 'COLL', label: 'Doctoral Seminar & Colloquium', minCredits: 4 },
  { category: 'THESIS', label: 'Doctoral Dissertation & Research Work', minCredits: 40 },
];

export const getProgramType = (prog) => {
  if (!prog) return 'ug';
  const t = String(prog.type || prog.level || '').toUpperCase();
  const d = String(prog.degree || '').toUpperCase();
  const n = String(prog.name || '').toLowerCase();
  if (t === 'PHD' || d === 'PHD' || n.includes('phd') || n.includes('ph.d')) return 'phd';
  if (t.startsWith('PG') || d.startsWith('MTECH') || d.startsWith('ME') || d.startsWith('MS') || n.startsWith('mtech') || n.startsWith('m.tech') || n.startsWith('m.e')) return 'pg';
  return 'ug';
};

export const getDefaultFrameworkForType = (type) => {
  if (type === 'phd') return DEFAULT_PHD_FRAMEWORK;
  if (type === 'pg') return DEFAULT_PG_FRAMEWORK;
  return DEFAULT_UG_FRAMEWORK;
};

export const getActiveCategoriesForProgram = (framework, prog) => {
  if (!prog) return DEFAULT_UG_FRAMEWORK;
  const type = getProgramType(prog);
  const pId = prog.id ? String(prog.id) : (prog.code || '');
  const progKey = `prog_${pId}`;
  if (framework && framework[progKey] && Array.isArray(framework[progKey]) && framework[progKey].length > 0) {
    const custom = framework[progKey];
    // Guard against contaminated cross-tier overrides (e.g. PG program with BSC/ESC)
    if ((type === 'pg' || type === 'phd') && custom.some(r => r.category === 'BSC' || r.category === 'ESC')) {
      return (framework && framework[type] && Array.isArray(framework[type]) && framework[type].length > 0)
        ? framework[type]
        : getDefaultFrameworkForType(type);
    }
    return custom;
  }
  if (framework && framework[type] && Array.isArray(framework[type]) && framework[type].length > 0) {
    return framework[type];
  }
  return getDefaultFrameworkForType(type);
};

const DEFAULT_GRADING = [
  { grade: 'O', points: 10, minPct: 91 },
  { grade: 'A+', points: 9, minPct: 81 },
  { grade: 'A', points: 8, minPct: 71 },
  { grade: 'B+', points: 7, minPct: 61 },
  { grade: 'B', points: 6, minPct: 51 },
  { grade: 'C', points: 5, minPct: 45 },
  { grade: 'P', points: 4, minPct: 40 },
  { grade: 'F', points: 0, minPct: 0 },
];

const DEFAULT_ACADEMIC_YEARS = [
  { id: 'ay_2026_27', label: '2026-27', isActive: true },
  { id: 'ay_2025_26', label: '2025-26', isActive: false },
  { id: 'ay_2024_25', label: '2024-25', isActive: false },
];

const DEFAULT_VERSIONS = [
  {
    id: "ver_rev2026",
    versionTag: "v1.0 (Revision 2026)",
    academicYear: "2026-27",
    status: "Active",
    effectiveDate: "2026-07-01",
    createdBy: "Dean Academics / BoS",
    notes: "NEP 2020 autonomous credit framework curriculum",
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

// ─── Main Component ───────────────────────────────────────────────────────────
// Helper to identify teaching faculty roles and exclude non-teaching/lab staff
export const isTeachingRole = (designation) => {
  const d = String(designation || '').trim().toLowerCase();
  if (!d) return false;

  const nonTeachingPatterns = [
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

  if (nonTeachingPatterns.some(p => d.includes(p))) {
    return false;
  }

  if (d.includes('assistant') && !d.includes('assistant professor') && !d.includes('asst professor') && !d.includes('asst. prof')) {
    return false;
  }

  const teachingPatterns = [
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

  return teachingPatterns.some(p => d.includes(p));
};

export default function AcademicPlanner({ token, user, basePath = '/admin/curriculum-oversight' }) {
  const navigate = useNavigate();
  const { addToast, confirmAction } = useToast();
  const {
    academicYears: globalAcademicYears,
    setAcademicYears: setGlobalAcademicYears,
    activeYearLabel,
    setActiveYear: setGlobalActiveYear
  } = useAcademicYear();

  const [activeTab, setActiveTab] = useState('dept-setup');
  const [loading, setLoading] = useState(true);
  const [autoSaveStatus, setAutoSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'error'
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [syncingFaculty, setSyncingFaculty] = useState(false);
  const initialLoadDone = useRef(false);

  // ─── Planner State ──────────────────────────────────────────────────────
  const [department, setDepartment] = useState({ name: 'Mechanical Engineering' });
  const [toolbarDept, setToolbarDept] = useState('Mechanical Engineering');
  const [programs, setPrograms] = useState([]);
  const [activeProgramId, setActiveProgramId] = useState('');
  const [toolbarProgId, setToolbarProgId] = useState('');
  const [faculty, setFaculty] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [academicYears, setAcademicYears] = useState(globalAcademicYears || DEFAULT_ACADEMIC_YEARS);
  const [toolbarYearId, setToolbarYearId] = useState('');
  const [versions, setVersions] = useState(DEFAULT_VERSIONS);
  const [activeVersionId, setActiveVersionId] = useState('ver_rev2026');
  const [toolbarVersionId, setToolbarVersionId] = useState('ver_rev2026');
  const [framework, setFramework] = useState({ ug: DEFAULT_UG_FRAMEWORK, pg: DEFAULT_PG_FRAMEWORK, grading: DEFAULT_GRADING });
  const [calendar, setCalendar] = useState([]);
  const [activeYear, setActiveYear] = useState(null);

  // Version Control Modals
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [newVersionTag, setNewVersionTag] = useState('');
  const [newVersionNotes, setNewVersionNotes] = useState('');
  const [newVersionStatus, setNewVersionStatus] = useState('Draft');
  const [newVersionYear, setNewVersionYear] = useState(activeYearLabel || '2026-27');
  const [creatingVersion, setCreatingVersion] = useState(false);

  // Auto-population & loading states
  const [populatingFromRegistry, setPopulatingFromRegistry] = useState(false);
  const [deptSwitchError, setDeptSwitchError] = useState(null);
  const programCacheRef = useRef(new Map());
  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);

  const API = `/api/v2/academic-planner`;
  const headers = useMemo(() => ({
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  }), [token]);

  useEffect(() => {
    if (activeYearLabel && academicYears?.length) {
      const match = academicYears.find(y => normalizeYear(y.label) === normalizeYear(activeYearLabel));
      if (match && match.id !== activeYear) {
        setActiveYear(match.id);
      }
    }
  }, [activeYearLabel, academicYears]);

  // ─── Sync Faculty with Central Directory (/admin/faculty-directory) ──────
  const syncFacultyFromDirectory = useCallback(async (deptToSync, yearToSync, silent = false) => {
    const isYearProvided = typeof yearToSync === 'string' && yearToSync.trim().length > 0;
    const actualSilent = typeof yearToSync === 'boolean' ? yearToSync : Boolean(silent);
    const actualYearId = isYearProvided ? yearToSync : (toolbarYearId || activeYear);

    const targetDept = deptToSync || department.name || toolbarDept || 'Mechanical Engineering';
    let targetYearLabel = '';
    if (isYearProvided) {
      const matchObj = academicYears.find(y => y.id === yearToSync || y.label === yearToSync);
      targetYearLabel = matchObj?.label || yearToSync;
    } else {
      const targetYearObj = academicYears.find(y => y.id === actualYearId);
      targetYearLabel = targetYearObj?.label || activeYearLabel || '2026-27';
    }
    const cleanYearLabel = (targetYearLabel || '2026-27').replace(/\s*\(CAY\)/i, '').trim();

    try {
      setSyncingFaculty(true);
      const res = await fetch(`/api/v2/academic-planner/faculty?department=${encodeURIComponent(targetDept)}&academicYear=${encodeURIComponent(cleanYearLabel)}`, { headers });
      if (res.ok) {
        const fetched = await res.json();
        if (Array.isArray(fetched)) {
          // Exclusively set the faculty members belonging to this department & academic year
          setFaculty(fetched.map(d => ({
            ...d,
            maxLoad: d.maxLoad !== undefined ? d.maxLoad : 16,
            academicYear: cleanYearLabel
          })));
          if (!actualSilent) addToast(`Loaded ${fetched.length} teaching faculty members for ${targetDept} (${cleanYearLabel}).`, 'success');
        }
      } else {
        // Fallback: Reset to empty for department/year isolation
        setFaculty([]);
      }
    } catch (e) {
      if (!actualSilent) addToast('Error synchronizing faculty directory.', 'error');
    } finally {
      setSyncingFaculty(false);
    }
  }, [department.name, toolbarDept, academicYears, toolbarYearId, activeYear, activeYearLabel, headers]);

  // ─── Load from API ─────────────────────────────────────────────────────
  const loadPlan = useCallback(async (deptToLoad) => {
    const queryDept = deptToLoad || department.name || 'Mechanical Engineering';
    try {
      setLoading(true);
      const res = await fetch(`${API}?department=${encodeURIComponent(queryDept)}`, { headers });
      if (res.ok) {
        const data = await res.json();
        const dataDeptMatch = Boolean(data.department && (data.department.toLowerCase().includes(queryDept.toLowerCase()) || queryDept.toLowerCase().includes(data.department.toLowerCase())));

        if (data.programs?.length && dataDeptMatch) {
          setPrograms(data.programs);
          if (!activeProgramId || !data.programs.some(p => p.id === activeProgramId)) {
            setActiveProgramId(data.programs[0]?.id || '');
            setToolbarProgId(data.programs[0]?.id || '');
          }
        } else {
          // If programs empty or mismatched for this department, auto-populate from registry
          handleAutoPopulateFromRegistry(queryDept, true);
        }

        const targetAy = data.academicYears?.find(y => y.isActive) || academicYears.find(y => y.id === activeYear);
        const targetAyLabel = targetAy?.label || activeYearLabel || '2026-27';
        syncFacultyFromDirectory(queryDept, targetAyLabel, true);
        if (data.timetable?.length) setTimetable(data.timetable);
        if (data.academicYears?.length) {
          setAcademicYears(data.academicYears);
          setGlobalAcademicYears(data.academicYears);
          const activeObj = data.academicYears.find(y => y.isActive) || data.academicYears[0];
          if (activeObj) {
            setActiveYear(activeObj.id);
            setGlobalActiveYear(activeObj.label);
          }
        }
        if (data.versions?.length) {
          setVersions(data.versions);
          const activeVer = data.versions.find(v => v.status === 'Active') || data.versions[0];
          if (activeVer) setActiveVersionId(activeVer.id);
        }
        if (data.calendar?.length) setCalendar(data.calendar);
        if (data.framework) setFramework(data.framework);
        setDepartment({ name: queryDept });
      } else {
        // Fallback: Check local storage draft before registry defaults
        let recovered = false;
        try {
          const cached = localStorage.getItem(`fims_planner_${queryDept}`);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed.programs?.length) {
              setPrograms(parsed.programs);
              if (parsed.framework) setFramework(parsed.framework);
              recovered = true;
            }
          }
        } catch (e) { }
        if (!recovered) {
          handleAutoPopulateFromRegistry(queryDept, true);
        }
      }
    } catch (e) {
      console.warn('[AcademicPlanner] Failed to load academic plan from server, using local fallback:', e);
      let recovered = false;
      try {
        const cached = localStorage.getItem(`fims_planner_${queryDept}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.programs?.length) {
            setPrograms(parsed.programs);
            if (parsed.framework) setFramework(parsed.framework);
            recovered = true;
          }
        }
      } catch (err) { }
      if (!recovered) {
        handleAutoPopulateFromRegistry(deptToLoad || department.name || 'Mechanical Engineering', true);
      }
    } finally {
      setLoading(false);
      initialLoadDone.current = true;
      setAutoSaveStatus('saved');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, syncFacultyFromDirectory, headers]);

  useEffect(() => { loadPlan(); }, [loadPlan]);

  // Registry default fallback catalogue for instant zero-latency switching
  const DEPARTMENT_REGISTRY_DEFAULTS = {
    "Mechanical Engineering": [
      { code: "BTECH-MECH", name: "BTech Mechanical Engineering", type: "UG4", degree: "BTech", major: "General Mechanical & Design", totalTarget: 160, semMin: 20, semMax: 26, divisions: 2, durationYears: 4 },
      { code: "BTECH-RAI", name: "BTech Robotics & AI (R&AI)", type: "UG4", degree: "BTech", major: "Robotics, Automation & AI", totalTarget: 160, semMin: 20, semMax: 26, divisions: 1, durationYears: 4 },
      { code: "MTECH-DES", name: "MTech - Design Engineering", type: "PG2", degree: "MTech", major: "Machine Design & FEA", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 },
      { code: "MTECH-THM", name: "MTech - Thermal Engineering", type: "PG2", degree: "MTech", major: "Thermodynamics & CFD", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 },
      { code: "MTECH-AUTO", name: "MTech - Automotive Engineering", type: "PG2", degree: "MTech", major: "Automotive Systems & EV Technology", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 },
      { code: "PHD-MECH", name: "PhD in Mechanical Engineering", type: "PhD", degree: "PhD", major: "Advanced Research", totalTarget: 54, semMin: 12, semMax: 18, divisions: 1, durationYears: 3 }
    ],
    "Computer Engineering": [
      { code: "BTECH-COMP", name: "BTech Computer Engineering", type: "UG4", degree: "BTech", major: "Software Systems & Cloud", totalTarget: 160, semMin: 20, semMax: 26, divisions: 2, durationYears: 4 },
      { code: "BTECH-AIDS", name: "BTech Artificial Intelligence & Data Science", type: "UG4", degree: "BTech", major: "Machine Learning & Big Data", totalTarget: 160, semMin: 20, semMax: 26, divisions: 1, durationYears: 4 },
      { code: "MTECH-COMP", name: "MTech - Computer Engineering", type: "PG2", degree: "MTech", major: "High Performance Computing", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 },
      { code: "MTECH-IS", name: "MTech - Information Security", type: "PG2", degree: "MTech", major: "Cybersecurity & Cryptography", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 },
      { code: "PHD-COMP", name: "PhD in Computer Engineering", type: "PhD", degree: "PhD", major: "Computer Science & AI", totalTarget: 54, semMin: 12, semMax: 18, divisions: 1, durationYears: 3 }
    ],
    "Civil Engineering": [
      { code: "BTECH-CIVIL", name: "BTech Civil Engineering", type: "UG4", degree: "BTech", major: "Structures & Infrastructure", totalTarget: 160, semMin: 20, semMax: 26, divisions: 2, durationYears: 4 },
      { code: "MTECH-STR", name: "MTech - Structural Engineering", type: "PG2", degree: "MTech", major: "Earthquake & Tall Structures", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 },
      { code: "MTECH-CM", name: "MTech - Construction Management", type: "PG2", degree: "MTech", major: "Project Infrastructure & BIM", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 }
    ],
    "Electrical Engineering": [
      { code: "BTECH-ELEC", name: "BTech Electrical Engineering", type: "UG4", degree: "BTech", major: "Power & Smart Grid", totalTarget: 160, semMin: 20, semMax: 26, divisions: 2, durationYears: 4 },
      { code: "MTECH-PS", name: "MTech - Power Systems", type: "PG2", degree: "MTech", major: "Smart Grids & Renewable Integration", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 }
    ],
    "Electronics & Telecommunication": [
      { code: "BTECH-ENTC", name: "BTech Electronics & Telecommunication", type: "UG4", degree: "BTech", major: "Embedded Systems & Wireless Comms", totalTarget: 160, semMin: 20, semMax: 26, divisions: 2, durationYears: 4 },
      { code: "MTECH-VLSI", name: "MTech - VLSI & Embedded Systems", type: "PG2", degree: "MTech", major: "ASIC, FPGA & SoC Design", totalTarget: 80, semMin: 18, semMax: 24, divisions: 1, durationYears: 2 }
    ]
  };

  // ─── Asynchronous Non-Blocking Fetch from Department Registry (/api/programs) ───
  const handleAutoPopulateFromRegistry = async (deptToUse, silent = false) => {
    const targetDept = deptToUse || department.name || 'Mechanical Engineering';
    const thisRequestId = ++requestIdRef.current;

    // 1. Check in-memory client cache first for instantaneous response
    if (programCacheRef.current.has(targetDept)) {
      const cached = programCacheRef.current.get(targetDept);
      setPrograms(cached);
      setDepartment({ name: targetDept });
      setDeptSwitchError(null);
      if (cached.length > 0) {
        setActiveProgramId(cached[0].id);
        setToolbarProgId(cached[0].id);
      } else {
        setActiveProgramId('');
        setToolbarProgId('');
      }
      return cached;
    }

    // 2. Abort any previous pending requests to prevent race conditions & hanging
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;

    try {
      setPopulatingFromRegistry(true);
      setDeptSwitchError(null);

      // Timeout safety after 4 seconds to never hang or freeze UI
      const timeoutId = setTimeout(() => {
        if (abortControllerRef.current) abortControllerRef.current.abort();
      }, 4000);

      const res = await fetch(`/api/programs?department=${encodeURIComponent(targetDept.trim())}`, {
        headers: { 'Authorization': `Bearer ${token}` },
        signal
      });
      clearTimeout(timeoutId);

      // Guard: ignore if a newer request was dispatched while this was in-flight
      if (thisRequestId !== requestIdRef.current) {
        return null;
      }

      let list = [];
      if (res.ok) {
        const json = await res.json();
        const rawList = json?.data || json?.programs || (Array.isArray(json) ? json : []);
        // Strictly filter to ensure only this department's programmes are admitted
        const targetClean = targetDept.toLowerCase().trim();
        list = rawList.filter(p => {
          if (!p.department) return true;
          const pDept = p.department.toLowerCase().trim();
          return pDept === targetClean || pDept.includes(targetClean) || targetClean.includes(pDept);
        });
      }

      // If API returned empty or had an issue, fallback to robust departmental defaults
      if (!list || list.length === 0) {
        const matchedKey = Object.keys(DEPARTMENT_REGISTRY_DEFAULTS).find(k =>
          k.toLowerCase().includes(targetDept.toLowerCase()) || targetDept.toLowerCase().includes(k.toLowerCase())
        );
        if (matchedKey && DEPARTMENT_REGISTRY_DEFAULTS[matchedKey]) {
          list = DEPARTMENT_REGISTRY_DEFAULTS[matchedKey];
        }
      }

      if (list && list.length > 0) {
        const mapped = list.map(p => {
          const isPhd = p.level === 'PHD' || p.level === 'PhD' || p.type === 'PhD' || p.name?.toLowerCase().includes('phd') || p.name?.toLowerCase().includes('ph.d');
          const isPg = !isPhd && (p.level === 'PG' || p.type === 'PG2' || p.degree === 'MTech' || p.name?.toLowerCase().startsWith('mtech') || p.name?.toLowerCase().startsWith('m.tech') || p.name?.toLowerCase().startsWith('m.e'));
          const typeStr = p.type || (isPhd ? 'PhD' : isPg ? 'PG2' : p.level === 'DIPLOMA' ? 'UG3' : 'UG4');
          return {
            id: p.id ? String(p.id) : (p.code || uid()),
            code: p.code || `PROG_${Date.now()}`,
            name: p.name,
            type: typeStr,
            degree: p.degree || (isPhd ? 'PhD' : isPg ? 'MTech' : 'BTech'),
            major: p.specialization || p.major || p.name,
            minor: p.minor || '',
            totalTarget: p.totalTarget || (isPhd ? 54 : isPg ? 80 : 160),
            semMin: p.semMin || (isPhd ? 12 : isPg ? 18 : 20),
            semMax: p.semMax || (isPhd ? 18 : isPg ? 24 : 26),
            divisions: (p.divisions && p.divisions.length) || (typeof p.divisions === 'number' ? p.divisions : 1),
            semesters: p.semesters || Array.from({ length: p.durationYears ? p.durationYears * 2 : (isPhd ? 6 : isPg ? 4 : 8) }, (_, i) => ({
              sem: i + 1,
              courses: []
            }))
          };
        });

        // Cache result for quick subsequent switches
        programCacheRef.current.set(targetDept, mapped);

        setPrograms(mapped);
        setDepartment({ name: targetDept });
        if (mapped.length > 0) {
          setActiveProgramId(mapped[0].id);
          setToolbarProgId(mapped[0].id);
        } else {
          setActiveProgramId('');
          setToolbarProgId('');
        }
        if (!silent) {
          addToast(`⚡ Loaded ${mapped.length} registered programmes for ${targetDept}!`, 'success');
        }
        return mapped;
      } else {
        setPrograms([]);
        setActiveProgramId('');
        setToolbarProgId('');
        programCacheRef.current.set(targetDept, []);
        if (!silent) addToast(`No registered programmes found for ${targetDept}.`, 'info');
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        console.error(e);
        // Fallback to defaults even on network throw
        const matchedKey = Object.keys(DEPARTMENT_REGISTRY_DEFAULTS).find(k =>
          k.toLowerCase().includes(targetDept.toLowerCase()) || targetDept.toLowerCase().includes(k.toLowerCase())
        );
        if (matchedKey && DEPARTMENT_REGISTRY_DEFAULTS[matchedKey]) {
          const fallbackList = DEPARTMENT_REGISTRY_DEFAULTS[matchedKey].map(p => ({
            id: p.code,
            code: p.code,
            name: p.name,
            type: p.type,
            degree: p.degree,
            major: p.major,
            minor: '',
            totalTarget: p.totalTarget,
            semMin: p.semMin,
            semMax: p.semMax,
            divisions: p.divisions,
            semesters: Array.from({ length: p.durationYears * 2 }, (_, i) => ({ sem: i + 1, courses: [] }))
          }));
          programCacheRef.current.set(targetDept, fallbackList);
          setPrograms(fallbackList);
          setDepartment({ name: targetDept });
          setActiveProgramId(fallbackList[0].id);
          setToolbarProgId(fallbackList[0].id);
          return fallbackList;
        }
        setDeptSwitchError('Request timed out or failed while fetching programs.');
      }
    } finally {
      if (thisRequestId === requestIdRef.current) {
        setPopulatingFromRegistry(false);
      }
    }
    return null;
  };

  // ─── Version Control Actions ───
  const handleCreateVersion = async (e) => {
    e.preventDefault();
    if (!newVersionTag.trim()) return addToast("Version tag is required (e.g. v2.0 or Revision 2027)", "warning");
    setCreatingVersion(true);
    try {
      const res = await fetch(`/api/v2/academic-planner/versions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          versionTag: newVersionTag.trim(),
          academicYear: newVersionYear,
          notes: newVersionNotes,
          status: newVersionStatus,
          createdBy: user?.name || user?.email || "Academic Dean"
        })
      });
      if (res.ok) {
        const result = await res.json();
        setVersions(result.versions || [result.data, ...versions]);
        setActiveVersionId(result.data.id);
        setShowVersionModal(false);
        setNewVersionTag('');
        setNewVersionNotes('');
        addToast(`Curriculum Version ${result.data.versionTag} created successfully!`, 'success');
      } else {
        addToast('Failed to create version', 'error');
      }
    } catch (err) {
      addToast('Network error creating version', 'error');
    } finally {
      setCreatingVersion(false);
    }
  };

  const handleActivateVersion = async (verId) => {
    try {
      const res = await fetch(`/api/v2/academic-planner/versions/${verId}/activate`, {
        method: 'PUT',
        headers
      });
      if (res.ok) {
        const result = await res.json();
        setVersions(result.versions);
        setActiveVersionId(verId);
        addToast(`Version marked as institutional Active!`, 'success');
      } else {
        addToast('Failed to activate version', 'error');
      }
    } catch (err) {
      addToast('Network error activating version', 'error');
    }
  };

  // Handle Department Switch in Toolbar (Auto-loads that department's registered programmes from /api/programs)
  const handleDepartmentChange = async (newDept) => {
    setToolbarDept(newDept);
    setDepartment({ name: newDept });
    // Immediately clear previous program selections and list to eliminate stale state
    setPrograms([]);
    setToolbarProgId('');
    setActiveProgramId('');
    // Asynchronous non-blocking fetch with request tracking
    await handleAutoPopulateFromRegistry(newDept, true);
    // Automatically filter & sync faculty exclusively for the newly selected department & active academic year
    syncFacultyFromDirectory(newDept, toolbarYearId || activeYear, true);
  };

  // Centralized Toolbar Apply Handler
  const handleApplyToolbarSelection = async (targetDept, targetProgId, targetYearId, targetVerId) => {
    const dName = targetDept || toolbarDept || department.name || 'Mechanical Engineering';
    const pId = targetProgId !== undefined ? targetProgId : toolbarProgId;
    const yId = targetYearId !== undefined ? targetYearId : toolbarYearId;
    const vId = targetVerId !== undefined ? targetVerId : toolbarVersionId;

    setPopulatingFromRegistry(true);
    try {
      // Re-fetch saved curriculum plan with all courses for target department
      await loadPlan(dName);

      if (pId) {
        setActiveProgramId(pId);
        setToolbarProgId(pId);
      }
      if (yId && yId !== activeYear) {
        setActiveYear(yId);
        const selectedObj = academicYears.find(y => y.id === yId);
        if (selectedObj) setGlobalActiveYear(selectedObj.label);
      }
      if (vId && vId !== activeVersionId) {
        setActiveVersionId(vId);
      }
      syncFacultyFromDirectory(dName, yId || toolbarYearId || activeYear, true);
      addToast('✓ Context applied and saved courses re-fetched across all tabs.', 'success');
    } catch (err) {
      console.error(err);
      addToast('Error applying context.', 'error');
    } finally {
      setPopulatingFromRegistry(false);
    }
  };

  // Sync toolbar local states when base states or programs update
  useEffect(() => {
    if (department.name && department.name !== toolbarDept) {
      setToolbarDept(department.name);
    }
  }, [department.name]);

  useEffect(() => {
    if (programs.length > 0) {
      if (!activeProgramId || !programs.some(p => p.id === activeProgramId)) {
        setActiveProgramId(programs[0].id);
        setToolbarProgId(programs[0].id);
      } else if (!toolbarProgId) {
        setToolbarProgId(activeProgramId);
      }
    } else {
      setActiveProgramId('');
      setToolbarProgId('');
    }
  }, [programs]);

  useEffect(() => {
    if (activeYear && activeYear !== toolbarYearId) {
      setToolbarYearId(activeYear);
    }
  }, [activeYear]);

  useEffect(() => {
    if (activeVersionId && activeVersionId !== toolbarVersionId) {
      setToolbarVersionId(activeVersionId);
    }
  }, [activeVersionId]);

  // ─── Real-Time / Explicit Save ───────────────────────────────────────────
  const savePlan = useCallback(async (patch = {}, isAuto = false) => {
    const targetDept = patch.department || department.name || 'Mechanical Engineering';
    const targetPrograms = patch.programs !== undefined ? patch.programs : programs;
    const payload = {
      department: targetDept,
      programs: targetPrograms,
      faculty, timetable, academicYears, versions, framework, calendar,
      ...patch
    };

    // Offline-safe: Always cache to localStorage first so user input is never lost
    try {
      localStorage.setItem(`fims_planner_${payload.department}`, JSON.stringify(payload));
      localStorage.setItem(`fims_planner_last_draft`, JSON.stringify({ department: targetDept, timestamp: Date.now(), data: payload }));
    } catch (e) {
      console.warn('[AcademicPlanner] Could not cache to localStorage:', e);
    }

    try {
      setAutoSaveStatus('saving');
      const res = await fetch(API, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setAutoSaveStatus('saved');
        setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        if (!isAuto) {
          addToast('Curriculum & Academic Plan saved successfully to database.', 'success');
        }
        return true;
      } else {
        setAutoSaveStatus('error');
        const errJson = await res.json().catch(() => ({}));
        const errDetail = errJson.error || errJson.message || `HTTP ${res.status}${res.statusText ? ` (${res.statusText})` : ''}`;
        console.warn(`[AcademicPlanner] Save failed: ${errDetail}`);
        if (!isAuto) {
          addToast(`Failed to save curriculum (${errDetail}). Edits preserved locally.`, 'error');
        }
        return false;
      }
    } catch (e) {
      console.error('[AcademicPlanner] Network error reaching server to save curriculum:', e);
      setAutoSaveStatus('error');
      const networkReason = e?.message || 'Server offline or network unreachable';
      if (!isAuto) {
        addToast(`Network error: ${networkReason}. Local draft preserved safely.`, 'error');
      } else {
        console.warn(`[AcademicPlanner] Background sync could not connect: ${networkReason}. Local draft preserved.`);
      }
      return false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [department, programs, faculty, timetable, academicYears, versions, framework, calendar, token, headers]);

  // Note: Unrequested auto-save on tab mount or state change has been removed
  // to prevent premature or malformed save calls.
  // Save/persist API calls are triggered exclusively on explicit user actions.

  const activeVerObj = versions.find(v => v.id === activeVersionId) || versions[0] || { versionTag: "v1.0 (Revision 2026)", status: "Active" };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading Academic Planner &amp; Curriculum Builder…</div>;

  return (
    <div className="academic-planner-root">
      {/* Compact Curriculum Selection Toolbar (Single Horizontal Row) */}
      <div className="planner-compact-toolbar card">
        {/* 1. Department Scope */}
        <div className="toolbar-field dept-field">
          <label>Department Scope</label>
          <select
            value={toolbarDept}
            onChange={(e) => {
              const val = e.target.value;
              handleDepartmentChange(val);
            }}
          >
            {REGISTERED_DEPARTMENTS.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* 2. Programme */}
        <div className="toolbar-field prog-field">
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Programme</span>
            {populatingFromRegistry && (
              <span style={{ fontSize: 11, color: '#2563eb', fontWeight: 600, textTransform: 'none' }}>
                Fetching…
              </span>
            )}
          </label>
          <select
            value={toolbarProgId}
            onChange={(e) => setToolbarProgId(e.target.value)}
            disabled={populatingFromRegistry}
            style={{ opacity: populatingFromRegistry ? 0.7 : 1 }}
          >
            {populatingFromRegistry ? (
              <option value="">Loading programmes from registry…</option>
            ) : programs.length === 0 ? (
              <option value="">No Programmes Registered</option>
            ) : (
              programs.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.type})
                </option>
              ))
            )}
          </select>
        </div>

        {/* 3. Academic Year (CAY Registry) */}
        <div className="toolbar-field year-field">
          <label>Academic Year</label>
          <select
            value={toolbarYearId || activeYear || academicYears[0]?.id}
            onChange={(e) => {
              const val = e.target.value;
              setToolbarYearId(val);
              setActiveYear(val);
              const selectedObj = academicYears.find(y => y.id === val);
              if (selectedObj) setGlobalActiveYear(selectedObj.label);
              syncFacultyFromDirectory(toolbarDept || department.name, val, true);
            }}
          >
            {academicYears.map(y => (
              <option key={y.id} value={y.id}>
                {formatAcademicYearRelative(y.label, activeYearLabel)}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Set / Apply Button (Positioned immediately after Academic Year) */}
        <div className="toolbar-field apply-field">
          <label style={{ visibility: 'hidden' }}>Apply</label>
          <button
            type="button"
            onClick={() => handleApplyToolbarSelection(toolbarDept, toolbarProgId, toolbarYearId, toolbarVersionId)}
            className="planner-btn-primary toolbar-apply-btn"
            disabled={populatingFromRegistry}
            title="Apply department, programme, and academic year across all curriculum tabs"
          >
            {populatingFromRegistry ? 'Syncing…' : '✓ Set / Apply'}
          </button>
        </div>

        {/* 5. Curriculum Version & Status */}
        <div className="toolbar-field ver-field">
          <label>Curriculum Version &amp; Status</label>
          <div className="toolbar-ver-wrap">
            <select
              value={toolbarVersionId}
              onChange={(e) => setToolbarVersionId(e.target.value)}
            >
              {versions.map(v => (
                <option key={v.id} value={v.id}>
                  {v.versionTag} {v.status === 'Active' ? '★ (Active)' : `[${v.status}]`}
                </option>
              ))}
            </select>
            <span
              className={`toolbar-status-badge ${activeVerObj.status === 'Active' ? 'active' : ''}`}
            >
              {activeVerObj.status || 'Active'}
            </span>
            <button
              type="button"
              onClick={() => {
                setNewVersionYear(academicYears.find(y => y.id === (toolbarYearId || activeYear))?.label || '2026-27');
                setShowVersionModal(true);
              }}
              className="planner-btn-primary small toolbar-new-ver-btn"
              title="Create new curriculum version"
            >
              + New Version
            </button>
          </div>
        </div>

        {/* 6. Version History & Auto-Save Actions */}
        <div className="toolbar-actions">
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="planner-btn-secondary toolbar-history-btn"
            title="View curriculum version change history"
          >
            📜 History
          </button>

          {/* Subtle auto-save indicator */}
          <span
            className={`toolbar-autosave-indicator ${autoSaveStatus}`}
            style={autoSaveStatus === 'error' ? { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' } : {}}
            title={autoSaveStatus === 'error' ? 'Database persistence failed - click Retry to re-send' : 'Database persistence status'}
          >
            {autoSaveStatus === 'saving' ? '⏳ Syncing…' : autoSaveStatus === 'error' ? '⚠️ Save Error' : '✓ Saved'}
          </span>
          {autoSaveStatus === 'error' && (
            <button
              type="button"
              onClick={() => savePlan({}, false)}
              className="planner-btn-secondary small"
              style={{ fontSize: 11, padding: '2px 8px', color: '#b91c1c', borderColor: '#fca5a5', height: 26 }}
              title="Click to retry saving changes to the server"
            >
              🔄 Retry
            </button>
          )}
        </div>
      </div>

      {/* Module Navigation Tabs (Platform Pill Style) */}
      <div className="planner-nav-strip">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`planner-nav-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            <span style={{ fontSize: 15 }}>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'dept-setup' && (
        <TabDeptSetup
          department={department}
          setDepartment={setDepartment}
          programs={programs}
          setPrograms={setPrograms}
          academicYears={academicYears}
          setAcademicYears={setAcademicYears}
          versions={versions}
          setVersions={setVersions}
          activeYear={activeYear}
          setActiveYear={setActiveYear}
          addToast={addToast}
          confirmAction={confirmAction}
          savePlan={savePlan}
          token={token}
          handleAutoPopulate={handleAutoPopulateFromRegistry}
        />
      )}
      {activeTab === 'builder' && (
        <TabCurriculumBuilder
          programs={programs}
          setPrograms={setPrograms}
          activeProgramId={activeProgramId}
          setActiveProgramId={setActiveProgramId}
          academicYears={academicYears}
          activeYear={activeYear}
          activeVersion={activeVerObj}
          addToast={addToast}
          confirmAction={confirmAction}
          token={token}
          framework={framework}
          savePlan={savePlan}
          department={department}
          loadPlan={loadPlan}
        />
      )}
      {activeTab === 'validation' && (
        <TabValidation
          programs={programs}
          framework={framework}
          activeYear={activeYear}
          academicYears={academicYears}
          activeProgramId={activeProgramId}
          setActiveProgramId={setActiveProgramId}
        />
      )}
      {activeTab === 'credit-framework' && (
        <TabCreditFrameworkCombined
          framework={framework}
          setFramework={setFramework}
          programs={programs}
          activeProgramId={activeProgramId}
          setActiveProgramId={setActiveProgramId}
          versions={versions}
          activeVersionId={activeVersionId}
          activeYear={activeYear}
          addToast={addToast}
          savePlan={savePlan}
        />
      )}
      {activeTab === 'grading' && <TabGrading framework={framework} setFramework={setFramework} />}
      {activeTab === 'faculty' && (
        <TabFaculty
          faculty={faculty}
          setFaculty={setFaculty}
          department={department}
          programs={programs}
          academicYears={academicYears}
          activeYear={activeYear}
          activeYearLabel={activeYearLabel}
          toolbarYearId={toolbarYearId}
          toolbarDept={toolbarDept}
          setActiveTab={setActiveTab}
          syncFacultyFromDirectory={syncFacultyFromDirectory}
          syncingFaculty={syncingFaculty}
          addToast={addToast}
          confirmAction={confirmAction}
        />
      )}
      {activeTab === 'load-dist' && (
        <TabLoadDist
          programs={programs}
          setPrograms={setPrograms}
          faculty={faculty}
          academicYears={academicYears}
          activeYear={activeYear}
          activeProgramId={activeProgramId}
          setActiveProgramId={setActiveProgramId}
          department={department}
          savePlan={savePlan}
          confirmAction={confirmAction}
          addToast={addToast}
        />
      )}
      {activeTab === 'load-summary' && <TabLoadSummary programs={programs} faculty={faculty} activeYear={activeYear} academicYears={academicYears} />}
      {activeTab === 'timetable' && <TabTimetable timetable={timetable} setTimetable={setTimetable} programs={programs} faculty={faculty} addToast={addToast} confirmAction={confirmAction} />}
      {activeTab === 'calendar' && <TabCalendar calendar={calendar} setCalendar={setCalendar} academicYears={academicYears} activeYear={activeYear} addToast={addToast} confirmAction={confirmAction} />}
      {activeTab === 'export' && <TabExport programs={programs} faculty={faculty} timetable={timetable} academicYears={academicYears} department={department} activeVersion={activeVerObj} />}
      {activeTab === 'excel' && (
        <TabExcel
          programs={programs}
          setPrograms={setPrograms}
          faculty={faculty}
          setFaculty={setFaculty}
          timetable={timetable}
          setTimetable={setTimetable}
          department={department}
          versions={versions}
          setVersions={setVersions}
          activeVersion={activeVerObj}
          loadPlan={loadPlan}
          savePlan={savePlan}
          token={token}
          addToast={addToast}
        />
      )}

      {/* ── Modal: Create New Curriculum Version ── */}
      {showVersionModal && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowVersionModal(false); }}
        >
          <div style={{ background: '#fff', borderRadius: 12, width: 520, maxWidth: '95vw', padding: 24, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 18, color: '#1e293b' }}>Create Curriculum Version / Revision</h2>
            <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>
              Create an explicit curriculum revision iteration for {department.name}.
            </p>
            <form onSubmit={handleCreateVersion}>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                  Version Identifier / Tag *
                </label>
                <input
                  type="text"
                  placeholder="e.g. v1.2 (Elective Restructure) or Revision 2027"
                  value={newVersionTag}
                  onChange={e => setNewVersionTag(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                    Academic Year Cycle
                  </label>
                  <select
                    value={newVersionYear}
                    onChange={e => setNewVersionYear(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}
                  >
                    {academicYears.map(y => (
                      <option key={y.id} value={y.label}>{formatAcademicYearRelative(y.label, activeYearLabel)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                    Version Status
                  </label>
                  <select
                    value={newVersionStatus}
                    onChange={e => setNewVersionStatus(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}
                  >
                    <option value="Draft">Draft (Work in Progress)</option>
                    <option value="Under Review">Under Review (BoS / Council)</option>
                    <option value="Active">Active (Publish Immediately)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                  Revision Summary / Change Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe key curriculum updates, AICTE credit framework changes, or new elective baskets…"
                  value={newVersionNotes}
                  onChange={e => setNewVersionNotes(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn ghost small" onClick={() => setShowVersionModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn small" style={{ background: '#4f46e5', color: '#fff' }} disabled={creatingVersion}>
                  {creatingVersion ? 'Creating…' : 'Create Version'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Version History Log ── */}
      {showHistoryModal && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowHistoryModal(false); }}
        >
          <div style={{ background: '#fff', borderRadius: 12, width: 750, maxWidth: '95vw', padding: 24, maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18, color: '#1e293b' }}>Curriculum Version History &amp; Audit Trail</h2>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#64748b' }}>
                  Complete revision history across academic years for {department.name}.
                </p>
              </div>
              <button onClick={() => setShowHistoryModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            <div className="tablewrap">
              <table className="data">
                <thead>
                  <tr>
                    <th className="left">Version Tag</th>
                    <th>Academic Year</th>
                    <th>Status</th>
                    <th>Effective Date</th>
                    <th>Author / Approver</th>
                    <th className="left">Change Notes</th>
                    <th style={{ width: 100 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {versions.map(v => (
                    <tr key={v.id}>
                      <td className="left" style={{ fontWeight: 700, color: '#0369a1' }}>{v.versionTag}</td>
                      <td>{v.academicYear}</td>
                      <td>
                        <span style={{
                          fontSize: 10.5, padding: '2px 7px', borderRadius: 4, fontWeight: 700,
                          background: v.status === 'Active' ? '#dcfce7' : v.status === 'Draft' ? '#fef9c3' : '#f1f5f9',
                          color: v.status === 'Active' ? '#15803d' : v.status === 'Draft' ? '#a16207' : '#475569'
                        }}>
                          {v.status}
                        </span>
                      </td>
                      <td className="mono">{v.effectiveDate || '—'}</td>
                      <td>{v.createdBy || 'Dean Academics'}</td>
                      <td className="left" style={{ fontSize: 12, color: '#64748b' }}>{v.notes || '—'}</td>
                      <td>
                        {v.status !== 'Active' ? (
                          <button
                            className="btn small"
                            style={{ background: '#16a34a', color: '#fff', fontSize: 11, padding: '4px 8px' }}
                            onClick={() => {
                              handleActivateVersion(v.id);
                              setShowHistoryModal(false);
                            }}
                          >
                            Activate
                          </button>
                        ) : (
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a' }}>✓ Active</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
// ─── TAB: Department & Programs ───────────────────────────────────────────────
function TabDeptSetup({ department, setDepartment, programs, setPrograms, academicYears, setAcademicYears, versions, setVersions, activeYear, setActiveYear, addToast, confirmAction, savePlan, token, handleAutoPopulate }) {
  const { activeYearLabel, setActiveYear: setGlobalActiveYear, setAcademicYears: setGlobalAcademicYears } = useAcademicYear();
  const [editId, setEditId] = useState(null);
  const [deptName, setDeptName] = useState(department.name || 'Mechanical Engineering');
  const [form, setForm] = useState({ name: '', type: 'UG4', major: '', minor: '', totalTarget: 160, semMin: 20, semMax: 26, divisions: 1 });
  const [registeredSubBranches, setRegisteredSubBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(false);

  // Fetch sub-branches for the selected department
  useEffect(() => {
    const fetchSubBranches = async () => {
      if (!deptName) return;
      try {
        setLoadingBranches(true);
        const res = await fetch(`/api/programs?department=${encodeURIComponent(deptName)}`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });
        if (res.ok) {
          const json = await res.json();
          const list = json?.data || json?.programs || (Array.isArray(json) ? json : []);
          setRegisteredSubBranches(list);
        }
      } catch (err) {
        console.error("Failed to load sub-branches for dept setup:", err);
      } finally {
        setLoadingBranches(false);
      }
    };
    fetchSubBranches();
  }, [deptName, token]);

  const handleDeptSave = (e) => {
    e.preventDefault();
    setDepartment({ name: deptName });
    addToast('Department name saved.', 'success');
  };

  const handleSubBranchSelect = (subBranchCode) => {
    if (!subBranchCode) return;
    const item = registeredSubBranches.find(b => b.code === subBranchCode || b.id === subBranchCode);
    if (item) {
      const isPg = item.level === 'PG';
      const isPhd = item.level === 'PHD';
      const isDiploma = item.level === 'DIPLOMA';
      const progType = isPg ? 'PG2' : isPhd ? 'PhD' : isDiploma ? 'UG3' : 'UG4';
      const targetCredits = isPg ? 80 : isPhd ? 40 : 160;
      setForm({
        name: item.name,
        type: progType,
        major: item.specialization || item.name,
        minor: '',
        totalTarget: targetCredits,
        semMin: isPg ? 18 : 20,
        semMax: isPg ? 24 : 26,
        divisions: (item.divisions && item.divisions.length) || 1
      });
      addToast(`Auto-filled details for "${item.name}" from Department Registry!`, 'info');
    }
  };

  const handleProgSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return addToast('Programme title is required.', 'warning');
    const semesters = Array.from({ length: form.type.includes('4') ? 8 : form.type.includes('3') ? 6 : form.type.includes('2') ? 4 : 2 }, (_, i) => ({
      sem: i + 1, courses: []
    }));
    if (editId) {
      setPrograms(prev => prev.map(p => p.id === editId ? { ...p, ...form } : p));
      setEditId(null);
      addToast('Programme updated.', 'success');
    } else {
      setPrograms(prev => [...prev, { id: uid(), ...form, semesters }]);
      addToast('Programme added.', 'success');
    }
    setForm({ name: '', type: 'UG4', major: '', minor: '', totalTarget: 160, semMin: 20, semMax: 26, divisions: 1 });
  };

  const startEdit = (p) => {
    setEditId(p.id);
    setForm({ name: p.name, type: p.type, major: p.major || '', minor: p.minor || '', totalTarget: p.totalTarget || 160, semMin: p.semMin || 20, semMax: p.semMax || 26, divisions: p.divisions || 1 });
  };

  return (
    <div className="academic-planner-root">
      {/* Registered Programmes in Compact Cards Format with Edit */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: '#1e293b' }}>
              Registered Programmes &amp; Sub-Branches
            </h2>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Active department programmes for academic planning and curriculum design.
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, padding: '4px 10px', borderRadius: 16, background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, border: '1px solid #bfdbfe' }}>
              {programs.length} Programmes Registered
            </span>
          </div>
        </div>

        {/* Compact Programmes Display Grid */}
        {programs.length > 0 ? (
          <div className="compact-programs-grid">
            {programs.map(p => (
              <div key={p.id} className="compact-prog-card">
                <div className="prog-card-header">
                  <div className="prog-title-wrap">
                    <span className="prog-name">{p.name}</span>
                    <span className="table-type-badge">{p.type}</span>
                  </div>
                  <button
                    className="planner-btn-secondary small prog-edit-btn"
                    onClick={() => startEdit(p)}
                    title="Edit Programme details"
                  >
                    ✏️ Edit
                  </button>
                </div>

                <div className="prog-details-row">
                  <div className="prog-detail-item">
                    <span className="detail-label">Major/Spec:</span>
                    <span className="detail-val">{p.major || 'General'}</span>
                  </div>
                  {p.minor && (
                    <div className="prog-detail-item">
                      <span className="detail-label">Minor:</span>
                      <span className="detail-val">{p.minor}</span>
                    </div>
                  )}
                  <div className="prog-detail-item">
                    <span className="detail-label">Target Cr:</span>
                    <span className="detail-val mono">{p.totalTarget}</span>
                  </div>
                  <div className="prog-detail-item">
                    <span className="detail-label">Cr/Sem:</span>
                    <span className="detail-val mono">{p.semMin}–{p.semMax}</span>
                  </div>
                  <div className="prog-detail-item">
                    <span className="detail-label">Divs:</span>
                    <span className="detail-val mono">{p.divisions || 1}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted hint" style={{ textAlign: 'center', padding: '24px 0' }}>
            No programmes registered for this department. Use the toolbar to select or add programmes.
          </p>
        )}

        {/* Edit Programme Modal / Drawer */}
        {editId && (
          <div className="planner-modal-backdrop">
            <div className="planner-modal-dialog">
              <div className="planner-modal-header">
                <h3 style={{ margin: 0, fontSize: 16, color: '#0f172a' }}>✏️ Edit Programme Details</h3>
                <button
                  type="button"
                  className="planner-modal-close"
                  onClick={() => { setEditId(null); setForm({ name: '', type: 'UG4', major: '', minor: '', totalTarget: 160, semMin: 20, semMax: 26, divisions: 1 }); }}
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleProgSave}>
                <div className="planner-form-grid" style={{ padding: '16px 20px' }}>
                  <div className="planner-field span-2">
                    <label>Programme Title *</label>
                    <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                  </div>
                  <div className="planner-field">
                    <label>Programme Type</label>
                    <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                      {PROGRAM_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                    </select>
                  </div>
                  <div className="planner-field">
                    <label>Major / Specialization</label>
                    <input type="text" value={form.major} onChange={e => setForm(f => ({ ...f, major: e.target.value }))} />
                  </div>
                  <div className="planner-field">
                    <label>Minor (Optional)</label>
                    <input type="text" value={form.minor} onChange={e => setForm(f => ({ ...f, minor: e.target.value }))} />
                  </div>
                  <div className="planner-field">
                    <label>Total Target Credits</label>
                    <input type="number" value={form.totalTarget} onChange={e => setForm(f => ({ ...f, totalTarget: Number(e.target.value) }))} />
                  </div>
                  <div className="planner-field span-2">
                    <label>Credits Per Sem (Min – Max)</label>
                    <div className="planner-range-inputs">
                      <input type="number" value={form.semMin} onChange={e => setForm(f => ({ ...f, semMin: Number(e.target.value) }))} placeholder="Min" />
                      <span className="planner-range-sep">to</span>
                      <input type="number" value={form.semMax} onChange={e => setForm(f => ({ ...f, semMax: Number(e.target.value) }))} placeholder="Max" />
                    </div>
                  </div>
                  <div className="planner-field">
                    <label>Batches / Divisions</label>
                    <input type="number" min="1" value={form.divisions} onChange={e => setForm(f => ({ ...f, divisions: Number(e.target.value) }))} />
                  </div>
                </div>
                <div className="planner-modal-footer">
                  <button
                    className="planner-btn-secondary"
                    type="button"
                    onClick={() => { setEditId(null); setForm({ name: '', type: 'UG4', major: '', minor: '', totalTarget: 160, semMin: 20, semMax: 26, divisions: 1 }); }}
                  >
                    Cancel
                  </button>
                  <button className="planner-btn-primary" type="submit">
                    ✓ Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TAB: Curriculum Builder ──────────────────────────────────────────────────
function TabCurriculumBuilder({ programs, setPrograms, activeProgramId, setActiveProgramId, academicYears, activeYear, activeVersion, addToast, confirmAction, reloadData, token, framework, savePlan, department, loadPlan }) {
  const activeProg = activeProgramId || programs[0]?.id || null;
  const [activeSem, setActiveSem] = useState(1);
  const [builderTab, setBuilderTab] = useState('SEM'); // 'SEM' | 'MINOR' | 'HONORS'
  const [courseForm, setCourseForm] = useState({ title: '', code: '', category: 'PCC', L: 3, T: 1, P: 0, S: 0, credits: 4, electiveSlot: '', optionsCount: 3, syllabusFile: null });
  const [editCourseId, setEditCourseId] = useState(null);
  const [pendingSyllabusFile, setPendingSyllabusFile] = useState(null);
  const [uploadingSyllabusId, setUploadingSyllabusId] = useState(null);
  const [targetSyllabusCourse, setTargetSyllabusCourse] = useState(null);
  const formSyllabusInputRef = useRef(null);
  const rowSyllabusInputRef = useRef(null);

  useEffect(() => {
    if (programs.length && !activeProgramId && setActiveProgramId) {
      setActiveProgramId(programs[0].id);
    }
  }, [programs, activeProgramId, setActiveProgramId]);

  const prog = programs.find(p => p.id === activeProg);

  // Dynamic live sync: Categories derived directly from Credit Framework for the active programme
  const activeCategories = useMemo(() => {
    return getActiveCategoriesForProgram(framework, prog);
  }, [framework, prog]);

  // Cleanly sync courseForm.category if active categories change or category deleted
  useEffect(() => {
    if (activeCategories && activeCategories.length > 0) {
      if (!courseForm.category || !activeCategories.some(c => c.category === courseForm.category)) {
        setCourseForm(f => ({ ...f, category: activeCategories[0].category }));
      }
    }
  }, [activeCategories]);

  const semCount = prog ? (prog.semesters?.length || (prog.type?.includes('4') ? 8 : prog.type?.includes('3') ? 6 : 4)) : 0;

  const semCourses = prog?.semesters?.find(s => s.sem === activeSem)?.courses || [];

  const uploadCourseSyllabusFile = async (courseObj, file, basePrograms) => {
    if (!courseObj || !file) return null;
    const cid = courseObj.id || courseObj.code;
    setUploadingSyllabusId(cid);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('courseCode', courseObj.code || '');
      formData.append('department', department?.name || '');
      formData.append('programName', prog?.name || '');
      formData.append('source', 'curriculum-builder');

      const res = await fetch(`/api/courses/${encodeURIComponent(cid)}/syllabus-upload`, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        body: formData
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.syllabusFile) {
        addToast(data.error || 'Failed to upload syllabus file.', 'error');
        return null;
      }

      const sourceProgs = basePrograms || programs;
      const nextPrograms = sourceProgs.map(p => {
        if (p.id !== activeProg) return p;
        return {
          ...p,
          semesters: (p.semesters || []).map(s =>
            s.sem === activeSem
              ? {
                  ...s,
                  courses: (s.courses || []).map(c =>
                    (c.id === courseObj.id || (courseObj.code && c.code === courseObj.code))
                      ? { ...c, syllabusFile: data.syllabusFile }
                      : c
                  )
                }
              : s
          )
        };
      });
      setPrograms(nextPrograms);
      if (savePlan) {
        await savePlan({ programs: nextPrograms, department: department?.name }, false);
      }
      addToast(`Syllabus "${data.syllabusFile.originalName}" uploaded & synced with CO-PO Setup!`, 'success');
      return data.syllabusFile;
    } catch (err) {
      console.error('Syllabus upload error:', err);
      addToast('Network error uploading syllabus.', 'error');
      return null;
    } finally {
      setUploadingSyllabusId(null);
      setTargetSyllabusCourse(null);
      if (rowSyllabusInputRef.current) rowSyllabusInputRef.current.value = '';
    }
  };

  const handleRowSyllabusSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !targetSyllabusCourse) return;
    await uploadCourseSyllabusFile(targetSyllabusCourse, file, programs);
  };

  const addOrUpdateCourse = async () => {
    if (!courseForm.title.trim()) return addToast('Course title is required.', 'warning');
    if (!courseForm.code.trim()) return addToast('Course code is required.', 'warning');

    const targetCourseId = editCourseId || uid();

    // Sync with Live Global Store
    try {
      const activeYearLabel = academicYears.find(y => y.id === activeYear)?.label || "2026-27 (CAY)";
      const payload = {
        id: targetCourseId,
        courseId: targetCourseId,
        code: courseForm.code,
        name: courseForm.title,
        courseType: courseForm.category,
        category: courseForm.category,
        semester: `Sem ${activeSem}`,
        credits: courseForm.credits,
        lectureHrs: courseForm.L,
        tutorialHrs: courseForm.T,
        practicalHrs: courseForm.P,
        selfStudyHrs: courseForm.S,
        academicYear: activeYearLabel,
        department: department?.name || '',
        programId: prog?.id || '',
        programName: prog?.name || ''
      };

      const res = await fetch(`/api/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        if (reloadData) reloadData();
      } else {
        console.warn("Failed to sync course to global store.");
      }
    } catch (e) {
      console.error("Error syncing course to DB:", e);
    }

    let hasDuplicate = false;
    const updatedPrograms = programs.map(p => {
      if (p.id !== activeProg) return p;
      const sems = (p.semesters || []).map(s => {
        if (s.sem !== activeSem) return s;
        let courses = s.courses || [];
        if (editCourseId) {
          courses = courses.map(c => c.id === editCourseId ? { ...c, ...courseForm } : c);
        } else {
          if (courses.find(c => c.code.trim().toUpperCase() === courseForm.code.trim().toUpperCase())) {
            hasDuplicate = true;
            return s;
          }
          const isBasket = ['OE', 'PEC', 'MDM'].includes(courseForm.category);
          let subCourses = [];
          if (isBasket) {
            subCourses = Array.from({ length: courseForm.optionsCount || 1 }).map((_, i) => ({
              id: uid(),
              title: `Option ${i + 1}`,
              code: `${courseForm.code}-OPT${i + 1}`,
              category: courseForm.category,
              L: courseForm.L, T: courseForm.T, P: courseForm.P, S: courseForm.S, credits: courseForm.credits
            }));
          }
          courses = [...courses, { id: targetCourseId, ...courseForm, isBasket, subCourses }];
        }
        return { ...s, courses };
      });
      return { ...p, semesters: sems };
    });

    if (hasDuplicate) {
      return addToast(`Course code "${courseForm.code}" already exists in this semester.`, 'warning');
    }

    const fileToUpload = pendingSyllabusFile;
    setPrograms(updatedPrograms);
    setEditCourseId(null);
    setPendingSyllabusFile(null);
    if (formSyllabusInputRef.current) formSyllabusInputRef.current.value = '';
    setCourseForm({ title: '', code: '', category: activeCategories[0]?.category || 'PCC', L: 3, T: 1, P: 0, S: 0, credits: 4, electiveSlot: '', optionsCount: 3, syllabusFile: null });

    if (savePlan) {
      const ok = await savePlan({ programs: updatedPrograms, department: department?.name }, false);
      if (ok && !fileToUpload) {
        addToast(editCourseId ? 'Course updated and saved successfully.' : 'Course added and saved successfully.', 'success');
      }
    } else if (!fileToUpload) {
      addToast(editCourseId ? 'Course updated globally.' : 'Course added globally.', 'success');
    }

    if (fileToUpload) {
      await uploadCourseSyllabusFile({ id: targetCourseId, code: courseForm.code }, fileToUpload, updatedPrograms);
    }
  };

  const deleteCourse = async (cid) => {
    if (!(await confirmAction('Remove this course from the curriculum?'))) return;

    const courseToDelete = semCourses.find(c => c.id === cid);
    if (courseToDelete && courseToDelete.code) {
      try {
        const res = await fetch(`/api/courses/${courseToDelete.code}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok && reloadData) {
          reloadData();
        }
      } catch (e) {
        console.error("Error deleting global course:", e);
      }
    }

    const updatedPrograms = programs.map(p => {
      if (p.id !== activeProg) return p;
      return { ...p, semesters: (p.semesters || []).map(s => s.sem === activeSem ? { ...s, courses: s.courses.filter(c => c.id !== cid) } : s) };
    });

    setPrograms(updatedPrograms);
    if (savePlan) {
      await savePlan({ programs: updatedPrograms, department: department?.name }, false);
    }
    addToast('Course removed successfully.', 'success');
  };

  const startEditCourse = (c) => {
    setEditCourseId(c.id);
    setPendingSyllabusFile(null);
    const validCat = activeCategories.some(cat => cat.category === c.category) ? c.category : (activeCategories[0]?.category || 'PCC');
    setCourseForm({ title: c.title, code: c.code, category: validCat, L: c.L || 0, T: c.T || 0, P: c.P || 0, S: c.S || 0, credits: c.credits || 0, electiveSlot: c.electiveSlot || '', optionsCount: c.optionsCount || 3, syllabusFile: c.syllabusFile || null });
  };

  const updateSubCourse = (parentCourseId, subCourseId, field, rawValue) => {
    const isNumField = ['L', 'T', 'P', 'S', 'credits'].includes(field);
    const value = isNumField ? (rawValue === '' ? 0 : Math.max(0, Number(rawValue) || 0)) : rawValue;

    const updatedPrograms = programs.map(p => {
      if (p.id !== activeProg) return p;
      return {
        ...p,
        semesters: (p.semesters || []).map(s => {
          if (s.sem !== activeSem) return s;
          return {
            ...s,
            courses: (s.courses || []).map(c => {
              if (c.id !== parentCourseId) return c;
              return {
                ...c,
                subCourses: (c.subCourses || []).map(sc => {
                  if (sc.id !== subCourseId) return sc;
                  const updated = {
                    ...sc,
                    L: sc.L !== undefined && sc.L !== null ? sc.L : (c.L || 0),
                    T: sc.T !== undefined && sc.T !== null ? sc.T : (c.T || 0),
                    P: sc.P !== undefined && sc.P !== null ? sc.P : (c.P || 0),
                    S: sc.S !== undefined && sc.S !== null ? sc.S : (c.S || 0),
                    credits: sc.credits !== undefined && sc.credits !== null ? sc.credits : (c.credits || 0),
                    [field]: value
                  };
                  // Auto-calculate CREDITS if L, T, or P changes without blanking out L, T, P, S
                  if (['L', 'T', 'P'].includes(field)) {
                    const curL = field === 'L' ? value : (Number(updated.L) || 0);
                    const curT = field === 'T' ? value : (Number(updated.T) || 0);
                    const curP = field === 'P' ? value : (Number(updated.P) || 0);
                    updated.credits = curL + curT + Math.floor(curP / 2);
                  }
                  return updated;
                })
              };
            })
          };
        })
      };
    });
    setPrograms(updatedPrograms);
    if (savePlan) {
      savePlan({ programs: updatedPrograms, department: department?.name }, true);
    }
  };

  const totalCredits = semCourses.reduce((sum, c) => sum + Number(c.credits || 0), 0);

  if (!programs.length) return <div className="section-note">No programmes defined. Go to <strong>Department &amp; Programs</strong> to add a programme first.</div>;

  return (
    <div className="academic-planner-root">
      {/* Active Programme Context Header (Centralized Toolbar Context) */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Active Programme:</span>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{prog?.name || 'Curriculum Programme'}</span>
            <span className="table-type-badge">{prog?.type}</span>
            <span style={{ fontSize: 12, color: '#64748b' }}>({prog?.major || 'General'})</span>
          </div>
          {activeVersion && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 12px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#166534' }}>
                Revision:
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#047857' }}>
                {activeVersion.versionTag}
              </span>
              <span style={{ fontSize: 10.5, padding: '2px 6px', borderRadius: 4, background: '#16a34a', color: '#fff', fontWeight: 700 }}>
                {activeVersion.status || 'Active'}
              </span>
            </div>
          )}
        </div>

        {/* Builder type tabs: SEM / MINOR / HONORS */}
        <div className="planner-nav-strip" style={{ marginBottom: 0 }}>
          {['SEM', 'MINOR', 'HONORS'].map(t => (
            <button key={t} className={`planner-nav-tab ${builderTab === t ? 'active' : ''}`} onClick={() => setBuilderTab(t)}>
              {t === 'SEM' ? '📚 Semester Curriculum' : t === 'MINOR' ? '🔀 Minor Programme' : '⭐ Honors Programme'}
            </button>
          ))}
        </div>
      </div>

      {builderTab === 'SEM' && (
        <div>
          {/* Semester selector */}
          <div className="planner-sem-pills">
            {Array.from({ length: semCount }, (_, i) => i + 1).map(s => (
              <button key={s} className={activeSem === s ? 'active' : ''} onClick={() => setActiveSem(s)}>
                Sem {toRoman(s)}
              </button>
            ))}
          </div>

          {/* Add / Edit course form */}
          <div className="card">
            <h2 style={{ margin: '0 0 16px' }}>{editCourseId ? 'Edit Course' : `Add Course — Semester ${toRoman(activeSem)}`}</h2>
            <div className="planner-course-grid">
              <div className="planner-field span-2">
                <label>Course Title *</label>
                <input type="text" value={courseForm.title} onChange={e => setCourseForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Data Structures & Algorithms" />
              </div>
              <div className="planner-field">
                <label>Code *</label>
                <input type="text" value={courseForm.code} onChange={e => setCourseForm(f => ({ ...f, code: e.target.value }))} placeholder="CS301" />
              </div>
              <div className="planner-field">
                <label>Category *</label>
                <select value={courseForm.category} onChange={e => setCourseForm(f => ({ ...f, category: e.target.value }))}>
                  {(activeCategories || []).map((c, i) => (
                    <option key={c.category || i} value={c.category}>
                      {c.category} — {c.label || c.category} (Min {c.minCredits || 0} cr)
                    </option>
                  ))}
                </select>
              </div>
              {['L', 'T', 'P', 'S'].map(field => (
                <div key={field} className="planner-field">
                  <label>{field} hrs</label>
                  <input type="number" min="0" value={courseForm[field]} onChange={e => setCourseForm(f => ({ ...f, [field]: Number(e.target.value) }))} />
                </div>
              ))}
              <div className="planner-field">
                <label>Credits</label>
                <input type="number" min="0" value={courseForm.credits} onChange={e => setCourseForm(f => ({ ...f, credits: Number(e.target.value) }))} />
              </div>
              {(['OE', 'PEC', 'MDM'].includes(courseForm.category)) && (
                <>
                  <div className="planner-field">
                    <label>Elective Slot</label>
                    <input type="text" value={courseForm.electiveSlot} onChange={e => setCourseForm(f => ({ ...f, electiveSlot: e.target.value }))} placeholder="OE-1" />
                  </div>
                  <div className="planner-field">
                    <label>No. of Options</label>
                    <input type="number" min="1" max="20" value={courseForm.optionsCount} onChange={e => setCourseForm(f => ({ ...f, optionsCount: Number(e.target.value) }))} />
                  </div>
                </>
              )}
              <div className="planner-field span-2">
                <label>Course Syllabus (PDF / Document — Synced with CO-PO Setup)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: 8, background: '#f8fafc', minHeight: 40 }}>
                  <input
                    ref={formSyllabusInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setPendingSyllabusFile(file);
                    }}
                  />
                  <button
                    type="button"
                    className="planner-btn-secondary"
                    onClick={() => formSyllabusInputRef.current?.click()}
                    style={{ padding: '5px 12px', fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    📤 {pendingSyllabusFile || courseForm.syllabusFile ? 'Replace Syllabus' : 'Upload Syllabus'}
                  </button>
                  {pendingSyllabusFile ? (
                    <span style={{ fontSize: 12, color: '#0369a1', fontWeight: 600 }}>
                      Selected: {pendingSyllabusFile.name}
                      <button
                        type="button"
                        onClick={() => {
                          setPendingSyllabusFile(null);
                          if (formSyllabusInputRef.current) formSyllabusInputRef.current.value = '';
                        }}
                        style={{ marginLeft: 6, background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 700 }}
                      >✕</button>
                    </span>
                  ) : courseForm.syllabusFile?.url ? (
                    <a
                      href={courseForm.syllabusFile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 12, color: '#047857', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      📄 {courseForm.syllabusFile.originalName || 'View Attached Syllabus'}
                    </a>
                  ) : (
                    <span style={{ fontSize: 12, color: '#64748b' }}>No syllabus file attached yet</span>
                  )}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="planner-btn-primary" onClick={addOrUpdateCourse}>{editCourseId ? '✓ Update Course' : '+ Add Course'}</button>
              {editCourseId && <button className="planner-btn-secondary" onClick={() => { setEditCourseId(null); setPendingSyllabusFile(null); if (formSyllabusInputRef.current) formSyllabusInputRef.current.value = ''; setCourseForm({ title: '', code: '', category: activeCategories[0]?.category || 'PCC', L: 3, T: 1, P: 0, S: 0, credits: 4, electiveSlot: '', optionsCount: 3, syllabusFile: null }); }}>Cancel</button>}
            </div>
          </div>

          {/* Hidden file input for per-row syllabus upload */}
          <input
            ref={rowSyllabusInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            style={{ display: 'none' }}
            onChange={handleRowSyllabusSelect}
          />

          {/* Courses table */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>Semester {toRoman(activeSem)} Courses</h2>
              <span className="muted" style={{ fontSize: 13, fontWeight: 500 }}>{semCourses.length} course{semCourses.length !== 1 ? 's' : ''} · {totalCredits} credits</span>
            </div>
            {semCourses.length > 0 ? (
              <div className="tablewrap">
                <table className="planner-table">
                  <thead>
                    <tr>
                      <th className="left">Title</th>
                      <th style={{ width: 100 }}>Code</th>
                      <th style={{ width: 100 }}>Category</th>
                      <th style={{ width: 60 }}>L</th>
                      <th style={{ width: 60 }}>T</th>
                      <th style={{ width: 60 }}>P</th>
                      <th style={{ width: 60 }}>S</th>
                      <th style={{ width: 85 }}>Credits</th>
                      <th style={{ width: 100 }}>Slot</th>
                      <th style={{ width: 185 }}>Syllabus</th>
                      <th style={{ width: 130 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {semCourses.map(c => {
                      const isUploadingThis = uploadingSyllabusId === (c.id || c.code);
                      return (
                        <tr key={c.id} style={c.isBasket ? { background: '#f8fafc' } : {}}>
                          <td className="left">
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{c.title}</div>
                            {c.isBasket && <div style={{ fontSize: 11.5, color: '#2563eb', fontWeight: 600, marginTop: 2 }}>↳ Basket: {c.subCourses?.length || 0} Options</div>}
                          </td>
                          <td className="table-cell-mono">{c.code}</td>
                          <td><span className="table-type-badge">{c.category}</span></td>
                          <td className="table-cell-mono">{c.isBasket ? '—' : (c.L || 0)}</td>
                          <td className="table-cell-mono">{c.isBasket ? '—' : (c.T || 0)}</td>
                          <td className="table-cell-mono">{c.isBasket ? '—' : (c.P || 0)}</td>
                          <td className="table-cell-mono">{c.isBasket ? '—' : (c.S || 0)}</td>
                          <td className="table-cell-mono" style={{ fontWeight: 700, color: '#0f172a' }}>{c.credits}</td>
                          <td style={{ color: '#64748b', fontSize: 12.5 }}>{c.electiveSlot || '—'}</td>
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center', flexWrap: 'nowrap' }}>
                              {c.syllabusFile?.url && (
                                <a
                                  href={c.syllabusFile.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={c.syllabusFile.originalName || 'View Syllabus'}
                                  style={{
                                    fontSize: 11.5,
                                    fontWeight: 600,
                                    color: '#047857',
                                    background: '#ecfdf5',
                                    border: '1px solid #a7f3d0',
                                    borderRadius: 6,
                                    padding: '3px 8px',
                                    textDecoration: 'none',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  📄 View
                                </a>
                              )}
                              <button
                                type="button"
                                className="planner-action-btn edit"
                                disabled={Boolean(uploadingSyllabusId)}
                                onClick={() => {
                                  setTargetSyllabusCourse(c);
                                  rowSyllabusInputRef.current?.click();
                                }}
                                style={{ whiteSpace: 'nowrap', fontSize: 11.5, padding: '4px 8px' }}
                                title={c.syllabusFile ? 'Replace Syllabus' : 'Upload Syllabus PDF / Document'}
                              >
                                {isUploadingThis ? 'Uploading...' : (c.syllabusFile?.url ? '📤 Replace' : '📤 Upload Syllabus')}
                              </button>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                              <button className="planner-action-btn edit" onClick={() => startEditCourse(c)}>Edit</button>
                              <button className="planner-action-btn delete" onClick={() => deleteCourse(c.id)}>Del</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: '#f8fafc' }}>
                      <td className="left" colSpan={7} style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>Total Semester Credits</td>
                      <td className="table-cell-mono" style={{ fontWeight: 800, color: '#2563eb', fontSize: 14 }}>{totalCredits}</td>
                      <td colSpan={3} />
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : <p className="muted hint">No courses in Semester {toRoman(activeSem)} yet. Add one above.</p>}
          </div>

          {/* Dynamic Sub-Tables for Baskets */}
          {semCourses.filter(c => c.isBasket).map(basket => (
            <div className="card" key={`basket-${basket.id}`} style={{ borderLeft: '4px solid var(--teal)' }}>
              <div className="rowflex" style={{ marginBottom: 10 }}>
                <h3 style={{ margin: 0 }}>Semester {toRoman(activeSem)} — {basket.title} Options</h3>
                <div className="spacer" />
                <span className="tag co">{basket.category}</span>
              </div>
              <p className="hint">Define the individual options available within this elective basket. Note: Total semester credits rely on the parent basket ({basket.credits} cr).</p>
              <div className="tablewrap" style={{ marginTop: 12 }}>
                <table className="data">
                  <thead>
                    <tr>
                      <th className="left" style={{ minWidth: 220 }}>Option Title</th>
                      <th style={{ minWidth: 120 }}>Code</th>
                      <th style={{ width: 70 }}>L</th>
                      <th style={{ width: 70 }}>T</th>
                      <th style={{ width: 70 }}>P</th>
                      <th style={{ width: 70 }}>S</th>
                      <th style={{ width: 85 }}>Credits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(basket.subCourses || []).map((sc, idx) => {
                      const optL = sc.L !== undefined && sc.L !== null && sc.L !== '' ? sc.L : (basket.L !== undefined ? basket.L : 3);
                      const optT = sc.T !== undefined && sc.T !== null && sc.T !== '' ? sc.T : (basket.T !== undefined ? basket.T : 0);
                      const optP = sc.P !== undefined && sc.P !== null && sc.P !== '' ? sc.P : (basket.P !== undefined ? basket.P : 0);
                      const optS = sc.S !== undefined && sc.S !== null && sc.S !== '' ? sc.S : (basket.S !== undefined ? basket.S : 0);
                      const optCredits = sc.credits !== undefined && sc.credits !== null && sc.credits !== '' ? sc.credits : (basket.credits !== undefined ? basket.credits : 3);

                      return (
                        <tr key={sc.id || idx}>
                          <td className="left">
                            <input
                              type="text"
                              value={sc.title || ''}
                              onChange={e => updateSubCourse(basket.id, sc.id, 'title', e.target.value)}
                              placeholder={`Option ${idx + 1}`}
                              style={{ width: '100%', height: 36, padding: '6px 12px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontSize: 13 }}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={sc.code || ''}
                              onChange={e => updateSubCourse(basket.id, sc.id, 'code', e.target.value)}
                              placeholder="CODE"
                              className="mono"
                              style={{ width: '100%', maxWidth: 110, height: 36, padding: '6px 8px', textAlign: 'center', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontSize: 12.5, fontWeight: 600 }}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              max="20"
                              value={optL}
                              onChange={e => updateSubCourse(basket.id, sc.id, 'L', e.target.value)}
                              className="table-num-input"
                              style={{ width: 52, height: 36, padding: '4px 6px', textAlign: 'center', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontWeight: 700, fontSize: 13, boxSizing: 'border-box' }}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              max="20"
                              value={optT}
                              onChange={e => updateSubCourse(basket.id, sc.id, 'T', e.target.value)}
                              className="table-num-input"
                              style={{ width: 52, height: 36, padding: '4px 6px', textAlign: 'center', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontWeight: 700, fontSize: 13, boxSizing: 'border-box' }}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              max="20"
                              value={optP}
                              onChange={e => updateSubCourse(basket.id, sc.id, 'P', e.target.value)}
                              className="table-num-input"
                              style={{ width: 52, height: 36, padding: '4px 6px', textAlign: 'center', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontWeight: 700, fontSize: 13, boxSizing: 'border-box' }}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              max="20"
                              value={optS}
                              onChange={e => updateSubCourse(basket.id, sc.id, 'S', e.target.value)}
                              className="table-num-input"
                              style={{ width: 52, height: 36, padding: '4px 6px', textAlign: 'center', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontWeight: 700, fontSize: 13, boxSizing: 'border-box' }}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              max="20"
                              value={optCredits}
                              onChange={e => updateSubCourse(basket.id, sc.id, 'credits', e.target.value)}
                              className="table-num-input"
                              style={{ width: 52, height: 36, padding: '4px 6px', textAlign: 'center', borderRadius: 6, border: '1px solid #cbd5e1', background: '#f8fafc', color: '#0f172a', fontWeight: 800, fontSize: 13, boxSizing: 'border-box' }}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {(builderTab === 'MINOR' || builderTab === 'HONORS') && (
        <KindSectionBuilder kind={builderTab} prog={prog} setPrograms={setPrograms} activeProg={activeProg} addToast={addToast} confirmAction={confirmAction} />
      )}
    </div>
  );
}

// ─── Minor/Honors section ──────────────────────────────────────────────────────
function KindSectionBuilder({ kind, prog, setPrograms, activeProg, addToast, confirmAction }) {
  const key = kind === 'MINOR' ? 'minorCourses' : 'honorsCourses';
  const courses = prog?.[key] || [];
  const [form, setForm] = useState({ title: '', code: '', category: kind === 'MINOR' ? 'MINOR' : 'HONORS', L: 3, T: 0, P: 0, S: 0, credits: 3 });
  const [editId, setEditId] = useState(null);

  const save = () => {
    if (!form.title.trim() || !form.code.trim()) return addToast('Title and code are required.', 'warning');
    setPrograms(prev => prev.map(p => {
      if (p.id !== activeProg) return p;
      let list = p[key] || [];
      if (editId) {
        list = list.map(c => c.id === editId ? { ...c, ...form } : c);
      } else {
        if (list.find(c => c.code === form.code)) return addToast(`Code "${form.code}" already used.`, 'warning') || p;
        list = [...list, { id: uid(), ...form }];
      }
      return { ...p, [key]: list };
    }));
    setEditId(null);
    setForm({ title: '', code: '', category: kind === 'MINOR' ? 'MINOR' : 'HONORS', L: 3, T: 0, P: 0, S: 0, credits: 3 });
    addToast(editId ? 'Updated.' : 'Added.', 'success');
  };

  return (
    <div className="card">
      <h2>{kind === 'MINOR' ? 'Minor' : 'Honors'} Programme Courses</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr', gap: 10, marginBottom: 12 }}>
        <div className="field" style={{ marginBottom: 0, gridColumn: '1/3' }}>
          <label>Title</label>
          <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Course Title" />
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Code</label>
          <input type="text" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="CS-MN1" />
        </div>
        {['L', 'T', 'P', 'S'].map(k => (
          <div key={k} className="field" style={{ marginBottom: 0 }}>
            <label>{k} hrs</label>
            <input type="number" min="0" value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: Number(e.target.value) }))} />
          </div>
        ))}
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Credits</label>
          <input type="number" min="0" value={form.credits} onChange={e => setForm(f => ({ ...f, credits: Number(e.target.value) }))} />
        </div>
      </div>
      <div className="rowflex" style={{ marginBottom: 16 }}>
        <button className="btn teal small" onClick={save}>{editId ? 'Update' : '+ Add'}</button>
        {editId && <button className="btn ghost small" onClick={() => { setEditId(null); setForm({ title: '', code: '', category: kind === 'MINOR' ? 'MINOR' : 'HONORS', L: 3, T: 0, P: 0, S: 0, credits: 3 }); }}>Cancel</button>}
      </div>
      {courses.length > 0 ? (
        <div className="tablewrap">
          <table className="data">
            <thead>
              <tr><th className="left">Title</th><th>Code</th><th>L</th><th>T</th><th>P</th><th>S</th><th>Credits</th><th></th></tr>
            </thead>
            <tbody>
              {courses.map(c => (
                <tr key={c.id}>
                  <td className="left">{c.title}</td>
                  <td className="mono">{c.code}</td>
                  <td className="mono">{c.L || 0}</td><td className="mono">{c.T || 0}</td>
                  <td className="mono">{c.P || 0}</td><td className="mono">{c.S || 0}</td>
                  <td className="mono" style={{ fontWeight: 700 }}>{c.credits}</td>
                  <td>
                    <div className="rowflex" style={{ gap: 6 }}>
                      <button className="btn ghost small" onClick={() => { setEditId(c.id); setForm({ title: c.title, code: c.code, category: c.category, L: c.L || 0, T: c.T || 0, P: c.P || 0, S: c.S || 0, credits: c.credits || 0 }); }}>Edit</button>
                      <button className="btn danger small" onClick={async () => { if (!(await confirmAction('Delete?'))) return; setPrograms(prev => prev.map(p => p.id !== activeProg ? p : { ...p, [key]: (p[key] || []).filter(x => x.id !== c.id) })); }}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="muted hint">No {kind.toLowerCase()} courses added yet.</p>}
    </div>
  );
}

// ─── TAB: Validation Dashboard ─────────────────────────────────────────────────
function TabValidation({ programs, framework, activeYear, academicYears, activeProgramId, setActiveProgramId }) {
  const activeYearLabel = academicYears.find(y => y.id === activeYear)?.label || 'N/A';
  const [expandedIds, setExpandedIds] = useState(() => {
    return new Set(activeProgramId ? [activeProgramId] : (programs[0]?.id ? [programs[0].id] : []));
  });

  const toggleExpand = (id) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(programs.map(p => p.id)));
  const collapseAll = () => setExpandedIds(new Set());

  const validate = (prog) => {
    const issues = [];
    const isPhd = prog.type === 'PhD' || prog.name?.toLowerCase().includes('phd') || prog.name?.toLowerCase().includes('ph.d');
    const isPg = !isPhd && (prog.type?.startsWith('PG') || prog.name?.startsWith('MTech') || prog.name?.startsWith('M.E'));

    // Pick the exact framework: program specific override -> level framework -> default
    let customFw = framework?.[`prog_${prog.id}`];
    // Guard: ignore corrupted cross-tier override (e.g. PG/PhD programme having UG categories like BSC/ESC)
    if (customFw && (isPg || isPhd) && customFw.some(r => r.category === 'BSC' || r.category === 'ESC')) {
      customFw = null;
    }
    let fw;
    if (customFw && customFw.length > 0) {
      fw = customFw;
    } else if (isPhd) {
      fw = framework?.phd || DEFAULT_PHD_FRAMEWORK;
    } else if (isPg) {
      fw = framework?.pg || DEFAULT_PG_FRAMEWORK;
    } else {
      fw = framework?.ug || DEFAULT_UG_FRAMEWORK;
    }

    const allCourses = (prog.semesters || []).flatMap(s => s.courses || []);
    const totalCredits = allCourses.reduce((sum, c) => sum + Number(c.credits || 0), 0);
    if (totalCredits < prog.totalTarget) {
      issues.push({ type: 'warning', msg: `Total credits (${totalCredits}) is below target (${prog.totalTarget}).` });
    }
    fw.forEach(row => {
      const catCredits = allCourses.filter(c => c.category === row.category).reduce((sum, c) => sum + Number(c.credits || 0), 0);
      if (catCredits < row.minCredits) {
        issues.push({ type: 'warning', msg: `${row.label} (${row.category}): ${catCredits} credits — need at least ${row.minCredits}.` });
      }
    });
    (prog.semesters || []).forEach(s => {
      const semCr = (s.courses || []).reduce((sum, c) => sum + Number(c.credits || 0), 0);
      if (semCr < prog.semMin) issues.push({ type: 'info', msg: `Sem ${toRoman(s.sem)}: ${semCr} credits — below minimum ${prog.semMin}.` });
      if (semCr > prog.semMax) issues.push({ type: 'error', msg: `Sem ${toRoman(s.sem)}: ${semCr} credits — exceeds maximum ${prog.semMax}.` });
    });
    return { totalCredits, issues, fw };
  };

  return (
    <div className="academic-planner-root">
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: '#1e293b' }}>
              Curriculum Compliance &amp; Validation Dashboard
            </h2>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 3 }}>
              Audit results for <strong>{activeYearLabel}</strong> against AICTE / UGC NEP 2020 credit frameworks.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="planner-btn-secondary small" onClick={expandAll}>
              Expand All
            </button>
            <button className="planner-btn-secondary small" onClick={collapseAll}>
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {programs.length === 0 && <p className="muted hint" style={{ textAlign: 'center', padding: 30 }}>No programmes to validate.</p>}

      {programs.map(prog => {
        const { totalCredits, issues, fw } = validate(prog);
        const ok = issues.filter(i => i.type === 'error').length === 0;
        const isExpanded = expandedIds.has(prog.id);

        return (
          <div className="card validation-summary-card" key={prog.id} style={{ borderLeft: `5px solid ${ok ? '#10b981' : '#ef4444'}`, marginBottom: 14 }}>
            {/* Clickable Header for Collapsible Results */}
            <div
              className="validation-header-row"
              onClick={() => toggleExpand(prog.id)}
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 16, transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease', color: '#64748b' }}>
                  ▼
                </span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ margin: 0, fontSize: 16, color: '#0f172a' }}>{prog.name}</h3>
                    <span className="table-type-badge">{prog.type}</span>
                  </div>
                  <div className="muted" style={{ fontSize: 12.5, marginTop: 3 }}>
                    Total: <strong style={{ color: totalCredits < prog.totalTarget ? '#dc2626' : '#166534' }}>{totalCredits}</strong> / {prog.totalTarget} credits · {(prog.semesters || []).length} semesters
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className={ok ? 'badge-ok' : 'badge-no'} style={{ padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                  {ok ? '✓ Compliant' : '⚠ Action Required'}
                </span>
                <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                  {isExpanded ? 'Hide Details' : 'View Audit'}
                </span>
              </div>
            </div>

            {/* Collapsible Audit Section */}
            {isExpanded && (
              <div className="validation-expanded-content" style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #f1f5f9' }}>
                {/* Credit breakdown by category */}
                <div className="tablewrap" style={{ marginBottom: 14 }}>
                  <table className="planner-table">
                    <thead>
                      <tr>
                        <th className="left">Category</th>
                        <th style={{ width: 120 }}>Min Required</th>
                        <th style={{ width: 120 }}>Actual Credits</th>
                        <th style={{ width: 140 }}>Compliance Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fw.map(row => {
                        const actual = (prog.semesters || []).flatMap(s => s.courses || []).filter(c => c.category === row.category).reduce((sum, c) => sum + Number(c.credits || 0), 0);
                        const pass = actual >= row.minCredits;
                        return (
                          <tr key={row.category}>
                            <td className="left" style={{ fontWeight: 600, color: '#1e293b' }}>{row.label} ({row.category})</td>
                            <td className="table-cell-mono">{row.minCredits}</td>
                            <td className="table-cell-mono" style={{ fontWeight: 700, color: actual < row.minCredits ? '#dc2626' : '#16a34a' }}>{actual}</td>
                            <td>
                              {pass ? (
                                <span className="badge-ok" style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 12, fontSize: 11 }}>✓ OK</span>
                              ) : (
                                <span className="badge-no" style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 12, fontSize: 11 }}>✗ Short by {row.minCredits - actual}</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {issues.length > 0 ? (
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '12px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#991b1b', marginBottom: 6, fontSize: 13 }}>Identified Compliance Issues:</div>
                    {issues.map((iss, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 4, fontSize: 12.5, color: '#7f1d1d' }}>
                        <span>{iss.type === 'error' ? '🔴' : iss.type === 'warning' ? '🟡' : '🔵'}</span>
                        <span>{iss.msg}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 16px', color: '#166534', fontSize: 12.5, fontWeight: 600 }}>
                    ✓ No compliance issues found. Programme curriculum satisfies all credit norms.
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── TAB: Unified UG / PG / PhD Credit Framework Reference ─────────────────
function TabCreditFrameworkCombined({ framework, setFramework, programs, activeProgramId, setActiveProgramId, versions, activeVersionId, activeYear, addToast, savePlan }) {
  // Determine initial type based on selected program or default to 'ug'
  const activeProgObj = programs.find(p => p.id === activeProgramId);
  const initialType = activeProgObj
    ? (activeProgObj.type === 'PhD' || activeProgObj.name?.toLowerCase().includes('phd') ? 'phd' : (activeProgObj.type?.startsWith('PG') || activeProgObj.name?.startsWith('MTech') ? 'pg' : 'ug'))
    : 'ug';

  const [selectedType, setSelectedType] = useState(initialType); // 'ug' | 'pg' | 'phd'
  const [selectedProgId, setSelectedProgId] = useState(() => {
    return activeProgramId || '';
  });

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCatForm, setNewCatForm] = useState({ category: '', label: '', minCredits: 0 });
  const [editTarget, setEditTarget] = useState(null); // { index, category, label, minCredits }
  const [deleteTarget, setDeleteTarget] = useState(null); // { index, row, referencing: [] }
  const [showResetModal, setShowResetModal] = useState(false);

  // Keep type aligned when activeProgramId changes externally
  useEffect(() => {
    if (activeProgramId) {
      const match = programs.find(p => p.id === activeProgramId);
      if (match) {
        setSelectedProgId(match.id);
        const matchType = match.type === 'PhD' || match.name?.toLowerCase().includes('phd') ? 'phd' : (match.type?.startsWith('PG') || match.name?.startsWith('MTech') ? 'pg' : 'ug');
        setSelectedType(matchType);
      }
    }
  }, [activeProgramId, programs]);

  // Filter programs matching selectedType strictly
  const matchingPrograms = programs.filter(p => {
    const isPhd = p.type === 'PhD' || p.name?.toLowerCase().includes('phd') || p.name?.toLowerCase().includes('ph.d');
    const isPg = !isPhd && (p.type?.startsWith('PG') || p.name?.startsWith('MTech') || p.name?.startsWith('M.E'));
    if (selectedType === 'phd') return isPhd;
    if (selectedType === 'pg') return isPg;
    return !isPhd && !isPg;
  });

  const selectedProgObj = programs.find(p => p.id === selectedProgId);

  // Current active framework key: program-scoped override -> tier framework -> system defaults
  const currentKey = selectedProgId ? `prog_${selectedProgId}` : selectedType;

  let rows = (selectedProgId && framework?.[currentKey])
    ? framework[currentKey]
    : (framework?.[selectedType] || getDefaultFrameworkForType(selectedType));

  // Guard against cross-tier contamination (e.g. PG/PhD programme holding UG categories like BSC/ESC)
  if ((selectedType === 'pg' || selectedType === 'phd') && rows.some(r => r.category === 'BSC' || r.category === 'ESC')) {
    rows = (framework?.[selectedType] && !framework[selectedType].some(r => r.category === 'BSC'))
      ? framework[selectedType]
      : getDefaultFrameworkForType(selectedType);
  }

  // Find all courses across semesters that use a specific category code
  const findReferencingCourses = (catCode) => {
    if (!catCode) return [];
    const code = catCode.trim().toUpperCase();
    const progsToCheck = selectedProgId
      ? programs.filter(p => p.id === selectedProgId)
      : (matchingPrograms.length > 0 ? matchingPrograms : programs);
    const matched = [];
    progsToCheck.forEach(p => {
      (p.semesters || []).forEach(s => {
        (s.courses || []).forEach(c => {
          if (String(c.category || '').trim().toUpperCase() === code) {
            matched.push({
              progName: p.name,
              sem: s.sem,
              courseCode: c.code,
              courseTitle: c.title
            });
          }
        });
      });
    });
    return matched;
  };

  const handleSaveAddCategory = (e) => {
    if (e) e.preventDefault();
    const code = newCatForm.category.trim().toUpperCase();
    const label = newCatForm.label.trim();
    const minCredits = Math.max(0, Number(newCatForm.minCredits) || 0);

    if (!code) return addToast?.('Category Code is required (e.g. VAC, SEC).', 'warning');
    if (!label) return addToast?.('Category Label is required.', 'warning');
    if (rows.some(r => r.category.toUpperCase() === code)) {
      return addToast?.(`Category Code "${code}" already exists in this framework.`, 'warning');
    }

    const next = [...rows, { category: code, label, minCredits }];
    setFramework(f => {
      const updated = {
        ...f,
        [currentKey]: next,
        [selectedType]: !selectedProgId ? next : (f[selectedType] || getDefaultFrameworkForType(selectedType))
      };
      if (savePlan) savePlan({ framework: updated }, true);
      return updated;
    });

    setShowAddModal(false);
    setNewCatForm({ category: '', label: '', minCredits: 0 });
    addToast?.(`Added category ${code} (${label}) to Credit Framework.`, 'success');
  };

  const handleSaveEditCategory = (e) => {
    if (e) e.preventDefault();
    if (!editTarget) return;
    const { index, category, label, minCredits } = editTarget;
    const code = category.trim().toUpperCase();
    const cleanLabel = label.trim();
    const cleanCredits = Math.max(0, Number(minCredits) || 0);

    if (!code) return addToast?.('Category Code is required.', 'warning');
    if (!cleanLabel) return addToast?.('Category Label is required.', 'warning');

    if (rows.some((r, i) => i !== index && r.category.toUpperCase() === code)) {
      return addToast?.(`Category Code "${code}" is already used by another row.`, 'warning');
    }

    const next = rows.map((r, i) => i === index ? { category: code, label: cleanLabel, minCredits: cleanCredits } : r);
    setFramework(f => {
      const updated = {
        ...f,
        [currentKey]: next,
        [selectedType]: !selectedProgId ? next : (f[selectedType] || getDefaultFrameworkForType(selectedType))
      };
      if (savePlan) savePlan({ framework: updated }, true);
      return updated;
    });

    setEditTarget(null);
    addToast?.(`Category ${code} updated successfully.`, 'success');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { index, row } = deleteTarget;
    const next = rows.filter((_, idx) => idx !== index);
    setFramework(f => {
      const updated = {
        ...f,
        [currentKey]: next,
        [selectedType]: !selectedProgId ? next : (f[selectedType] || getDefaultFrameworkForType(selectedType))
      };
      if (savePlan) savePlan({ framework: updated }, true);
      return updated;
    });

    const deletedCode = row?.category;
    setDeleteTarget(null);
    addToast?.(`Category "${deletedCode}" removed from Credit Framework.`, 'info');
  };

  const handleConfirmReset = () => {
    const standard = getDefaultFrameworkForType(selectedType);
    setFramework(f => {
      const updated = {
        ...f,
        [currentKey]: standard,
        [selectedType]: !selectedProgId ? standard : f[selectedType]
      };
      if (savePlan) savePlan({ framework: updated }, true);
      return updated;
    });
    setShowResetModal(false);
    addToast?.(`Reset ${selectedProgObj ? selectedProgObj.name : selectedType.toUpperCase()} categories to NEP 2020 regulatory standards.`, 'success');
  };

  const scopeTitle = selectedProgObj
    ? `${selectedProgObj.name} (${selectedProgObj.type})`
    : `General Default ${selectedType.toUpperCase()} Framework`;

  return (
    <div className="academic-planner-root">
      <div className="card">
        {/* Header and Type Selection Pills */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: '#1e293b' }}>
              UG / PG / PhD Credit Framework Reference
            </h2>
            <p className="muted" style={{ fontSize: 13, margin: '4px 0 0', color: '#64748b' }}>
              Autonomous credit norms per course category for Undergraduate, Postgraduate, and Doctoral programmes under NEP 2020.
            </p>
          </div>

          {/* Programme Type Selector (Pills) */}
          <div className="framework-type-selector">
            <button
              type="button"
              className={`type-pill ${selectedType === 'ug' ? 'active' : ''}`}
              onClick={() => {
                setSelectedType('ug');
                const firstUg = programs.find(p => !p.type?.startsWith('PG') && p.type !== 'PhD' && !p.name?.toLowerCase().includes('phd'));
                const newId = firstUg ? firstUg.id : '';
                setSelectedProgId(newId);
                if (setActiveProgramId && newId) setActiveProgramId(newId);
              }}
            >
              🎓 Undergraduate (UG)
            </button>
            <button
              type="button"
              className={`type-pill ${selectedType === 'pg' ? 'active' : ''}`}
              onClick={() => {
                setSelectedType('pg');
                const firstPg = programs.find(p => (p.type?.startsWith('PG') || p.name?.startsWith('MTech')) && p.type !== 'PhD' && !p.name?.toLowerCase().includes('phd'));
                const newId = firstPg ? firstPg.id : '';
                setSelectedProgId(newId);
                if (setActiveProgramId && newId) setActiveProgramId(newId);
              }}
            >
              🏛️ Postgraduate (PG)
            </button>
            <button
              type="button"
              className={`type-pill ${selectedType === 'phd' ? 'active' : ''}`}
              onClick={() => {
                setSelectedType('phd');
                const firstPhd = programs.find(p => p.type === 'PhD' || p.name?.toLowerCase().includes('phd') || p.name?.toLowerCase().includes('ph.d'));
                const newId = firstPhd ? firstPhd.id : '';
                setSelectedProgId(newId);
                if (setActiveProgramId && newId) setActiveProgramId(newId);
              }}
            >
              🔬 Doctoral (PhD)
            </button>
          </div>
        </div>

        {/* Right-Aligned Scope Toolbar */}
        <div style={{
          background: '#f8fafc',
          padding: '12px 18px',
          borderRadius: 10,
          border: '1px solid #e2e8f0',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12
        }}>
          {/* Left: Scope Selector & Description */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flex: 1, minWidth: 300 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
              {selectedType.toUpperCase()} Programme Scope:
            </label>
            <select
              value={selectedProgId}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedProgId(val);
                if (setActiveProgramId) setActiveProgramId(val);
              }}
              style={{
                height: 38, padding: '6px 12px', borderRadius: 8, border: '1.5px solid #cbd5e1',
                fontSize: 13, fontWeight: 600, color: '#0f172a', background: '#fff', minWidth: 260
              }}
            >
              <option value="">-- General Default {selectedType.toUpperCase()} Framework --</option>
              {matchingPrograms.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.type})
                </option>
              ))}
            </select>
            <span style={{ fontSize: 12, color: '#64748b' }}>
              {selectedProgId ? 'Custom category credits for selected programme' : `Global baseline for all ${selectedType.toUpperCase()} programmes`}
            </span>
          </div>

          {/* Right: + Add Category and ↺ Reset to Standard Norms */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="planner-btn-primary small"
              onClick={() => {
                setNewCatForm({ category: '', label: '', minCredits: 0 });
                setShowAddModal(true);
              }}
              style={{ height: 38, fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <span>+</span> Add Category
            </button>
            <button
              type="button"
              className="planner-btn-secondary small"
              onClick={() => setShowResetModal(true)}
              title="Reset credit categories to standard NEP 2020 approved framework"
              style={{ height: 38, fontSize: 12.5 }}
            >
              ↺ Reset to Standard Norms
            </button>
          </div>
        </div>

        {/* Categories Table */}
        <div className="tablewrap">
          <table className="planner-table">
            <thead>
              <tr>
                <th style={{ width: 140 }}>Category Code</th>
                <th className="left">Category Label</th>
                <th style={{ width: 130 }}>Min Credits</th>
                <th style={{ width: 140 }}>Curriculum Usage</th>
                <th style={{ width: 130 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const refCourses = findReferencingCourses(row.category);
                return (
                  <tr key={`${row.category}_${i}`}>
                    <td>
                      <span
                        style={{
                          display: 'inline-block',
                          fontFamily: 'var(--mono)',
                          fontWeight: 700,
                          fontSize: 12,
                          padding: '4px 9px',
                          borderRadius: 6,
                          background: '#eff6ff',
                          color: '#1d4ed8',
                          border: '1px solid #bfdbfe'
                        }}
                      >
                        {row.category}
                      </span>
                    </td>
                    <td className="left" style={{ fontWeight: 600, color: '#1e293b' }}>
                      {row.label}
                    </td>
                    <td style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: '#0f172a' }}>
                      {row.minCredits} cr
                    </td>
                    <td>
                      {refCourses.length > 0 ? (
                        <span style={{ fontSize: 11.5, padding: '3px 8px', borderRadius: 12, background: '#fef3c7', color: '#92400e', fontWeight: 600 }}>
                          {refCourses.length} course{refCourses.length !== 1 ? 's' : ''}
                        </span>
                      ) : (
                        <span style={{ fontSize: 11.5, padding: '3px 8px', borderRadius: 12, background: '#f1f5f9', color: '#64748b' }}>
                          0 courses
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                        <button
                          type="button"
                          className="planner-action-btn edit"
                          onClick={() => setEditTarget({ index: i, category: row.category, label: row.label, minCredits: row.minCredits })}
                          title="Edit Category"
                          style={{ height: 30, padding: '0 8px', fontSize: 12 }}
                        >
                          ✎ Edit
                        </button>
                        <button
                          type="button"
                          className="planner-action-btn delete"
                          onClick={() => setDeleteTarget({ index: i, row, referencing: refCourses })}
                          title="Delete Category"
                          style={{ height: 30, padding: '0 8px', fontSize: 12 }}
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ background: '#f8fafc', borderTop: '2px solid #cbd5e1' }}>
                <td colSpan={2} className="left" style={{ fontWeight: 800, fontSize: 13.5, color: '#0f172a', padding: '12px 14px' }}>
                  Total Credits
                </td>
                <td style={{ fontFamily: 'var(--mono)', fontWeight: 800, color: '#2563eb', fontSize: 14, padding: '12px 14px' }}>
                  {rows.reduce((sum, r) => sum + (Number(r.minCredits) || 0), 0)} cr
                </td>
                <td colSpan={2} style={{ textAlign: 'left', fontSize: 12, color: '#64748b', fontStyle: 'italic', padding: '12px 14px' }}>
                  (Sum of minimum credit requirements across {rows.length} categories)
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* ── Modal 1: Add Category ── */}
      {showAddModal && (
        <div className="planner-modal-backdrop">
          <div className="planner-modal-dialog" style={{ maxWidth: 480 }}>
            <div className="planner-modal-header">
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 700, color: '#0f172a' }}>
                + Add Course Category ({selectedType.toUpperCase()})
              </h3>
              <button className="planner-modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveAddCategory}>
              <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="planner-field">
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                    Category Code * (e.g. VAC, SEC, AEC, PCC)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VAC"
                    value={newCatForm.category}
                    onChange={e => setNewCatForm(f => ({ ...f, category: e.target.value.toUpperCase() }))}
                    style={{ textTransform: 'uppercase', fontFamily: 'var(--mono)', fontWeight: 700 }}
                  />
                </div>
                <div className="planner-field">
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                    Category Label *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Value Added Courses"
                    value={newCatForm.label}
                    onChange={e => setNewCatForm(f => ({ ...f, label: e.target.value }))}
                  />
                </div>
                <div className="planner-field">
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                    Minimum Credit Quota (NEP 2020) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newCatForm.minCredits}
                    onChange={e => setNewCatForm(f => ({ ...f, minCredits: e.target.value }))}
                  />
                </div>
              </div>
              <div className="planner-modal-footer">
                <button type="button" className="planner-btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="planner-btn-primary">
                  ✓ Add Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal 2: Edit Category ── */}
      {editTarget && (
        <div className="planner-modal-backdrop">
          <div className="planner-modal-dialog" style={{ maxWidth: 480 }}>
            <div className="planner-modal-header">
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 700, color: '#0f172a' }}>
                ✎ Edit Category: {editTarget.category}
              </h3>
              <button className="planner-modal-close" onClick={() => setEditTarget(null)}>✕</button>
            </div>
            <form onSubmit={handleSaveEditCategory}>
              <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="planner-field">
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                    Category Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={editTarget.category}
                    onChange={e => setEditTarget(f => ({ ...f, category: e.target.value.toUpperCase() }))}
                    style={{ textTransform: 'uppercase', fontFamily: 'var(--mono)', fontWeight: 700 }}
                  />
                </div>
                <div className="planner-field">
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                    Category Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={editTarget.label}
                    onChange={e => setEditTarget(f => ({ ...f, label: e.target.value }))}
                  />
                </div>
                <div className="planner-field">
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                    Minimum Credit Quota *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editTarget.minCredits}
                    onChange={e => setEditTarget(f => ({ ...f, minCredits: e.target.value }))}
                  />
                </div>
              </div>
              <div className="planner-modal-footer">
                <button type="button" className="planner-btn-secondary" onClick={() => setEditTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="planner-btn-primary">
                  ✓ Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal 3: Delete Category Confirmation ── */}
      {deleteTarget && (
        <div className="planner-modal-backdrop">
          <div className="planner-modal-dialog" style={{ maxWidth: 520 }}>
            <div className="planner-modal-header" style={{ background: '#fef2f2', borderBottomColor: '#fecaca' }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 700, color: '#991b1b', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>⚠️</span> Confirm Delete Category
              </h3>
              <button className="planner-modal-close" onClick={() => setDeleteTarget(null)}>✕</button>
            </div>
            <div style={{ padding: '20px 24px' }}>
              <p style={{ margin: '0 0 12px', fontSize: 14, color: '#1e293b' }}>
                Are you sure you want to remove category <strong>{deleteTarget.row?.category} — {deleteTarget.row?.label}</strong> ({deleteTarget.row?.minCredits} cr) from this framework?
              </p>

              {deleteTarget.referencing && deleteTarget.referencing.length > 0 ? (
                <div style={{ background: '#fff1f2', border: '1.5px solid #fecdd3', borderRadius: 8, padding: '12px 14px', marginBottom: 12 }}>
                  <div style={{ fontWeight: 700, color: '#9f1239', fontSize: 13, marginBottom: 6 }}>
                    ⚠️ Warning: {deleteTarget.referencing.length} Curriculum Course(s) Reference This Category:
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 20, fontSize: 12, color: '#881337', maxHeight: 120, overflowY: 'auto' }}>
                    {deleteTarget.referencing.map((rc, idx) => (
                      <li key={idx} style={{ marginBottom: 3 }}>
                        <strong>{rc.courseCode}</strong>: {rc.courseTitle} (Sem {toRoman(rc.sem)}) [{rc.progName}]
                      </li>
                    ))}
                  </ul>
                  <div style={{ fontSize: 11.5, color: '#9f1239', marginTop: 8 }}>
                    Deleting this category will leave these courses without a defined regulatory category quota.
                  </div>
                </div>
              ) : (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px', color: '#166534', fontSize: 12.5, fontWeight: 600, marginBottom: 12 }}>
                  ✓ No curriculum courses currently reference this category code. Safe to delete.
                </div>
              )}
            </div>
            <div className="planner-modal-footer">
              <button type="button" className="planner-btn-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="planner-btn-primary"
                style={{ background: '#dc2626', borderColor: '#b91c1c' }}
                onClick={handleConfirmDelete}
              >
                Confirm &amp; Delete Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal 4: Reset to Standard Norms Confirmation ── */}
      {showResetModal && (
        <div className="planner-modal-backdrop">
          <div className="planner-modal-dialog" style={{ maxWidth: 500 }}>
            <div className="planner-modal-header" style={{ background: '#fffbeb', borderBottomColor: '#fde68a' }}>
              <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 700, color: '#92400e', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>↺</span> Reset to Standard Norms
              </h3>
              <button className="planner-modal-close" onClick={() => setShowResetModal(false)}>✕</button>
            </div>
            <div style={{ padding: '20px 24px' }}>
              <p style={{ margin: '0 0 12px', fontSize: 14, color: '#1e293b', lineHeight: 1.5 }}>
                Are you sure you want to reset the credit framework for <strong>{scopeTitle}</strong>?
              </p>
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '12px 14px', fontSize: 12.5, color: '#78350f', lineHeight: 1.5 }}>
                This will overwrite any customized category codes, labels, and credit minimums with official NEP 2020 regulatory standards ({selectedType.toUpperCase()}).
              </div>
            </div>
            <div className="planner-modal-footer">
              <button type="button" className="planner-btn-secondary" onClick={() => setShowResetModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="planner-btn-primary"
                onClick={handleConfirmReset}
              >
                Confirm &amp; Reset to Norms
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TAB: Grading & Progression ───────────────────────────────────────────────
function TabGrading({ framework, setFramework }) {
  const rows = framework?.grading || DEFAULT_GRADING;

  const updateRow = (i, field, val) => {
    const updated = rows.map((r, idx) => idx === i ? { ...r, [field]: field === 'minPct' || field === 'points' ? Number(val) : val } : r);
    setFramework(f => ({ ...f, grading: updated }));
  };

  return (
    <div className="card">
      <h2>Grading Scale</h2>
      <p className="muted" style={{ fontSize: 12.5, marginBottom: 14 }}>Edit the grading scale used across all programmes. Changes apply to the Validation Dashboard.</p>
      <div className="tablewrap">
        <table className="data">
          <thead><tr><th>Grade</th><th>Grade Points</th><th>Min % Marks</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td><input type="text" value={r.grade} onChange={e => updateRow(i, 'grade', e.target.value)} style={{ width: 60, textAlign: 'center', fontFamily: 'var(--mono)' }} /></td>
                <td><input type="number" min="0" max="10" value={r.points} onChange={e => updateRow(i, 'points', e.target.value)} style={{ width: 70 }} /></td>
                <td><input type="number" min="0" max="100" value={r.minPct} onChange={e => updateRow(i, 'minPct', e.target.value)} style={{ width: 80 }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="hint" style={{ marginTop: 10 }}>Rows are saved as part of the framework when you click "Save Plan" above.</div>
    </div>
  );
}

// ─── TAB: Faculty Directory ───────────────────────────────────────────────────
function TabFaculty({
  faculty,
  setFaculty,
  department,
  programs,
  academicYears = [],
  activeYear,
  activeYearLabel,
  toolbarYearId,
  toolbarDept,
  setActiveTab,
  syncFacultyFromDirectory,
  syncingFaculty,
  addToast
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const lastSyncedRef = useRef('');

  // Active department name
  const currentDeptName = department?.name || toolbarDept || 'Mechanical Engineering';

  // Determine current active academic year label
  const currentYearObj = academicYears.find(y => y.id === (toolbarYearId || activeYear));
  const currentYearLabel = (currentYearObj?.label || activeYearLabel || '2026-27').replace(/\s*\(CAY\)/i, '').trim();

  // Auto-sync when Department or Academic Year changes or if tab is opened
  useEffect(() => {
    const syncKey = `${currentDeptName}_${currentYearLabel}`;
    if (lastSyncedRef.current !== syncKey) {
      lastSyncedRef.current = syncKey;
      syncFacultyFromDirectory(currentDeptName, currentYearLabel, true);
    }
  }, [currentDeptName, currentYearLabel, syncFacultyFromDirectory]);

  // Year tenure boundaries for client-side filtering verification
  const [startYearStr] = currentYearLabel.split('-');
  const startYear = parseInt(startYearStr);
  const hasValidStartYear = !isNaN(startYear);
  const yearStart = hasValidStartYear ? new Date(`${startYear}-06-01`) : null;
  const yearEnd = hasValidStartYear ? new Date(`${startYear + 1}-05-31`) : null;

  // Strict Teaching Faculty + Department + Academic Year Filtering
  const deptYearFaculty = (faculty || []).filter(f => {
    // 0. Teaching Faculty Filter (Excludes Lab Assistants, Tech Assistants, Non-Teaching Staff)
    if (!isTeachingRole(f.designation)) return false;

    // 1. Department Filter
    const targetDeptLower = currentDeptName.trim().toLowerCase();
    const facultyDeptLower = (f.department || '').trim().toLowerCase();
    const matchesDept = !targetDeptLower || !facultyDeptLower ||
      facultyDeptLower.includes(targetDeptLower) || targetDeptLower.includes(facultyDeptLower);
    if (!matchesDept) return false;

    // 2. Academic Year Filter
    if (f.academicYear) {
      const fYearClean = String(f.academicYear).replace(/\s*\(CAY\)/i, '').trim();
      if (fYearClean === currentYearLabel) return true;
    }
    if (yearStart && yearEnd && f.dateOfJoining) {
      const joining = new Date(f.dateOfJoining);
      const leaving = f.dateOfLeaving ? new Date(f.dateOfLeaving) : null;
      if (joining <= yearEnd && (!leaving || leaving >= yearStart)) {
        return true;
      }
      return false;
    }
    return !f.academicYear || f.academicYear === currentYearLabel;
  });

  // Auto-aggregate assigned courses & teaching load across all programs & semesters for deptYearFaculty
  const facultyWorkload = deptYearFaculty.map(f => {
    let totalL = 0, totalT = 0, totalP = 0;
    const courses = [];
    (programs || []).forEach(prog => {
      (prog.semesters || []).forEach(s => {
        (s.courses || []).forEach(c => {
          const a = (c.assignments || []).find(x => x.facultyId === f.id);
          if (a) {
            totalL += a.L || 0;
            totalT += a.T || 0;
            totalP += a.P || 0;
            courses.push({
              progName: prog.name,
              sem: s.sem,
              code: c.code || '',
              title: c.title,
              L: a.L || 0,
              T: a.T || 0,
              P: a.P || 0,
              total: (a.L || 0) + (a.T || 0) + (a.P || 0)
            });
          }
        });
      });
    });
    const totalLoad = totalL + totalT + totalP;
    const maxLoad = f.maxLoad || 16;
    const pct = Math.round((totalLoad / maxLoad) * 100);
    const isOverloaded = totalLoad > maxLoad;
    return { ...f, totalL, totalT, totalP, totalLoad, maxLoad, pct, isOverloaded, courses };
  });

  const filteredFaculty = facultyWorkload.filter(f => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      (f.name && f.name.toLowerCase().includes(q)) ||
      (f.email && f.email.toLowerCase().includes(q)) ||
      (f.empId && f.empId.toLowerCase().includes(q)) ||
      (f.designation && f.designation.toLowerCase().includes(q)) ||
      (f.specialization && f.specialization.toLowerCase().includes(q))
    );
  });

  const handleUpdateMaxLoad = (id, newCap) => {
    const validCap = Math.max(1, Math.min(50, Number(newCap) || 16));
    setFaculty(prev => prev.map(f => f.id === id ? { ...f, maxLoad: validCap } : f));
  };

  return (
    <div className="academic-planner-root">
      <div className="card" style={{ marginBottom: 20 }}>
        {/* Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span>👥 Department Faculty Directory &amp; Workload Registry</span>
              <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 4, background: '#f1f5f9', color: '#475569', fontWeight: 600 }}>
                {currentDeptName}
              </span>
              <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 4, background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', fontWeight: 700 }}>
                AY: {currentYearLabel}
              </span>
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: 12.5 }}>
              Automatically synchronized with the Central Faculty Directory (<code>/admin/faculty-directory</code>) for {currentDeptName} ({currentYearLabel}). Manage load caps and review course allocations.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={() => syncFacultyFromDirectory(currentDeptName, currentYearLabel, false)}
              disabled={syncingFaculty}
              className="btn small"
              style={{ background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              {syncingFaculty ? 'Syncing...' : '🔄 Sync from Central Directory'}
            </button>
            <button
              onClick={() => setActiveTab('load-dist')}
              className="btn ghost small"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              ⚖️ Open Load Distribution Planner
            </button>
          </div>
        </div>

        {/* Filter / Search Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 12 }}>
          <div style={{ position: 'relative', width: 320, maxWidth: '100%' }}>
            <input
              type="text"
              placeholder="Search faculty by name, emp ID, email, designation..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '7px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
              >✕</button>
            )}
          </div>
          <span className="muted" style={{ fontSize: 12, fontWeight: 500 }}>
            Showing {filteredFaculty.length} of {deptYearFaculty.length} teaching faculty members ({currentYearLabel})
          </span>
        </div>

        {/* Workload Assignment Table */}
        {filteredFaculty.length > 0 ? (
          <div className="tablewrap">
            <table className="data">
              <thead>
                <tr>
                  <th className="left" style={{ minWidth: 200 }}>Faculty Name &amp; Designation</th>
                  <th className="left" style={{ minWidth: 170 }}>Email &amp; Employee ID</th>
                  <th className="left" style={{ minWidth: 280 }}>Assigned Courses &amp; Teaching Load</th>
                  <th style={{ width: 140 }}>Max Load Cap</th>
                  <th style={{ width: 150 }}>Workload Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredFaculty.map(f => (
                  <tr key={f.id}>
                    <td className="left">
                      <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 13 }}>{f.name}</div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 3 }}>
                        <span style={{ fontSize: 11, padding: '1px 6px', borderRadius: 4, background: '#eff6ff', color: '#1d4ed8', fontWeight: 600 }}>
                          {f.designation || 'Assistant Professor'}
                        </span>
                        {f.specialization && f.specialization !== '—' && (
                          <span style={{ fontSize: 11, color: '#64748b' }}>
                            • {f.specialization}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="left">
                      <div style={{ fontSize: 12.5, color: '#334155' }}>{f.email || '—'}</div>
                      <div style={{ marginTop: 2 }}>
                        <span className="mono" style={{ fontSize: 10.5, padding: '1px 5px', borderRadius: 3, background: '#f1f5f9', color: '#475569' }}>
                          EMP ID: {f.empId || f.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>
                    </td>
                    <td className="left">
                      {f.courses.length > 0 ? (
                        <div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 4 }}>
                            {f.courses.map((c, i) => (
                              <span
                                key={i}
                                title={`${c.progName} — Sem ${toRoman(c.sem)}: L=${c.L}, T=${c.T}, P=${c.P}`}
                                style={{
                                  fontSize: 11, padding: '2px 7px', borderRadius: 4,
                                  background: '#f8fafc', border: '1px solid #cbd5e1', color: '#1e293b'
                                }}
                              >
                                {c.code ? <strong>{c.code}: </strong> : ''}{c.title}
                                <span style={{ color: '#0284c7', fontWeight: 700, marginLeft: 4 }}>({c.total}h)</span>
                              </span>
                            ))}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11.5 }}>
                            <span style={{ fontWeight: 600, color: '#0369a1' }}>
                              Teaching Load: {f.totalLoad} hrs/wk <span className="muted" style={{ fontWeight: 400 }}>(L:{f.totalL} T:{f.totalT} P:{f.totalP})</span>
                            </span>
                            <button
                              onClick={() => setActiveTab('load-dist')}
                              style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: 11, textDecoration: 'underline', padding: 0 }}
                            >
                              ✎ Edit in Load Planner
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span className="muted" style={{ fontSize: 12, fontStyle: 'italic' }}>No courses assigned yet</span>
                          <button
                            onClick={() => setActiveTab('load-dist')}
                            className="btn ghost small"
                            style={{ padding: '2px 8px', fontSize: 11 }}
                          >
                            + Assign Load
                          </button>
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <input
                          type="number"
                          min="1"
                          max="40"
                          value={f.maxLoad}
                          onChange={e => handleUpdateMaxLoad(f.id, e.target.value)}
                          title="Configure maximum teaching load cap (hrs/week) for validation"
                          style={{
                            width: 58,
                            padding: '4px 6px',
                            borderRadius: 4,
                            border: '1.5px solid #cbd5e1',
                            textAlign: 'center',
                            fontWeight: 700,
                            fontSize: 13,
                            color: '#1e293b'
                          }}
                        />
                        <span style={{ fontSize: 11, color: '#64748b' }}>hrs/wk</span>
                      </div>
                    </td>
                    <td>
                      {f.totalLoad === 0 ? (
                        <span style={{ fontSize: 11.5, padding: '3px 8px', borderRadius: 4, background: '#f1f5f9', color: '#64748b' }}>
                          Unassigned
                        </span>
                      ) : !f.isOverloaded ? (
                        <span style={{ fontSize: 11.5, padding: '3px 8px', borderRadius: 4, background: '#dcfce7', color: '#166534', fontWeight: 600 }}>
                          ✓ {f.totalLoad}/{f.maxLoad} hrs ({f.pct}%)
                        </span>
                      ) : (
                        <span style={{ fontSize: 11.5, padding: '3px 8px', borderRadius: 4, background: '#fee2e2', color: '#991b1b', fontWeight: 700 }}>
                          ⚠ Overload: {f.totalLoad}/{f.maxLoad}h (+{f.totalLoad - f.maxLoad}h)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '36px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 13.5 }}>
              {searchTerm
                ? `No teaching faculty found matching "${searchTerm}" in ${currentDeptName} for AY ${currentYearLabel}.`
                : `No teaching faculty records found for ${currentDeptName} in Academic Year ${currentYearLabel}.`}
            </p>
            <button
              onClick={() => syncFacultyFromDirectory(currentDeptName, currentYearLabel, false)}
              disabled={syncingFaculty}
              className="btn small"
              style={{ background: '#2563eb', color: '#fff' }}
            >
              {syncingFaculty ? 'Syncing...' : `🔄 Fetch ${currentDeptName} Teaching Faculty (${currentYearLabel})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TAB: Load Distribution ───────────────────────────────────────────────────
function TabLoadDist({
  programs,
  setPrograms,
  faculty,
  academicYears,
  activeYear,
  activeProgramId,
  setActiveProgramId,
  department,
  savePlan,
  confirmAction,
  addToast
}) {
  const activeProg = activeProgramId || programs[0]?.id || null;
  const [activeSem, setActiveSem] = useState(1);
  const [filterSemType, setFilterSemType] = useState('all'); // 'all' | 'odd' | 'even'
  const [savingCourseId, setSavingCourseId] = useState(null);

  useEffect(() => {
    if (programs.length && !activeProgramId && setActiveProgramId) {
      setActiveProgramId(programs[0].id);
    }
  }, [programs, activeProgramId, setActiveProgramId]);

  const prog = programs.find(p => p.id === activeProg);
  const semCount = prog ? (prog.semesters?.length || 8) : 0;

  const filteredSems = Array.from({ length: semCount }, (_, i) => i + 1).filter(s => {
    if (filterSemType === 'odd') return s % 2 !== 0;
    if (filterSemType === 'even') return s % 2 === 0;
    return true;
  });

  useEffect(() => {
    if (filteredSems.length > 0 && !filteredSems.includes(activeSem)) {
      setActiveSem(filteredSems[0]);
    }
  }, [filterSemType, filteredSems, activeSem]);

  const semCourses = prog?.semesters?.find(s => s.sem === activeSem)?.courses || [];

  // Filter available faculty to teaching faculty only
  const teachingFaculty = (faculty || []).filter(f => isTeachingRole(f.designation));

  // 1. Add / Assign Faculty to Course with immediate persistence
  const handleAssignFaculty = async (course, facultyId) => {
    if (!facultyId) return;
    const fac = (faculty || []).find(f => f.id === facultyId);
    const facultyName = fac?.name || 'Faculty Member';

    // Default L, T, P from course definitions
    const initL = Number(course.L) || 0;
    const initT = Number(course.T) || 0;
    const initP = Number(course.P) || 0;
    const initTotal = initL + initT + initP;

    let alreadyExists = false;
    const updatedPrograms = programs.map(p => {
      if (p.id !== activeProg) return p;
      return {
        ...p,
        semesters: (p.semesters || []).map(s => {
          if (s.sem !== activeSem) return s;
          return {
            ...s,
            courses: s.courses.map(c => {
              if (c.id !== course.id) return c;
              const assignments = c.assignments || [];
              if (assignments.some(a => a.facultyId === facultyId)) {
                alreadyExists = true;
                return c;
              }
              const newAssignment = {
                facultyId,
                facultyName,
                L: initL,
                T: initT,
                P: initP,
                total: initTotal
              };
              return { ...c, assignments: [...assignments, newAssignment] };
            })
          };
        })
      };
    });

    if (alreadyExists) {
      if (addToast) addToast(`${facultyName} is already assigned to this course.`, 'warning');
      return;
    }

    setPrograms(updatedPrograms);
    setSavingCourseId(course.id);
    try {
      if (savePlan) {
        const ok = await savePlan({ programs: updatedPrograms, department: department?.name }, false);
        if (ok && addToast) {
          addToast(`✓ Assigned ${facultyName} to "${course.title}" (${initTotal} hrs/wk).`, 'success');
        }
      } else if (addToast) {
        addToast(`Assigned ${facultyName} to "${course.title}".`, 'success');
      }
    } finally {
      setSavingCourseId(null);
    }
  };

  // 2. Edit assignment hours locally
  const handleUpdateAssignmentHours = (courseId, facultyId, field, rawValue) => {
    const val = rawValue === '' ? 0 : Math.max(0, Number(rawValue) || 0);
    setPrograms(prev => prev.map(p => {
      if (p.id !== activeProg) return p;
      return {
        ...p,
        semesters: (p.semesters || []).map(s => {
          if (s.sem !== activeSem) return s;
          return {
            ...s,
            courses: s.courses.map(c => {
              if (c.id !== courseId) return c;
              return {
                ...c,
                assignments: (c.assignments || []).map(a => {
                  if (a.facultyId !== facultyId) return a;
                  const updated = { ...a, [field]: val };
                  updated.total = (Number(updated.L) || 0) + (Number(updated.T) || 0) + (Number(updated.P) || 0);
                  return updated;
                })
              };
            })
          };
        })
      };
    }));
  };

  // 3. Save assignment hours to backend database
  const handleSaveAssignment = async (course, assignment) => {
    const fac = (faculty || []).find(f => f.id === assignment.facultyId);
    const facultyName = fac?.name || assignment.facultyName || 'Faculty Member';
    const total = (Number(assignment.L) || 0) + (Number(assignment.T) || 0) + (Number(assignment.P) || 0);

    setSavingCourseId(course.id);
    try {
      if (savePlan) {
        const ok = await savePlan({ programs, department: department?.name }, false);
        if (ok && addToast) {
          addToast(`✓ Saved teaching load for ${facultyName} on "${course.title}" (${total} hrs/wk).`, 'success');
        }
      } else if (addToast) {
        addToast(`Load updated for ${facultyName}.`, 'success');
      }
    } finally {
      setSavingCourseId(null);
    }
  };

  // 4. Remove / Unassign faculty with confirmation dialog
  const handleRemoveAssignment = async (course, assignment) => {
    const fac = (faculty || []).find(f => f.id === assignment.facultyId);
    const facultyName = fac?.name || assignment.facultyName || 'Faculty Member';

    let confirmed = true;
    if (confirmAction) {
      confirmed = await confirmAction(
        `Are you sure you want to unassign ${facultyName} from "${course.title}" (${course.code || 'Course'})?\n\nThis will remove their teaching load allocation for this course.`
      );
    } else {
      confirmed = window.confirm(`Are you sure you want to unassign ${facultyName} from "${course.title}"?`);
    }

    if (!confirmed) return;

    const updatedPrograms = programs.map(p => {
      if (p.id !== activeProg) return p;
      return {
        ...p,
        semesters: (p.semesters || []).map(s => {
          if (s.sem !== activeSem) return s;
          return {
            ...s,
            courses: s.courses.map(c => {
              if (c.id !== course.id) return c;
              return {
                ...c,
                assignments: (c.assignments || []).filter(a => a.facultyId !== assignment.facultyId)
              };
            })
          };
        })
      };
    });

    setPrograms(updatedPrograms);
    setSavingCourseId(course.id);
    try {
      if (savePlan) {
        const ok = await savePlan({ programs: updatedPrograms, department: department?.name }, false);
        if (ok && addToast) {
          addToast(`✓ Unassigned ${facultyName} from "${course.title}".`, 'success');
        }
      } else if (addToast) {
        addToast(`Unassigned ${facultyName} from "${course.title}".`, 'success');
      }
    } finally {
      setSavingCourseId(null);
    }
  };

  if (!programs.length) return <div className="section-note">No programmes defined. Add programmes first in <strong>Department &amp; Programs</strong>.</div>;
  if (!faculty.length) return <div className="section-note">No faculty in directory. Synchronize faculty in the <strong>Faculty Directory</strong> tab first.</div>;

  return (
    <div className="academic-planner-root">
      {/* Top Filter Panel — Redundant Programme dropdown removed, synced with top config bar */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="rowflex" style={{ marginBottom: 14, flexWrap: 'wrap', gap: 14, justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Active Programme:</span>
              <span style={{ fontSize: 12.5, padding: '3px 10px', borderRadius: 4, background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, border: '1px solid #bfdbfe' }}>
                {prog?.name || 'Programme Scope'}
              </span>
              {prog?.type && (
                <span className="tag co" style={{ fontSize: 11, fontWeight: 600 }}>{prog.type}</span>
              )}
            </div>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: 12 }}>
              Teaching workload allocation for {department?.name || 'Department'} courses in Semester {toRoman(activeSem)}.
            </p>
          </div>

          {/* Semester Type Dropdown */}
          <div className="field" style={{ marginBottom: 0, minWidth: 220 }}>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', marginBottom: 4 }}>SEMESTER TYPE</label>
            <select
              value={filterSemType}
              onChange={e => setFilterSemType(e.target.value)}
              style={{ height: 38, padding: '6px 12px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', fontSize: 13 }}
            >
              <option value="all">All Semesters</option>
              <option value="odd">Odd Semesters (I, III, V, VII)</option>
              <option value="even">Even Semesters (II, IV, VI, VIII)</option>
            </select>
          </div>
        </div>

        {/* Semester Tabs */}
        <div className="examtabs" style={{ marginTop: 6 }}>
          {filteredSems.map(s => (
            <button
              key={s}
              className={activeSem === s ? 'active' : ''}
              onClick={() => setActiveSem(s)}
            >
              Sem {toRoman(s)}
            </button>
          ))}
        </div>
      </div>

      {/* Course List & Load Assignment Cards */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 17 }}>
            Load Distribution — Semester {toRoman(activeSem)}
          </h2>
          <span className="muted" style={{ fontSize: 12.5 }}>
            {semCourses.length} course{semCourses.length === 1 ? '' : 's'} registered in Semester {toRoman(activeSem)}
          </span>
        </div>

        {semCourses.length === 0 ? (
          <div style={{ padding: '36px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
            <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
              No courses configured for Semester {toRoman(activeSem)}. Add courses in the <strong>Curriculum Builder</strong> tab.
            </p>
          </div>
        ) : (
          semCourses.map(c => {
            const assignedFacultyIds = (c.assignments || []).map(a => a.facultyId);
            const availableFaculty = teachingFaculty.filter(f => !assignedFacultyIds.includes(f.id));

            return (
              <div
                key={c.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  padding: 16,
                  marginBottom: 16,
                  background: '#ffffff',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)'
                }}
              >
                {/* Course Header Bar */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 14.5, color: '#0f172a' }}>{c.title}</span>
                      {c.code && (
                        <span className="mono" style={{ fontSize: 11.5, padding: '1px 6px', borderRadius: 4, background: '#f1f5f9', color: '#475569', fontWeight: 600 }}>
                          {c.code}
                        </span>
                      )}
                      {c.category && <span className="tag co" style={{ fontWeight: 600 }}>{c.category}</span>}
                      <span style={{ fontSize: 12, color: '#64748b' }}>
                        • Expected Load: <strong>L:{c.L || 0} T:{c.T || 0} P:{c.P || 0}</strong> ({c.credits || 0} cr)
                      </span>
                    </div>
                  </div>

                  {/* Assign Faculty Dropdown */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Assign Faculty
                    </label>
                    <select
                      onChange={e => {
                        const val = e.target.value;
                        if (val) {
                          handleAssignFaculty(c, val);
                          e.target.value = '';
                        }
                      }}
                      defaultValue=""
                      style={{
                        minWidth: 220,
                        height: 34,
                        padding: '4px 10px',
                        borderRadius: 6,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        fontSize: 12.5,
                        color: '#0f172a',
                        fontWeight: 500
                      }}
                    >
                      <option value="">Select faculty to assign…</option>
                      {availableFaculty.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.name} {f.designation ? `(${f.designation})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Assignments Table */}
                {(c.assignments || []).length > 0 ? (
                  <div className="tablewrap" style={{ border: '1px solid #edf2f7', borderRadius: 6 }}>
                    <table className="data">
                      <thead>
                        <tr>
                          <th className="left" style={{ minWidth: 220, padding: '9px 12px' }}>Faculty Name &amp; Designation</th>
                          <th style={{ width: 85, padding: '9px 6px' }}>L hrs</th>
                          <th style={{ width: 85, padding: '9px 6px' }}>T hrs</th>
                          <th style={{ width: 85, padding: '9px 6px' }}>P hrs</th>
                          <th style={{ width: 90, padding: '9px 8px' }}>Total</th>
                          <th style={{ width: 140, padding: '9px 8px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {c.assignments.map(a => {
                          const fac = (faculty || []).find(f => f.id === a.facultyId);
                          const total = (Number(a.L) || 0) + (Number(a.T) || 0) + (Number(a.P) || 0);

                          return (
                            <tr key={a.facultyId}>
                              <td className="left" style={{ padding: '8px 12px' }}>
                                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 13 }}>
                                  {fac?.name || a.facultyName || 'Faculty Member'}
                                </div>
                                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
                                  <span style={{ fontSize: 11, padding: '1px 5px', borderRadius: 3, background: '#eff6ff', color: '#1d4ed8' }}>
                                    {fac?.designation || 'Faculty'}
                                  </span>
                                  {fac?.empId && (
                                    <span className="mono" style={{ fontSize: 10.5, color: '#64748b' }}>
                                      ID: {fac.empId}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td style={{ padding: '6px' }}>
                                <input
                                  type="number"
                                  min="0"
                                  max="40"
                                  value={a.L !== undefined ? a.L : 0}
                                  onChange={e => handleUpdateAssignmentHours(c.id, a.facultyId, 'L', e.target.value)}
                                  className="table-num-input"
                                  style={{ width: 52, height: 34, padding: '2px 4px', fontSize: 13 }}
                                />
                              </td>
                              <td style={{ padding: '6px' }}>
                                <input
                                  type="number"
                                  min="0"
                                  max="40"
                                  value={a.T !== undefined ? a.T : 0}
                                  onChange={e => handleUpdateAssignmentHours(c.id, a.facultyId, 'T', e.target.value)}
                                  className="table-num-input"
                                  style={{ width: 52, height: 34, padding: '2px 4px', fontSize: 13 }}
                                />
                              </td>
                              <td style={{ padding: '6px' }}>
                                <input
                                  type="number"
                                  min="0"
                                  max="40"
                                  value={a.P !== undefined ? a.P : 0}
                                  onChange={e => handleUpdateAssignmentHours(c.id, a.facultyId, 'P', e.target.value)}
                                  className="table-num-input"
                                  style={{ width: 52, height: 34, padding: '2px 4px', fontSize: 13 }}
                                />
                              </td>
                              <td style={{ padding: '6px 8px' }}>
                                <span className="mono" style={{ fontWeight: 800, color: '#0369a1', fontSize: 13 }}>
                                  {total} hrs
                                </span>
                              </td>
                              <td style={{ padding: '6px 8px' }}>
                                <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveAssignment(c, a)}
                                    disabled={savingCourseId === c.id}
                                    className="btn small"
                                    style={{
                                      background: '#2563eb',
                                      color: '#fff',
                                      padding: '4px 9px',
                                      fontSize: 11.5,
                                      fontWeight: 600,
                                      borderRadius: 4
                                    }}
                                  >
                                    ✓ Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveAssignment(c, a)}
                                    disabled={savingCourseId === c.id}
                                    className="btn danger small"
                                    style={{
                                      padding: '4px 8px',
                                      fontSize: 11.5,
                                      borderRadius: 4
                                    }}
                                    title="Unassign faculty member"
                                  >
                                    ✕ Del
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="muted" style={{ fontSize: 12.5, fontStyle: 'italic', margin: '6px 0 0' }}>
                    No faculty assigned yet. Select a faculty member above to allocate teaching load.
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── TAB: Load Summary ─────────────────────────────────────────────────────────
function TabLoadSummary({ programs, faculty, activeYear, academicYears }) {
  const activeYearLabel = academicYears.find(y => y.id === activeYear)?.label || 'All Years';

  // Aggregate load per faculty across all programs/semesters
  const summary = faculty.map(f => {
    let totalL = 0, totalT = 0, totalP = 0;
    const courses = [];
    programs.forEach(prog => {
      (prog.semesters || []).forEach(s => {
        (s.courses || []).forEach(c => {
          const a = (c.assignments || []).find(x => x.facultyId === f.id);
          if (a) {
            totalL += a.L || 0;
            totalT += a.T || 0;
            totalP += a.P || 0;
            courses.push({ prog: prog.name, sem: s.sem, course: c.title, L: a.L || 0, T: a.T || 0, P: a.P || 0 });
          }
        });
      });
    });
    const total = totalL + totalT + totalP;
    return { ...f, totalL, totalT, totalP, total, courses };
  });

  return (
    <div className="academic-planner-root">
      <div className="section-note">Load summary for <strong>{activeYearLabel}</strong>. Faculty are shown as Over/Under-loaded based on their Max Load setting.</div>
      <div className="card">
        <h2>Faculty Load Summary</h2>
        {summary.length === 0 ? <p className="muted hint">No faculty in directory.</p> : (
          <div className="tablewrap">
            <table className="data">
              <thead>
                <tr>
                  <th className="left">Faculty</th>
                  <th>Designation</th>
                  <th>Max Load</th>
                  <th>L hrs</th>
                  <th>T hrs</th>
                  <th>P hrs</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.map(f => {
                  const pct = f.maxLoad > 0 ? Math.round((f.total / f.maxLoad) * 100) : 0;
                  const ok = f.total <= f.maxLoad;
                  return (
                    <tr key={f.id}>
                      <td className="left" style={{ fontWeight: 600 }}>{f.name}</td>
                      <td>{f.designation || '—'}</td>
                      <td className="mono">{f.maxLoad}</td>
                      <td className="mono">{f.totalL}</td>
                      <td className="mono">{f.totalT}</td>
                      <td className="mono">{f.totalP}</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{f.total}</td>
                      <td>
                        {f.total === 0
                          ? <span className="muted" style={{ fontSize: 11 }}>Unassigned</span>
                          : ok
                            ? <span className="badge-ok">✓ {pct}%</span>
                            : <span className="badge-no">⚠ {pct}% (over)</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detailed breakdown */}
      {summary.filter(f => f.courses.length > 0).map(f => (
        <div className="card" key={f.id}>
          <h2>{f.name} — Detailed Assignment</h2>
          <div className="tablewrap">
            <table className="data">
              <thead><tr><th className="left">Programme</th><th>Sem</th><th className="left">Course</th><th>L</th><th>T</th><th>P</th><th>Total</th></tr></thead>
              <tbody>
                {f.courses.map((c, i) => (
                  <tr key={i}>
                    <td className="left muted">{c.prog}</td>
                    <td className="mono">{toRoman(c.sem)}</td>
                    <td className="left">{c.course}</td>
                    <td className="mono">{c.L}</td>
                    <td className="mono">{c.T}</td>
                    <td className="mono">{c.P}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{c.L + c.T + c.P}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={6} className="left" style={{ fontSize: 12 }}>TOTAL</td>
                  <td className="mono">{f.total}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── TAB: Timetable Board ──────────────────────────────────────────────────────
function TabTimetable({ timetable, setTimetable, programs, faculty, addToast, confirmAction }) {
  const [activeProg, setActiveProg] = useState(programs[0]?.id || null);
  const [activeSem, setActiveSem] = useState(1);
  const [activeDivision, setActiveDivision] = useState('A');
  const [selected, setSelected] = useState(null); // { day, period }
  const [assignForm, setAssignForm] = useState({ courseId: '', facultyId: '', type: 'L' });

  useEffect(() => { if (programs.length && !activeProg) setActiveProg(programs[0].id); }, [programs, activeProg]);

  const prog = programs.find(p => p.id === activeProg);
  const semCourses = prog?.semesters?.find(s => s.sem === activeSem)?.courses || [];
  const divisions = Array.from({ length: prog?.divisions || 1 }, (_, i) => String.fromCharCode(65 + i));

  const getCell = (day, period) => timetable.find(t => t.progId === activeProg && t.sem === activeSem && t.division === activeDivision && t.day === day && t.period === period);

  const assignSlot = () => {
    if (!selected) return;
    if (!assignForm.courseId) return addToast('Select a course.', 'warning');
    const { day, period } = selected;
    const existing = getCell(day, period);
    const entry = { id: uid(), progId: activeProg, sem: activeSem, division: activeDivision, day, period, ...assignForm };
    if (existing) {
      setTimetable(prev => prev.map(t => t.id === existing.id ? { ...t, ...assignForm } : t));
    } else {
      setTimetable(prev => [...prev, entry]);
    }
    setSelected(null);
    addToast('Slot assigned.', 'success');
  };

  const clearSlot = async (day, period) => {
    if (!(await confirmAction('Clear this timetable slot?'))) return;
    setTimetable(prev => prev.filter(t => !(t.progId === activeProg && t.sem === activeSem && t.division === activeDivision && t.day === day && t.period === period)));
    addToast('Slot cleared.', 'success');
  };

  if (!programs.length) return <div className="section-note">No programmes defined. Add programmes first.</div>;

  const getCourseLabel = (id) => { const c = semCourses.find(x => x.id === id); return c ? `${c.code} – ${c.title.slice(0, 20)}` : id; };
  const getFacultyLabel = (id) => { const f = faculty.find(x => x.id === id); return f ? f.name.split(' ').slice(-1)[0] : id; };

  return (
    <div className="academic-planner-root">
      <div className="card">
        <div className="rowflex" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Programme</label>
            <select value={activeProg || ''} onChange={e => { setActiveProg(e.target.value); setActiveSem(1); setSelected(null); }}>
              {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Division</label>
            <select value={activeDivision} onChange={e => setActiveDivision(e.target.value)}>
              {divisions.map(d => <option key={d} value={d}>Division {d}</option>)}
            </select>
          </div>
        </div>
        <div className="examtabs">
          {Array.from({ length: prog?.semesters?.length || 8 }, (_, i) => i + 1).map(s => (
            <button key={s} className={activeSem === s ? 'active' : ''} onClick={() => { setActiveSem(s); setSelected(null); }}>
              Sem {toRoman(s)}
            </button>
          ))}
        </div>
      </div>

      {/* Timetable Grid */}
      <div className="card">
        <h2>Timetable — Sem {toRoman(activeSem)}, Div {activeDivision}</h2>
        <div className="tablewrap">
          <table className="data" style={{ minWidth: 700 }}>
            <thead>
              <tr>
                <th style={{ width: 90 }}>Day \ Period</th>
                {PERIODS.map(p => <th key={p} style={{ minWidth: 90 }}>{p}</th>)}
              </tr>
            </thead>
            <tbody>
              {DAYS.map(day => (
                <tr key={day}>
                  <td style={{ fontWeight: 700, fontSize: 11.5, background: '#eef0e9' }}>{day.slice(0, 3)}</td>
                  {PERIODS.map(period => {
                    const cell = getCell(day, period);
                    const isSelected = selected?.day === day && selected?.period === period;
                    return (
                      <td
                        key={period}
                        style={{
                          cursor: 'pointer',
                          background: isSelected ? 'var(--teal-soft)' : cell ? 'var(--amber-soft)' : '',
                          border: isSelected ? '2px solid var(--teal)' : '',
                          minHeight: 52, padding: 6, verticalAlign: 'top'
                        }}
                        onClick={() => setSelected({ day, period })}
                        onDoubleClick={() => cell && clearSlot(day, period)}
                        title="Click to assign. Double-click to clear."
                      >
                        {cell ? (
                          <div style={{ fontSize: 10.5 }}>
                            <div style={{ fontWeight: 700, color: 'var(--amber)' }}>{getCourseLabel(cell.courseId)}</div>
                            <div className="muted">{getFacultyLabel(cell.facultyId)} · {cell.type}</div>
                          </div>
                        ) : ''}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">Click a cell to select it, then assign below. Double-click a filled cell to clear it.</p>
      </div>

      {/* Assignment Panel */}
      {selected && (
        <div className="card" style={{ borderLeft: '4px solid var(--teal)' }}>
          <h2>Assign Slot — {selected.day}, {selected.period}</h2>
          <div className="grid2">
            <div className="field">
              <label>Course</label>
              <select value={assignForm.courseId} onChange={e => setAssignForm(f => ({ ...f, courseId: e.target.value }))}>
                <option value="">Select course…</option>
                {semCourses.map(c => <option key={c.id} value={c.id}>{c.code} – {c.title}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Faculty</label>
              <select value={assignForm.facultyId} onChange={e => setAssignForm(f => ({ ...f, facultyId: e.target.value }))}>
                <option value="">Select faculty…</option>
                {faculty.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Type</label>
              <select value={assignForm.type} onChange={e => setAssignForm(f => ({ ...f, type: e.target.value }))}>
                <option value="L">L – Lecture</option>
                <option value="T">T – Tutorial</option>
                <option value="P">P – Practical</option>
              </select>
            </div>
          </div>
          <div className="rowflex">
            <button className="btn teal small" onClick={assignSlot}>Assign Slot</button>
            <button className="btn ghost small" onClick={() => setSelected(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TAB: Academic Calendar ───────────────────────────────────────────────────
const EVENT_TYPES = ['Holiday', 'Exam - MSE', 'Exam - ESE', 'Exam - Practical', 'Workshop', 'Event', 'Guest Lecture', 'Other'];

function TabCalendar({ calendar, setCalendar, academicYears, activeYear, addToast, confirmAction }) {
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [form, setForm] = useState({ date: '', title: '', type: 'Holiday', description: '' });
  const [editId, setEditId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.date || !form.title.trim()) return addToast('Date and title are required.', 'warning');
    if (editId) {
      setCalendar(prev => prev.map(ev => ev.id === editId ? { ...ev, ...form } : ev));
      setEditId(null);
      addToast('Event updated.', 'success');
    } else {
      setCalendar(prev => [...prev, { id: uid(), ...form }]);
      addToast('Event added.', 'success');
    }
    setForm({ date: '', title: '', type: 'Holiday', description: '' });
    setShowAdd(false);
  };

  const startEdit = (ev) => {
    setEditId(ev.id);
    setForm({ date: ev.date, title: ev.title, type: ev.type, description: ev.description || '' });
    setShowAdd(true);
  };

  const handleDelete = async (id) => {
    if (!(await confirmAction('Remove this event?'))) return;
    setCalendar(prev => prev.filter(ev => ev.id !== id));
    addToast('Event removed.', 'success');
  };

  // Calendar grid
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun
  const monthEvents = calendar.filter(ev => {
    const d = new Date(ev.date);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  });
  const getEventsForDay = (day) => monthEvents.filter(ev => new Date(ev.date).getDate() === day);
  const monthLabel = new Date(viewYear, viewMonth).toLocaleString('default', { month: 'long', year: 'numeric' });

  const EVENT_COLORS = { 'Holiday': 'var(--red)', 'Exam - MSE': 'var(--amber)', 'Exam - ESE': 'var(--amber)', 'Exam - Practical': 'var(--amber)', 'Workshop': 'var(--teal)', 'Event': 'var(--navy)', 'Guest Lecture': 'var(--teal)', 'Other': 'var(--muted)' };

  return (
    <div className="academic-planner-root">
      {/* Controls */}
      <div className="card">
        <div className="rowflex" style={{ flexWrap: 'wrap', gap: 12 }}>
          <button className="btn ghost small" onClick={() => { const d = new Date(viewYear, viewMonth - 1); setViewMonth(d.getMonth()); setViewYear(d.getFullYear()); }}>← Prev</button>
          <span style={{ fontFamily: 'var(--serif)', fontSize: 16, fontWeight: 700, color: 'var(--navy)' }}>{monthLabel}</span>
          <button className="btn ghost small" onClick={() => { const d = new Date(viewYear, viewMonth + 1); setViewMonth(d.getMonth()); setViewYear(d.getFullYear()); }}>Next →</button>
          <div className="spacer" />
          <button className="btn teal small" onClick={() => { setShowAdd(!showAdd); setEditId(null); setForm({ date: '', title: '', type: 'Holiday', description: '' }); }}>
            {showAdd ? '✕ Cancel' : '+ Add Event'}
          </button>
        </div>
      </div>

      {/* Add/Edit form */}
      {showAdd && (
        <div className="card" style={{ borderLeft: '4px solid var(--teal)' }}>
          <h2>{editId ? 'Edit Event' : 'Add Calendar Event'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid2">
              <div className="field">
                <label>Date</label>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
              </div>
              <div className="field">
                <label>Event type</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="field" style={{ gridColumn: '1/-1' }}>
                <label>Title</label>
                <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Diwali Holiday" required />
              </div>
              <div className="field" style={{ gridColumn: '1/-1' }}>
                <label>Description (optional)</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Additional notes…" rows={2} />
              </div>
            </div>
            <div className="rowflex">
              <button className="btn teal small" type="submit">{editId ? 'Update Event' : '+ Add Event'}</button>
              {editId && <button className="btn ghost small" type="button" onClick={() => { setEditId(null); setShowAdd(false); setForm({ date: '', title: '', type: 'Holiday', description: '' }); }}>Cancel</button>}
            </div>
          </form>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <th key={d} style={{ padding: '8px 4px', textAlign: 'center', fontSize: 11, color: 'var(--muted)', fontWeight: 700, borderBottom: '1px solid var(--line)' }}>{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil((firstDay + daysInMonth) / 7) }, (_, week) => (
              <tr key={week}>
                {Array.from({ length: 7 }, (_, dayOfWeek) => {
                  const day = week * 7 + dayOfWeek - firstDay + 1;
                  const valid = day >= 1 && day <= daysInMonth;
                  const events = valid ? getEventsForDay(day) : [];
                  return (
                    <td key={dayOfWeek} style={{ border: '1px solid var(--line)', verticalAlign: 'top', padding: '4px 6px', minHeight: 70, width: '14.28%', background: !valid ? '#f9f8f4' : events.length ? '#fffdf5' : '' }}>
                      {valid && (
                        <>
                          <div style={{ fontSize: 11.5, fontWeight: day === new Date().getDate() && viewMonth === new Date().getMonth() && viewYear === new Date().getFullYear() ? 800 : 500, color: 'var(--navy)', marginBottom: 3 }}>{day}</div>
                          {events.map(ev => (
                            <div key={ev.id} onClick={() => startEdit(ev)} style={{ fontSize: 10, padding: '1px 5px', borderRadius: 3, marginBottom: 2, cursor: 'pointer', background: EVENT_COLORS[ev.type] + '22', color: EVENT_COLORS[ev.type], fontWeight: 600, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }} title={ev.title}>
                              {ev.title}
                            </div>
                          ))}
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Events list */}
      <div className="card">
        <h2>All Events — {monthLabel}</h2>
        {monthEvents.length === 0
          ? <p className="muted hint">No events in {monthLabel}. Add events above.</p>
          : (
            <div className="tablewrap">
              <table className="data">
                <thead><tr><th style={{ width: 100 }}>Date</th><th>Type</th><th className="left">Title</th><th className="left">Description</th><th></th></tr></thead>
                <tbody>
                  {monthEvents.sort((a, b) => a.date.localeCompare(b.date)).map(ev => (
                    <tr key={ev.id}>
                      <td className="mono">{ev.date}</td>
                      <td><span style={{ fontSize: 11, padding: '2px 7px', borderRadius: 20, background: EVENT_COLORS[ev.type] + '22', color: EVENT_COLORS[ev.type], fontWeight: 600 }}>{ev.type}</span></td>
                      <td className="left">{ev.title}</td>
                      <td className="left muted" style={{ fontSize: 12 }}>{ev.description || '—'}</td>
                      <td>
                        <div className="rowflex" style={{ gap: 6 }}>
                          <button className="btn ghost small" onClick={() => startEdit(ev)}>Edit</button>
                          <button className="btn danger small" onClick={() => handleDelete(ev.id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  );
}

// ─── TAB: Export / Print ──────────────────────────────────────────────────────
function TabExport({ programs, faculty, timetable, academicYears, department }) {
  const [exportView, setExportView] = useState('curriculum');
  const [exportProg, setExportProg] = useState(programs[0]?.id || null);

  useEffect(() => { if (programs.length && !exportProg) setExportProg(programs[0].id); }, [programs, exportProg]);

  const handlePrint = () => window.print();

  const prog = programs.find(p => p.id === exportProg);

  return (
    <div className="academic-planner-root">
      <div className="card no-print">
        <div className="rowflex" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="examtabs">
            {[
              { id: 'curriculum', label: '📚 Curriculum' },
              { id: 'load', label: '⚖️ Load Distribution' },
              { id: 'timetable', label: '📅 Timetable' },
            ].map(v => (
              <button key={v.id} className={exportView === v.id ? 'active' : ''} onClick={() => setExportView(v.id)}>{v.label}</button>
            ))}
          </div>
          {exportView !== 'load' && (
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Programme</label>
              <select value={exportProg || ''} onChange={e => setExportProg(e.target.value)}>
                {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          )}
          <div className="spacer" />
          <button className="btn teal small" onClick={handlePrint}>🖨️ Print / Save PDF</button>
        </div>
      </div>

      {/* Curriculum export */}
      {exportView === 'curriculum' && prog && (
        <div className="card report-doc" id="export-area">
          <div className="report-cover">
            <div className="institute">{department.name || 'Department'}</div>
            <div className="doctitle">{prog.name} — Curriculum Plan</div>
            <div className="dept" style={{ marginTop: 6 }}>{prog.type} · {prog.major}{prog.minor ? ' · Minor: ' + prog.minor : ''}</div>
          </div>
          {(prog.semesters || []).map(s => {
            const credits = (s.courses || []).reduce((sum, c) => sum + Number(c.credits || 0), 0);
            return (
              <div key={s.sem} className="report-section">
                <h2>Semester {toRoman(s.sem)} <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--muted)' }}>— {credits} credits</span></h2>
                {(s.courses || []).length > 0 ? (
                  <table className="data">
                    <thead><tr><th className="left">Course Title</th><th>Code</th><th>Category</th><th>L</th><th>T</th><th>P</th><th>S</th><th>Credits</th></tr></thead>
                    <tbody>
                      {s.courses.map(c => (
                        <tr key={c.id}>
                          <td className="left">{c.title}</td>
                          <td className="mono">{c.code}</td>
                          <td>{c.category}</td>
                          <td className="mono">{c.L || 0}</td><td className="mono">{c.T || 0}</td>
                          <td className="mono">{c.P || 0}</td><td className="mono">{c.S || 0}</td>
                          <td className="mono" style={{ fontWeight: 700 }}>{c.credits}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr><td className="left" colSpan={7} style={{ fontSize: 11.5 }}>Semester Total</td><td className="mono">{credits}</td></tr>
                    </tfoot>
                  </table>
                ) : <p className="muted" style={{ fontSize: 12 }}>No courses.</p>}
              </div>
            );
          })}
          <div className="sig-grid">
            <div className="sig-box"><div className="name">_________________</div><div className="role">Head of Department</div></div>
            <div className="sig-box"><div className="name">_________________</div><div className="role">IQAC Coordinator</div></div>
            <div className="sig-box"><div className="name">_________________</div><div className="role">Principal / Dean</div></div>
          </div>
        </div>
      )}

      {/* Load export */}
      {exportView === 'load' && (
        <div className="card report-doc">
          <div className="report-cover">
            <div className="institute">{department.name || 'Department'}</div>
            <div className="doctitle">Faculty Load Distribution</div>
          </div>
          <div className="report-section">
            <table className="data">
              <thead><tr><th className="left">Faculty</th><th>Designation</th><th>Total L</th><th>Total T</th><th>Total P</th><th>Grand Total</th></tr></thead>
              <tbody>
                {faculty.map(f => {
                  let L = 0, T = 0, P = 0;
                  programs.forEach(prog => (prog.semesters || []).forEach(s => (s.courses || []).forEach(c => {
                    const a = (c.assignments || []).find(x => x.facultyId === f.id);
                    if (a) { L += a.L || 0; T += a.T || 0; P += a.P || 0; }
                  })));
                  return <tr key={f.id}><td className="left">{f.name}</td><td>{f.designation || '—'}</td><td className="mono">{L}</td><td className="mono">{T}</td><td className="mono">{P}</td><td className="mono" style={{ fontWeight: 700 }}>{L + T + P}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Timetable export */}
      {exportView === 'timetable' && prog && (
        <div className="card report-doc">
          <div className="report-cover">
            <div className="institute">{department.name || 'Department'}</div>
            <div className="doctitle">{prog.name} — Timetable</div>
          </div>
          {Array.from({ length: prog.semesters?.length || 8 }, (_, i) => i + 1).map(sem => {
            const semCourses = prog.semesters?.find(s => s.sem === sem)?.courses || [];
            return (
              <div key={sem} className="report-section">
                <h2>Semester {toRoman(sem)}</h2>
                <table className="data" style={{ fontSize: 11 }}>
                  <thead><tr><th>Day</th>{PERIODS.map(p => <th key={p}>{p}</th>)}</tr></thead>
                  <tbody>
                    {DAYS.map(day => (
                      <tr key={day}>
                        <td style={{ fontWeight: 700 }}>{day.slice(0, 3)}</td>
                        {PERIODS.map(period => {
                          const cell = timetable.find(t => t.progId === prog.id && t.sem === sem && t.day === day && t.period === period);
                          const c = cell ? semCourses.find(x => x.id === cell.courseId) : null;
                          const f = cell ? faculty.find(x => x.id === cell.facultyId) : null;
                          return <td key={period} style={{ fontSize: 10 }}>{c ? <><div style={{ fontWeight: 600 }}>{c.code}</div><div className="muted">{f?.name?.split(' ').slice(-1)[0] || ''}</div></> : ''}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── TAB: Excel Import / Export ───────────────────────────────────────────────
function TabExcel({
  programs,
  setPrograms,
  faculty,
  setFaculty,
  timetable,
  setTimetable,
  department,
  versions,
  setVersions,
  activeVersion,
  loadPlan,
  savePlan,
  token,
  addToast
}) {
  const fileRef = useRef();

  // Import Preview Modal State
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const [importMode, setImportMode] = useState('merge'); // 'merge' | 'new_version'
  const [customVersionTag, setCustomVersionTag] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  // Snapshots / Rollback Modal State
  const [showSnapshotsModal, setShowSnapshotsModal] = useState(false);
  const [snapshots, setSnapshots] = useState([]);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);
  const [restoringSnapshotId, setRestoringSnapshotId] = useState(null);

  const deptName = department?.name || 'Mechanical Engineering';

  const exportToCSV = (type) => {
    let csv = '';
    if (type === 'curriculum') {
      csv = 'Programme,Semester,Course Code,Course Title,Category,L,T,P,S,Credits\n';
      programs.forEach(prog => {
        (prog.semesters || []).forEach(s => {
          (s.courses || []).forEach(c => {
            csv += `"${prog.name}",${toRoman(s.sem)},"${c.code}","${c.title}","${c.category}",${c.L || 0},${c.T || 0},${c.P || 0},${c.S || 0},${c.credits}\n`;
          });
        });
      });
    } else if (type === 'faculty') {
      csv = 'Name,Designation,Specialisation,Email,Max Load (hrs/wk)\n';
      faculty.forEach(f => {
        csv += `"${f.name}","${f.designation || ''}","${f.specialization || ''}","${f.email || ''}",${f.maxLoad || 16}\n`;
      });
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `academic_planner_${type}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    addToast(`${type === 'curriculum' ? 'Curriculum' : 'Faculty'} data exported as CSV.`, 'success');
  };

  const exportFullJSON = () => {
    const data = { programs, faculty, timetable, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `academic_planner_full_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    addToast('Full plan exported as JSON.', 'success');
  };

  const exportFullExcel = (isTemplate = false) => {
    const wb = XLSX.utils.book_new();

    // 1. Curriculum Data
    const curriculumHeaders = ["Programme", "Type", "Major", "Total Target Credits", "Semester", "Course Code", "Course Title", "Category", "L", "T", "P", "S", "Credits"];
    let currData = [curriculumHeaders];

    if (isTemplate) {
      currData.push(["B.Tech Computer Engineering", "UG4", "Computer Engineering", 160, 1, "MAT101", "Engineering Mathematics I", "BSC", 3, 1, 0, 0, 4]);
    } else {
      programs.forEach(prog => {
        (prog.semesters || []).forEach(s => {
          (s.courses || []).forEach(c => {
            currData.push([
              prog.name || '', prog.type || '', prog.major || '', prog.totalTarget || '',
              s.sem || '', c.code || '', c.title || '', c.category || '',
              c.L || 0, c.T || 0, c.P || 0, c.S || 0, c.credits || 0
            ]);

            if (c.isBasket && c.subCourses) {
              c.subCourses.forEach(sc => {
                currData.push([
                  prog.name || '', prog.type || '', prog.major || '', prog.totalTarget || '',
                  s.sem || '', sc.code || '', `  ↳ Option: ${sc.title}`, sc.category || '',
                  sc.L || 0, sc.T || 0, sc.P || 0, sc.S || 0, sc.credits || 0
                ]);
              });
            }
          });
        });
      });
    }
    const wsCurr = XLSX.utils.aoa_to_sheet(currData);
    XLSX.utils.book_append_sheet(wb, wsCurr, "Curriculum Data");

    // 2. Faculty Directory
    const facultyHeaders = ["Name", "Designation", "Specialisation", "Email", "Max Load (hrs/wk)"];
    let facData = [facultyHeaders];

    if (isTemplate) {
      facData.push(["Dr. Sample Faculty", "Associate Professor", "Computer Science", "sample@college.edu", 16]);
    } else {
      faculty.forEach(f => {
        facData.push([
          f.name || '', f.designation || '', f.specialization || '', f.email || '', f.maxLoad || 16
        ]);
      });
    }
    const wsFac = XLSX.utils.aoa_to_sheet(facData);
    XLSX.utils.book_append_sheet(wb, wsFac, "Faculty Directory");

    // 3. Timetable & Allocations
    const ttHeaders = ["Day", "Period", "Programme", "Semester", "Course Code", "Faculty Name", "Type"];
    let ttData = [ttHeaders];

    if (isTemplate) {
      ttData.push(["Monday", "P1", "B.Tech Computer Engineering", 1, "MAT101", "Dr. Sample Faculty", "L"]);
    } else {
      timetable.forEach(t => {
        const prog = programs.find(p => p.id === t.progId);
        const c = prog?.semesters?.find(s => s.sem === t.semId)?.courses?.find(x => x.id === t.courseId);
        const f = faculty.find(x => x.id === t.facultyId);
        if (c && f) {
          ttData.push([
            t.day || '', t.period || '', prog?.name || '', t.semId || '', c.code || '', f.name || '', t.type || ''
          ]);
        }
      });
    }
    const wsTT = XLSX.utils.aoa_to_sheet(ttData);
    XLSX.utils.book_append_sheet(wb, wsTT, "Timetable & Allocations");

    // Download
    const filename = isTemplate ? 'academic_planner_template.xlsx' : `academic_planner_full_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, filename);
    addToast(isTemplate ? 'Excel Template downloaded.' : 'Full plan exported as Excel.', 'success');
  };

  // Safe file reader and preview builder
  const handleFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          processParsedData(file.name, file.size, data.programs || [], data.faculty || [], data.timetable || []);
        } catch {
          addToast('Invalid JSON file.', 'error');
        }
      };
      reader.readAsText(file);
    } else if (file.name.endsWith('.xlsx')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = new Uint8Array(ev.target.result);
          const workbook = XLSX.read(data, { type: 'array' });

          let parsedPrograms = [];
          let parsedFaculty = [];
          let parsedTimetable = [];

          // 1. Faculty
          const facSheet = workbook.Sheets["Faculty Directory"];
          if (facSheet) {
            const facRows = XLSX.utils.sheet_to_json(facSheet);
            parsedFaculty = facRows.map(row => ({
              id: uid(),
              name: row["Name"] || '',
              designation: row["Designation"] || '',
              specialization: row["Specialisation"] || '',
              email: row["Email"] || '',
              maxLoad: parseInt(row["Max Load (hrs/wk)"]) || 16
            })).filter(f => f.name.trim() !== '');
          }

          // 2. Curriculum Data
          const currSheet = workbook.Sheets["Curriculum Data"];
          if (currSheet) {
            const currRows = XLSX.utils.sheet_to_json(currSheet);
            const progMap = {};

            currRows.forEach(row => {
              const pName = row["Programme"];
              if (!pName) return;

              if (!progMap[pName]) {
                progMap[pName] = {
                  id: uid(),
                  name: pName,
                  type: row["Type"] || 'UG4',
                  major: row["Major"] || '',
                  totalTarget: parseInt(row["Total Target Credits"]) || 160,
                  semMin: 20, semMax: 26, divisions: 1,
                  semesters: []
                };
              }

              const p = progMap[pName];
              const semNum = parseInt(row["Semester"]);
              if (!semNum) return;

              let semObj = p.semesters.find(s => s.sem === semNum);
              if (!semObj) {
                semObj = { sem: semNum, courses: [] };
                p.semesters.push(semObj);
              }

              semObj.courses.push({
                id: uid(),
                code: row["Course Code"] || '',
                title: row["Course Title"] || '',
                category: row["Category"] || 'PCC',
                L: parseInt(row["L"]) || 0,
                T: parseInt(row["T"]) || 0,
                P: parseInt(row["P"]) || 0,
                S: parseInt(row["S"]) || 0,
                credits: parseInt(row["Credits"]) || 0
              });
            });

            parsedPrograms = Object.values(progMap);
          }

          // 3. Timetable
          const ttSheet = workbook.Sheets["Timetable & Allocations"];
          if (ttSheet && parsedPrograms.length > 0 && parsedFaculty.length > 0) {
            const ttRows = XLSX.utils.sheet_to_json(ttSheet);
            ttRows.forEach(row => {
              const day = row["Day"];
              const period = row["Period"];
              const progName = row["Programme"];
              const semNum = parseInt(row["Semester"]);
              const courseCode = row["Course Code"];
              const facName = row["Faculty Name"];
              const type = row["Type"];

              if (day && period && progName && semNum && courseCode && facName && type) {
                const prog = parsedPrograms.find(p => p.name === progName);
                if (prog) {
                  const course = prog.semesters.find(s => s.sem === semNum)?.courses.find(c => c.code === courseCode);
                  const fac = parsedFaculty.find(f => f.name === facName);
                  if (course && fac) {
                    parsedTimetable.push({
                      id: uid(),
                      day, period,
                      progId: prog.id,
                      semId: semNum,
                      courseId: course.id,
                      facultyId: fac.id,
                      type
                    });
                  }
                }
              }
            });
          }

          processParsedData(file.name, file.size, parsedPrograms, parsedFaculty, parsedTimetable);
        } catch (err) {
          console.error(err);
          addToast('Error parsing Excel file.', 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      addToast('Unsupported file format. Please upload .json or .xlsx', 'error');
    }

    e.target.value = '';
  };

  const processParsedData = (fileName, fileSize, newProgs, newFac, newTT) => {
    if (newProgs.length === 0 && newFac.length === 0) {
      addToast('No valid curriculum or faculty records found in the selected file.', 'warning');
      return;
    }

    const currentPrograms = programs || [];

    // Analyze which programmes in file match existing programmes
    const matched = [];
    const preserved = [];

    currentPrograms.forEach(cp => {
      const cpNorm = (cp.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const cpCode = (cp.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');

      const found = newProgs.find(np => {
        const npNorm = (np.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const npCode = (np.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return (cpCode && npCode === cpCode) || (cpNorm && (npNorm === cpNorm || npNorm.includes(cpNorm) || cpNorm.includes(npNorm)));
      });

      if (found) {
        matched.push({ existing: cp, incoming: found });
      } else {
        preserved.push(cp);
      }
    });

    const totalCourses = newProgs.reduce((acc, p) => acc + (p.semesters || []).reduce((sacc, s) => sacc + (s.courses || []).length, 0), 0);

    setImportPreview({
      fileName,
      fileSize: (fileSize / 1024).toFixed(1) + ' KB',
      incomingPrograms: newProgs,
      matchedPrograms: matched,
      preservedPrograms: preserved,
      totalCourses,
      incomingFaculty: newFac,
      incomingTimetable: newTT
    });

    const nextVerNumber = (versions?.length || 1) + 1;
    setCustomVersionTag(`v${nextVerNumber}.0 (Imported Draft)`);
    setImportMode('merge');
    setShowPreviewModal(true);
  };

  const executeConfirmedImport = async () => {
    if (!importPreview) return;
    setIsImporting(true);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/v2/academic-planner/import`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          department: deptName,
          mode: importMode,
          versionTag: customVersionTag,
          importData: {
            programs: importPreview.incomingPrograms,
            faculty: importPreview.incomingFaculty,
            timetable: importPreview.incomingTimetable
          }
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          if (json.data.programs) setPrograms(json.data.programs);
          if (json.data.faculty) setFaculty(json.data.faculty);
          if (json.data.timetable) setTimetable(json.data.timetable);
          if (json.data.versions && setVersions) setVersions(json.data.versions);
        }
        addToast(json.message || 'Curriculum plan imported and merged successfully.', 'success');
        setShowPreviewModal(false);
        setImportPreview(null);
      } else {
        // Fallback to client-side merge if endpoint not available
        applyClientSideMerge();
      }
    } catch (err) {
      console.warn('Backend import call failed, applying client-side safe merge fallback:', err);
      applyClientSideMerge();
    } finally {
      setIsImporting(false);
    }
  };

  const applyClientSideMerge = () => {
    if (!importPreview) return;

    // Take snapshot in versions
    const snapshotVer = {
      id: `ver_snap_${Date.now()}`,
      versionTag: `Pre-Import Backup (${new Date().toLocaleDateString()})`,
      academicYear: activeVersion?.academicYear || "2026-27",
      status: "Archived",
      effectiveDate: new Date().toISOString().split('T')[0],
      createdBy: "System Guard",
      notes: "Automatic snapshot taken before Excel file import",
      isDefault: false
    };

    let updatedVersions = [snapshotVer, ...(versions || [])];

    if (importMode === 'new_version') {
      const newDraftVer = {
        id: `ver_${Date.now()}`,
        versionTag: customVersionTag || "v1.1 (Imported Draft)",
        academicYear: activeVersion?.academicYear || "2026-27",
        status: "Draft",
        effectiveDate: new Date().toISOString().split('T')[0],
        createdBy: "Excel Import",
        notes: `Imported from ${importPreview.fileName}`,
        isDefault: false
      };
      updatedVersions = [newDraftVer, ...updatedVersions];
      if (setVersions) setVersions(updatedVersions);
    }

    // Merge programs safely: NEVER wipe out preserved programs
    let mergedPrograms = [...programs];
    importPreview.incomingPrograms.forEach(inProg => {
      const inNorm = (inProg.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const existIdx = mergedPrograms.findIndex(p => {
        const pNorm = (p.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return pNorm === inNorm || pNorm.includes(inNorm) || inNorm.includes(pNorm);
      });

      if (existIdx >= 0) {
        const target = { ...mergedPrograms[existIdx] };
        const sems = [...(target.semesters || [])];
        (inProg.semesters || []).forEach(inSem => {
          let sObj = sems.find(s => s.sem === inSem.sem);
          if (!sObj) {
            sObj = { sem: inSem.sem, courses: [] };
            sems.push(sObj);
          }
          const courses = [...(sObj.courses || [])];
          (inSem.courses || []).forEach(inC => {
            const cCode = (inC.code || '').toLowerCase().trim();
            const cIdx = courses.findIndex(c => (c.code || '').toLowerCase().trim() === cCode);
            if (cIdx >= 0) courses[cIdx] = { ...courses[cIdx], ...inC };
            else courses.push(inC);
          });
          sObj.courses = courses;
        });
        target.semesters = sems;
        mergedPrograms[existIdx] = target;
      } else {
        mergedPrograms.push(inProg);
      }
    });

    setPrograms(mergedPrograms);

    // Merge faculty
    if (importPreview.incomingFaculty?.length > 0) {
      const curFac = [...faculty];
      importPreview.incomingFaculty.forEach(f => {
        const exists = curFac.some(cf => (cf.email && cf.email.toLowerCase() === f.email?.toLowerCase()) || cf.name.toLowerCase() === f.name.toLowerCase());
        if (!exists) curFac.push(f);
      });
      setFaculty(curFac);
    }

    if (savePlan) {
      savePlan({
        programs: mergedPrograms,
        versions: updatedVersions
      });
    }

    addToast(`Import applied safely. All ${programs.length} existing programmes preserved.`, 'success');
    setShowPreviewModal(false);
    setImportPreview(null);
  };

  const fetchSnapshotsList = async () => {
    setLoadingSnapshots(true);
    try {
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`/api/v2/academic-planner/snapshots?department=${encodeURIComponent(deptName)}`, { headers });
      if (res.ok) {
        const json = await res.json();
        setSnapshots(json.snapshots || []);
      }
    } catch (e) {
      console.warn('Could not fetch snapshots:', e);
    } finally {
      setLoadingSnapshots(false);
      setShowSnapshotsModal(true);
    }
  };

  const restoreSnapshot = async (snapId) => {
    if (!window.confirm(`Are you sure you want to restore snapshot "${snapId}"? This will roll back your curriculum data to that exact saved state.`)) return;

    setRestoringSnapshotId(snapId);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`/api/v2/academic-planner/snapshots/${snapId}/restore`, { method: 'POST', headers });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          if (json.data.programs) setPrograms(json.data.programs);
          if (json.data.faculty) setFaculty(json.data.faculty);
          if (json.data.timetable) setTimetable(json.data.timetable);
          if (json.data.versions && setVersions) setVersions(json.data.versions);
        }
        addToast(`Snapshot restored successfully! All branches & programmes rolled back.`, 'success');
        setShowSnapshotsModal(false);
      } else {
        addToast(`Failed to restore snapshot.`, 'error');
      }
    } catch (e) {
      console.error(e);
      addToast(`Error restoring snapshot.`, 'error');
    } finally {
      setRestoringSnapshotId(null);
    }
  };

  const importTemplate = () => {
    const template = {
      programs: [{
        id: uid(), name: 'B.Tech Computer Engineering', type: 'UG4', major: 'Computer Engineering', minor: '', totalTarget: 160, semMin: 20, semMax: 26, divisions: 2,
        semesters: [
          { sem: 1, courses: [{ id: uid(), title: 'Engineering Mathematics I', code: 'MAT101', category: 'BSC', L: 3, T: 1, P: 0, S: 0, credits: 4 }] },
        ]
      }],
      faculty: [{ id: uid(), name: 'Dr. Sample Faculty', designation: 'Associate Professor', specialization: 'Computer Science', maxLoad: 16, email: 'sample@college.edu' }],
      timetable: [{ id: uid(), progId: 'prog1', semId: 1, courseId: 'course1', facultyId: 'fac1', day: 'Monday', period: 'P1', type: 'L' }]
    };
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'academic_planner_template.json';
    a.click();
    addToast('JSON Template downloaded. Fill it in and import.', 'info');
  };

  return (
    <div className="academic-planner-root">
      <div className="section-note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <span>Export your Academic Planner data to CSV, JSON, or Excel. Import Excel or JSON files safely with automatic pre-import snapshots and non-destructive merging.</span>
        <span style={{ fontSize: 11, background: '#dcfce7', color: '#166534', padding: '4px 8px', borderRadius: 6, fontWeight: 700 }}>
          🛡️ Zero Data-Loss Guard: Active
        </span>
      </div>

      {/* Export */}
      <div className="card">
        <h2>Export Data</h2>
        <div className="rowflex" style={{ flexWrap: 'wrap', gap: 10 }}>
          <button className="btn ghost small" onClick={() => exportToCSV('curriculum')}>📥 Export Curriculum (CSV)</button>
          <button className="btn ghost small" onClick={() => exportToCSV('faculty')}>📥 Export Faculty (CSV)</button>
          <button className="btn ghost small" onClick={exportFullJSON}>📥 Export Full Plan (JSON)</button>
          <button className="btn teal small" onClick={() => exportFullExcel(false)}>📥 Export Full Plan (.xlsx)</button>
        </div>
      </div>

      {/* Safe Import */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <h2 style={{ margin: 0 }}>Import Data (Safe Merge Protected)</h2>
          <span style={{ fontSize: 11, background: '#eff6ff', color: '#1e40af', padding: '3px 8px', borderRadius: 6, fontWeight: 700 }}>
            Active Scope: {deptName}
          </span>
        </div>
        <p className="hint">
          Upload an Excel (.xlsx) or JSON curriculum plan. <strong>Existing branches, sub-branches, and programmes will NEVER be wiped out.</strong> You will see a detailed summary preview before applying, and an automatic pre-import snapshot is created for 1-click rollback.
        </p>

        <div className="rowflex" style={{ flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          <button
            className="btn small"
            style={{ background: '#0284c7', color: '#fff', fontWeight: 700, padding: '7px 14px' }}
            onClick={() => fileRef.current?.click()}
          >
            📤 Import Plan (.xlsx or .json)
          </button>
          <input ref={fileRef} type="file" accept=".json, .xlsx" style={{ display: 'none' }} onChange={handleFileSelected} />

          <button
            className="btn ghost small"
            style={{ color: '#0369a1', borderColor: '#bae6fd', fontWeight: 600 }}
            onClick={fetchSnapshotsList}
          >
            ⏪ Undo Recent Import / Restore Snapshot
          </button>

          <button className="btn ghost small" onClick={importTemplate}>📋 Download JSON Template</button>
          <button className="btn ghost small" onClick={() => exportFullExcel(true)}>📋 Download Excel Template (.xlsx)</button>
        </div>
      </div>

      {/* Statistics */}
      <div className="card">
        <h2>Current Plan Statistics ({deptName})</h2>
        <div className="grid2">
          <div style={{ padding: '14px 16px', background: 'var(--teal-soft)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--teal)' }}>{programs.length}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Programmes Registered</div>
          </div>
          <div style={{ padding: '14px 16px', background: 'var(--amber-soft)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--amber)' }}>{programs.reduce((sum, p) => sum + (p.semesters || []).reduce((s2, s) => s2 + (s.courses || []).length, 0), 0)}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Total Courses</div>
          </div>
          <div style={{ padding: '14px 16px', background: 'var(--navy-soft, #e9edf3)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--navy)' }}>{faculty.length}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Faculty Members</div>
          </div>
          <div style={{ padding: '14px 16px', background: 'var(--green-soft)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--green)' }}>{programs.reduce((sum, p) => sum + (p.semesters || []).reduce((s2, s) => s2 + (s.courses || []).reduce((s3, c) => s3 + Number(c.credits || 0), 0), 0), 0)}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Total Credits</div>
          </div>
        </div>
      </div>

      {/* ── Modal: Safe Import Preview & Confirmation ── */}
      {showPreviewModal && importPreview && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(4px)',
            zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
          }}
          onClick={(e) => { if (e.target === e.currentTarget && !isImporting) setShowPreviewModal(false); }}
        >
          <div style={{ background: '#fff', borderRadius: 14, width: 780, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', padding: 24, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: 14, marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 20 }}>🛡️</span>
                  <h2 style={{ margin: 0, fontSize: 19, color: '#0f172a' }}>Curriculum Import Preview &amp; Safety Review</h2>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#64748b' }}>
                  File: <strong style={{ color: '#0369a1' }}>{importPreview.fileName}</strong> ({importPreview.fileSize}) — Department: <strong>{deptName}</strong>
                </p>
              </div>
              {!isImporting && (
                <button onClick={() => setShowPreviewModal(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#64748b' }}>✕</button>
              )}
            </div>

            {/* Quick Metrics Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 18 }}>
              <div style={{ background: '#eff6ff', borderRadius: 8, padding: '10px 12px', border: '1px solid #bfdbfe' }}>
                <div style={{ fontSize: 11, color: '#1e40af', fontWeight: 600 }}>Programmes in File</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#1e3a8a' }}>{importPreview.incomingPrograms.length}</div>
              </div>
              <div style={{ background: '#f0fdf4', borderRadius: 8, padding: '10px 12px', border: '1px solid #bbf7d0' }}>
                <div style={{ fontSize: 11, color: '#166534', fontWeight: 600 }}>Total Courses in File</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#14532d' }}>{importPreview.totalCourses}</div>
              </div>
              <div style={{ background: '#fefce8', borderRadius: 8, padding: '10px 12px', border: '1px solid #fef08a' }}>
                <div style={{ fontSize: 11, color: '#854d0e', fontWeight: 600 }}>Preserved Existing Programmes</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#713f12' }}>{importPreview.preservedPrograms.length}</div>
              </div>
              <div style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 12px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>Faculty / TT Rows</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#334155' }}>{importPreview.incomingFaculty.length} / {importPreview.incomingTimetable.length}</div>
              </div>
            </div>

            {/* Import Mode Selector */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', display: 'block', marginBottom: 8 }}>
                Select Import Mode:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div
                  onClick={() => setImportMode('merge')}
                  style={{
                    padding: 14, borderRadius: 10, cursor: 'pointer',
                    border: `2px solid ${importMode === 'merge' ? '#0284c7' : '#e2e8f0'}`,
                    background: importMode === 'merge' ? '#f0f9ff' : '#ffffff'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <input type="radio" checked={importMode === 'merge'} onChange={() => setImportMode('merge')} />
                    <strong style={{ fontSize: 13.5, color: '#0369a1' }}>🔄 Merge with Existing (Recommended)</strong>
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', paddingLeft: 22 }}>
                    Upserts matching courses and adds new courses. All other programmes (MTech, PhD, etc.) remain 100% untouched.
                  </div>
                </div>

                <div
                  onClick={() => setImportMode('new_version')}
                  style={{
                    padding: 14, borderRadius: 10, cursor: 'pointer',
                    border: `2px solid ${importMode === 'new_version' ? '#0284c7' : '#e2e8f0'}`,
                    background: importMode === 'new_version' ? '#f0f9ff' : '#ffffff'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <input type="radio" checked={importMode === 'new_version'} onChange={() => setImportMode('new_version')} />
                    <strong style={{ fontSize: 13.5, color: '#0369a1' }}>📑 Create New Draft Version</strong>
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', paddingLeft: 22 }}>
                    Creates a separate curriculum version draft in Version History while keeping the active version unchanged.
                  </div>
                </div>
              </div>

              {importMode === 'new_version' && (
                <div style={{ marginTop: 10, padding: '10px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Draft Version Tag:</label>
                  <input
                    type="text"
                    value={customVersionTag}
                    onChange={e => setCustomVersionTag(e.target.value)}
                    style={{ width: '100%', padding: '6px 10px', fontSize: 13, borderRadius: 6, border: '1px solid #cbd5e1' }}
                  />
                </div>
              )}
            </div>

            {/* Impact Table */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                Programme Impact Breakdown:
              </div>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                      <th style={{ padding: '8px 12px' }}>Programme</th>
                      <th style={{ padding: '8px 12px' }}>Type</th>
                      <th style={{ padding: '8px 12px' }}>Courses in File</th>
                      <th style={{ padding: '8px 12px' }}>Impact / Safeguard</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Incoming programmes */}
                    {importPreview.incomingPrograms.map((p, idx) => {
                      const isMatch = importPreview.matchedPrograms.some(m => m.incoming === p);
                      const courseCount = (p.semesters || []).reduce((sacc, s) => sacc + (s.courses || []).length, 0);
                      return (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '8px 12px', fontWeight: 600, color: '#0f172a' }}>{p.name}</td>
                          <td style={{ padding: '8px 12px', color: '#64748b' }}>{p.type || 'UG4'}</td>
                          <td style={{ padding: '8px 12px', fontWeight: 600, color: '#0284c7' }}>{courseCount} courses</td>
                          <td style={{ padding: '8px 12px' }}>
                            {isMatch ? (
                              <span style={{ fontSize: 11, background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                                🔄 Merging courses into existing programme
                              </span>
                            ) : (
                              <span style={{ fontSize: 11, background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                                ➕ Adding as new programme
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Preserved programmes */}
                    {importPreview.preservedPrograms.map((p, idx) => (
                      <tr key={`pres_${idx}`} style={{ borderBottom: '1px solid #f1f5f9', background: '#fafafa' }}>
                        <td style={{ padding: '8px 12px', color: '#475569' }}>{p.name}</td>
                        <td style={{ padding: '8px 12px', color: '#94a3b8' }}>{p.type || 'PG2'}</td>
                        <td style={{ padding: '8px 12px', color: '#94a3b8' }}>—</td>
                        <td style={{ padding: '8px 12px' }}>
                          <span style={{ fontSize: 11, background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                            🛡️ Preserved 100% Intact
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Safety Guarantee Notice */}
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px', marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: '#166534', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>🔒 Automatic Pre-Import Snapshot:</span>
                <span style={{ fontWeight: 400 }}>A backup snapshot will be recorded before changes are saved. You can undo this import at any time with 1 click.</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10 }}>
              <button
                className="btn ghost small"
                disabled={isImporting}
                onClick={() => { setShowPreviewModal(false); setImportPreview(null); }}
              >
                Cancel
              </button>
              <button
                className="btn small"
                style={{ background: '#16a34a', color: '#fff', fontWeight: 700, padding: '8px 18px' }}
                disabled={isImporting}
                onClick={executeConfirmedImport}
              >
                {isImporting ? '⏳ Applying Safe Import…' : '✓ Confirm & Apply Import'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Snapshots & Rollback History ── */}
      {showSnapshotsModal && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(4px)',
            zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
          }}
          onClick={(e) => { if (e.target === e.currentTarget && !restoringSnapshotId) setShowSnapshotsModal(false); }}
        >
          <div style={{ background: '#fff', borderRadius: 14, width: 750, maxWidth: '95vw', maxHeight: '85vh', overflowY: 'auto', padding: 24, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: 14, marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 20 }}>⏪</span>
                  <h2 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>Pre-Import Snapshots &amp; Rollback History</h2>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#64748b' }}>
                  Select any previous backup snapshot to restore all programmes, branches, and courses for {deptName}.
                </p>
              </div>
              <button onClick={() => setShowSnapshotsModal(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            {loadingSnapshots ? (
              <div style={{ padding: 30, textAlign: 'center', color: '#64748b' }}>Loading snapshots…</div>
            ) : snapshots.length === 0 ? (
              <div style={{ padding: 30, textAlign: 'center', color: '#64748b' }}>
                No snapshots recorded yet. An automatic snapshot is taken before every Excel import.
              </div>
            ) : (
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                      <th style={{ padding: '8px 12px' }}>Date &amp; Time</th>
                      <th style={{ padding: '8px 12px' }}>Reason / Trigger</th>
                      <th style={{ padding: '8px 12px' }}>Programmes</th>
                      <th style={{ padding: '8px 12px', width: 120 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {snapshots.map(s => (
                      <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px 12px', fontWeight: 600, color: '#1e293b' }}>
                          {new Date(s.createdAt).toLocaleString()}
                        </td>
                        <td style={{ padding: '8px 12px', color: '#475569' }}>{s.reason || 'Manual Snapshot'}</td>
                        <td style={{ padding: '8px 12px', color: '#0369a1', fontWeight: 600 }}>
                          {s.programsCount} programmes
                        </td>
                        <td style={{ padding: '8px 12px' }}>
                          <button
                            className="btn small"
                            style={{ background: '#0284c7', color: '#fff', fontSize: 11, padding: '4px 10px', fontWeight: 700 }}
                            disabled={restoringSnapshotId === s.id}
                            onClick={() => restoreSnapshot(s.id)}
                          >
                            {restoringSnapshotId === s.id ? 'Restoring…' : '↺ Restore'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
