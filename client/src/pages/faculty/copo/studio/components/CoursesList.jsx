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
  const [myFacultyProfile, setMyFacultyProfile] = useState(null);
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

  // ── Modal & UI Section States ──
  const [showDelegationsSection, setShowDelegationsSection] = useState(true);
  const [showFacultySection, setShowFacultySection] = useState(true);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [addCourseMode, setAddCourseMode] = useState('cascading');
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [addCourseSearch, setAddCourseSearch] = useState('');
  const [addCourseLoading, setAddCourseLoading] = useState(false);
  const [addCourseAssigning, setAddCourseAssigning] = useState(null);

  // ── Cascading Add/Assign Modal Workflow States ──
  const [cascadingDept, setCascadingDept] = useState(user?.department || 'Mechanical Engineering');
  const [cascadingProgram, setCascadingProgram] = useState('');
  const [cascadingProgramsList, setCascadingProgramsList] = useState([]);
  const [cascadingSem, setCascadingSem] = useState('SEM1');
  const [cascadingCourseId, setCascadingCourseId] = useState('');
  const [cascadingFacultyId, setCascadingFacultyId] = useState('');
  const [cascadingAssigning, setCascadingAssigning] = useState(false);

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

  const buildProgramList = (plannerPrograms = [], registryPrograms = [], targetDept = '') => {
    const targetClean = String(targetDept || '').toLowerCase().trim();
    const map = new Map();
    const addProg = (p) => {
      if (!p || !p.name) return;
      if (targetClean && targetClean !== 'all' && p.department) {
        const pd = String(p.department).toLowerCase().trim();
        if (pd !== targetClean && !pd.includes(targetClean) && !targetClean.includes(pd)) return;
      }
      const key = String(p.name || p.code || p.id).toLowerCase().trim();
      const existing = map.get(key) || {};
      const hint = `${p.type || ''} ${p.level || ''} ${p.degreeLevel || ''} ${p.degree || ''} ${p.name || ''}`.toLowerCase();
      const isPhd = hint.includes('phd') || hint.includes('ph.d');
      const isPg = !isPhd && (hint.includes('pg') || hint.includes('mtech') || hint.includes('m.tech') || hint.includes('m.e') || hint.includes('master'));
      const inferredLevel = p.level || p.degreeLevel || existing.degreeLevel || (isPhd ? 'PhD' : isPg ? 'PG' : 'UG');
      const semArr = Array.isArray(p.semesters) && p.semesters.length > 0
        ? p.semesters
        : (Array.isArray(existing.semesters) && existing.semesters.length > 0
          ? existing.semesters
          : Array.from({ length: p.durationYears ? Number(p.durationYears) * 2 : (inferredLevel === 'PhD' ? 6 : inferredLevel === 'PG' ? 4 : 8) }, (_, i) => ({ sem: i + 1 })));
      map.set(key, {
        ...existing,
        ...p,
        degreeLevel: inferredLevel,
        semesters: semArr
      });
    };
    registryPrograms.forEach(addProg);
    plannerPrograms.forEach(addProg);
    return Array.from(map.values());
  };

  // Fetch the list of courses on mount (exclusively from Curriculum Oversight records)
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const authToken = token || localStorage.getItem('token') || localStorage.getItem('app_token');
      const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {};
      const [coursesRes, usersRes, profileRes] = await Promise.all([
        fetch(`/api/courses`, { headers }),
        fetch(`/api/users`, { headers }).catch(() => null),
        !isAdmin ? fetch(`/api/profile/me`, { headers }).catch(() => null) : Promise.resolve(null),
      ]);

      if (profileRes && profileRes.ok) {
        try {
          const profData = await profileRes.json();
          setMyFacultyProfile(profData || null);
          if (!user?.department && profData?.department) {
            setSelectedDept(profData.department);
          }
        } catch {
          setMyFacultyProfile(null);
        }
      }

      if (coursesRes.ok) {
        const data = await coursesRes.json();
        const list = Array.isArray(data) ? data : [];
        setCourses(list);
        try { localStorage.setItem('cached_copo_courses', JSON.stringify(list)); } catch { }
      } else {
        console.warn("Failed to load courses from API, checking cache");
        const cached = localStorage.getItem('cached_copo_courses');
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            setCourses(Array.isArray(parsed) ? parsed : []);
          } catch {
            setCourses([]);
          }
        } else {
          setCourses([]);
        }
      }

      if (usersRes && usersRes.ok) {
        const usersData = await usersRes.json();
        setUsersList(Array.isArray(usersData) ? usersData : []);
      }
    } catch (err) {
      console.warn("API fetch error:", err);
      const cached = localStorage.getItem('cached_copo_courses');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setCourses(Array.isArray(parsed) ? parsed : []);
        } catch {
          setCourses([]);
        }
      } else {
        setCourses([]);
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
    let cancelled = false;
    setSelectedProgram('ALL');
    setCaySemester('ALL');

    const fetchPrograms = async () => {
      if (!selectedDept || selectedDept === 'ALL') {
        setDeptPrograms([]);
        return;
      }
      try {
        setLoadingDeptPrograms(true);
        const authToken = token || localStorage.getItem('token') || localStorage.getItem('app_token');
        const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {};

        const [plannerRes, progRes] = await Promise.allSettled([
          fetch(`/api/v2/academic-planner?department=${encodeURIComponent(selectedDept)}`, { headers }),
          fetch(`/api/programs?department=${encodeURIComponent(selectedDept)}`, { headers })
        ]);

        let plannerPrograms = [];
        if (plannerRes.status === 'fulfilled' && plannerRes.value.ok) {
          const pData = await plannerRes.value.json();
          plannerPrograms = Array.isArray(pData?.programs) ? pData.programs : [];
        }

        let registryPrograms = [];
        if (progRes.status === 'fulfilled' && progRes.value.ok) {
          const rData = await progRes.value.json();
          registryPrograms = Array.isArray(rData) ? rData : (rData?.programs || rData?.data || []);
        }

        if (!cancelled) {
          setDeptPrograms(buildProgramList(plannerPrograms, registryPrograms, selectedDept));
        }
      } catch (err) {
        console.warn("Error fetching department programs", err);
      } finally {
        if (!cancelled) setLoadingDeptPrograms(false);
      }
    };
    fetchPrograms();
    return () => { cancelled = true; };
  }, [selectedDept, token]);

  // Fetch central delegations
  const fetchDelegations = async () => {
    try {
      setLoadingDelegations(true);
      const authToken = token || localStorage.getItem('token') || localStorage.getItem('app_token');
      const res = await fetch(`/api/v2/copo/delegations`, {
        headers: authToken ? { 'Authorization': `Bearer ${authToken}` } : {}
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
      const authToken = token || localStorage.getItem('token') || localStorage.getItem('app_token');
      const res = await fetch(`/api/v2/copo/delegations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}) },
        body: JSON.stringify({
          ...delegationForm,
          department: delegationForm.department || (selectedDept !== 'ALL' ? selectedDept : 'Mechanical Engineering')
        })
      });
      if (res.ok) {
        addToast(`CO-PO Managing rights granted to ${delegationForm.email}`, "success");
        setDelegationForm({
          email: '',
          name: '',
          department: selectedDept !== 'ALL' ? selectedDept : 'Mechanical Engineering',
          role: 'HOD_DELEGATE',
          permissions: 'Full Department Attainment & Faculty Allocation'
        });
        await fetchDelegations();
      } else {
        const err = await res.json().catch(() => ({}));
        addToast(err.error || "Failed to delegate rights", "error");
      }
    } catch (err) {
      addToast("Network error creating delegation", "error");
    } finally {
      setSavingDelegation(false);
    }
  };

  const handleRevokeDelegation = async (emailOrId, displayEmail) => {
    const checkEmail = displayEmail || emailOrId;
    if (checkEmail === 'superadmin@coeptech.ac.in') {
      return addToast("Cannot revoke primary Superadmin institutional authority.", "warning");
    }
    if (!(await confirmAction(`Revoke CO-PO management rights for ${checkEmail}?`))) return;
    try {
      const authToken = token || localStorage.getItem('token') || localStorage.getItem('app_token');
      const res = await fetch(`/api/v2/copo/delegations?email=${encodeURIComponent(checkEmail)}`, {
        method: 'DELETE',
        headers: authToken ? { 'Authorization': `Bearer ${authToken}` } : {}
      });
      if (res.ok) {
        addToast(`Delegation for ${checkEmail} revoked.`, "success");
        await fetchDelegations();
      } else {
        const err = await res.json().catch(() => ({}));
        addToast(err.error || "Failed to revoke delegation", "error");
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

  // Fetch programs for cascading assignment modal
  useEffect(() => {
    let cancelled = false;
    setCascadingProgram('ALL');
    setCascadingSem('SEM1');
    setCascadingCourseId('');

    const fetchCascadingPrograms = async () => {
      if (!cascadingDept || cascadingDept === 'ALL') {
        setCascadingProgramsList([]);
        return;
      }
      try {
        const authToken = token || localStorage.getItem('token') || localStorage.getItem('app_token');
        const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {};
        const [plannerRes, progRes] = await Promise.allSettled([
          fetch(`/api/v2/academic-planner?department=${encodeURIComponent(cascadingDept)}`, { headers }),
          fetch(`/api/programs?department=${encodeURIComponent(cascadingDept)}`, { headers })
        ]);
        let plannerPrograms = [];
        if (plannerRes.status === 'fulfilled' && plannerRes.value.ok) {
          const pData = await plannerRes.value.json();
          plannerPrograms = Array.isArray(pData?.programs) ? pData.programs : [];
        }
        let registryPrograms = [];
        if (progRes.status === 'fulfilled' && progRes.value.ok) {
          const rData = await progRes.value.json();
          registryPrograms = Array.isArray(rData) ? rData : (rData?.programs || rData?.data || []);
        }
        if (!cancelled) {
          setCascadingProgramsList(buildProgramList(plannerPrograms, registryPrograms, cascadingDept));
        }
      } catch (err) {
        console.warn("Error fetching cascading programs", err);
      }
    };
    fetchCascadingPrograms();
    return () => { cancelled = true; };
  }, [cascadingDept, token]);

  // Execute cascading course assignment to faculty
  const handleCascadingAssign = async (e) => {
    if (e) e.preventDefault();
    if (!cascadingCourseId) return addToast("Please select a course to map", "warning");
    if (!cascadingFacultyId) return addToast("Please select a department faculty member", "warning");

    setCascadingAssigning(true);
    try {
      const res = await fetch(`/api/users/${cascadingFacultyId}/course-access`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ courseId: cascadingCourseId, accessLevel: 'owner' })
      });
      if (res.ok) {
        const safeList = Array.isArray(courses) ? courses : [];
        const safeCat = Array.isArray(catalogCourses) ? catalogCourses : [];
        const safeUsers = Array.isArray(usersList) ? usersList : [];
        const selectedC = safeList.find(c => c && (c.id === cascadingCourseId || c.courseId === cascadingCourseId)) || safeCat.find(c => c && (c.id === cascadingCourseId));
        const facultyUser = safeUsers.find(u => u && u.id === cascadingFacultyId);
        addToast(`Course ${selectedC?.name || ''} successfully assigned to ${facultyUser?.name || 'Faculty'}!`, "success");
        setShowAddCourseModal(false);
        setCascadingCourseId('');
        fetchCourses();
      } else {
        const err = await res.json();
        addToast(err.error || "Failed to assign course", "error");
      }
    } catch (err) {
      addToast("Network error during course assignment", "error");
    } finally {
      setCascadingAssigning(false);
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

  const normalizeFacultyName = (val) => String(val || '')
    .replace(/\b(dr|prof|mr|mrs|ms|shri|smt)\.?\s+/gi, ' ')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

  const isCourseAssignedToFaculty = (c) => {
    if (!c) return false;
    const userIds = [
      user?.id,
      user?.userId,
      user?.facultyProfileId,
      myFacultyProfile?.id,
      myFacultyProfile?.userId,
    ].map(v => String(v || '').trim()).filter(Boolean);

    const userEmails = [
      user?.email,
      myFacultyProfile?.universityEmail,
      myFacultyProfile?.personalEmail,
      myFacultyProfile?.user?.email,
    ].map(v => String(v || '').trim().toLowerCase()).filter(Boolean);

    const profileFullName = [myFacultyProfile?.firstName, myFacultyProfile?.lastName]
      .filter(Boolean)
      .join(' ');
    const userNames = [
      user?.name,
      user?.fullName,
      profileFullName,
      myFacultyProfile?.name,
    ].map(normalizeFacultyName).filter(Boolean);

    if (Array.isArray(c.courseAccesses)) {
      const matchedAccess = c.courseAccesses.some(a =>
        (a?.userId && userIds.includes(String(a.userId).trim())) ||
        (a?.email && userEmails.includes(String(a.email).trim().toLowerCase()))
      );
      if (matchedAccess) return true;
    }

    if (Array.isArray(c.assignments)) {
      const matchedAssignment = c.assignments.some(a => {
        if (!a) return false;
        const aid = String(a.facultyId || a.id || a.userId || '').trim();
        if (aid && userIds.includes(aid)) return true;
        const aemail = String(a.facultyEmail || a.email || '').trim().toLowerCase();
        if (aemail && userEmails.includes(aemail)) return true;
        const aname = normalizeFacultyName(a.facultyName || a.name);
        if (aname && userNames.includes(aname)) return true;
        return false;
      });
      if (matchedAssignment) return true;
    }

    if (Array.isArray(c.assignedFacultyIds) && c.assignedFacultyIds.some(id => userIds.includes(String(id || '').trim()))) {
      return true;
    }
    if (Array.isArray(c.assignedFacultyEmails) && c.assignedFacultyEmails.some(em => userEmails.includes(String(em || '').trim().toLowerCase()))) {
      return true;
    }

    const directFacultyId = String(c.facultyId || (typeof c.faculty === 'object' ? c.faculty?.id : '') || '').trim();
    if (directFacultyId && userIds.includes(directFacultyId)) return true;

    const directFacultyEmail = String(c.facultyEmail || (typeof c.faculty === 'object' ? c.faculty?.email : '') || '').trim().toLowerCase();
    if (directFacultyEmail && userEmails.includes(directFacultyEmail)) return true;

    const rawFacultyNames = [
      typeof c.faculty === 'string' ? c.faculty : c.faculty?.name,
      c.facultyName,
    ].filter(Boolean);

    for (const raw of rawFacultyNames) {
      const parts = String(raw).split(/[,;&]/).map(normalizeFacultyName).filter(Boolean);
      if (parts.some(p => userNames.includes(p))) return true;
    }

    return false;
  };

  const getRole = (c) => {
    if (isAdmin) return 'admin';
    if (c.courseAccesses && c.courseAccesses.length > 0) {
      const access = c.courseAccesses.find(a => a.userId === user?.id);
      if (access) return access.accessLevel === 'owner' ? 'owner' : 'viewer';
    }
    return isCourseAssignedToFaculty(c) ? 'owner' : 'viewer';
  };

  const getSemNumber = (val) => {
    if (!val) return 0;
    const s = String(val).trim().toUpperCase();
    const numMatch = s.match(/(?:SEM(?:ESTER)?\s*)?(\d+)/i);
    if (numMatch && numMatch[1]) return parseInt(numMatch[1], 10);
    if (/\bVIII\b/.test(s) || s === "VIII") return 8;
    if (/\bVII\b/.test(s) || s === "VII") return 7;
    if (/\bVI\b/.test(s) || s === "VI") return 6;
    if (/\bIV\b/.test(s) || s === "IV") return 4;
    if (/\bV\b/.test(s) || s === "V") return 5;
    if (/\bIII\b/.test(s) || s === "III") return 3;
    if (/\bII\b/.test(s) || s === "II") return 2;
    if (/\bI\b/.test(s) || s === "I") return 1;
    return 0;
  };

  const getProgramSemesterNumbers = (progVal, programsList) => {
    if (!progVal || progVal === 'ALL') {
      const maxSems = (Array.isArray(programsList) ? programsList : []).reduce((max, p) => {
        const len = Array.isArray(p?.semesters) && p.semesters.length > 0
          ? p.semesters.length
          : (p?.degreeLevel === 'PG' ? 4 : p?.degreeLevel === 'PhD' ? 6 : 8);
        return Math.max(max, len);
      }, 0);
      const count = maxSems > 0 ? maxSems : 8;
      return Array.from({ length: count }, (_, i) => i + 1);
    }
    const normStr = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const targetNorm = normStr(progVal);
    const matchedProg = (Array.isArray(programsList) ? programsList : []).find(p =>
      normStr(p.name) === targetNorm ||
      normStr(p.code) === targetNorm ||
      normStr(p.id) === targetNorm
    );
    if (matchedProg) {
      if (Array.isArray(matchedProg.semesters) && matchedProg.semesters.length > 0) {
        const nums = matchedProg.semesters.map(s => Number(s.sem ?? s)).filter(n => !isNaN(n) && n > 0);
        if (nums.length > 0) return Array.from(new Set(nums)).sort((a, b) => a - b);
      }
      const lvl = matchedProg.degreeLevel || matchedProg.level || '';
      if (lvl === 'PG' || String(matchedProg.degree || '').toLowerCase().includes('mtech')) return [1, 2, 3, 4];
      if (lvl === 'PhD') return [1, 2, 3, 4, 5, 6];
      return [1, 2, 3, 4, 5, 6, 7, 8];
    }
    const hint = String(progVal).toLowerCase();
    if (hint.includes('mtech') || hint.includes('m.tech') || hint.includes('pg')) return [1, 2, 3, 4];
    if (hint.includes('phd') || hint.includes('ph.d')) return [1, 2, 3, 4, 5, 6];
    return [1, 2, 3, 4, 5, 6, 7, 8];
  };

  const availableSemesters = getProgramSemesterNumbers(selectedProgram, deptPrograms);

  useEffect(() => {
    if (caySemester !== 'ALL') {
      const currNum = getSemNumber(caySemester);
      if (!currNum || !availableSemesters.includes(currNum)) {
        setCaySemester('ALL');
      }
    }
  }, [selectedProgram, deptPrograms]);

  if (loading) return <div style={{ padding: 20 }}><span className="skeleton" style={{ height: 40 }} /></div>;
  if (error) return <div style={{ padding: 20, color: 'var(--red)' }}>{error}</div>;

  const matchAcadYear = (course, filterVal) => {
    if (!course) return false;
    if (!filterVal || filterVal === 'ALL') return true;
    const ay = String(course.academicYear || '2026-27').replace(/–/g, '-').trim();
    const target = String(filterVal).replace(/–/g, '-').trim();
    return ay.startsWith(target);
  };

  const matchSemester = (course, filterVal) => {
    if (!course) return false;
    if (!filterVal || filterVal === 'ALL') return true;
    const targetSem = getSemNumber(filterVal);
    if (!targetSem) return true;
    const courseSem = Number(course.semesterNumber) || getSemNumber(course.semester || course.selectedSemester || '');
    return courseSem === targetSem;
  };

  const matchSearch = (course, query) => {
    if (!course) return false;
    const q = String(query || '').trim().toLowerCase();
    if (!q) return true;
    const assignmentNames = Array.isArray(course.assignments)
      ? course.assignments.map(a => `${a?.facultyName || ''} ${a?.name || ''}`).join(' ')
      : '';
    const semNum = Number(course.semesterNumber) || getSemNumber(course.semester || course.selectedSemester || '');
    const semLabel = semNum ? `sem ${semNum} semester ${semNum}` : '';
    return [
      course.name,
      course.title,
      course.course,
      course.courseId,
      course.code,
      course.courseType,
      course.category,
      course.semester,
      course.selectedSemester,
      semLabel,
      course.academicYear,
      typeof course.faculty === 'string' ? course.faculty : course.faculty?.name,
      course.facultyName,
      assignmentNames,
      course.programName,
      course.programmeName,
      course.branch,
      course.department,
    ].some(field => field && typeof field !== 'object' && String(field).toLowerCase().includes(q));
  };

  const matchDept = (course, dept) => {
    if (!course) return false;
    if (!dept || dept === 'ALL') return true;
    const cd = String(course.department || '').toLowerCase().trim();
    const d = String(dept || '').toLowerCase().trim();
    return cd === d || cd.includes(d) || d.includes(cd);
  };

  const matchProgram = (course, prog) => {
    if (!course) return false;
    if (!prog || prog === 'ALL') return true;
    const normStr = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const pNorm = normStr(prog);
    const matchedProg = (Array.isArray(deptPrograms) ? deptPrograms : []).find(p =>
      normStr(p.name) === pNorm || normStr(p.code) === pNorm || normStr(p.id) === pNorm
    );
    const candidates = [
      course.programName,
      course.programmeName,
      course.program,
      course.branch,
      course.programId,
      course.programCode
    ].map(normStr).filter(Boolean);

    if (candidates.includes(pNorm)) return true;
    if (matchedProg) {
      const mNames = [matchedProg.name, matchedProg.code, matchedProg.id].map(normStr).filter(Boolean);
      return candidates.some(c => mNames.includes(c));
    }
    return false;
  };

  const scopedCourses = isAdmin
    ? (Array.isArray(courses) ? courses : [])
    : (Array.isArray(courses) ? courses.filter(isCourseAssignedToFaculty) : []);

  const unifiedFilteredCourses = scopedCourses
    .filter(c =>
      c &&
      matchDept(c, selectedDept) &&
      matchProgram(c, selectedProgram) &&
      matchAcadYear(c, cayAcadYear) &&
      matchSemester(c, caySemester) &&
      matchSearch(c, courseSearch)
    )
    .sort((a, b) => {
      const semA = Number(a.semesterNumber) || getSemNumber(a.semester || a.selectedSemester || '0');
      const semB = Number(b.semesterNumber) || getSemNumber(b.semester || b.selectedSemester || '0');
      if (semA !== semB) return semA - semB;
      const codeA = String(a.code || a.courseId || '').toLowerCase();
      const codeB = String(b.code || b.courseId || '').toLowerCase();
      if (codeA !== codeB) return codeA.localeCompare(codeB);
      const nameA = String(a.name || a.title || '').toLowerCase();
      const nameB = String(b.name || b.title || '').toLowerCase();
      return nameA.localeCompare(nameB);
    });

  const filteredFacultyUsers = (Array.isArray(usersList) ? usersList : []).filter(u => {
    if (!u) return false;
    if (!selectedDept || selectedDept === 'ALL') return true;
    if (u.role === 'admin' || u.email === 'superadmin@coeptech.ac.in') return true;
    const uDept = String(u.department || '').toLowerCase().trim();
    const sDept = String(selectedDept || '').toLowerCase().trim();
    return !u.department || uDept === sDept || uDept.includes(sDept) || sDept.includes(uDept);
  });

  const getInitials = (name) => {
    if (!name || typeof name !== 'string') return 'FA';
    const clean = name.trim();
    if (!clean) return 'FA';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'FA';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase() || 'FA';
    const first = parts[0]?.[0] || '';
    const last = parts[parts.length - 1]?.[0] || '';
    return (first + last).toUpperCase() || 'FA';
  };

  const defaultDept = user?.department || 'Mechanical Engineering';
  const defaultYear = activeYearLabel || '2026-27';
  const totalCoursesCount = unifiedFilteredCourses.length;
  const compliantCoursesCount = unifiedFilteredCourses.filter(c => Boolean(c?.coStatements?.length || c?.courseOutcomes?.length)).length;
  const outcomeCoveragePct = totalCoursesCount > 0 ? Math.round((compliantCoursesCount / totalCoursesCount) * 100) : 100;
  const isFiltered = selectedDept !== defaultDept || selectedProgram !== 'ALL' || cayAcadYear !== defaultYear || caySemester !== 'ALL' || Boolean(courseSearch && courseSearch.trim());

  const handleResetFilters = () => {
    setSelectedDept(defaultDept);
    setSelectedProgram('ALL');
    setCayAcadYear(defaultYear);
    setCaySemester('ALL');
    setCourseSearch('');
  };

  const renderCourseTable = (title, coursesList) => (
    <div className="card" style={{ padding: '24px 26px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: coursesList.length > 0 ? 18 : 10 }}>
        <div>
          <h2 style={{ fontSize: 16.5, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, letterSpacing: '-0.015em' }}>
            <span>{title}</span>
            <span style={{ fontSize: 12, color: '#2563eb', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 16, padding: '2px 9px', fontWeight: 700 }}>
              {coursesList.length} course{coursesList.length !== 1 ? 's' : ''}
            </span>
          </h2>
          <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 3 }}>
            Showing {coursesList.length} of {scopedCourses.length} {isAdmin ? 'total registered academic offerings' : 'assigned academic offerings'}
          </div>
        </div>

        {isFiltered && (
          <button
            className="btn ghost small"
            onClick={handleResetFilters}
            style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            ✕ Clear Active Filters
          </button>
        )}
      </div>

      {coursesList.length === 0 ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b', fontSize: 14, background: '#f8fafc', borderRadius: 12, border: '1.5px dashed #cbd5e1' }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>🔍</div>
          <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>No Courses Found</div>
          <div style={{ maxWidth: 460, margin: '0 auto', fontSize: 13, lineHeight: 1.5 }}>
            {scopedCourses.length === 0 && !isAdmin
              ? 'Your account does not have any courses assigned yet. Once subjects are assigned to you in Load Distribution, they will appear here automatically.'
              : courseSearch.trim()
                ? `No courses match query “${courseSearch.trim()}”. Try searching with a different course code, title, or category.`
                : 'No courses match the selected scope criteria. Try selecting "All Programs" or resetting your query filters.'}
          </div>
          {isFiltered && (
            <button
              className="btn small"
              onClick={handleResetFilters}
              style={{ marginTop: 14 }}
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="tablewrap">
          <table className="data">
            <thead>
              <tr>
                <th className="left" style={{ minWidth: 260 }}>Course &amp; Faculty In-Charge</th>
                <th style={{ width: 85 }}>Code</th>
                <th style={{ width: 80 }}>Category</th>
                <th style={{ width: 75 }}>Credits</th>
                <th style={{ width: 95 }}>Acad. Year</th>
                <th style={{ width: 85 }}>Semester</th>
                <th style={{ width: 125 }}>Teaching (L-P-T-S)</th>
                <th style={{ width: 145 }}>Evaluation (TA/MSE/ESE)</th>
                <th style={{ width: 75 }}>COs</th>
                <th style={{ width: 95 }}>Your Role</th>
                <th style={{ width: 175, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coursesList.map(c => {
                const role = getRole(c);
                const l = Number(c.lectureHrs ?? c.L ?? (c.ltp ? c.ltp.split('-')[0] : 0)) || 0;
                const p = Number(c.practicalHrs ?? c.P ?? (c.ltp ? c.ltp.split('-')[1] : 0)) || 0;
                const t = Number(c.tutorialHrs ?? c.T ?? (c.ltp ? c.ltp.split('-')[2] : 0)) || 0;
                const s = Number(c.selfStudyHrs ?? c.S ?? (c.ltp ? c.ltp.split('-')[3] : 0)) || 0;
                const te = c.theoryTE || 20;
                const mse = c.theoryMSE || 30;
                const ese = c.theoryESE || 50;

                const semRaw = c.semester || c.selectedSemester || '1';
                const semClean = String(semRaw).replace(/^Sem(?:ester)?\s*/i, '').trim();
                const displaySemester = semClean || '1';

                let facultyNameDisplay = 'Unassigned';
                if (Array.isArray(c.assignments) && c.assignments.length > 0) {
                  const names = c.assignments.map(a => a.facultyName || a.name).filter(Boolean);
                  if (names.length > 0) {
                    facultyNameDisplay = names.join(', ');
                  }
                } else if (typeof c.faculty === 'string' && c.faculty.trim() && !['Unassigned', 'Faculty Member', 'Faculty: Unassigned'].includes(c.faculty.trim())) {
                  facultyNameDisplay = c.faculty.trim();
                } else if (c.facultyName && c.facultyName.trim() && !['Unassigned', 'Faculty Member', 'Faculty: Unassigned'].includes(c.facultyName.trim())) {
                  facultyNameDisplay = c.facultyName.trim();
                } else if (c.faculty?.name && !['Unassigned', 'Faculty Member'].includes(c.faculty.name)) {
                  facultyNameDisplay = c.faculty.name;
                }
                const isAssigned = facultyNameDisplay !== 'Unassigned';

                return (
                  <tr key={c.courseId || c.id} style={{ cursor: 'pointer' }} onClick={() => onOpen(c.courseId)}>
                    <td className="left">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          className="studio-avatar"
                          style={{
                            width: 34,
                            height: 34,
                            fontSize: 11,
                            fontWeight: 700,
                            background: isAssigned ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : '#94a3b8',
                            color: '#ffffff',
                            flexShrink: 0
                          }}
                        >
                          {isAssigned ? getInitials(facultyNameDisplay) : 'UN'}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 13.5 }}>{c.name}</div>
                          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                            {c.programName || c.programmeName || c.branch || 'Programme'} • {c.department || 'Mechanical Engineering'}
                          </div>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 4 }}>
                            <span style={{
                              fontSize: 10.5,
                              color: isAssigned ? '#1e3a8a' : '#64748b',
                              padding: '1.5px 7px',
                              background: isAssigned ? '#eff6ff' : '#f1f5f9',
                              border: isAssigned ? '1px solid #bfdbfe' : '1px solid #cbd5e1',
                              borderRadius: 4,
                              fontWeight: 600
                            }}>
                              Faculty: {facultyNameDisplay}
                            </span>
                            <span style={{ fontSize: 10.5, color: '#047857', padding: '1.5px 7px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 4, fontWeight: 600 }}>
                              Sem: {displaySemester}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="mono" style={{ fontWeight: 700, color: '#2563eb', fontSize: 12 }}>
                      <span style={{ padding: '2px 7px', background: '#eff6ff', borderRadius: 4, border: '1px solid #bfdbfe' }}>
                        {c.code || 'TBD'}
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: 11.5 }}>
                      <span style={{ padding: '2px 6px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 4, fontWeight: 600, color: '#334155' }}>
                        {String(c.courseType || c.category || 'PCC').split(' — ')[0].split(' - ')[0].trim()}
                      </span>
                    </td>
                    <td className="mono" style={{ fontWeight: 700, fontSize: 12.5, color: '#0f172a' }}>
                      {c.credits || 3} cr
                    </td>
                    <td className="mono" style={{ fontSize: 12, color: '#475569' }}>{c.academicYear}</td>
                    <td className="mono" style={{ fontWeight: 700, color: '#0f172a', fontSize: 12 }}>
                      Sem {displaySemester}
                    </td>
                    <td className="mono" style={{ fontSize: 11.5, color: '#334155' }}>
                      <span style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>
                        {`${l}-${p}-${t}-${s}`}
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: 11.5, color: '#334155' }}>
                      <span style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '2px 6px', borderRadius: 4 }}>
                        {`${te}% / ${mse}% / ${ese}%`}
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      <span style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: 12, padding: '1px 7px', fontWeight: 700 }}>
                        {(c.coStatements?.length === 5 ? 6 : c.coStatements?.length) || (c.courseOutcomes?.length === 5 ? 6 : c.courseOutcomes?.length) || 6} COs
                      </span>
                    </td>
                    <td>
                      <span className={`role-badge ${role}`}>{role}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', width: 175, textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'nowrap' }}>
                        <button
                          className="btn small"
                          onClick={(e) => { e.stopPropagation(); onOpen(c.courseId); }}
                          style={{ padding: '4px 10px', fontSize: 11.5, fontWeight: 600, whiteSpace: 'nowrap' }}
                        >
                          Open →
                        </button>
                        <button
                          className="btn ghost small"
                          onClick={(e) => { e.stopPropagation(); handleDuplicate(c.courseId); }}
                          title="Duplicate Course"
                          style={{ padding: '4px 8px', fontSize: 11.5, whiteSpace: 'nowrap' }}
                        >
                          Copy
                        </button>
                        {(role === 'admin' || role === 'owner') && (
                          <button
                            className="btn danger small"
                            onClick={(e) => { e.stopPropagation(); handleDelete(c.courseId); }}
                            title="Delete Course"
                            style={{ padding: '4px 8px', fontSize: 11.5, whiteSpace: 'nowrap' }}
                          >
                            Del
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div>
      {/* ── Executive Summary Header Banner ── */}
      <div style={{ marginBottom: 20, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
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
              type="button"
              className="btn ghost"
              onClick={() => {
                setDelegationForm(prev => ({
                  ...prev,
                  department: selectedDept !== 'ALL' ? selectedDept : 'Mechanical Engineering'
                }));
                fetchDelegations();
                setShowDelegationModal(true);
              }}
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

      {/* ── Executive KPI Metrics Ribbon ── */}
      <div className="studio-kpi-grid">
        <div className="studio-kpi-card kpi-blue">
          <div className="studio-kpi-icon">📚</div>
          <div className="studio-kpi-info">
            <span className="studio-kpi-val">{totalCoursesCount}</span>
            <span className="studio-kpi-label">Courses in Scope</span>
          </div>
        </div>

        <div className="studio-kpi-card kpi-emerald">
          <div className="studio-kpi-icon">★</div>
          <div className="studio-kpi-info">
            <span className="studio-kpi-val">{activeYearLabel || '2026-27'}</span>
            <span className="studio-kpi-label">Active Academic Cycle</span>
          </div>
        </div>

        <div className="studio-kpi-card kpi-purple">
          <div className="studio-kpi-icon">👥</div>
          <div className="studio-kpi-info">
            <span className="studio-kpi-val">{filteredFacultyUsers.length}</span>
            <span className="studio-kpi-label">Department Faculty</span>
          </div>
        </div>

        <div className="studio-kpi-card kpi-amber">
          <div className="studio-kpi-icon">🎯</div>
          <div className="studio-kpi-info">
            <span className="studio-kpi-val">{outcomeCoveragePct}%</span>
            <span className="studio-kpi-label">CO Outcome Mapped</span>
          </div>
        </div>
      </div>

      {/* ── Top-Level Filter Controls Bar ── */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#1e3a8a', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
            🔍 Query Filters &amp; Scope Selectors
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11.5, color: '#047857', background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '2px 8px', borderRadius: 12, fontWeight: 600 }}>
              Central Academic Year Integration Active
            </span>
            {isFiltered && (
              <button
                onClick={handleResetFilters}
                style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: '2px 6px' }}
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16, alignItems: 'end' }}>
          {/* Department Selector */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Department
            </label>
            <select
              value={selectedDept}
              onChange={e => {
                setSelectedDept(e.target.value);
                setSelectedProgram('ALL');
                setCaySemester('ALL');
              }}
              style={{ width: '100%', height: 40, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 600, color: '#0f172a' }}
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
              onChange={e => {
                const nextProg = e.target.value;
                setSelectedProgram(nextProg);
                const nextSems = getProgramSemesterNumbers(nextProg, deptPrograms);
                const currSemNum = getSemNumber(caySemester);
                if (caySemester !== 'ALL' && (!currSemNum || !nextSems.includes(currSemNum))) {
                  setCaySemester('ALL');
                }
              }}
              style={{ width: '100%', height: 40, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 500, color: '#0f172a' }}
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
              style={{ width: '100%', height: 40, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 600, color: '#0f172a' }}
            >
              <option value="ALL">All Academic Years</option>
              {(getDropdownOptions?.() || []).map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Semester Selector (Cascaded from Sub-Branch / Program) */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Semester
            </label>
            <select
              value={caySemester}
              onChange={(e) => setCaySemester(e.target.value)}
              style={{ width: '100%', height: 40, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 500, color: '#0f172a' }}
            >
              <option value="ALL">All Semesters</option>
              {availableSemesters.map(semNum => {
                const yearLabel = semNum <= 2 ? 'First Year' : semNum <= 4 ? 'Second Year' : semNum <= 6 ? 'Third Year' : 'Final Year';
                return (
                  <option key={semNum} value={`SEM${semNum}`}>
                    {yearLabel} – Semester {semNum}
                  </option>
                );
              })}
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
                style={{ width: '100%', height: 40, padding: '7px 12px', paddingRight: 28, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', color: '#0f172a' }}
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

      {/* ── Single Dynamic Course Table (Replacing hardcoded CAY / CAYm1 / CAYm2 static accordions) ── */}
      {renderCourseTable(
        `Courses — ${selectedDept === 'ALL' ? 'All Departments' : selectedDept} ${selectedProgram !== 'ALL' ? `(${selectedProgram})` : ''} ${cayAcadYear !== 'ALL' ? `[${cayAcadYear}]` : '[All Academic Years]'}`,
        unifiedFilteredCourses
      )}

      {/* ── Add / Assign Course Modal (Cascading Workflow & Catalog Browser) ── */}
      {showAddCourseModal && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '16px'
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddCourseModal(false); }}
        >
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            width: '680px',
            maxWidth: '96vw',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
            border: '1px solid #e2e8f0',
            overflow: 'hidden'
          }}>

            {/* Modal Header */}
            <div style={{
              padding: '20px 24px 16px',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12,
              background: '#f8fafc'
            }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.01em' }}>
                  Course Assignment &amp; Catalog
                </h2>
                <p style={{ margin: '3px 0 0', fontSize: 12.5, color: '#64748b' }}>
                  Assign curriculum courses to department faculty or self-assign from the active CAY catalog.
                </p>
              </div>
              <button
                onClick={() => setShowAddCourseModal(false)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#94a3b8', fontSize: 20, lineHeight: 1, padding: 4
                }}
                title="Close"
              >✕</button>
            </div>

            {/* Workflow Mode Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', padding: '0 24px', background: '#f8fafc' }}>
              <button
                onClick={() => setAddCourseMode('cascading')}
                style={{
                  all: 'unset',
                  cursor: 'pointer',
                  padding: '12px 16px',
                  fontSize: 13,
                  fontWeight: addCourseMode === 'cascading' ? 700 : 500,
                  color: addCourseMode === 'cascading' ? '#2563eb' : '#64748b',
                  borderBottom: `2px solid ${addCourseMode === 'cascading' ? '#2563eb' : 'transparent'}`,
                  transition: 'all 0.15s ease'
                }}
              >
                Cascading Assignment (Dept → Program → Sem → Subject → Faculty)
              </button>
              <button
                onClick={() => setAddCourseMode('catalog')}
                style={{
                  all: 'unset',
                  cursor: 'pointer',
                  padding: '12px 16px',
                  fontSize: 13,
                  fontWeight: addCourseMode === 'catalog' ? 700 : 500,
                  color: addCourseMode === 'catalog' ? '#2563eb' : '#64748b',
                  borderBottom: `2px solid ${addCourseMode === 'catalog' ? '#2563eb' : 'transparent'}`,
                  transition: 'all 0.15s ease'
                }}
              >
                Browse 2026–27 Catalog
              </button>
            </div>

            {/* Modal Body: Cascading Workflow Mode */}
            {addCourseMode === 'cascading' && (
              <form onSubmit={handleCascadingAssign} style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                  {/* Step 1: Department */}
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                      1. Department Scope *
                    </label>
                    <select
                      value={cascadingDept}
                      onChange={e => {
                        setCascadingDept(e.target.value);
                        setCascadingCourseId('');
                      }}
                      style={{ width: '100%' }}
                      required
                    >
                      {DEPARTMENTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  {/* Step 2: Sub-Branch / Program */}
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                      2. Sub-Branch / Program *
                    </label>
                    <select
                      value={cascadingProgram}
                      onChange={e => {
                        const nextProg = e.target.value;
                        setCascadingProgram(nextProg);
                        const validSems = getProgramSemesterNumbers(nextProg, cascadingProgramsList);
                        const currSem = getSemNumber(cascadingSem);
                        if (cascadingSem !== 'ALL' && (!currSem || !validSems.includes(currSem))) {
                          setCascadingSem('ALL');
                        }
                        setCascadingCourseId('');
                      }}
                      style={{ width: '100%' }}
                    >
                      <option value="ALL">All Sub-Branches</option>
                      {cascadingProgramsList.map(p => (
                        <option key={p.id || p.code || p.name} value={p.name}>
                          {p.name} ({p.code || p.degreeLevel || 'UG'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                  {/* Step 3: Semester */}
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                      3. Target Semester *
                    </label>
                    <select
                      value={cascadingSem}
                      onChange={e => {
                        setCascadingSem(e.target.value);
                        setCascadingCourseId('');
                      }}
                      style={{ width: '100%' }}
                    >
                      <option value="ALL">All Semesters</option>
                      {getProgramSemesterNumbers(cascadingProgram, cascadingProgramsList).map(semNum => (
                        <option key={semNum} value={`SEM${semNum}`}>
                          Semester {semNum}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Step 4: Subject / Course Selection from Curriculum */}
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                      4. Curriculum Subject / Course *
                    </label>
                    <select
                      value={cascadingCourseId}
                      onChange={e => setCascadingCourseId(e.target.value)}
                      style={{ width: '100%' }}
                      required
                    >
                      <option value="">-- Select Subject / Course --</option>
                      {(Array.isArray(courses) ? courses : [])
                        .filter(c => {
                          if (!c) return false;
                          if (cascadingDept && cascadingDept !== 'ALL') {
                            const cd = (c.department || '').toLowerCase();
                            const sd = cascadingDept.toLowerCase();
                            if (c.department && !cd.includes(sd) && !sd.includes(cd)) return false;
                          }
                          if (cascadingProgram && cascadingProgram !== 'ALL') {
                            const normStr = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                            const pNorm = normStr(cascadingProgram);
                            const cpNorm = normStr(c.programName || c.programmeName || c.branch || '');
                            if (cpNorm !== pNorm) return false;
                          }
                          if (cascadingSem && cascadingSem !== 'ALL') {
                            const targetNum = getSemNumber(cascadingSem);
                            const courseNum = Number(c.semesterNumber) || getSemNumber(c.semester || c.selectedSemester || '');
                            if (targetNum && courseNum !== targetNum) return false;
                          }
                          return true;
                        })
                        .map(c => (
                          <option key={c.id || c.courseId} value={c.id || c.courseId}>
                            {c.name} ({c.code || c.courseId}) — {c.semester || `Sem ${c.semesterNumber || 1}`}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Step 5: Faculty Selection from Department Directory */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                    5. Assign to Department Faculty Member *
                  </label>
                  <select
                    value={cascadingFacultyId}
                    onChange={e => setCascadingFacultyId(e.target.value)}
                    style={{ width: '100%' }}
                    required
                  >
                    <option value="">-- Select Faculty from {cascadingDept} --</option>
                    {filteredFacultyUsers.map((u, idx) => (
                      <option key={u.id || u.email || idx} value={u.id}>
                        {u.name || u.email} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Auto-populated Course Details Summary Card */}
                {cascadingCourseId && (() => {
                  const c = (Array.isArray(courses) ? courses : []).find(item => item && (item.id === cascadingCourseId || item.courseId === cascadingCourseId));
                  if (!c) return null;
                  return (
                    <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 18 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', marginBottom: 6 }}>
                        ✓ Auto-Populated Curriculum Details
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: 13, color: '#0f172a' }}>
                        <span><strong>Code:</strong> {c.code || 'TBD'}</span>
                        <span>•</span>
                        <span><strong>Credits:</strong> {c.credits || 3} cr</span>
                        <span>•</span>
                        <span><strong>Category:</strong> {c.courseType || c.category || 'PCC'}</span>
                        <span>•</span>
                        <span><strong>Contact (L-T-P-S):</strong> {`${c.lectureHrs || 3}-${c.tutorialHrs || 0}-${c.practicalHrs || 0}-${c.selfStudyHrs || 0}`} hrs/wk</span>
                      </div>
                    </div>
                  );
                })()}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                  <button type="button" className="btn ghost" onClick={() => setShowAddCourseModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn" disabled={cascadingAssigning}>
                    {cascadingAssigning ? 'Mapping Course...' : '✓ Confirm & Map Course to Faculty'}
                  </button>
                </div>
              </form>
            )}

            {/* Modal Body: Quick Catalog Claim Mode */}
            {addCourseMode === 'catalog' && (
              <>
                <div style={{ padding: '14px 24px 10px', borderBottom: '1px solid #e2e8f0' }}>
                  <div style={{ position: 'relative' }}>
                    <input
                      autoFocus
                      type="text"
                      placeholder="Search by course name, code, ID or semester…"
                      value={addCourseSearch}
                      onChange={e => setAddCourseSearch(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: 8, fontSize: 13.5 }}
                    />
                  </div>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '8px 24px 16px' }}>
                  {addCourseLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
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
                        <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
                          <div style={{ fontSize: 32, marginBottom: 10 }}>🔍</div>
                          {q ? `No courses match "${addCourseSearch}".` : 'No courses in the 2026–27 catalog yet.'}
                        </div>
                      );
                    }

                    return filtered.map(c => {
                      const accesses = Array.isArray(c.courseAccesses) ? c.courseAccesses : (Array.isArray(c.courseAccess) ? c.courseAccess : []);
                      const alreadyOwned = accesses.some(a => a.userId === user?.id);
                      const isAssigning = addCourseAssigning === c.id;

                      return (
                        <div
                          key={c.id || c.courseId}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            gap: 14, padding: '12px 14px', marginTop: 8, borderRadius: 10,
                            border: `1.5px solid ${alreadyOwned ? '#a7f3d0' : '#e2e8f0'}`,
                            background: alreadyOwned ? '#ecfdf5' : '#ffffff'
                          }}
                        >
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>
                              {c.name}
                            </div>
                            <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              {c.code && <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#2563eb' }}>{c.code}</span>}
                              <span>AY: {c.academicYear || '2026–27'}</span>
                              {c.semester && <span>Sem: {c.semester}</span>}
                              {c.credits && <span>{c.credits} cr</span>}
                            </div>
                          </div>
                          <div>
                            {alreadyOwned ? (
                              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#059669', background: '#d1fae5', padding: '3px 9px', borderRadius: 12 }}>
                                ✓ Assigned
                              </span>
                            ) : (
                              <button
                                className="btn small"
                                disabled={!!addCourseAssigning}
                                onClick={() => handleSelfAssign(c.id, c.name)}
                              >
                                {isAssigning ? 'Adding…' : '+ Add to My Courses'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </>
            )}

            {/* Modal Footer */}
            <div style={{
              padding: '12px 24px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: '#f8fafc'
            }}>
              <span style={{ fontSize: 11.5, color: '#64748b' }}>
                {addCourseLoading ? 'Loading…' : `${catalogCourses.length} course${catalogCourses.length !== 1 ? 's' : ''} in CAY 2026–27 catalog`}
              </span>
              <button className="btn ghost" onClick={() => setShowAddCourseModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Manage Delegations Modal (CO-PO Access Control & Departmental Delegation) ── */}
      {showDelegationModal && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '16px'
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowDelegationModal(false); }}
        >
          <div style={{
            background: '#ffffff',
            borderRadius: '14px',
            width: '760px',
            maxWidth: '96vw',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
            overflow: 'hidden',
            border: '1px solid #cbd5e1'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '18px 24px',
              borderBottom: '1px solid #e2e8f0',
              background: '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, color: '#0f172a', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                  🛡️ Manage CO-PO Delegations
                  <span style={{ fontSize: 11, padding: '2px 9px', borderRadius: 16, background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontWeight: 700 }}>
                    {delegations.length} Active
                  </span>
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>
                  Review active departmental CO-PO delegates and grant managing authority to HODs or departmental coordinators.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDelegationModal(false)}
                style={{ background: 'none', border: 'none', fontSize: 19, color: '#94a3b8', cursor: 'pointer', padding: 4 }}
                title="Close"
              >✕</button>
            </div>

            {/* Modal Scrollable Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
              {/* Active Delegations Table */}
              <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>
                  Active Departmental Delegations {loadingDelegations && '(Refreshing...)'}
                </div>
                <div className="tablewrap" style={{ border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
                  <table className="data" style={{ fontSize: 12.5, margin: 0 }}>
                    <thead>
                      <tr>
                        <th className="left">Delegate / Admin</th>
                        <th className="left">Department Scope</th>
                        <th>Role</th>
                        <th className="left">Rights</th>
                        <th style={{ width: 90 }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ background: '#f8fafc' }}>
                        <td className="left">
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>Institutional Super Administrator</div>
                          <div className="muted" style={{ fontSize: 11 }}>superadmin@coeptech.ac.in</div>
                        </td>
                        <td className="left">All Departments</td>
                        <td><span className="role-badge admin">Superadmin</span></td>
                        <td className="left" style={{ color: '#2563eb', fontWeight: 600 }}>Global Unrestricted Access</td>
                        <td><span style={{ fontSize: 11, color: '#94a3b8', fontStyle: 'italic' }}>Primary</span></td>
                      </tr>
                      {delegations
                        .filter(d => d.email !== 'superadmin@coeptech.ac.in')
                        .map(d => (
                          <tr key={d.id || d.email}>
                            <td className="left">
                              <div style={{ fontWeight: 600, color: '#1e293b' }}>{d.name}</div>
                              <div className="muted" style={{ fontSize: 11 }}>{d.email}</div>
                            </td>
                            <td className="left">
                              <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, background: '#f0fdf4', color: '#166534', fontWeight: 600 }}>
                                {d.department || 'Mechanical Engineering'}
                              </span>
                            </td>
                            <td>
                              <span className="role-badge owner">{d.role || 'HOD_DELEGATE'}</span>
                            </td>
                            <td className="left" style={{ fontSize: 11.5, color: '#475569' }}>
                              {d.permissions || 'Full Department Attainment & Faculty Allocation'}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn danger small"
                                onClick={() => handleRevokeDelegation(d.id, d.email)}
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

              {/* Grant New Delegation Form */}
              <form onSubmit={handleAddDelegation} style={{ background: '#f8fafc', padding: '18px 20px', borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 14 }}>
                  + Grant New Departmental CO-PO Rights
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                      Target Department *
                    </label>
                    <select
                      value={delegationForm.department}
                      onChange={e => setDelegationForm({ ...delegationForm, department: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
                      required
                    >
                      {DEPARTMENTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                      <option value="All Departments">All Departments (Institutional Super-Delegate)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                      Faculty / HOD Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Ramesh K. Joshi"
                      value={delegationForm.name}
                      onChange={e => setDelegationForm({ ...delegationForm, name: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                      Institutional Email *
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. rkj.mech@coeptech.ac.in"
                      value={delegationForm.email}
                      onChange={e => setDelegationForm({ ...delegationForm, email: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                      Delegation Role
                    </label>
                    <select
                      value={delegationForm.role}
                      onChange={e => setDelegationForm({ ...delegationForm, role: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
                    >
                      <option value="HOD_DELEGATE">Head of Department (HOD)</option>
                      <option value="DEPARTMENT_COORDINATOR">Department CO-PO Coordinator</option>
                      <option value="ACADEMIC_COMMITTEE">Academic Committee Lead</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                      Access Level
                    </label>
                    <select
                      value={delegationForm.permissions}
                      onChange={e => setDelegationForm({ ...delegationForm, permissions: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
                    >
                      <option value="Full Department Attainment & Faculty Allocation">Full Managing Rights & Course Allocation</option>
                      <option value="Department Attainment Review & Approval">Review & Approval Only</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setShowDelegationModal(false)}
                  >
                    Close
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
        </div>
      )}

    </div>
  );
}
