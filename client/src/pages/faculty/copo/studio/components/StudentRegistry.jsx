import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { useToast } from '../context/ToastContext';
import { generateId } from '../utils/ui-utils';

const parseSemNumber = (val) => {
    if (val === undefined || val === null || val === '') return null;
    if (typeof val === 'number' && !isNaN(val)) return val;
    const n = Number(val);
    if (!isNaN(n) && n > 0) return n;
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
    return null;
};

const normKey = (s) => {
    if (!s) return '';
    return String(s.prn || s.misNo || s.mis || s.rollNo || s.roll || s.id || '').trim().toLowerCase();
};

const formatDiv = (val) => {
    if (val === undefined || val === null) return '—';
    const clean = String(val).trim();
    if (!clean || clean === '-' || clean === '—') return '—';
    if (/^div\b/i.test(clean)) return clean.replace(/^div/i, 'Div');
    return `Div ${clean}`;
};

export default function StudentRegistry({ st, dispatch }) {
    const { addToast } = useToast();
    const [searchQuery, setSearchQuery] = useState('');
    const [eligibleStudents, setEligibleStudents] = useState([]);
    const [loadingEligible, setLoadingEligible] = useState(false);
    const [selectedEligibleIds, setSelectedEligibleIds] = useState([]);
    const [showDirectoryPanel, setShowDirectoryPanel] = useState(false);
    const [showDownloadMenu, setShowDownloadMenu] = useState(false);
    const [downloadingPdf, setDownloadingPdf] = useState(false);
    const downloadMenuRef = useRef(null);

    const courseStudents = Array.isArray(st?.students) ? st.students : [];
    const courseId = st?.course?.courseId || st?.course?.id || st?.coursePlan?.code || st?.course?.code || 'default';
    const courseCode = st?.coursePlan?.code || st?.course?.code || courseId;
    const courseName = st?.coursePlan?.course || st?.course?.name || 'Course';
    const courseDepartment = st?.department || st?.course?.department || 'Mechanical Engineering';
    const courseProgram = st?.programName || st?.course?.programName || '';
    const courseSemester = st?.selectedSemester || st?.course?.semester || 'Sem 1';
    const courseSemNum = parseSemNumber(courseSemester) || 1;
    const courseAcadYear = st?.academicYear || st?.course?.academicYear || '2026-27';
    const courseFaculty = st?.facultyName || st?.course?.faculty || '';

    const setCourseStudents = (newStudents) => {
        dispatch({ type: 'SET_STUDENTS', payload: newStudents });
    };

    // Close export dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target)) {
                setShowDownloadMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch eligible students from Student Directory scoped strictly to Course's Dept, Branch/Programme, Semester, and Academic Year
    const fetchEligibleStudents = async () => {
        setLoadingEligible(true);
        try {
            const authToken = localStorage.getItem('app_token') || localStorage.getItem('token') || '';
            const params = new URLSearchParams();
            if (courseDepartment) params.set('department', courseDepartment);
            if (courseProgram) params.set('programName', courseProgram);
            if (courseSemNum) params.set('semester', String(courseSemNum));
            if (courseAcadYear) params.set('academicYear', courseAcadYear);

            const res = await fetch(`/api/courses/${encodeURIComponent(courseId)}/eligible-students?${params.toString()}`, {
                headers: authToken ? { 'Authorization': `Bearer ${authToken}` } : {}
            });
            if (res.ok) {
                const data = await res.json();
                setEligibleStudents(Array.isArray(data?.students) ? data.students : []);
            }
        } catch (err) {
            console.error('Error fetching eligible Student Directory list:', err);
        } finally {
            setLoadingEligible(false);
        }
    };

    useEffect(() => {
        fetchEligibleStudents();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [courseId, courseDepartment, courseProgram, courseSemNum, courseAcadYear]);

    const enrolledKeySet = useMemo(() => {
        const set = new Set();
        courseStudents.forEach((s) => {
            const k = normKey(s);
            if (k) set.add(k);
            if (s?.studentProfileId) set.add(String(s.studentProfileId).toLowerCase());
            if (s?.email && s.email !== '—') set.add(String(s.email).trim().toLowerCase());
        });
        return set;
    }, [courseStudents]);

    const availableEligible = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return eligibleStudents.filter((es) => {
            const k = normKey(es);
            const spId = String(es.studentProfileId || es.id || '').toLowerCase();
            const em = String(es.email || '').trim().toLowerCase();
            if ((k && enrolledKeySet.has(k)) || (spId && enrolledKeySet.has(spId)) || (em && em !== '—' && enrolledKeySet.has(em))) {
                return false;
            }
            if (!q) return true;
            return (
                String(es.misNo || es.prn || '').toLowerCase().includes(q) ||
                String(es.name || '').toLowerCase().includes(q) ||
                String(es.email || '').toLowerCase().includes(q)
            );
        });
    }, [eligibleStudents, enrolledKeySet, searchQuery]);

    const eligibleDivMap = useMemo(() => {
        const map = new Map();
        eligibleStudents.forEach((es) => {
            const divVal = es?.division || es?.div || '';
            if (!divVal) return;
            const k = normKey(es);
            if (k) map.set(k, divVal);
            if (es?.studentProfileId) map.set(String(es.studentProfileId).toLowerCase(), divVal);
            if (es?.id) map.set(String(es.id).toLowerCase(), divVal);
        });
        return map;
    }, [eligibleStudents]);

    const getStudentDivRaw = (s) => {
        if (!s) return '';
        const direct = s.division || s.div || '';
        if (direct) return direct;
        const k = normKey(s);
        if (k && eligibleDivMap.has(k)) return eligibleDivMap.get(k);
        const spId = String(s.studentProfileId || s.id || '').toLowerCase();
        if (spId && eligibleDivMap.has(spId)) return eligibleDivMap.get(spId);
        return '';
    };

    const filteredCourseStudents = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return courseStudents.filter((s) => {
            if (!q) return true;
            const mis = String(s.misNo || s.mis || s.rollNo || s.roll || s.prn || s.id || '').toLowerCase();
            const name = String(s.name || '').toLowerCase();
            const email = String(s.email || '').toLowerCase();
            const mobile = String(s.mobile || s.phone || '').toLowerCase();
            const divText = formatDiv(getStudentDivRaw(s)).toLowerCase();
            return mis.includes(q) || name.includes(q) || email.includes(q) || mobile.includes(q) || divText.includes(q);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [courseStudents, searchQuery, eligibleDivMap]);

    const handleRemoveCourseStudent = (id) => {
        const target = courseStudents.find((s) => s.id === id);
        setCourseStudents(courseStudents.filter((s) => s.id !== id));
        addToast(`Removed ${target?.name || target?.misNo || 'student'} from this course's roster.`, 'info');
    };

    const toCourseStudentRecord = (s) => ({
        id: s.studentProfileId || s.id || generateId(),
        studentProfileId: s.studentProfileId || s.id || undefined,
        prn: s.prn || s.misNo || s.rollNo || '',
        roll: s.prn || s.misNo || s.rollNo || '',
        rollNo: s.prn || s.misNo || s.rollNo || '',
        misNo: s.prn || s.misNo || s.rollNo || '',
        mis: s.prn || s.misNo || s.rollNo || '',
        name: s.name || '',
        mobile: s.mobile || s.phone || '—',
        phone: s.mobile || s.phone || '—',
        email: s.email || '—',
        department: s.department || courseDepartment,
        program: s.program || courseProgram,
        division: s.division || s.div || '',
        div: s.division || s.div || '',
        semester: String(s.semester || courseSemNum || '1'),
        admission: s.admission || s.admissionYear || '',
        acadYear: courseAcadYear,
        academicYear: courseAcadYear
    });

    const handleAllocateSelected = () => {
        if (selectedEligibleIds.length === 0) {
            return addToast('Select at least one student from the Student Directory list.', 'warning');
        }
        const selectedRecords = availableEligible
            .filter((es) => selectedEligibleIds.includes(es.id))
            .map(toCourseStudentRecord);
        if (selectedRecords.length === 0) return;

        setCourseStudents([...courseStudents, ...selectedRecords]);
        setSelectedEligibleIds([]);
        addToast(`Allocated ${selectedRecords.length} student${selectedRecords.length !== 1 ? 's' : ''} to ${courseCode}.`, 'success');
    };

    const handleAllocateAllEligible = () => {
        if (availableEligible.length === 0) {
            return addToast('All eligible Student Directory students are already enrolled in this subject.', 'info');
        }
        const newRecords = availableEligible.map(toCourseStudentRecord);
        setCourseStudents([...courseStudents, ...newRecords]);
        setSelectedEligibleIds([]);
        setShowDirectoryPanel(false);
        addToast(`Allocated all ${newRecords.length} eligible Student Directory students to ${courseCode}.`, 'success');
    };

    const toggleSelectEligible = (id) => {
        setSelectedEligibleIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleExportExcel = () => {
        setShowDownloadMenu(false);
        if (filteredCourseStudents.length === 0) {
            return addToast('No students in the current filtered list to export.', 'warning');
        }
        const rows = filteredCourseStudents.map((s, idx) => ({
            '#': idx + 1,
            'MIS No. / PRN': s.misNo || s.mis || s.rollNo || s.roll || s.prn || s.id || '',
            'Student Name': s.name || '',
            'Mobile Number': s.mobile || s.phone || '—',
            'Email ID': s.email || '—',
            'Department': s.department || courseDepartment,
            'Programme / Branch': s.program || courseProgram || '',
            'Semester': s.semester || String(courseSemNum || '1'),
            'DIV': formatDiv(getStudentDivRaw(s)),
            'Admission': s.admission || s.admissionYear || '',
            'Academic Year': s.academicYear || s.acadYear || courseAcadYear
        }));

        const ws = XLSX.utils.json_to_sheet(rows);
        ws['!cols'] = [
            { wch: 5 }, { wch: 18 }, { wch: 28 }, { wch: 15 }, { wch: 28 },
            { wch: 24 }, { wch: 28 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 14 }
        ];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Students List');
        const safeCode = String(courseCode || 'course').replace(/[^a-zA-Z0-9_\-]/g, '_');
        XLSX.writeFile(wb, `${safeCode}_Students_List.xlsx`);
        addToast(`Exported ${filteredCourseStudents.length} students to Excel.`, 'success');
    };

    const handleExportPdf = async () => {
        setShowDownloadMenu(false);
        if (filteredCourseStudents.length === 0) {
            return addToast('No students in the current filtered list to export.', 'warning');
        }
        setDownloadingPdf(true);
        try {
            const enrichedRows = filteredCourseStudents.map((s) => ({
                ...s,
                division: getStudentDivRaw(s),
                div: getStudentDivRaw(s)
            }));
            const authToken = localStorage.getItem('app_token') || localStorage.getItem('token') || '';
            const res = await fetch(`/api/courses/${encodeURIComponent(courseId)}/students/export-pdf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
                },
                body: JSON.stringify({
                    courseCode,
                    courseName,
                    department: courseDepartment,
                    programName: courseProgram,
                    semester: String(courseSemNum || courseSemester),
                    academicYear: courseAcadYear,
                    facultyName: courseFaculty,
                    students: enrichedRows
                })
            });

            if (!res.ok) {
                throw new Error('Failed to generate PDF');
            }

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            const safeCode = String(courseCode || 'course').replace(/[^a-zA-Z0-9_\-]/g, '_');
            a.href = url;
            a.download = `${safeCode}_Students_List.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            addToast(`Exported ${filteredCourseStudents.length} students to PDF.`, 'success');
        } catch (err) {
            console.error('PDF export error:', err);
            addToast('Failed to export PDF.', 'error');
        } finally {
            setDownloadingPdf(false);
        }
    };

    return (
        <div style={{ paddingBottom: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
                <div>
                    <h1 className="pagetitle" style={{ marginBottom: 4 }}>Student Roster</h1>
                    <div className="pagesub" style={{ marginBottom: 0, color: '#64748b', fontSize: '13px', lineHeight: '1.5' }}>
                        Subject-specific enrolled roster synchronized with the Student Directory and Student Portal.
                    </div>
                </div>

                {/* Header Actions: Fixed Read-Only Academic Year Badge + Download Students List */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span
                        title="Fixed Active Academic Year"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '8px 14px',
                            borderRadius: 8,
                            background: '#fff7ed',
                            border: '1px solid #fed7aa',
                            color: '#9a3412',
                            fontSize: 13,
                            fontWeight: 700,
                            userSelect: 'none'
                        }}
                    >
                        <span>📅</span>
                        <span>Academic Year: {courseAcadYear}</span>
                    </span>

                    <div ref={downloadMenuRef} style={{ position: 'relative' }}>
                        <button
                            type="button"
                            onClick={() => setShowDownloadMenu((prev) => !prev)}
                            disabled={downloadingPdf}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                background: '#0a4d68',
                                color: '#ffffff',
                                border: 'none',
                                padding: '9px 16px',
                                borderRadius: 8,
                                fontSize: 13,
                                fontWeight: 700,
                                cursor: downloadingPdf ? 'not-allowed' : 'pointer',
                                boxShadow: '0 2px 6px rgba(10, 77, 104, 0.2)'
                            }}
                        >
                            <span>📥</span>
                            <span>{downloadingPdf ? 'Generating PDF...' : 'Download Students List'}</span>
                            <span style={{ fontSize: 10 }}>▼</span>
                        </button>

                        {showDownloadMenu && (
                            <div style={{
                                position: 'absolute',
                                right: 0,
                                top: 'calc(100% + 6px)',
                                background: '#ffffff',
                                border: '1px solid #cbd5e1',
                                borderRadius: 8,
                                boxShadow: '0 10px 25px rgba(15, 23, 42, 0.15)',
                                minWidth: 210,
                                zIndex: 50,
                                overflow: 'hidden'
                            }}>
                                <button
                                    type="button"
                                    onClick={handleExportExcel}
                                    style={{
                                        width: '100%',
                                        textAlign: 'left',
                                        padding: '10px 14px',
                                        background: '#ffffff',
                                        border: 'none',
                                        borderBottom: '1px solid #f1f5f9',
                                        fontSize: 13,
                                        fontWeight: 600,
                                        color: '#0f172a',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; }}
                                >
                                    <span>📊</span> Export as Excel (.xlsx)
                                </button>
                                <button
                                    type="button"
                                    onClick={handleExportPdf}
                                    style={{
                                        width: '100%',
                                        textAlign: 'left',
                                        padding: '10px 14px',
                                        background: '#ffffff',
                                        border: 'none',
                                        fontSize: 13,
                                        fontWeight: 600,
                                        color: '#0f172a',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; }}
                                >
                                    <span>📄</span> Export as PDF (.pdf)
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Active Course Directory Filter Scope Banner */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                alignItems: 'center',
                padding: '10px 14px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                marginBottom: 16,
                fontSize: 12.5,
                color: '#334155'
            }}>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>Directory Scope:</span>
                <span style={{ padding: '2px 8px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 6, color: '#1e3a8a', fontWeight: 600 }}>
                    {courseDepartment}
                </span>
                {courseProgram && (
                    <span style={{ padding: '2px 8px', background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 6, color: '#5b21b6', fontWeight: 600 }}>
                        {courseProgram}
                    </span>
                )}
                <span style={{ padding: '2px 8px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 6, color: '#047857', fontWeight: 600 }}>
                    Sem {courseSemNum}
                </span>
                <span style={{ padding: '2px 8px', background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 6, color: '#9a3412', fontWeight: 600 }}>
                    AY {courseAcadYear}
                </span>
                <span style={{ marginLeft: 'auto', fontSize: 12, color: '#64748b' }}>
                    {loadingEligible ? 'Checking Student Directory...' : `${eligibleStudents.length} eligible in Student Directory`}
                </span>
            </div>

            {/* Quick Search Bar */}
            <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: 420 }}>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="🔍 Search MIS No., Name, or Email..."
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', color: '#334155', background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                        >✕</button>
                    )}
                </div>
            </div>

            {/* Enrolled Course Roster */}
            <div className="card" style={{ background: '#fff', borderRadius: '8px', padding: '24px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                    <div>
                        <h2 style={{ fontSize: '16px', color: '#1e293b', margin: 0 }}>
                            This course&apos;s enrolled roster ({filteredCourseStudents.length}{searchQuery ? ` of ${courseStudents.length}` : ''})
                        </h2>
                        <div style={{ color: '#64748b', fontSize: '11.5px', marginTop: 3 }}>
                            Students allocated to {courseCode} ({courseName}). Updates sync automatically with marks, attendance, and the Student Portal.
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                            type="button"
                            onClick={() => setShowDirectoryPanel((v) => !v)}
                            style={{
                                background: showDirectoryPanel ? '#eff6ff' : '#ffffff',
                                border: '1px solid #2563eb',
                                color: '#1d4ed8',
                                padding: '7px 13px',
                                borderRadius: '6px',
                                fontSize: '12.5px',
                                fontWeight: '600',
                                cursor: 'pointer'
                            }}
                        >
                            👥 {showDirectoryPanel ? 'Hide' : 'Allocate from'} Student Directory ({availableEligible.length} available)
                        </button>
                    </div>
                </div>

                {/* Eligible Students Selector Panel from Student Directory */}
                {showDirectoryPanel && (
                    <div style={{ background: '#f8fafc', border: '1px solid #bfdbfe', borderRadius: 8, padding: 16, marginBottom: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                            <div>
                                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1e3a8a' }}>
                                    Eligible Students from Student Directory ({availableEligible.length})
                                </div>
                                <div style={{ fontSize: 11.5, color: '#475569' }}>
                                    Strictly matched to {courseDepartment} • {courseProgram || 'Programme'} • Sem {courseSemNum} • AY {courseAcadYear}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                    type="button"
                                    onClick={handleAllocateSelected}
                                    disabled={selectedEligibleIds.length === 0}
                                    style={{
                                        background: selectedEligibleIds.length === 0 ? '#94a3b8' : '#2563eb',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '6px 12px',
                                        borderRadius: 6,
                                        fontSize: 12,
                                        fontWeight: 600,
                                        cursor: selectedEligibleIds.length === 0 ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    ✓ Allocate Selected ({selectedEligibleIds.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={handleAllocateAllEligible}
                                    disabled={availableEligible.length === 0}
                                    style={{
                                        background: availableEligible.length === 0 ? '#94a3b8' : '#059669',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '6px 12px',
                                        borderRadius: 6,
                                        fontSize: 12,
                                        fontWeight: 600,
                                        cursor: availableEligible.length === 0 ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    Allocate All Eligible ({availableEligible.length})
                                </button>
                            </div>
                        </div>

                        {loadingEligible ? (
                            <div style={{ padding: 16, textAlign: 'center', fontSize: 12.5, color: '#64748b' }}>
                                Loading eligible students from Student Directory...
                            </div>
                        ) : availableEligible.length === 0 ? (
                            <div style={{ padding: 14, textAlign: 'center', fontSize: 12.5, color: '#64748b', background: '#fff', borderRadius: 6, border: '1px dashed #cbd5e1' }}>
                                {eligibleStudents.length === 0
                                    ? `No matching students found in Student Directory for ${courseDepartment}${courseProgram ? ` (${courseProgram})` : ''}, Sem ${courseSemNum}, AY ${courseAcadYear}.`
                                    : 'All eligible students from the Student Directory are already enrolled in this course.'}
                            </div>
                        ) : (
                            <div style={{ maxHeight: 260, overflowY: 'auto', border: '1px solid #94a3b8', borderRadius: 8, background: '#fff' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                                    <thead style={{ background: '#f1f5f9', position: 'sticky', top: 0 }}>
                                        <tr>
                                            <th style={{ padding: '8px 10px', width: 36, textAlign: 'center' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={availableEligible.length > 0 && selectedEligibleIds.length === availableEligible.length}
                                                    onChange={(e) => {
                                                        if (e.target.checked) setSelectedEligibleIds(availableEligible.map((s) => s.id));
                                                        else setSelectedEligibleIds([]);
                                                    }}
                                                />
                                            </th>
                                            <th style={{ padding: '8px 10px', textAlign: 'left' }}>PRN / MIS No.</th>
                                            <th style={{ padding: '8px 10px', textAlign: 'left' }}>Name</th>
                                            <th style={{ padding: '8px 10px', textAlign: 'left' }}>Programme</th>
                                            <th style={{ padding: '8px 10px', textAlign: 'center' }}>Sem</th>
                                            <th style={{ padding: '8px 10px', textAlign: 'center' }}>DIV</th>
                                            <th style={{ padding: '8px 10px', textAlign: 'left' }}>Email</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {availableEligible.map((es) => (
                                            <tr key={es.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                                                <td style={{ padding: '7px 10px', textAlign: 'center' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedEligibleIds.includes(es.id)}
                                                        onChange={() => toggleSelectEligible(es.id)}
                                                    />
                                                </td>
                                                <td style={{ padding: '7px 10px', fontFamily: 'monospace', fontWeight: 600 }}>{es.misNo}</td>
                                                <td style={{ padding: '7px 10px', fontWeight: 600 }}>{es.name}</td>
                                                <td style={{ padding: '7px 10px', color: '#475569' }}>{es.program || '—'}</td>
                                                <td style={{ padding: '7px 10px', textAlign: 'center' }}>{es.semester}</td>
                                                <td style={{ padding: '7px 10px', textAlign: 'center', fontWeight: 600, color: '#334155' }}>
                                                    {formatDiv(es.division || es.div)}
                                                </td>
                                                <td style={{ padding: '7px 10px', color: '#2563eb' }}>{es.email}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                <div style={{ overflowX: 'auto', width: '100%', border: '1px solid #94a3b8', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', overflow: 'hidden' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#475569', width: '40px', borderBottom: '1px solid #e2e8f0' }}>#</th>
                                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', color: '#475569', width: '130px', borderBottom: '1px solid #e2e8f0' }}>MIS NO.</th>
                                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', color: '#475569', minWidth: '180px', borderBottom: '1px solid #e2e8f0' }}>NAME</th>
                                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', color: '#475569', width: '130px', borderBottom: '1px solid #e2e8f0' }}>MOBILE NUMBER</th>
                                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', color: '#475569', minWidth: '200px', borderBottom: '1px solid #e2e8f0' }}>EMAIL ID</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#475569', width: '85px', borderBottom: '1px solid #e2e8f0' }}>SEMESTER</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#475569', width: '85px', borderBottom: '1px solid #e2e8f0' }}>DIV</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#475569', width: '110px', borderBottom: '1px solid #e2e8f0' }}>ADMISSION</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#475569', width: '44px', borderBottom: '1px solid #e2e8f0' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {courseStudents.length === 0 ? (
                                <tr>
                                    <td colSpan="9" style={{ padding: '24px', textAlign: 'center', fontSize: '12.5px', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                                        No students enrolled in this course yet. Use <strong>Allocate from Student Directory</strong> above to assign eligible students.
                                    </td>
                                </tr>
                            ) : filteredCourseStudents.length === 0 ? (
                                <tr>
                                    <td colSpan="9" style={{ padding: '24px', textAlign: 'center', fontSize: '12.5px', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                                        No enrolled students match &ldquo;{searchQuery.trim()}&rdquo;.
                                    </td>
                                </tr>
                            ) : (
                                filteredCourseStudents.map((s, index) => {
                                    const misValue = s.misNo ?? s.mis ?? s.rollNo ?? s.roll ?? s.prn ?? s.id ?? '—';
                                    const nameValue = s.name || '—';
                                    const mobileValue = s.mobile || s.mobileNo || s.phone || '—';
                                    const emailValue = s.email || '—';
                                    const semValue = s.semester ?? String(courseSemNum || '1');
                                    const divValue = formatDiv(getStudentDivRaw(s));
                                    const admissionValue = s.admission || s.admissionYear || s.batchYear || '—';

                                    return (
                                        <tr key={s.id || misValue || index} style={{ borderBottom: '1px solid #e2e8f0', background: index % 2 === 0 ? '#ffffff' : '#fafbfc' }}>
                                            <td style={{ padding: '9px 12px', textAlign: 'center', fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                                                {index + 1}
                                            </td>
                                            <td style={{ padding: '9px 12px', fontFamily: 'monospace', fontSize: '12.5px', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>
                                                {misValue}
                                            </td>
                                            <td style={{ padding: '9px 12px', fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                                                {nameValue}
                                            </td>
                                            <td style={{ padding: '9px 12px', fontSize: '12.5px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                {mobileValue}
                                            </td>
                                            <td style={{ padding: '9px 12px', fontSize: '12.5px', color: '#2563eb' }}>
                                                {emailValue}
                                            </td>
                                            <td style={{ padding: '9px 12px', textAlign: 'center', fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>
                                                {semValue}
                                            </td>
                                            <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                                                <span style={{
                                                    display: 'inline-block',
                                                    padding: '2px 8px',
                                                    borderRadius: 6,
                                                    background: divValue === '—' ? '#f1f5f9' : '#eff6ff',
                                                    border: divValue === '—' ? '1px solid #e2e8f0' : '1px solid #bfdbfe',
                                                    color: divValue === '—' ? '#64748b' : '#1e3a8a',
                                                    fontSize: '11.5px',
                                                    fontWeight: 700,
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    {divValue}
                                                </span>
                                            </td>
                                            <td style={{ padding: '9px 12px', textAlign: 'center', fontSize: '12.5px', color: '#475569', whiteSpace: 'nowrap' }}>
                                                {admissionValue}
                                            </td>
                                            <td style={{ padding: '9px 10px', textAlign: 'center' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveCourseStudent(s.id)}
                                                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}
                                                    title="Remove student from this course"
                                                >×</button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
