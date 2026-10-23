import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { useAcademicYear } from '../context/AcademicYearContext';
import { formatAcademicYearRelative, getRelativeYearMeta, getAcademicYears } from '../../../../../utils/academicYear';

const DEPARTMENTS = [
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

export default function CoursesList({ token, onOpen, user, isAdmin, basePath = '/admin/copo-studio' }) {
  const navigate = useNavigate();
  const { addToast, confirmAction } = useToast();
  const [courses, setCourses] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState('faculty');
  const [addingUser, setAddingUser] = useState(false);
  
  const [assignCourseUser, setAssignCourseUser] = useState(null);
  const [selectedCourseToAssign, setSelectedCourseToAssign] = useState('');
  const [courseSearchQuery, setCourseSearchQuery] = useState('');

  // ── Top-Level Filter Controls ──
  const [selectedDept, setSelectedDept] = useState(user?.department || 'Mechanical Engineering');
  const [selectedProgram, setSelectedProgram] = useState('ALL');
  const [deptPrograms, setDeptPrograms] = useState([]);
  const [loadingDeptPrograms, setLoadingDeptPrograms] = useState(false);

  // ── Department Delegation State ──
  const [delegations, setDelegations] = useState([]);
  const [loadingDelegations, setLoadingDelegations] = useState(false);
  const [showDelegationModal, setShowDelegationModal] = useState(false);
  const [delegationForm, setDelegationForm] = useState({
    email: '',
    name: '',
    department: 'Mechanical Engineering',
    role: 'HOD_DELEGATE',
    permissions: 'Full Department Attainment & Faculty Allocation'
  });
  const [savingDelegation, setSavingDelegation] = useState(false);

  // ── Add-Course Modal (Faculty self-assignment from CAY catalog) ──
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [curriculumCourses, setCurriculumCourses] = useState([]);
  const [addCourseSearch, setAddCourseSearch] = useState('');
  const [addCourseLoading, setAddCourseLoading] = useState(false);
  const [addCourseAssigning, setAddCourseAssigning] = useState(null); // courseId being assigned
  const [addCourseMode, setAddCourseMode] = useState('catalog'); // 'catalog' | 'curriculum'

  const { activeYearLabel, setActiveYear, cayYear, caym1Year, caym2Year, getDropdownOptions } = useAcademicYear();

  const [cayAcadYear, setCayAcadYear] = useState(activeYearLabel || '2026-27');
  const [caySemester, setCaySemester] = useState('ALL');
  const [courseSearch, setCourseSearch] = useState('');

  useEffect(() => {
    if (cayAcadYear !== 'ALL' && activeYearLabel) {
      setCayAcadYear(activeYearLabel);
    }
  }, [activeYearLabel]);

  // Fallback courses in case of temporary network latency
  const DEFAULT_FALLBACK_COURSES = [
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
      lectureHrs: 3,
      practicalHrs: 0,
      tutorialHrs: 0,
      selfStudyHrs: 0,
      facultyName: "Dr. S. K. Patil",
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
      lectureHrs: 3,
      practicalHrs: 0,
      tutorialHrs: 1,
      selfStudyHrs: 0,
      facultyName: "Dr. A. V. Joshi",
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
      lectureHrs: 3,
      practicalHrs: 2,
      tutorialHrs: 0,
      selfStudyHrs: 0,
      facultyName: "Prof. N. R. Kulkarni",
      accessLevel: "owner",
      role: "owner"
    }
  ];

  // Fetch the list of courses on mount
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const res = await fetch(`/api/courses`, { headers });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setCourses(data);
          try { localStorage.setItem('cached_copo_courses', JSON.stringify(data)); } catch {}
        } else {
          setCourses(DEFAULT_FALLBACK_COURSES);
        }
      } else {
        console.warn("Failed to load courses from API, checking cache");
        const cached = localStorage.getItem('cached_copo_courses');
        if (cached) {
          try { setCourses(JSON.parse(cached)); } catch { setCourses(DEFAULT_FALLBACK_COURSES); }
        } else {
          setCourses(DEFAULT_FALLBACK_COURSES);
        }
      }

      const usersRes = await fetch(`/api/users`, { headers });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsersList(usersData);
      }
    } catch (err) {
      console.warn("API fetch error, using cached/default courses:", err);
      const cached = localStorage.getItem('cached_copo_courses');
      if (cached) {
        try { setCourses(JSON.parse(cached)); } catch { setCourses(DEFAULT_FALLBACK_COURSES); }
      } else {
        setCourses(DEFAULT_FALLBACK_COURSES);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Fetch department programs/sub-branches dynamically when department changes
  useEffect(() => {
    const fetchPrograms = async () => {
      if (!selectedDept || selectedDept === 'ALL') {
        setDeptPrograms([]);
        return;
      }
      try {
        setLoadingDeptPrograms(true);
        const res = await fetch(`/api/programs?department=${encodeURIComponent(selectedDept)}`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : (data.programs || []);
          const filtered = list.filter(p => !p.department || p.department.toLowerCase() === selectedDept.toLowerCase());
          setDeptPrograms(filtered);
        }
      } catch (err) {
        console.warn("Error fetching department programs", err);
      } finally {
        setLoadingDeptPrograms(false);
      }
    };
    fetchPrograms();
    setSelectedProgram('ALL');
  }, [selectedDept]);

  // Fetch central delegations
  const fetchDelegations = async () => {
    try {
      setLoadingDelegations(true);
      const res = await fetch(`/api/v2/copo/delegations`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setDelegations(Array.isArray(data) ? data : (data.delegations || []));
      }
    } catch (e) {
      console.warn("Failed to load delegations", e);
    } finally {
      setLoadingDelegations(false);
    }
  };

  useEffect(() => {
    fetchDelegations();
  }, []);

  const handleAddDelegation = async (e) => {
    if (e) e.preventDefault();
    if (!delegationForm.email || !delegationForm.name) {
      return addToast("Please provide both name and email.", "warning");
    }
    try {
      setSavingDelegation(true);
      const res = await fetch(`/api/v2/copo/delegations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          ...delegationForm,
          department: delegationForm.department || selectedDept || 'Mechanical Engineering'
        })
      });
      if (res.ok) {
        addToast(`CO-PO Managing rights granted to ${delegationForm.email}`, "success");
        setShowDelegationModal(false);
        setDelegationForm({
          email: '',
          name: '',
          department: selectedDept || 'Mechanical Engineering',
          role: 'HOD_DELEGATE',
          permissions: 'Full Department Attainment & Faculty Allocation'
        });
        fetchDelegations();
      } else {
        const err = await res.json();
        addToast(err.error || "Failed to delegate rights", "error");
      }
    } catch (err) {
      addToast("Network error creating delegation", "error");
    } finally {
      setSavingDelegation(false);
    }
  };

  const handleRevokeDelegation = async (email) => {
    if (email === 'superadmin@coeptech.ac.in') {
      return addToast("Cannot revoke primary Superadmin institutional authority.", "warning");
    }
    if (!(await confirmAction(`Revoke CO-PO management rights for ${email}?`))) return;
    try {
      const res = await fetch(`/api/v2/copo/delegations?email=${encodeURIComponent(email)}`, {
        method: 'DELETE',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (res.ok) {
        addToast(`Delegation for ${email} revoked.`, "success");
        fetchDelegations();
      } else {
        addToast("Failed to revoke delegation", "error");
      }
    } catch (err) {
      addToast("Network error revoking delegation", "error");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!(await confirmAction("Are you sure you want to delete this user?"))) return;
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setUsersList(prev => prev.filter(u => u.id !== userId));
        addToast("User deleted.", "success");
      } else {
        addToast("Failed to delete user.", "error");
      }
    } catch (err) {
      console.error(err);
      addToast("Error deleting user.", "error");
    }
  };

  const handleAddUser = async () => {
    if (!newUserName.trim() || !newUserEmail.trim()) return addToast("Please enter a name and email for the user.", "warning");
    setAddingUser(true);

    try {
      const res = await fetch(`/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ email: newUserEmail.trim(), name: newUserName.trim(), role: newUserRole })
      });
      if (res.ok) {
        await res.json();
        fetchCourses(); // refresh lists
        setNewUserName('');
        setNewUserEmail('');
        setNewUserRole('faculty');
        addToast(`User ${newUserEmail} added successfully!`, "success");
      } else {
        const errData = await res.json();
        addToast(errData.error || "Failed to add user", "error");
      }
    } catch (err) {
      console.error(err);
      addToast("Error adding user", "error");
    } finally {
      setAddingUser(false);
    }
  };

  const handleAssignCourse = async (e) => {
    e.preventDefault();
    if (!assignCourseUser || !selectedCourseToAssign) return addToast("Please select a course", "warning");
    const userId = assignCourseUser.id;
    try {
        const res = await fetch(`/api/users/${userId}/course-access`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ courseId: selectedCourseToAssign, accessLevel: 'owner' })
        });
        if (res.ok) {
            addToast("Access granted", "success");
            setAssignCourseUser(null);
            setSelectedCourseToAssign('');
            fetchCourses(); // Refreshes users and courses
        } else {
            const err = await res.json();
            addToast(err.error || "Failed to assign course", "error");
        }
    } catch (error) {
        addToast("Network error", "error");
    }
  };

  const handleRevokeCourse = async (userId, courseId) => {
    try {
        const res = await fetch(`/api/users/${userId}/course-access/${courseId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            addToast("Access revoked", "success");
            fetchCourses();
        } else {
            const err = await res.json();
            addToast(err.error || "Failed to revoke access", "error");
        }
    } catch (error) {
        addToast("Network error", "error");
    }
  };

  // Open the searchable CAY catalog modal for faculty to self-assign
  const handleCreate = () => {
    setAddCourseSearch('');
    setShowAddCourseModal(true);
    handleFetchCatalog();
  };

  // Fetch all CAY courses from the catalog endpoint (visible to any logged-in user)
  const handleFetchCatalog = async () => {
    setAddCourseLoading(true);
    try {
      const res = await fetch(
        `/api/courses/catalog?academicYear=2026-27`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        setCatalogCourses(Array.isArray(data) ? data : []);
      } else {
        addToast("Failed to load course catalog", "error");
      }
    } catch (err) {
      console.error(err);
      addToast("Network error loading catalog", "error");
    } finally {
      setAddCourseLoading(false);
    }
  };

  // Faculty self-assigns to a course from the CAY catalog
  const handleSelfAssign = async (courseDbId, courseName) => {
    setAddCourseAssigning(courseDbId);
    try {
      const res = await fetch(
        `/api/users/self/assign-course`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ courseId: courseDbId })
        }
      );
      if (res.ok) {
        addToast(`"${courseName}" added to your dashboard!`, "success");
        setShowAddCourseModal(false);
        // Re-fetch both courses list (CAY table) AND users list (Admin sync)
        fetchCourses();
      } else {
        const err = await res.json();
        addToast(err.error || "Failed to assign course", "error");
      }
    } catch (err) {
      console.error(err);
      addToast("Network error during assignment", "error");
    } finally {
      setAddCourseAssigning(null);
    }
  };

  const handleDuplicate = async (sourceId) => {
    try {
      // 1. Fetch full state of source course
      const stateRes = await fetch(`/api/v2/courses/${sourceId}/state`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!stateRes.ok) throw new Error("Failed to load source course state");
      const sourceState = await stateRes.json();

      // 2. Generate copy fields
      const newCode = `${sourceId}-COPY-${Math.floor(100 + Math.random() * 900)}`;
      const newName = `${sourceState.course?.name || "Course"} (Copy)`;

      // 3. Assemble duplicated payload
      const duplicatePayload = {
        course: {
          ...sourceState.course,
          courseId: newCode,
          code: newCode,
          name: newName
        },
        exams: sourceState.exams || [],
        coStatements: sourceState.coStatements || [],
        copoMap: sourceState.copoMap || {},
        students: sourceState.students || [],
        papers: sourceState.papers || [],
        marks: sourceState.marks || sourceState.marksState || {},
        selectedExamType: sourceState.selectedExamType || "Internal",
        attendance: sourceState.attendance || {},
        feedback: sourceState.feedback || [],
        teachingPlan: sourceState.teachingPlan || null
      };

      // 4. Save using sync-full
      const syncRes = await fetch(`/api/v2/sync-full`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(duplicatePayload)
      });

      if (syncRes.ok) {
        addToast(`Course duplicated successfully under code ${newCode}!`, "success");
        fetchCourses();
      } else {
        addToast("Failed to duplicate course", "error");
      }
    } catch (err) {
      console.error(err);
      addToast("Duplication failed: " + err.message, "error");
    }
  };

  const handleDelete = async (courseId) => {
    if (!(await confirmAction(`Are you sure you want to permanently delete course ${courseId}? This cannot be undone.`))) return;

    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        addToast("Course deleted successfully!", "success");
        fetchCourses();
      } else {
        addToast("Failed to delete course", "error");
      }
    } catch (error) {
      console.error(error);
      addToast("Error deleting course", "error");
    }
  };

  const getRole = (c) => {
    // If the user has courseAccesses, they are an owner if they have 'owner' access.
    if (c.courseAccesses && c.courseAccesses.length > 0) {
      const access = c.courseAccesses.find(a => a.userId === user?.id);
      if (access) return access.accessLevel === 'owner' ? 'owner' : 'viewer';
    }
    
    // Fallback for legacy / admin 
    const isAssigned = c.faculty?.name === user?.name || c.facultyName === user?.name;
    return user?.role === 'admin' ? 'admin' : (isAssigned ? 'owner' : 'viewer');
  };

  if (loading) return <div style={{ padding: 20 }}><span className="skeleton" style={{ height: 40 }} /></div>;
  if (error) return <div style={{ padding: 20, color: 'var(--red)' }}>{error}</div>;

  const matchAcadYear = (course, filterVal) => {
    if (filterVal === 'ALL') return true;
    const ay = String(course.academicYear || '2026-27').replace(/–/g, '-').trim();
    const target = String(filterVal).replace(/–/g, '-').trim();
    return ay.startsWith(target);
  };

  const getSemNumber = (val) => {
    if (!val) return 0;
    const s = String(val).trim().toUpperCase();
    if (s.includes("8") || /\bVIII\b/.test(s) || s === "VIII" || s.endsWith("VIII") || s === "SEM8" || s === "8") return 8;
    if (s.includes("7") || /\bVII\b/.test(s) || s === "VII" || s.endsWith("VII") || s === "SEM7" || s === "7") return 7;
    if (s.includes("6") || /\bVI\b/.test(s) || s === "VI" || s.endsWith("VI") || s === "SEM6" || s === "6") return 6;
    if (s.includes("4") || /\bIV\b/.test(s) || s === "IV" || s.endsWith("IV") || s === "SEM4" || s === "4") return 4;
    if (s.includes("5") || /\bV\b/.test(s) || s === "V" || s.endsWith("V") || s === "SEM5" || s === "5") return 5;
    if (s.includes("3") || /\bIII\b/.test(s) || s === "III" || s.endsWith("III") || s === "SEM3" || s === "3") return 3;
    if (s.includes("2") || /\bII\b/.test(s) || s === "II" || s.endsWith("II") || s === "SEM2" || s === "2") return 2;
    if (s.includes("1") || /\bI\b/.test(s) || s === "I" || s.endsWith("I") || s === "SEM1" || s === "1") return 1;
    return 0;
  };

  const matchSemester = (course, filterVal) => {
    if (!filterVal || filterVal === 'ALL') return true;
    const targetSem = getSemNumber(filterVal);
    if (!targetSem) return true;
    const courseSem = getSemNumber(course.semester || course.selectedSemester || 'V');
    return courseSem === targetSem;
  };

  const matchSearch = (course, query) => {
    if (!query || !query.trim()) return true;
    const q = query.trim().toLowerCase();
    return [
      course.name,
      course.courseId,
      course.code,
      course.courseType,
      course.category,
      course.semester,
      course.selectedSemester,
      course.academicYear,
      course.facultyName,
      course.faculty?.name,
      course.programName,
      course.department,
    ].some(field => field && String(field).toLowerCase().includes(q));
  };

  const matchDept = (course, dept) => {
    if (!dept || dept === 'ALL') return true;
    const cd = (course.department || '').toLowerCase().trim();
    const d = dept.toLowerCase().trim();
    return cd === d || cd.includes(d) || d.includes(cd);
  };

  const matchProgram = (course, prog) => {
    if (!prog || prog === 'ALL') return true;
    const cp = (course.programName || course.program || course.branch || '').toLowerCase().trim();
    const p = prog.toLowerCase().trim();
    return cp === p || cp.includes(p) || p.includes(cp);
  };

  const unifiedFilteredCourses = courses.filter(c => 
    matchDept(c, selectedDept) &&
    matchProgram(c, selectedProgram) &&
    matchAcadYear(c, cayAcadYear) &&
    matchSemester(c, caySemester) &&
    matchSearch(c, courseSearch)
  );

  const filteredFacultyUsers = usersList.filter(u => {
    if (!selectedDept || selectedDept === 'ALL') return true;
    if (u.role === 'admin' || u.email === 'superadmin@coeptech.ac.in') return true;
    return !u.department || u.department.toLowerCase() === selectedDept.toLowerCase();
  });

  const renderCourseTable = (title, coursesList) => (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: coursesList.length > 0 ? 16 : 8 }}>
        <h2 style={{ fontSize: 16, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          {title} <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 500 }}>({coursesList.length} course{coursesList.length !== 1 ? 's' : ''})</span>
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            Showing {coursesList.length} of {courses.length} total institutional courses
          </span>
        </div>
      </div>

      {coursesList.length === 0 ? (
        <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748b', fontSize: 13.5, background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
          {courses.length === 0 && user?.role !== 'admin'
            ? 'Your account is registered, but no course access has been assigned. Please contact the Administrator.'
            : courseSearch.trim()
              ? `No courses match “${courseSearch.trim()}”. Try a different name, code, or category.`
              : 'No courses matching the selected filters or academic-year cycle. Use “Copy” on an existing course or reset your filters above.'}
        </div>
      ) : (
        <div className="tablewrap">
          <table className="data">
            <thead>
              <tr>
                <th className="left">Course</th>
                <th style={{ width: 85 }}>Course_ID</th>
                <th style={{ width: 85 }}>Code</th>
                <th style={{ width: 75 }}>Category</th>
                <th style={{ width: 75 }}>Credits</th>
                <th style={{ width: 95 }}>Acad. Year</th>
                <th style={{ width: 85 }}>Semester</th>
                <th style={{ width: 130 }}>Teaching Scheme<br /><span className="muted" style={{ fontWeight: 400 }}>L-P-T-S (hrs/wk)</span></th>
                <th style={{ width: 180 }}>Evaluation Scheme<br /><span className="muted" style={{ fontWeight: 400 }}>TA / MSE / ESE (%)</span></th>
                <th style={{ width: 80 }}>COs</th>
                <th style={{ width: 100 }}>Your Access</th>
                <th style={{ width: 140 }}></th>
              </tr>
            </thead>
            <tbody>
              {coursesList.map(c => {
                const role = getRole(c);
                const l = c.lectureHrs || 0;
                const p = c.practicalHrs || 0;
                const t = c.tutorialHrs || 0;
                const s = c.selfStudyHrs || 0;
                const te = c.theoryTE || 20;
                const mse = c.theoryMSE || 30;
                const ese = c.theoryESE || 50;
                const displaySemester = c.semester || c.selectedSemester || 'V';

                return (
                  <tr key={c.courseId} style={{ cursor: 'pointer' }} onClick={() => onOpen(c.courseId)}>
                    <td className="left">
                      <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 13 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>{c.programName || 'B.Tech'} • {c.department || 'Mechanical Engineering'}</div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '5px' }}>
                        <span style={{ fontSize: 10.5, color: '#1e293b', padding: '2px 7px', background: '#f1f5f9', borderRadius: 4, fontWeight: 500 }}>
                          Faculty: {c.facultyName || c.faculty?.name || 'Unassigned'}
                        </span>
                        <span style={{ fontSize: 10.5, color: '#1d4ed8', padding: '2px 7px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 4, fontWeight: 600 }}>
                          Sem: {displaySemester}
                        </span>
                      </div>
                    </td>
                    <td className="mono" style={{ fontSize: 12 }}>{c.courseId.replace('course_ME', '') || '701'}</td>
                    <td className="mono" style={{ fontWeight: 600, color: '#2563eb', fontSize: 12 }}>{c.code || 'TBD'}</td>
                    <td className="mono" title={c.courseType || c.category || 'PCC'} style={{ fontSize: 12 }}>
                      {(c.courseType || c.category || 'PCC').split(' — ')[0].split(' - ')[0].trim()}
                    </td>
                    <td className="mono" style={{ fontWeight: 600, fontSize: 12 }}>{c.credits || 3}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{c.academicYear}</td>
                    <td className="mono" style={{ fontWeight: 600, color: '#0f172a', fontSize: 12 }}>{displaySemester}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{`${l}-${p}-${t}-${s}`}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{`${te}% / ${mse}% / ${ese}%`}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{(c.coStatements?.length === 5 ? 6 : c.coStatements?.length) || (c.courseOutcomes?.length === 5 ? 6 : c.courseOutcomes?.length) || 6}</td>
                    <td>
                      <span className={`role-badge ${role}`}>{role}</span>
                    </td>
                    <td>
                      <div className="rowflex" style={{ justifyContent: 'center', gap: 6 }}>
                        <button className="btn ghost small" onClick={(e) => { e.stopPropagation(); handleDuplicate(c.courseId); }}>Copy</button>
                        {(role === 'admin' || role === 'owner') && (
                          <button className="btn danger small" onClick={(e) => { e.stopPropagation(); handleDelete(c.courseId); }}>Del</button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div>
      {/* Executive Summary Header Banner */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
            <h1 className="pagetitle" style={{ margin: 0, color: '#1e3a8a', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
              {isAdmin ? "CO-PO Attainment & Outcomes Dashboard" : "My Courses — CO-PO Attainment"}
            </h1>
            <span style={{ fontSize: 11.5, padding: '3px 9px', borderRadius: 16, background: '#ede9fe', color: '#6d28d9', fontWeight: 700, border: '1px solid #ddd6fe' }}>
              Academics Oversight
            </span>
            <span style={{ fontSize: 11.5, padding: '3px 10px', borderRadius: 16, background: '#ecfdf5', color: '#047857', fontWeight: 700, border: '1px solid #a7f3d0', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              ★ Active CAY: {activeYearLabel || '2026-27'}
            </span>
          </div>
          <p className="pagesub" style={{ marginBottom: 0, color: '#64748b', fontSize: 13.5 }}>
            Centralized CO-PO Attainment and Outcome Tracking across Departments, Academic Years, and Curricula.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {isAdmin && (
            <button 
              className="btn ghost" 
              onClick={() => setShowDelegationModal(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              🛡️ Manage Delegations
            </button>
          )}
          <button id="new-course-btn" className="btn" onClick={handleCreate} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            + Add / Assign Course
          </button>
        </div>
      </div>

      {/* ── Top-Level Filter Controls Bar ── */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#1e3a8a', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
            🔍 Query Filters &amp; Scope Selectors
          </span>
          <span style={{ fontSize: 11.5, color: '#047857', background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '2px 8px', borderRadius: 12, fontWeight: 600 }}>
            Central Academic Year Integration Active
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16, alignItems: 'end' }}>
          {/* Department Selector */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Department
            </label>
            <select
              value={selectedDept}
              onChange={e => setSelectedDept(e.target.value)}
              style={{ width: '100%', height: 38, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 500, color: '#0f172a' }}
            >
              <option value="ALL">All Departments</option>
              {DEPARTMENTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Sub-Branch / Program Selector */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Sub-Branch / Program {loadingDeptPrograms && '...'}
            </label>
            <select
              value={selectedProgram}
              onChange={e => setSelectedProgram(e.target.value)}
              style={{ width: '100%', height: 38, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 500, color: '#0f172a' }}
            >
              <option value="ALL">All Programs / Sub-Branches</option>
              {deptPrograms.map(p => (
                <option key={p.id || p.code || p.name} value={p.name}>
                  {p.name} ({p.code || p.degreeLevel || 'UG'})
                </option>
              ))}
            </select>
          </div>

          {/* Academic Year Selector (Central Academic Year Registry) */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Academic Year (Central Registry)
            </label>
            <select
              value={cayAcadYear}
              onChange={(e) => {
                const val = e.target.value;
                setCayAcadYear(val);
                if (val !== 'ALL') setActiveYear(val);
              }}
              style={{ width: '100%', height: 38, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 600, color: '#0f172a' }}
            >
              <option value="ALL">All Academic Years</option>
              {getDropdownOptions().map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Semester Selector */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Semester
            </label>
            <select
              value={caySemester}
              onChange={(e) => setCaySemester(e.target.value)}
              style={{ width: '100%', height: 38, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 500, color: '#0f172a' }}
            >
              <option value="ALL">All Semesters</option>
              <optgroup label="First Year (FY)">
                <option value="SEM1">FY – Semester 1</option>
                <option value="SEM2">FY – Semester 2</option>
              </optgroup>
              <optgroup label="Second Year (SY)">
                <option value="SEM3">SY – Semester 3</option>
                <option value="SEM4">SY – Semester 4</option>
              </optgroup>
              <optgroup label="Third Year (TY)">
                <option value="SEM5">TY – Semester 5</option>
                <option value="SEM6">TY – Semester 6</option>
              </optgroup>
              <optgroup label="Final Year (B.Tech)">
                <option value="SEM7">Final Year – Semester 7</option>
                <option value="SEM8">Final Year – Semester 8</option>
              </optgroup>
            </select>
          </div>

          {/* Quick Search */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Search Filter
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={courseSearch}
                onChange={e => setCourseSearch(e.target.value)}
                placeholder="Search course name, code, faculty..."
                style={{ width: '100%', height: 38, padding: '7px 12px', paddingRight: 28, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', color: '#0f172a' }}
              />
              {courseSearch && (
                <button
                  onClick={() => setCourseSearch('')}
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 13 }}
                >✕</button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Institutional Delegation & Access Control Panel ── */}
      {isAdmin && (
        <div className="card" style={{ borderLeft: '4px solid #2563eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 15, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                🛡️ CO-PO Access Control &amp; Departmental Delegation
                <span style={{ fontSize: 11, padding: '2px 9px', borderRadius: 16, background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontWeight: 700 }}>
                  Active Delegations: {delegations.length}
                </span>
              </h2>
              <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 3 }}>
                Global Superadmin holds supreme institutional rights. Managing rights can be granted to HODs and designated department faculty.
              </div>
            </div>
            <button 
              className="btn small"
              onClick={() => {
                setDelegationForm(prev => ({ ...prev, department: selectedDept !== 'ALL' ? selectedDept : 'Mechanical Engineering' }));
                setShowDelegationModal(true);
              }}
              style={{ background: '#2563eb', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              + Grant Departmental Rights
            </button>
          </div>

          <div className="tablewrap" style={{ marginTop: 8 }}>
            <table className="data" style={{ fontSize: 12.5 }}>
              <thead>
                <tr>
                  <th className="left">Administrator / Faculty Delegate</th>
                  <th className="left">Department Scope</th>
                  <th style={{ width: 140 }}>Role Authority</th>
                  <th className="left">Assigned Rights</th>
                  <th style={{ width: 90 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Default Primary Superadmin */}
                <tr style={{ background: '#f8fafc' }}>
                  <td className="left">
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>Institutional Super Administrator</div>
                    <div className="muted" style={{ fontSize: 11 }}>superadmin@coeptech.ac.in</div>
                  </td>
                  <td className="left">
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, background: '#f1f5f9', fontWeight: 600, color: '#334155' }}>
                      Institutional-Wide (All Departments)
                    </span>
                  </td>
                  <td>
                    <span className="role-badge admin">Superadmin</span>
                  </td>
                  <td className="left" style={{ color: '#2563eb', fontWeight: 600 }}>
                    Global CO-PO Administrator (Full Unrestricted Access)
                  </td>
                  <td>
                    <span style={{ fontSize: 11, color: '#94a3b8', fontStyle: 'italic' }}>Primary</span>
                  </td>
                </tr>

                {/* Additional Delegations */}
                {delegations
                  .filter(d => d.email !== 'superadmin@coeptech.ac.in')
                  .filter(d => selectedDept === 'ALL' || d.department === selectedDept || d.department === 'All Departments')
                  .map(d => (
                    <tr key={d.id || d.email}>
                      <td className="left">
                        <div style={{ fontWeight: 600, color: '#1e293b' }}>{d.name}</div>
                        <div className="muted" style={{ fontSize: 11 }}>{d.email}</div>
                      </td>
                      <td className="left">
                        <span style={{ fontSize: 11, padding: '2px 6px', borderRadius: 4, background: '#f0fdf4', color: '#166534', fontWeight: 600 }}>
                          {d.department || 'Mechanical Engineering'}
                        </span>
                      </td>
                      <td>
                        <span className="role-badge owner">
                          {d.role || 'HOD_DELEGATE'}
                        </span>
                      </td>
                      <td className="left" style={{ fontSize: 12, color: '#475569' }}>
                        {d.permissions || 'Full Department Attainment & Faculty Allocation'}
                      </td>
                      <td>
                        <button 
                          className="btn danger small" 
                          onClick={() => handleRevokeDelegation(d.email)}
                        >
                          Revoke
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Faculty Directory Filtered Dynamically by Department ── */}
      {isAdmin && (
        <div className="card">
          <div className="rowflex" style={{ marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
              Faculty &amp; User Directory {selectedDept !== 'ALL' ? `(${selectedDept})` : '(All Departments)'}
            </h2>
            <div className="spacer"></div>
            <span className="muted" style={{ fontSize: 12, color: '#64748b' }}>{filteredFacultyUsers.length} in directory</span>
          </div>
          <div className="tablewrap" style={{ marginTop: 10 }}>
            <table className="data">
              <thead>
                <tr>
                  <th className="left">Name</th>
                  <th style={{ width: 130 }}>Role</th>
                  <th style={{ width: 110 }}>Added</th>
                  <th className="left">Assigned Courses</th>
                  <th style={{ width: 150 }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredFacultyUsers.map((u) => (
                  <React.Fragment key={u.id || u.email}>
                    <tr>
                      <td className="left">
                        <div style={{ fontWeight: 600, color: '#1e293b' }}>
                          {u.name || u.email}
                          {u.email === user?.email && <span className="muted" style={{ fontSize: 10.5 }}> (you)</span>}
                        </div>
                        <div className="muted" style={{ fontSize: 11 }}>{u.email}</div>
                        {u.department && (
                          <span style={{ fontSize: 10.5, padding: '1px 6px', borderRadius: 4, background: '#f1f5f9', color: '#475569', display: 'inline-block', marginTop: 3 }}>
                            {u.department}
                          </span>
                        )}
                      </td>
                      <td>
                        <select defaultValue={u.role || 'faculty'} style={{ margin: 0, height: 34, fontSize: 12 }}>
                          <option value="faculty">Faculty</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="mono muted" style={{ fontSize: 12 }}>{u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}</td>
                      <td className="left">
                          {(!u.courseAccesses || u.courseAccesses.length === 0) ? (
                              <span className="muted" style={{ fontSize: 11 }}>None</span>
                          ) : (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                  {u.courseAccesses.map(access => {
                                      const courseObj = courses.find(c => c.id === access.courseId);
                                      const cName = courseObj?.name;
                                      const cCode = courseObj?.code || courseObj?.courseId;
                                      const displayLabel = cName ? (cCode ? `${cName} (${cCode})` : cName) : (cCode || access.courseId);
                                      return (
                                          <span key={access.courseId} className="role-badge" style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 10.5, padding: '2px 8px' }}>
                                              {displayLabel}
                                              <button 
                                                  onClick={() => handleRevokeCourse(u.id, access.courseId)}
                                                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--red)', padding: 0, marginLeft: 4, fontSize: 11 }}
                                              >✕</button>
                                          </span>
                                      )
                                  })}
                              </div>
                          )}
                      </td>
                      <td>
                        <div className="rowflex" style={{ gap: 6, justifyContent: 'flex-end' }}>
                          {u.role !== 'admin' && (
                            <button className="btn ghost small" onClick={() => {
                                setAssignCourseUser(u);
                                setCourseSearchQuery('');
                            }}>Assign Course</button>
                          )}
                          <button className="btn danger small" onClick={() => handleDeleteUser(u.id)}>✕</button>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rowflex" style={{ marginTop: 14, gap: 10 }}>
            <input type="text" placeholder="Full name" style={{ flex: 1, minWidth: 140, height: 38 }} value={newUserName} onChange={e => setNewUserName(e.target.value)} />
            <input type="email" placeholder="Email ID" style={{ flex: 1, minWidth: 160, height: 38 }} value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} />
            <select value={newUserRole} onChange={e => setNewUserRole(e.target.value)} style={{ width: 130, height: 38 }}>
              <option value="faculty">Faculty</option>
              <option value="admin">Admin</option>
            </select>
            <button className="btn" onClick={handleAddUser} disabled={addingUser} style={{ height: 38 }}>
              {addingUser ? 'Adding...' : '+ Add Faculty'}
            </button>
          </div>
          <div className="hint" style={{ marginTop: 8 }}>Add department colleagues here before they sign in, so a role is waiting for them. Assign courses using the "Assign Course" button.</div>
        </div>
      )}

      {/* ── Single Dynamic Course Table (Replacing hardcoded CAY / CAYm1 / CAYm2 static accordions) ── */}
      {renderCourseTable(
        `Courses — ${selectedDept === 'ALL' ? 'All Departments' : selectedDept} ${selectedProgram !== 'ALL' ? `(${selectedProgram})` : ''} ${cayAcadYear !== 'ALL' ? `[${cayAcadYear}]` : '[All Academic Years]'}`, 
        unifiedFilteredCourses
      )}

      {/* Assign Course Modal */}
      {assignCourseUser && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: 'white', padding: '24px', borderRadius: '8px', width: '450px', maxWidth: '90%', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
                <h2 style={{ marginTop: 0, borderBottom: 'none' }}>Assign Course Access</h2>
                <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600' }}>Faculty Name: {assignCourseUser.name || 'N/A'}</div>
                    <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Faculty Email: {assignCourseUser.email}</div>
                </div>

                <form onSubmit={handleAssignCourse}>
                    <div className="field" style={{ marginBottom: '24px' }}>
                        <label>Search and Select Course</label>
                        <input 
                            type="text" 
                            placeholder="Type course name or code..." 
                            value={courseSearchQuery}
                            onChange={e => setCourseSearchQuery(e.target.value)}
                            style={{ marginBottom: '8px', padding: '6px 8px', fontSize: 13 }}
                        />
                        <select 
                            value={selectedCourseToAssign}
                            onChange={e => setSelectedCourseToAssign(e.target.value)}
                            required
                            style={{ height: 'auto', maxHeight: '160px', width: '100%' }}
                            size={5}
                        >
                            <option value="" disabled>-- Select a Department Curriculum Course --</option>
                            {courses
                                .filter(c => !assignCourseUser.courseAccesses?.find(a => a.courseId === c.id))
                                .filter(c => {
                                    if (!selectedDept || selectedDept === 'ALL') return true;
                                    const cDept = (c.department || '').toLowerCase();
                                    const sDept = selectedDept.toLowerCase();
                                    return !c.department || cDept.includes(sDept) || sDept.includes(cDept);
                                })
                                .filter(c => {
                                    if (!courseSearchQuery) return true;
                                    const q = courseSearchQuery.toLowerCase();
                                    return (c.name && c.name.toLowerCase().includes(q)) || 
                                           (c.code && c.code.toLowerCase().includes(q)) || 
                                           (c.courseId && c.courseId.toLowerCase().includes(q));
                                })
                                .map(c => {
                                    const cName = c.name;
                                    const cCode = c.code || c.courseId;
                                    const displayLabel = `${cName} (${cCode}) — Sem ${c.semester || c.selectedSemester || 'V'} [${c.department || selectedDept}]`;
                                    return (
                                        <option key={c.id || c.courseId} value={c.id || c.courseId} style={{ padding: '6px' }}>{displayLabel}</option>
                                    );
                                })}
                        </select>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button type="button" className="btn" onClick={() => {
                            setAssignCourseUser(null);
                            setSelectedCourseToAssign('');
                            setCourseSearchQuery('');
                        }}>Cancel</button>
                        <button type="submit" className="btn teal">Grant Access</button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* ── Add Course Modal (Faculty self-assignment from CAY catalog) ── */}
      {showAddCourseModal && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(10, 15, 30, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '16px'
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddCourseModal(false); }}
        >
          <div style={{
            background: 'var(--bg-card, #fff)',
            borderRadius: '14px',
            width: '620px',
            maxWidth: '96vw',
            maxHeight: '88vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 24px 64px rgba(0,0,0,0.22), 0 4px 16px rgba(0,0,0,0.12)',
            border: '1px solid var(--border-color, #e2e8f0)',
            overflow: 'hidden'
          }}>

            {/* Modal Header */}
            <div style={{
              padding: '20px 24px 16px',
              borderBottom: '1px solid var(--border-color, #e2e8f0)',
              display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12
            }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--navy, #1e3a5f)' }}>
                  Add a Course to Your Dashboard
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--muted, #64748b)' }}>
                  Browse the Current Academic Year (2026–27) catalog and claim a course.
                </p>
              </div>
              <button
                onClick={() => setShowAddCourseModal(false)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--muted, #64748b)', fontSize: 20, lineHeight: 1,
                  padding: '2px 6px', borderRadius: 6,
                  transition: 'background 0.15s'
                }}
                title="Close"
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-alt, #f1f5f9)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >✕</button>
            </div>

            {/* Search Bar */}
            <div style={{ padding: '14px 24px 10px', borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
              <div style={{ position: 'relative' }}>
                <svg
                  width="15" height="15"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                    color: 'var(--muted, #64748b)', pointerEvents: 'none'
                  }}
                >
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  autoFocus
                  type="text"
                  placeholder="Search by course name, code, ID or semester…"
                  value={addCourseSearch}
                  onChange={e => setAddCourseSearch(e.target.value)}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    padding: '9px 12px 9px 36px',
                    border: '1.5px solid var(--border-color, #cbd5e1)',
                    borderRadius: 8, fontSize: 13.5,
                    color: 'var(--text, #1e293b)',
                    background: 'var(--bg-input, #f8fafc)',
                    outline: 'none',
                    transition: 'border-color 0.15s'
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--teal, #0d9488)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border-color, #cbd5e1)'}
                />
              </div>
            </div>

            {/* Catalog List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 24px 16px' }}>
              {addCourseLoading ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
                  <div style={{
                    width: 32, height: 32, border: '3px solid var(--border-color)',
                    borderTopColor: 'var(--teal)', borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                    margin: '0 auto 12px'
                  }} />
                  Loading course catalog…
                </div>
              ) : (() => {
                const q = addCourseSearch.trim().toLowerCase();
                const filtered = catalogCourses.filter(c =>
                  !q ||
                  (c.name && c.name.toLowerCase().includes(q)) ||
                  (c.code && c.code.toLowerCase().includes(q)) ||
                  (c.courseId && c.courseId.toLowerCase().includes(q)) ||
                  (c.semester && c.semester.toLowerCase().includes(q))
                );

                if (filtered.length === 0) {
                  return (
                    <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
                      <div style={{ fontSize: 32, marginBottom: 10 }}>🔍</div>
                      {q
                        ? `No courses match "${addCourseSearch}". Try a different name or code.`
                        : 'No courses in the 2026–27 catalog yet. Ask your Admin to add courses.'}
                    </div>
                  );
                }

                return filtered.map(c => {
                  // Check if current user already owns this course
                  const alreadyOwned = c.courseAccesses?.some(a => a.userId === user?.id);
                  // Display assigned faculty info
                  const assignedFaculty = c.facultyName || c.faculty?.name ||
                    c.courseAccesses?.find(a => a.accessLevel === 'owner')?.user?.name ||
                    null;
                  const isAssigning = addCourseAssigning === c.id;

                  return (
                    <div
                      key={c.id || c.courseId}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        gap: 14,
                        padding: '12px 14px',
                        marginTop: 8,
                        borderRadius: 10,
                        border: `1.5px solid ${alreadyOwned ? 'rgba(13,148,136,0.3)' : 'var(--border-color, #e2e8f0)'}`,
                        background: alreadyOwned ? 'rgba(13,148,136,0.04)' : 'var(--bg-card, #fff)',
                        transition: 'border-color 0.15s, box-shadow 0.15s'
                      }}
                    >
                      {/* Course Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--navy, #1e3a5f)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {c.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 3, display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {c.code && (
                            <span style={{ fontFamily: 'monospace', background: 'rgba(30,58,138,0.07)', padding: '1px 5px', borderRadius: 4, fontWeight: 600 }}>
                              {c.code}
                            </span>
                          )}
                          <span>AY: {c.academicYear || '2026–27'}</span>
                          {c.semester && <span>Sem: {c.semester}</span>}
                          {c.credits && <span>{c.credits} cr</span>}
                        </div>
                        <div style={{ marginTop: 5, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {alreadyOwned ? (
                            <span style={{
                              fontSize: 10.5, padding: '2px 8px', borderRadius: 20,
                              background: 'rgba(13,148,136,0.12)', color: 'var(--teal, #0d9488)',
                              fontWeight: 700, border: '1px solid rgba(13,148,136,0.25)'
                            }}>✓ Already on your dashboard</span>
                          ) : (
                            <span style={{
                              fontSize: 10.5, padding: '2px 8px', borderRadius: 20,
                              background: assignedFaculty
                                ? 'rgba(234,179,8,0.1)'
                                : 'rgba(100,116,139,0.08)',
                              color: assignedFaculty ? '#92400e' : 'var(--muted)',
                              border: `1px solid ${assignedFaculty ? 'rgba(234,179,8,0.25)' : 'var(--border-color)'}`
                            }}>
                              Faculty: {assignedFaculty || 'Unassigned'}
                            </span>
                          )}
                          {c.courseType && (
                            <span style={{
                              fontSize: 10.5, padding: '2px 8px', borderRadius: 20,
                              background: 'rgba(30,58,138,0.07)', color: 'var(--navy)',
                              border: '1px solid rgba(30,58,138,0.12)'
                            }}>{c.courseType}</span>
                          )}
                        </div>
                      </div>

                      {/* Action Button */}
                      <div style={{ flexShrink: 0 }}>
                        {alreadyOwned ? (
                          <span style={{ fontSize: 20, color: 'var(--teal, #0d9488)' }}>✓</span>
                        ) : (
                          <button
                            className="btn teal small"
                            disabled={!!addCourseAssigning}
                            onClick={() => handleSelfAssign(c.id, c.name)}
                            style={{
                              minWidth: 120,
                              opacity: addCourseAssigning && !isAssigning ? 0.6 : 1,
                              display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center'
                            }}
                          >
                            {isAssigning ? (
                              <>
                                <div style={{
                                  width: 12, height: 12,
                                  border: '2px solid rgba(255,255,255,0.4)',
                                  borderTopColor: '#fff',
                                  borderRadius: '50%',
                                  animation: 'spin 0.7s linear infinite'
                                }} />
                                Adding…
                              </>
                            ) : '✚ Add to My Courses'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '12px 24px',
              borderTop: '1px solid var(--border-color, #e2e8f0)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                {addCourseLoading ? 'Loading…' : `${catalogCourses.length} course${catalogCourses.length !== 1 ? 's' : ''} in CAY 2026–27 catalog`}
              </span>
              <button
                className="btn"
                onClick={() => setShowAddCourseModal(false)}
              >Cancel</button>
            </div>
          </div>

          {/* Inline keyframe for spinner */}
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* ── CO-PO Managing Rights & Delegation Modal ── */}
      {showDelegationModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '12px',
            width: '560px',
            maxWidth: '95%',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            overflow: 'hidden',
            border: '1px solid #cbd5e1'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid #e2e8f0',
              background: '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, color: '#0f172a', fontWeight: 700 }}>
                  🛡️ Grant Departmental CO-PO Rights
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
                  Delegate full outcome attainment management authority to HODs or departmental faculty.
                </p>
              </div>
              <button
                onClick={() => setShowDelegationModal(false)}
                style={{ background: 'none', border: 'none', fontSize: 18, color: '#94a3b8', cursor: 'pointer' }}
              >✕</button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleAddDelegation} style={{ padding: '20px' }}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                  Target Department *
                </label>
                <select
                  value={delegationForm.department}
                  onChange={e => setDelegationForm({ ...delegationForm, department: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
                  required
                >
                  {DEPARTMENTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                  <option value="All Departments">All Departments (Institutional Super-Delegate)</option>
                </select>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                  Faculty / HOD Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Ramesh K. Joshi"
                  value={delegationForm.name}
                  onChange={e => setDelegationForm({ ...delegationForm, name: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
                  required
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                  Institutional Email Address *
                </label>
                <input
                  type="email"
                  placeholder="e.g. rkj.mech@coeptech.ac.in"
                  value={delegationForm.email}
                  onChange={e => setDelegationForm({ ...delegationForm, email: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                    Delegation Role
                  </label>
                  <select
                    value={delegationForm.role}
                    onChange={e => setDelegationForm({ ...delegationForm, role: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
                  >
                    <option value="HOD_DELEGATE">Head of Department (HOD)</option>
                    <option value="DEPARTMENT_COORDINATOR">Department CO-PO Coordinator</option>
                    <option value="ACADEMIC_COMMITTEE">Academic Committee Lead</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                    Access Level
                  </label>
                  <select
                    value={delegationForm.permissions}
                    onChange={e => setDelegationForm({ ...delegationForm, permissions: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
                  >
                    <option value="Full Department Attainment & Faculty Allocation">Full Managing Rights & Course Allocation</option>
                    <option value="Department Attainment Review & Approval">Review & Approval Only</option>
                  </select>
                </div>
              </div>

              <div style={{ background: '#f0f9ff', padding: '10px 12px', borderRadius: 6, border: '1px solid #bae6fd', fontSize: 11.5, color: '#0369a1', marginBottom: 16 }}>
                ℹ️ <strong>Superadmin Authority Note:</strong> The default global administrator <code>superadmin@coeptech.ac.in</code> retains overriding authority across all institutional departments at all times.
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowDelegationModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn"
                  disabled={savingDelegation}
                  style={{ background: '#0284c7', borderColor: '#0284c7', color: '#fff' }}
                >
                  {savingDelegation ? 'Granting...' : 'Confirm & Grant Delegation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
