import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  { id: 'framework-ug', label: 'UG Credit Framework', icon: '📐' },
  { id: 'framework-pg', label: 'PG Credit Framework', icon: '📐' },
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
  const saveTimeoutRef = useRef(null);

  // ─── Planner State ──────────────────────────────────────────────────────
  const [department, setDepartment] = useState({ name: 'Mechanical Engineering' });
  const [programs, setPrograms] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [academicYears, setAcademicYears] = useState(globalAcademicYears || DEFAULT_ACADEMIC_YEARS);
  const [versions, setVersions] = useState(DEFAULT_VERSIONS);
  const [activeVersionId, setActiveVersionId] = useState('ver_rev2026');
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

  // Auto-population state
  const [populatingFromRegistry, setPopulatingFromRegistry] = useState(false);

  const API = `/api/v2/academic-planner`;
  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => {
    if (activeYearLabel && academicYears?.length) {
      const match = academicYears.find(y => normalizeYear(y.label) === normalizeYear(activeYearLabel));
      if (match && match.id !== activeYear) {
        setActiveYear(match.id);
      }
    }
  }, [activeYearLabel, academicYears]);

  // ─── Sync Faculty with Central Directory (/admin/faculty-directory) ──────
  const syncFacultyFromDirectory = useCallback(async (deptToSync, silent = false) => {
    const targetDept = deptToSync || department.name || 'Mechanical Engineering';
    try {
      setSyncingFaculty(true);
      const res = await fetch(`/api/v2/academic-planner/faculty?department=${encodeURIComponent(targetDept)}`, { headers });
      if (res.ok) {
        const fetched = await res.json();
        if (Array.isArray(fetched) && fetched.length > 0) {
          setFaculty(prev => {
            const existingMap = new Map((prev || []).map(f => [f.id || f.email, f]));
            return fetched.map(d => {
              const existing = existingMap.get(d.id) || existingMap.get(d.email);
              return {
                ...d,
                maxLoad: existing?.maxLoad !== undefined ? existing.maxLoad : (d.maxLoad || 16)
              };
            });
          });
          if (!silent) addToast(`Synchronized ${fetched.length} faculty members from central directory for ${targetDept}.`, 'success');
        }
      }
    } catch (e) {
      if (!silent) addToast('Error synchronizing faculty directory.', 'error');
    } finally {
      setSyncingFaculty(false);
    }
  }, [department.name, token]);

  // ─── Load from API ─────────────────────────────────────────────────────
  const loadPlan = useCallback(async (deptToLoad) => {
    try {
      setLoading(true);
      const queryDept = deptToLoad || department.name || 'Mechanical Engineering';
      const res = await fetch(`${API}?department=${encodeURIComponent(queryDept)}`, { headers });
      if (res.ok) {
        const data = await res.json();
        if (data.programs?.length) setPrograms(data.programs);
        if (data.faculty?.length) {
          setFaculty(data.faculty);
        } else {
          syncFacultyFromDirectory(queryDept, true);
        }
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
        if (data.department && data.department !== 'default') setDepartment({ name: data.department });
      }
    } catch (e) {
      console.error('Failed to load academic plan:', e);
    } finally {
      setLoading(false);
      initialLoadDone.current = true;
      setAutoSaveStatus('saved');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, syncFacultyFromDirectory]);

  useEffect(() => { loadPlan(); }, [loadPlan]);

  // ─── Auto-Populate from Department Sub-Branches Registry (/api/programs) ───
  const handleAutoPopulateFromRegistry = async (deptToUse) => {
    const targetDept = deptToUse || department.name || 'Mechanical Engineering';
    try {
      setPopulatingFromRegistry(true);
      const res = await fetch(`/api/programs?department=${encodeURIComponent(targetDept)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        const list = json?.data || json?.programs || (Array.isArray(json) ? json : []);
        if (list.length > 0) {
          const mapped = list.map(p => ({
            id: uid(),
            code: p.code || `PROG_${Date.now()}`,
            name: p.name,
            type: p.level === 'PG' ? 'PG2' : p.level === 'PHD' ? 'PhD' : p.level === 'DIPLOMA' ? 'UG3' : 'UG4',
            degree: p.degree || (p.level === 'PG' ? 'MTech' : 'BTech'),
            major: p.specialization || p.name,
            minor: '',
            totalTarget: p.level === 'PG' ? 80 : 160,
            semMin: p.level === 'PG' ? 18 : 20,
            semMax: p.level === 'PG' ? 24 : 26,
            divisions: (p.divisions && p.divisions.length) || 1,
            semesters: Array.from({ length: p.durationYears ? p.durationYears * 2 : (p.level === 'PG' ? 4 : 8) }, (_, i) => ({
              sem: i + 1,
              courses: []
            }))
          }));
          setPrograms(mapped);
          setDepartment({ name: targetDept });
          addToast(`⚡ Auto-populated ${mapped.length} programs for ${targetDept} from Department Sub-Branches registry!`, 'success');
          savePlan({ programs: mapped, department: targetDept });
        } else {
          addToast(`No registered sub-branches found for ${targetDept} in registry.`, 'info');
        }
      }
    } catch (e) {
      console.error(e);
      addToast('Error fetching programs from registry', 'error');
    } finally {
      setPopulatingFromRegistry(false);
    }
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

  // ─── Real-Time Auto-Save ───────────────────────────────────────────────
  const savePlan = useCallback(async (patch = {}, isAuto = false) => {
    try {
      setAutoSaveStatus('saving');
      const payload = {
        department: department.name || 'default',
        programs, faculty, timetable, academicYears, versions, framework, calendar,
        ...patch
      };
      const res = await fetch(API, { method: 'PUT', headers, body: JSON.stringify(payload) });
      if (res.ok) {
        setAutoSaveStatus('saved');
        setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        if (!isAuto) {
          addToast('Curriculum & Academic Plan saved successfully.', 'success');
        }
      } else {
        setAutoSaveStatus('error');
        if (!isAuto) addToast('Failed to save plan.', 'error');
      }
    } catch (e) {
      setAutoSaveStatus('error');
      if (!isAuto) addToast('Network error while saving.', 'error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [department, programs, faculty, timetable, academicYears, versions, framework, calendar, token]);

  // Debounced Auto-Save on state changes (500ms after user edits)
  useEffect(() => {
    if (!initialLoadDone.current || loading) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    setAutoSaveStatus('saving');
    saveTimeoutRef.current = setTimeout(() => {
      savePlan({}, true);
    }, 500);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [programs, faculty, timetable, versions, framework, calendar]);

  const activeVerObj = versions.find(v => v.id === activeVersionId) || versions[0] || { versionTag: "v1.0 (Revision 2026)", status: "Active" };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading Academic Planner &amp; Curriculum Builder…</div>;

  return (
    <div>
      {/* Page Header with Real-Time Auto-Save Indicator */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
            <h1 className="pagetitle" style={{ margin: 0, color: '#1e3a8a', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>🏛️ Master Curriculum &amp; Academic Planner</span>
            </h1>
            <span style={{ fontSize: 11.5, padding: '3px 9px', borderRadius: 16, background: '#ede9fe', color: '#6d28d9', fontWeight: 700, border: '1px solid #ddd6fe' }}>
              Curriculum Oversight
            </span>
            <span style={{ fontSize: 11.5, padding: '3px 10px', borderRadius: 16, background: '#ecfdf5', color: '#047857', fontWeight: 700, border: '1px solid #a7f3d0', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              ★ Active CAY: {activeYearLabel || '2026-27'}
            </span>
          </div>
          <p className="pagesub" style={{ marginBottom: 0, color: '#64748b', fontSize: 13.5 }}>
            Department-level autonomous curriculum design, AICTE/UGC credit frameworks, version control, and faculty workload management.
          </p>
        </div>

        {/* Live Auto-Save Status Indicator (Replaces manual Save button) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
          {autoSaveStatus === 'saving' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#1d4ed8', background: '#eff6ff', padding: '6px 14px', borderRadius: 20, fontWeight: 600, border: '1px solid #bfdbfe' }}>
              <span style={{ width: 10, height: 10, border: '2px solid #2563eb', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
              Saving…
            </span>
          )}
          {autoSaveStatus === 'saved' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#047857', background: '#ecfdf5', padding: '6px 14px', borderRadius: 20, fontWeight: 600, border: '1px solid #a7f3d0' }}>
              ✓ Auto-saved {lastSavedAt ? `(${lastSavedAt})` : ''}
            </span>
          )}
          {autoSaveStatus === 'error' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#b91c1c', background: '#fee2e2', padding: '6px 14px', borderRadius: 20, fontWeight: 600, border: '1px solid #fecaca' }}>
              ⚠ Auto-save error
            </span>
          )}
        </div>
      </div>

      {/* Global Context Bar: Department, Central Academic Year, Curriculum Version Control */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, alignItems: 'end' }}>
          
          {/* Department Selector */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Department Scope
            </label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select
                value={department.name || 'Mechanical Engineering'}
                onChange={(e) => {
                  const val = e.target.value;
                  setDepartment({ name: val });
                  loadPlan(val);
                  syncFacultyFromDirectory(val, false);
                }}
                style={{
                  height: 38, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1',
                  fontSize: 13, fontWeight: 600, color: '#0f172a', background: '#fff', flex: 1
                }}
              >
                {REGISTERED_DEPARTMENTS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <button
                onClick={() => handleAutoPopulateFromRegistry(department.name)}
                disabled={populatingFromRegistry}
                className="btn small"
                style={{ height: 38, background: '#2563eb', color: '#fff', fontSize: 11.5, padding: '0 12px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                title="Automatically pull registered programs & sub-branches for this department"
              >
                {populatingFromRegistry ? 'Syncing...' : '⚡ Auto-Populate'}
              </button>
            </div>
          </div>

          {/* Central Academic Year Dropdown */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Academic Year (Central Registry)
            </label>
            <select
              value={activeYear || academicYears[0]?.id}
              onChange={(e) => {
                const yId = e.target.value;
                setActiveYear(yId);
                const selectedObj = academicYears.find(y => y.id === yId);
                if (selectedObj) setGlobalActiveYear(selectedObj.label);
              }}
              style={{
                width: '100%', height: 38, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1',
                fontSize: 13, fontWeight: 600, color: '#0f172a', background: '#fff'
              }}
            >
              {academicYears.map(y => (
                <option key={y.id} value={y.id}>
                  {formatAcademicYearRelative(y.label, activeYearLabel)}
                </option>
              ))}
            </select>
          </div>

          {/* Curriculum Version Control System */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Curriculum Version &amp; Status
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <select
                value={activeVersionId}
                onChange={(e) => setActiveVersionId(e.target.value)}
                style={{
                  height: 38, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1',
                  fontSize: 13, fontWeight: 600, color: '#1d4ed8', background: '#eff6ff', flex: 1, minWidth: 150
                }}
              >
                {versions.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.versionTag} {v.status === 'Active' ? '★ (Active)' : `[${v.status}]`}
                  </option>
                ))}
              </select>

              <span
                style={{
                  fontSize: 11, padding: '4px 9px', borderRadius: 16, fontWeight: 700,
                  background: activeVerObj.status === 'Active' ? '#ecfdf5' : '#f1f5f9',
                  color: activeVerObj.status === 'Active' ? '#047857' : '#475569',
                  border: `1px solid ${activeVerObj.status === 'Active' ? '#a7f3d0' : '#e2e8f0'}`
                }}
              >
                {activeVerObj.status || 'Active'}
              </span>

              {activeVerObj.status !== 'Active' && (
                <button
                  onClick={() => handleActivateVersion(activeVersionId)}
                  className="btn small"
                  style={{ height: 38, background: '#16a34a', color: '#fff', fontSize: 11.5, padding: '0 10px' }}
                >
                  Set Active
                </button>
              )}

              <button
                onClick={() => {
                  setNewVersionYear(academicYears.find(y => y.id === activeYear)?.label || '2026-27');
                  setShowVersionModal(true);
                }}
                className="btn small"
                style={{ height: 38, background: '#2563eb', color: '#fff', fontSize: 11.5, padding: '0 12px', fontWeight: 600 }}
              >
                + New Version
              </button>

              <button
                onClick={() => setShowHistoryModal(true)}
                className="btn ghost small"
                style={{ height: 38, padding: '0 10px', fontSize: 11.5 }}
              >
                📜 History
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Module Navigation Tabs (Platform Pill Style) */}
      <div className="examtabs" style={{ marginBottom: 24 }}>
        {TABS.map(t => (
          <button
            key={t.id}
            className={activeTab === t.id ? 'active' : ''}
            onClick={() => setActiveTab(t.id)}
            style={{
              fontSize: 12.5,
              padding: '8px 14px',
              fontWeight: activeTab === t.id ? 700 : 600,
              borderRadius: 8,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <span>{t.icon}</span>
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
          academicYears={academicYears}
          activeYear={activeYear}
          activeVersion={activeVerObj}
          addToast={addToast}
          confirmAction={confirmAction}
          token={token}
        />
      )}
      {activeTab === 'validation' && <TabValidation programs={programs} framework={framework} activeYear={activeYear} academicYears={academicYears} />}
      {activeTab === 'framework-ug' && <TabFramework type="ug" framework={framework} setFramework={setFramework} />}
      {activeTab === 'framework-pg' && <TabFramework type="pg" framework={framework} setFramework={setFramework} />}
      {activeTab === 'grading' && <TabGrading framework={framework} setFramework={setFramework} />}
      {activeTab === 'faculty' && (
        <TabFaculty
          faculty={faculty}
          setFaculty={setFaculty}
          department={department}
          programs={programs}
          setActiveTab={setActiveTab}
          syncFacultyFromDirectory={syncFacultyFromDirectory}
          syncingFaculty={syncingFaculty}
          addToast={addToast}
          confirmAction={confirmAction}
        />
      )}
      {activeTab === 'load-dist' && <TabLoadDist programs={programs} setPrograms={setPrograms} faculty={faculty} academicYears={academicYears} activeYear={activeYear} addToast={addToast} />}
      {activeTab === 'load-summary' && <TabLoadSummary programs={programs} faculty={faculty} activeYear={activeYear} academicYears={academicYears} />}
      {activeTab === 'timetable' && <TabTimetable timetable={timetable} setTimetable={setTimetable} programs={programs} faculty={faculty} addToast={addToast} confirmAction={confirmAction} />}
      {activeTab === 'calendar' && <TabCalendar calendar={calendar} setCalendar={setCalendar} academicYears={academicYears} activeYear={activeYear} addToast={addToast} confirmAction={confirmAction} />}
      {activeTab === 'export' && <TabExport programs={programs} faculty={faculty} timetable={timetable} academicYears={academicYears} department={department} activeVersion={activeVerObj} />}
      {activeTab === 'excel' && <TabExcel programs={programs} setPrograms={setPrograms} faculty={faculty} setFaculty={setFaculty} timetable={timetable} setTimetable={setTimetable} addToast={addToast} />}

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

  const handleDelete = async (id) => {
    if (!(await confirmAction('Delete this programme and all its curriculum data?'))) return;
    setPrograms(prev => prev.filter(p => p.id !== id));
    addToast('Programme deleted.', 'success');
  };

  return (
    <div>
      {/* Department Name & Auto-Populate from Registry */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>Department &amp; Sub-Branches Registry Sync</h2>
          {handleAutoPopulate && (
            <button
              onClick={() => handleAutoPopulate(deptName)}
              className="btn small"
              style={{ background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              ⚡ Auto-Populate Programs from Registry
            </button>
          )}
        </div>
        <form onSubmit={handleDeptSave} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="field" style={{ flex: 1, minWidth: 260, marginBottom: 0 }}>
            <label>Select Department</label>
            <select
              value={deptName}
              onChange={e => {
                setDeptName(e.target.value);
                setDepartment({ name: e.target.value });
              }}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1' }}
            >
              {REGISTERED_DEPARTMENTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <button className="btn teal small" type="submit" style={{ padding: '9px 16px' }}>Set Department</button>
        </form>
        <div className="hint" style={{ marginTop: 8 }}>
          Sub-branches and specializations are registered under /admin/programs and can be auto-populated directly into this curriculum planner.
        </div>
      </div>

      {/* Programmes */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>Programmes &amp; Sub-Branches <span className="muted" style={{ fontSize: 13, fontWeight: 400 }}>({programs.length} added)</span></h2>
        </div>

        {/* Quick Pick from Sub-Branches Registry */}
        {registeredSubBranches.length > 0 && (
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginBottom: 6 }}>
              ✨ Auto-Fill Programme Details from {deptName} Sub-Branches Registry:
            </div>
            <select
              onChange={(e) => handleSubBranchSelect(e.target.value)}
              defaultValue=""
              style={{ width: '100%', padding: '6px 10px', borderRadius: 6, border: '1px solid #86efac', fontSize: 12.5, color: '#14532d', background: '#fff' }}
            >
              <option value="" disabled>-- Select a registered sub-branch to auto-fill form below --</option>
              {registeredSubBranches.map(b => (
                <option key={b.code || b.id} value={b.code || b.id}>
                  {b.name} ({b.level} • {b.degree} • Specialization: {b.specialization || 'General'})
                </option>
              ))}
            </select>
          </div>
        )}

        <form onSubmit={handleProgSave} style={{ marginBottom: 16 }}>
          <div className="grid2" style={{ gap: 10, marginBottom: 10 }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Programme title *</label>
              <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. B.Tech Mechanical Engineering" required />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Programme type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {PROGRAM_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Major / Specialization</label>
              <input type="text" value={form.major} onChange={e => setForm(f => ({ ...f, major: e.target.value }))} placeholder="e.g. General Mechanical & Design" />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Minor (optional)</label>
              <input type="text" value={form.minor} onChange={e => setForm(f => ({ ...f, minor: e.target.value }))} placeholder="e.g. Robotics & AI" />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Total target credits</label>
              <input type="number" value={form.totalTarget} onChange={e => setForm(f => ({ ...f, totalTarget: Number(e.target.value) }))} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Credits per sem (min–max)</label>
              <div className="rowflex">
                <input type="number" value={form.semMin} onChange={e => setForm(f => ({ ...f, semMin: Number(e.target.value) }))} style={{ width: 70 }} placeholder="Min" />
                <span className="muted">–</span>
                <input type="number" value={form.semMax} onChange={e => setForm(f => ({ ...f, semMax: Number(e.target.value) }))} style={{ width: 70 }} placeholder="Max" />
              </div>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Batches / Divisions</label>
              <input type="number" min="1" value={form.divisions} onChange={e => setForm(f => ({ ...f, divisions: Number(e.target.value) }))} />
            </div>
          </div>
          <div className="rowflex">
            <button className="btn teal small" type="submit">{editId ? 'Update Programme' : '+ Add Programme'}</button>
            {editId && <button className="btn ghost small" type="button" onClick={() => { setEditId(null); setForm({ name: '', type: 'UG4', major: '', minor: '', totalTarget: 160, semMin: 20, semMax: 26, divisions: 1 }); }}>Cancel</button>}
          </div>
        </form>

        {programs.length > 0 && (
          <div className="tablewrap">
            <table className="data">
              <thead>
                <tr>
                  <th className="left">Programme</th>
                  <th>Type</th>
                  <th>Major</th>
                  <th>Minor</th>
                  <th>Target Cr.</th>
                  <th>Sem Min</th>
                  <th>Sem Max</th>
                  <th>Divs</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {programs.map(p => (
                  <tr key={p.id}>
                    <td className="left" style={{ fontWeight: 600 }}>{p.name}</td>
                    <td className="mono">{p.type}</td>
                    <td>{p.major || '—'}</td>
                    <td>{p.minor || '—'}</td>
                    <td className="mono">{p.totalTarget}</td>
                    <td className="mono">{p.semMin}</td>
                    <td className="mono">{p.semMax}</td>
                    <td className="mono">{p.divisions || 1}</td>
                    <td>
                      <div className="rowflex" style={{ gap: 6 }}>
                        <button className="btn ghost small" onClick={() => startEdit(p)}>Edit</button>
                        <button className="btn danger small" onClick={() => handleDelete(p.id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {programs.length === 0 && <p className="muted hint">No programmes added yet. Add one above.</p>}
      </div>
    </div>
  );
}

// ─── TAB: Curriculum Builder ──────────────────────────────────────────────────
function TabCurriculumBuilder({ programs, setPrograms, academicYears, activeYear, activeVersion, addToast, confirmAction, reloadData, token }) {
  const [activeProg, setActiveProg] = useState(programs[0]?.id || null);
  const [activeSem, setActiveSem] = useState(1);
  const [builderTab, setBuilderTab] = useState('SEM'); // 'SEM' | 'MINOR' | 'HONORS'
  const [courseForm, setCourseForm] = useState({ title: '', code: '', category: 'PCC', L: 3, T: 1, P: 0, S: 0, credits: 4, electiveSlot: '', optionsCount: 3 });
  const [editCourseId, setEditCourseId] = useState(null);

  useEffect(() => { if (programs.length && !activeProg) setActiveProg(programs[0].id); }, [programs, activeProg]);

  const prog = programs.find(p => p.id === activeProg);
  const semCount = prog ? (prog.semesters?.length || (prog.type?.includes('4') ? 8 : prog.type?.includes('3') ? 6 : 4)) : 0;

  const semCourses = prog?.semesters?.find(s => s.sem === activeSem)?.courses || [];

  const addOrUpdateCourse = async () => {
    if (!courseForm.title.trim()) return addToast('Course title is required.', 'warning');
    if (!courseForm.code.trim()) return addToast('Course code is required.', 'warning');

    // Sync with Live Global Store
    try {
      const activeYearLabel = academicYears.find(y => y.id === activeYear)?.label || "2026-27 (CAY)";
      const payload = {
        courseId: courseForm.code,
        code: courseForm.code,
        name: courseForm.title,
        courseType: courseForm.category,
        semester: toRoman(activeSem),
        credits: courseForm.credits,
        lectureHrs: courseForm.L,
        tutorialHrs: courseForm.T,
        practicalHrs: courseForm.P,
        selfStudyHrs: courseForm.S,
        academicYear: activeYearLabel,
        programName: prog?.name || 'B.Tech'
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

    setPrograms(prev => prev.map(p => {
      if (p.id !== activeProg) return p;
      const sems = (p.semesters || []).map(s => {
        if (s.sem !== activeSem) return s;
        let courses = s.courses || [];
        if (editCourseId) {
          courses = courses.map(c => c.id === editCourseId ? { ...c, ...courseForm } : c);
        } else {
          if (courses.find(c => c.code === courseForm.code)) {
            addToast(`Course code "${courseForm.code}" already exists in this programme.`, 'warning');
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
          courses = [...courses, { id: uid(), ...courseForm, isBasket, subCourses }];
        }
        return { ...s, courses };
      });
      return { ...p, semesters: sems };
    }));
    setEditCourseId(null);
    setCourseForm({ title: '', code: '', category: 'PCC', L: 3, T: 1, P: 0, S: 0, credits: 4, electiveSlot: '', optionsCount: 3 });
    addToast(editCourseId ? 'Course updated globally.' : 'Course added globally.', 'success');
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

    setPrograms(prev => prev.map(p => {
      if (p.id !== activeProg) return p;
      return { ...p, semesters: (p.semesters || []).map(s => s.sem === activeSem ? { ...s, courses: s.courses.filter(c => c.id !== cid) } : s) };
    }));
    addToast('Course removed globally.', 'success');
  };

  const startEditCourse = (c) => {
    setEditCourseId(c.id);
    setCourseForm({ title: c.title, code: c.code, category: c.category, L: c.L || 0, T: c.T || 0, P: c.P || 0, S: c.S || 0, credits: c.credits || 0, electiveSlot: c.electiveSlot || '', optionsCount: c.optionsCount || 3 });
  };

  const updateSubCourse = (parentCourseId, subCourseId, field, value) => {
    setPrograms(prev => prev.map(p => {
      if (p.id !== activeProg) return p;
      return {
        ...p, semesters: (p.semesters || []).map(s => {
          if (s.sem !== activeSem) return s;
          return {
            ...s, courses: (s.courses || []).map(c => {
              if (c.id !== parentCourseId) return c;
              return { ...c, subCourses: (c.subCourses || []).map(sc => sc.id === subCourseId ? { ...sc, [field]: value } : sc) };
            })
          };
        })
      };
    }));
  };

  const totalCredits = semCourses.reduce((sum, c) => sum + Number(c.credits || 0), 0);

  if (!programs.length) return <div className="section-note">No programmes defined. Go to <strong>Department &amp; Programs</strong> to add a programme first.</div>;

  return (
    <div>
      {/* Programme selector */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div className="field" style={{ marginBottom: 0, flex: 1, minWidth: 260 }}>
            <label>Programme</label>
            <select value={activeProg || ''} onChange={e => { setActiveProg(e.target.value); setActiveSem(1); }}>
              {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          {activeVersion && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#166534' }}>
                Curriculum Revision:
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
        <div className="examtabs">
          {['SEM', 'MINOR', 'HONORS'].map(t => (
            <button key={t} className={builderTab === t ? 'active' : ''} onClick={() => setBuilderTab(t)}>
              {t === 'SEM' ? '📚 Semester Curriculum' : t === 'MINOR' ? '🔀 Minor Programme' : '⭐ Honors Programme'}
            </button>
          ))}
        </div>
      </div>

      {builderTab === 'SEM' && (
        <div>
          {/* Semester selector */}
          <div className="examtabs" style={{ marginBottom: 16 }}>
            {Array.from({ length: semCount }, (_, i) => i + 1).map(s => (
              <button key={s} className={activeSem === s ? 'active' : ''} onClick={() => setActiveSem(s)}>
                Sem {toRoman(s)}
              </button>
            ))}
          </div>

          {/* Add / Edit course form */}
          <div className="card">
            <h2>{editCourseId ? 'Edit Course' : `Add Course — Semester ${toRoman(activeSem)}`}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <div className="field" style={{ marginBottom: 0, gridColumn: '1/3' }}>
                <label>Course title</label>
                <input type="text" value={courseForm.title} onChange={e => setCourseForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Data Structures" />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Code</label>
                <input type="text" value={courseForm.code} onChange={e => setCourseForm(f => ({ ...f, code: e.target.value }))} placeholder="CS301" />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Category</label>
                <select value={courseForm.category} onChange={e => setCourseForm(f => ({ ...f, category: e.target.value }))}>
                  {COURSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {['L', 'T', 'P', 'S'].map(field => (
                <div key={field} className="field" style={{ marginBottom: 0 }}>
                  <label>{field} hrs</label>
                  <input type="number" min="0" value={courseForm[field]} onChange={e => setCourseForm(f => ({ ...f, [field]: Number(e.target.value) }))} style={{ width: '100%' }} />
                </div>
              ))}
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Credits</label>
                <input type="number" min="0" value={courseForm.credits} onChange={e => setCourseForm(f => ({ ...f, credits: Number(e.target.value) }))} style={{ width: '100%' }} />
              </div>
              {(['OE', 'PEC', 'MDM'].includes(courseForm.category)) && (
                <>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>Elective Slot</label>
                    <input type="text" value={courseForm.electiveSlot} onChange={e => setCourseForm(f => ({ ...f, electiveSlot: e.target.value }))} placeholder="OE-1" />
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>No. of Options</label>
                    <input type="number" min="1" max="20" value={courseForm.optionsCount} onChange={e => setCourseForm(f => ({ ...f, optionsCount: Number(e.target.value) }))} />
                  </div>
                </>
              )}
            </div>
            <div className="rowflex">
              <button className="btn teal small" onClick={addOrUpdateCourse}>{editCourseId ? 'Update Course' : '+ Add Course'}</button>
              {editCourseId && <button className="btn ghost small" onClick={() => { setEditCourseId(null); setCourseForm({ title: '', code: '', category: 'PCC', L: 3, T: 1, P: 0, S: 0, credits: 4, electiveSlot: '', optionsCount: 3 }); }}>Cancel</button>}
            </div>
          </div>

          {/* Courses table */}
          <div className="card">
            <div className="rowflex" style={{ marginBottom: 10 }}>
              <h2 style={{ margin: 0 }}>Semester {toRoman(activeSem)} Courses</h2>
              <div className="spacer" />
              <span className="muted" style={{ fontSize: 12 }}>{semCourses.length} course{semCourses.length !== 1 ? 's' : ''} · {totalCredits} credits</span>
            </div>
            {semCourses.length > 0 ? (
              <div className="tablewrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th className="left">Title</th>
                      <th>Code</th>
                      <th>Category</th>
                      <th>L</th><th>T</th><th>P</th><th>S</th>
                      <th>Credits</th>
                      <th>Slot</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {semCourses.map(c => (
                      <tr key={c.id} style={c.isBasket ? { background: 'var(--navy-soft, #e9edf3)' } : {}}>
                        <td className="left">
                          <div style={{ fontWeight: c.isBasket ? 600 : 400 }}>{c.title}</div>
                          {c.isBasket && <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>↳ Basket: {c.subCourses?.length || 0} Options</div>}
                        </td>
                        <td className="mono">{c.code}</td>
                        <td><span className="tag co">{c.category}</span></td>
                        <td className="mono">{c.isBasket ? '—' : (c.L || 0)}</td>
                        <td className="mono">{c.isBasket ? '—' : (c.T || 0)}</td>
                        <td className="mono">{c.isBasket ? '—' : (c.P || 0)}</td>
                        <td className="mono">{c.isBasket ? '—' : (c.S || 0)}</td>
                        <td className="mono" style={{ fontWeight: 700 }}>{c.credits}</td>
                        <td className="muted">{c.electiveSlot || '—'}</td>
                        <td>
                          <div className="rowflex" style={{ gap: 6 }}>
                            <button className="btn ghost small" onClick={() => startEditCourse(c)}>Edit</button>
                            <button className="btn danger small" onClick={() => deleteCourse(c.id)}>Del</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td className="left" colSpan={7} style={{ fontWeight: 700, fontSize: 12 }}>Total Semester Credits</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{totalCredits}</td>
                      <td colSpan={2} />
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
                      <th className="left">Option Title</th>
                      <th>Code</th>
                      <th>L</th><th>T</th><th>P</th><th>S</th>
                      <th>Credits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(basket.subCourses || []).map((sc, idx) => (
                      <tr key={sc.id}>
                        <td className="left">
                          <input type="text" value={sc.title} onChange={e => updateSubCourse(basket.id, sc.id, 'title', e.target.value)} style={{ width: '100%' }} />
                        </td>
                        <td>
                          <input type="text" value={sc.code} onChange={e => updateSubCourse(basket.id, sc.id, 'code', e.target.value)} style={{ width: 80, textAlign: 'center' }} className="mono" />
                        </td>
                        <td><input type="number" min="0" value={sc.L} onChange={e => updateSubCourse(basket.id, sc.id, 'L', Number(e.target.value))} style={{ width: 40, textAlign: 'center' }} /></td>
                        <td><input type="number" min="0" value={sc.T} onChange={e => updateSubCourse(basket.id, sc.id, 'T', Number(e.target.value))} style={{ width: 40, textAlign: 'center' }} /></td>
                        <td><input type="number" min="0" value={sc.P} onChange={e => updateSubCourse(basket.id, sc.id, 'P', Number(e.target.value))} style={{ width: 40, textAlign: 'center' }} /></td>
                        <td><input type="number" min="0" value={sc.S} onChange={e => updateSubCourse(basket.id, sc.id, 'S', Number(e.target.value))} style={{ width: 40, textAlign: 'center' }} /></td>
                        <td><input type="number" min="0" value={sc.credits} onChange={e => updateSubCourse(basket.id, sc.id, 'credits', Number(e.target.value))} style={{ width: 40, textAlign: 'center' }} /></td>
                      </tr>
                    ))}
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
function TabValidation({ programs, framework, activeYear, academicYears }) {
  const activeYearLabel = academicYears.find(y => y.id === activeYear)?.label || 'N/A';

  const validate = (prog) => {
    const issues = [];
    const fw = framework?.ug || DEFAULT_UG_FRAMEWORK;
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
    return { totalCredits, issues };
  };

  return (
    <div>
      <div className="section-note">Validation results for <strong>{activeYearLabel}</strong>. Fix issues in the <strong>Curriculum Builder</strong> tab.</div>
      {programs.length === 0 && <p className="muted hint">No programmes to validate.</p>}
      {programs.map(prog => {
        const { totalCredits, issues } = validate(prog);
        const ok = issues.filter(i => i.type === 'error').length === 0;
        return (
          <div className="card" key={prog.id} style={{ borderLeft: `4px solid ${ok ? 'var(--green)' : 'var(--red)'}` }}>
            <div className="rowflex">
              <h2 style={{ margin: 0 }}>{prog.name}</h2>
              <div className="spacer" />
              <span className={ok ? 'badge-ok' : 'badge-no'}>{ok ? '✓ Valid' : '✗ Issues Found'}</span>
            </div>
            <div className="muted" style={{ fontSize: 12, marginTop: 4, marginBottom: 12 }}>
              Total: {totalCredits} / {prog.totalTarget} credits · {(prog.semesters || []).length} semesters
            </div>

            {/* Credit breakdown by category */}
            <div className="tablewrap" style={{ marginBottom: 12 }}>
              <table className="data">
                <thead><tr><th className="left">Category</th><th>Min Required</th><th>Actual Credits</th><th>Status</th></tr></thead>
                <tbody>
                  {(framework?.ug || DEFAULT_UG_FRAMEWORK).map(row => {
                    const actual = (prog.semesters || []).flatMap(s => s.courses || []).filter(c => c.category === row.category).reduce((sum, c) => sum + Number(c.credits || 0), 0);
                    const pass = actual >= row.minCredits;
                    return (
                      <tr key={row.category}>
                        <td className="left">{row.label} ({row.category})</td>
                        <td className="mono">{row.minCredits}</td>
                        <td className="mono">{actual}</td>
                        <td>{pass ? <span className="badge-ok">✓ OK</span> : <span className="badge-no">✗ Short by {row.minCredits - actual}</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {issues.length > 0 && (
              <div>
                {issues.map((iss, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 6, fontSize: 12.5 }}>
                    <span>{iss.type === 'error' ? '🔴' : iss.type === 'warning' ? '🟡' : '🔵'}</span>
                    <span>{iss.msg}</span>
                  </div>
                ))}
              </div>
            )}
            {issues.length === 0 && <p className="muted" style={{ fontSize: 12 }}>No issues found. Curriculum meets all requirements.</p>}
          </div>
        );
      })}
    </div>
  );
}

// ─── TAB: Credit Framework (shared for UG & PG) ───────────────────────────────
function TabFramework({ type, framework, setFramework }) {
  const key = type; // 'ug' or 'pg'
  const rows = framework?.[key] || (type === 'ug' ? DEFAULT_UG_FRAMEWORK : DEFAULT_PG_FRAMEWORK);

  const updateRow = (i, field, val) => {
    const updated = rows.map((r, idx) => idx === i ? { ...r, [field]: field === 'minCredits' ? Number(val) : val } : r);
    setFramework(f => ({ ...f, [key]: updated }));
  };

  const addRow = () => setFramework(f => ({ ...f, [key]: [...(f[key] || []), { category: '', label: '', minCredits: 0 }] }));
  const delRow = (i) => setFramework(f => ({ ...f, [key]: (f[key] || []).filter((_, idx) => idx !== i) }));

  return (
    <div className="card">
      <h2>{type.toUpperCase()} Credit Framework Reference</h2>
      <p className="muted" style={{ fontSize: 12.5, marginBottom: 14 }}>
        Define the minimum credit requirements per course category for {type === 'ug' ? 'undergraduate (UG)' : 'postgraduate (PG)'} programmes per NEP 2020 (Maharashtra).
      </p>
      <div className="tablewrap">
        <table className="data">
          <thead>
            <tr>
              <th style={{ width: 80 }}>Category Code</th>
              <th className="left">Category Label</th>
              <th style={{ width: 120 }}>Min Credits</th>
              <th style={{ width: 60 }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td>
                  <input type="text" value={row.category} onChange={e => updateRow(i, 'category', e.target.value)} style={{ width: '100%', fontFamily: 'var(--mono)', textTransform: 'uppercase' }} />
                </td>
                <td>
                  <input type="text" value={row.label} onChange={e => updateRow(i, 'label', e.target.value)} style={{ width: '100%' }} />
                </td>
                <td>
                  <input type="number" min="0" value={row.minCredits} onChange={e => updateRow(i, 'minCredits', e.target.value)} style={{ width: '100%' }} />
                </td>
                <td>
                  <button className="btn danger small" onClick={() => delRow(i)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className="btn ghost small" style={{ marginTop: 10 }} onClick={addRow}>+ Add Row</button>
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
function TabFaculty({ faculty, setFaculty, department, programs, setActiveTab, syncFacultyFromDirectory, syncingFaculty, addToast }) {
  const [searchTerm, setSearchTerm] = useState('');

  // Auto-aggregate assigned courses & teaching load across all programs & semesters
  const facultyWorkload = faculty.map(f => {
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
      (f.designation && f.designation.toLowerCase().includes(q))
    );
  });

  const handleUpdateMaxLoad = (id, newCap) => {
    const validCap = Math.max(1, Math.min(50, Number(newCap) || 16));
    setFaculty(prev => prev.map(f => f.id === id ? { ...f, maxLoad: validCap } : f));
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: 20 }}>
        {/* Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>👥 Department Faculty Directory &amp; Workload Registry</span>
              <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 4, background: '#f1f5f9', color: '#475569', fontWeight: 600 }}>
                {department?.name || 'Mechanical Engineering'}
              </span>
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: 12.5 }}>
              Automatically synchronized with the Central Faculty Directory (<code>/admin/faculty-directory</code>). Manage load caps and review course allocations.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={() => syncFacultyFromDirectory(department?.name, false)}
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
          <span className="muted" style={{ fontSize: 12 }}>
            Showing {filteredFaculty.length} of {faculty.length} department faculty members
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
          <div style={{ padding: '32px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8 }}>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 13.5 }}>
              {searchTerm ? `No faculty found matching "${searchTerm}".` : `No faculty records loaded for ${department?.name}.`}
            </p>
            <button
              onClick={() => syncFacultyFromDirectory(department?.name, false)}
              className="btn small"
              style={{ background: '#2563eb', color: '#fff' }}
            >
              🔄 Fetch Faculty from Central Directory
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TAB: Load Distribution ───────────────────────────────────────────────────
function TabLoadDist({ programs, setPrograms, faculty, academicYears, activeYear, addToast }) {
  const [activeProg, setActiveProg] = useState(programs[0]?.id || null);
  const [activeSem, setActiveSem] = useState(1);
  const [filterSemType, setFilterSemType] = useState('all'); // 'all' | 'odd' | 'even'

  useEffect(() => { if (programs.length && !activeProg) setActiveProg(programs[0].id); }, [programs, activeProg]);

  const prog = programs.find(p => p.id === activeProg);
  const semCount = prog ? (prog.semesters?.length || 8) : 0;

  const filteredSems = Array.from({ length: semCount }, (_, i) => i + 1).filter(s => {
    if (filterSemType === 'odd') return s % 2 !== 0;
    if (filterSemType === 'even') return s % 2 === 0;
    return true;
  });

  const semCourses = prog?.semesters?.find(s => s.sem === activeSem)?.courses || [];

  const assignFaculty = (courseId, field, value) => {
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
              const assignments = c.assignments || [];
              if (field === 'facultyId') {
                const existing = assignments.find(a => a.facultyId === value);
                if (existing) return c;
                return { ...c, assignments: [...assignments, { facultyId: value, L: 0, T: 0, P: 0 }] };
              }
              return c;
            })
          };
        })
      };
    }));
  };

  const updateAssignment = (courseId, facultyId, field, value) => {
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
                assignments: (c.assignments || []).map(a =>
                  a.facultyId === facultyId ? { ...a, [field]: Number(value) } : a
                )
              };
            })
          };
        })
      };
    }));
  };

  const removeAssignment = (courseId, facultyId) => {
    setPrograms(prev => prev.map(p => {
      if (p.id !== activeProg) return p;
      return {
        ...p,
        semesters: (p.semesters || []).map(s => {
          if (s.sem !== activeSem) return s;
          return { ...s, courses: s.courses.map(c => c.id !== courseId ? c : { ...c, assignments: (c.assignments || []).filter(a => a.facultyId !== facultyId) }) };
        })
      };
    }));
  };

  if (!programs.length) return <div className="section-note">No programmes defined. Add programmes first.</div>;
  if (!faculty.length) return <div className="section-note">No faculty in directory. Add faculty in the <strong>Faculty Directory</strong> tab.</div>;

  return (
    <div>
      <div className="card">
        <div className="rowflex" style={{ marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Programme</label>
            <select value={activeProg || ''} onChange={e => { setActiveProg(e.target.value); setActiveSem(1); }}>
              {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Semester type</label>
            <select value={filterSemType} onChange={e => setFilterSemType(e.target.value)}>
              <option value="all">All Semesters</option>
              <option value="odd">Odd Semesters (I, III, V, VII)</option>
              <option value="even">Even Semesters (II, IV, VI, VIII)</option>
            </select>
          </div>
        </div>

        <div className="examtabs">
          {filteredSems.map(s => (
            <button key={s} className={activeSem === s ? 'active' : ''} onClick={() => setActiveSem(s)}>
              Sem {toRoman(s)}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Load Distribution — Semester {toRoman(activeSem)}</h2>
        {semCourses.length === 0
          ? <p className="muted hint">No courses in Semester {toRoman(activeSem)}. Add courses via Curriculum Builder.</p>
          : semCourses.map(c => (
            <div key={c.id} style={{ borderBottom: '1px solid var(--line)', paddingBottom: 14, marginBottom: 14 }}>
              <div className="rowflex" style={{ marginBottom: 8 }}>
                <div>
                  <span style={{ fontWeight: 700 }}>{c.title}</span>
                  <span className="mono muted" style={{ fontSize: 11, marginLeft: 8 }}>{c.code}</span>
                  <span className="tag co" style={{ marginLeft: 8 }}>{c.category}</span>
                </div>
                <div className="spacer" />
                <div className="field" style={{ marginBottom: 0, minWidth: 200 }}>
                  <label style={{ marginBottom: 4 }}>Assign faculty</label>
                  <select onChange={e => { if (e.target.value) { assignFaculty(c.id, 'facultyId', e.target.value); e.target.value = ''; } }} defaultValue="">
                    <option value="">Select faculty to assign…</option>
                    {faculty.filter(f => !(c.assignments || []).find(a => a.facultyId === f.id)).map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              {(c.assignments || []).length > 0 && (
                <div className="tablewrap">
                  <table className="data">
                    <thead><tr><th className="left">Faculty</th><th>L hrs</th><th>T hrs</th><th>P hrs</th><th>Total</th><th></th></tr></thead>
                    <tbody>
                      {c.assignments.map(a => {
                        const fac = faculty.find(f => f.id === a.facultyId);
                        return (
                          <tr key={a.facultyId}>
                            <td className="left">{fac?.name || 'Unknown'}</td>
                            {['L', 'T', 'P'].map(field => (
                              <td key={field}>
                                <input type="number" min="0" value={a[field] || 0} onChange={e => updateAssignment(c.id, a.facultyId, field, e.target.value)} style={{ width: 60 }} />
                              </td>
                            ))}
                            <td className="mono" style={{ fontWeight: 700 }}>{(a.L || 0) + (a.T || 0) + (a.P || 0)}</td>
                            <td><button className="btn danger small" onClick={() => removeAssignment(c.id, a.facultyId)}>✕</button></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              {(c.assignments || []).length === 0 && <p className="muted" style={{ fontSize: 12, margin: 0 }}>No faculty assigned yet.</p>}
            </div>
          ))
        }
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
    <div>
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
    <div>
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
    <div>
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
    <div>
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
                          const cell = timetable.find(t => t.progId === activeProg && t.sem === sem && t.day === day && t.period === period);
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
function TabExcel({ programs, setPrograms, faculty, setFaculty, timetable, setTimetable, addToast }) {
  const fileRef = useRef();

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

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          if (data.programs) setPrograms(data.programs);
          if (data.faculty) setFaculty(data.faculty);
          if (data.timetable) setTimetable(data.timetable);
          addToast('JSON Plan imported successfully. Review and save.', 'success');
        } catch {
          addToast('Invalid JSON file.', 'error');
        }
      };
      reader.readAsText(file);
    }
    else if (file.name.endsWith('.xlsx')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = new Uint8Array(ev.target.result);
          const workbook = XLSX.read(data, { type: 'array' });

          let newPrograms = [];
          let newFaculty = [];
          let newTimetable = [];

          // 1. Parse Faculty Directory
          const facSheet = workbook.Sheets["Faculty Directory"];
          if (facSheet) {
            const facRows = XLSX.utils.sheet_to_json(facSheet);
            newFaculty = facRows.map(row => ({
              id: uid(),
              name: row["Name"] || '',
              designation: row["Designation"] || '',
              specialization: row["Specialisation"] || '',
              email: row["Email"] || '',
              maxLoad: parseInt(row["Max Load (hrs/wk)"]) || 16
            })).filter(f => f.name.trim() !== '');
          }

          // 2. Parse Curriculum Data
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

            newPrograms = Object.values(progMap);
          }

          // 3. Parse Timetable
          const ttSheet = workbook.Sheets["Timetable & Allocations"];
          if (ttSheet && newPrograms.length > 0 && newFaculty.length > 0) {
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
                const prog = newPrograms.find(p => p.name === progName);
                if (prog) {
                  const course = prog.semesters.find(s => s.sem === semNum)?.courses.find(c => c.code === courseCode);
                  const fac = newFaculty.find(f => f.name === facName);
                  if (course && fac) {
                    newTimetable.push({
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

          if (newPrograms.length > 0 || newFaculty.length > 0) {
            if (newPrograms.length > 0) setPrograms(newPrograms);
            if (newFaculty.length > 0) setFaculty(newFaculty);
            if (newTimetable.length > 0) setTimetable(newTimetable);
            addToast('Excel Plan imported successfully. Review and save.', 'success');
          } else {
            addToast('No valid data found in Excel sheets.', 'warning');
          }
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
    <div>
      <div className="section-note">
        Export your Academic Planner data to CSV, JSON, or Excel for sharing. Import a previously exported JSON or Excel file to restore or migrate data.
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

      {/* Import */}
      <div className="card">
        <h2>Import Data</h2>
        <p className="hint">Import a full plan previously exported from this tool. This will <strong>replace</strong> existing programme and faculty data.</p>
        <div className="rowflex" style={{ flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
          <button className="btn ghost small" onClick={() => fileRef.current?.click()}>📤 Import Plan (.json or .xlsx)</button>
          <input ref={fileRef} type="file" accept=".json, .xlsx" style={{ display: 'none' }} onChange={handleImport} />
          <button className="btn ghost small" onClick={importTemplate}>📋 Download JSON Template</button>
          <button className="btn ghost small" onClick={() => exportFullExcel(true)}>📋 Download Excel Template (.xlsx)</button>
        </div>
        <div className="hint" style={{ marginTop: 10 }}>After importing, click <strong>Save Plan</strong> (at the top of the page) to persist the imported data.</div>
      </div>

      {/* Statistics */}
      <div className="card">
        <h2>Current Plan Statistics</h2>
        <div className="grid2">
          <div style={{ padding: '14px 16px', background: 'var(--teal-soft)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--teal)' }}>{programs.length}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Programmes</div>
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
    </div>
  );
}
