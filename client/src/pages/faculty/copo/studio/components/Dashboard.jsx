import React, { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import SyllabusUpload from './SyllabusUpload';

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

export default function Dashboard({ st, dispatch, user }) {
    const { addToast } = useToast();
    const [facultyList, setFacultyList] = useState([]);
    const [categoryList, setCategoryList] = useState([]);

    useEffect(() => {
        const loadData = async () => {
            try {
                const token = localStorage.getItem("app_token") || localStorage.getItem("token") || "";
                const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

                // Fetch Faculty
                const facRes = await fetch(`/api/v2/academic-planner/faculty?department=${encodeURIComponent(st.department || '')}`, { headers });
                if (facRes.ok) {
                    const data = await facRes.json();
                    setFacultyList(Array.isArray(data) ? data : []);
                }

                // Fetch Categories scoped to active department & programme credit framework
                const catParams = new URLSearchParams();
                if (st.department) catParams.set('department', st.department);
                if (st.programName) catParams.set('programName', st.programName);
                const catRes = await fetch(`/api/v2/academic-planner/categories?${catParams.toString()}`, { headers });
                if (catRes.ok) {
                    const data = await catRes.json();
                    const normalized = (Array.isArray(data) ? data : []).map(c => ({
                        category: c.category || c.id || '',
                        label: c.label || c.name || c.category || c.id || ''
                    })).filter(c => c.category);
                    setCategoryList(normalized);
                }
            } catch (err) {
                console.error("Failed to fetch dashboard lookup data", err);
            }
        };
        loadData();
    }, [st.department, st.programName]);

    // Ensure Course Category Code is auto-fetched and pre-filled from curriculum/course mapping
    const rawCategoryCode = String(st.coursePlan?.category || st.course?.category || st.course?.courseType || '').trim();
    const matchedCatOption = categoryList.find(c => c.category.toLowerCase() === rawCategoryCode.toLowerCase());
    const effectiveCategoryCode = matchedCatOption ? matchedCatOption.category : rawCategoryCode;
    const categoryDisplay = matchedCatOption
        ? `${matchedCatOption.category} — ${matchedCatOption.label}`
        : (effectiveCategoryCode || '—');

    // Auto-fetch Assigned Faculty In-Charge from Load Distribution assignments
    const resolvedAssignedFaculty = (() => {
        const assignmentNames = Array.isArray(st.course?.assignments)
            ? st.course.assignments.map(a => a?.facultyName || a?.name).filter(Boolean)
            : [];
        if (assignmentNames.length > 0) return assignmentNames.join(', ');
        const candidates = [
            st.course?.facultyName,
            typeof st.course?.faculty === 'string' ? st.course.faculty : st.course?.faculty?.name,
            st.facultyName
        ].map(v => String(v || '').trim()).filter(v => v && v !== 'Unassigned' && v !== '— Select Faculty —');
        return candidates[0] || 'Unassigned';
    })();

    const academicCycleLabels = {
        CAY: 'CAY — Current Academic Year',
        CAYm1: 'CAYm1 — CAY minus 1 year',
        CAYm2: 'CAYm2 — CAY minus 2 years'
    };
    const academicCycleDisplay = academicCycleLabels[st.coursePlan?.academicCycle || 'CAY'] || (st.coursePlan?.academicCycle || 'CAY — Current Academic Year');

    const ltpParts = String(st.coursePlan?.ltp || '').split('-');
    const lHrsDisplay = ltpParts[0] !== undefined && ltpParts[0] !== '' ? ltpParts[0] : String(st.course?.lectureHrs ?? st.course?.L ?? '0');
    const tHrsDisplay = ltpParts[1] !== undefined && ltpParts[1] !== '' ? ltpParts[1] : String(st.course?.tutorialHrs ?? st.course?.T ?? '0');
    const pHrsDisplay = ltpParts[2] !== undefined && ltpParts[2] !== '' ? ltpParts[2] : String(st.course?.practicalHrs ?? st.course?.P ?? '0');
    const sHrsDisplay = ltpParts[3] !== undefined && ltpParts[3] !== '' ? ltpParts[3] : String(st.course?.selfStudyHrs ?? st.course?.S ?? '0');

    const handleAddCO = () => {
        const newCO = { id: `CO${(st.courseOutcomes || []).length + 1}`, desc: '' };
        dispatch({ type: 'SET_COURSE_OUTCOMES', val: [...(st.courseOutcomes || []), newCO] });
    };

    const handleCOChange = (index, field, value) => {
        const updatedCos = [...(st.courseOutcomes || [])];
        updatedCos[index] = { ...updatedCos[index], [field]: value };
        dispatch({ type: 'SET_COURSE_OUTCOMES', val: updatedCos });
    };

    const handleDeleteCO = (index) => {
        const updatedCos = (st.courseOutcomes || []).filter((_, i) => i !== index);
        const renumberedCos = updatedCos.map((co, i) => ({ ...co, id: `CO${i + 1}`, coNumber: `CO${i + 1}` }));
        dispatch({ type: 'SET_COURSE_OUTCOMES', val: renumberedCos });
    };

    // Helper for controlled inputs
    const handleCourseChange = (field, val) => {
        dispatch({ type: 'SET_COURSE_FIELD', field, val });
    };
    const handleRootChange = (field, val) => {
        dispatch({ type: 'SET_FIELD', field, val });
    };

    const cos = st.courseOutcomes || [];

    const cleanMax = (val, max = 100) => {
        if (val === "" || val === null || val === undefined) return "";
        const cleaned = String(val).replace(/[^0-9.]/g, "");
        const num = Number(cleaned);
        if (!isNaN(num) && num > max) return String(max);
        if (!isNaN(num) && num < 0) return "0";
        return cleaned;
    };

    const getCompWeight = (comp) => st.coursePlan?.weightage?.[comp] || (comp === 'MSE' ? '30' : comp === 'ESE' ? '50' : '7');
    const updateCompWeight = (comp, val) => {
        let cleaned = cleanMax(val, 100);
        const currentWeights = { ...(st.coursePlan?.weightage || { T1: '7', T2: '7', T3: '6', MSE: '30', ESE: '50' }) };

        const components = ['T1', 'T2', 'T3', 'MSE', 'ESE'];
        const othersTotal = components.reduce((sum, key) => {
            if (key === comp) return sum;
            return sum + (parseInt(currentWeights[key] || 0, 10));
        }, 0);

        let requestedVal = cleaned === "" ? 0 : parseInt(cleaned || 0, 10);
        if (requestedVal + othersTotal > 100) {
            const maxAllowed = Math.max(0, 100 - othersTotal);
            cleaned = String(maxAllowed);
            if (requestedVal > maxAllowed) {
                addToast(`Maximum total weightage allowed across all components (T1, T2, T3, MSE, ESE) is 100%.\n\nSetting ${comp} to ${maxAllowed}% to prevent exceeding the total limit.`, "warning");
            }
        }

        currentWeights[comp] = cleaned;
        handleCourseChange('weightage', currentWeights);
    };

    const updateDirectWeight = (val) => {
        let cleaned = cleanMax(val, 100);
        const other = Number(st.indirectWeight || 20);
        const req = Number(cleaned || 0);
        if (req + other > 100) {
            cleaned = String(Math.max(0, 100 - other));
            addToast("Combined Direct and Indirect Attainment Weight % cannot exceed 100%.", "warning");
        }
        dispatch({ type: 'SET_WEIGHTS', dw: cleaned, iw: st.indirectWeight });
    };

    const updateIndirectWeight = (val) => {
        let cleaned = cleanMax(val, 100);
        const other = Number(st.directWeight || 80);
        const req = Number(cleaned || 0);
        if (req + other > 100) {
            cleaned = String(Math.max(0, 100 - other));
            addToast("Combined Direct and Indirect Attainment Weight % cannot exceed 100%.", "warning");
        }
        dispatch({ type: 'SET_WEIGHTS', iw: cleaned, dw: st.directWeight });
    };

    const updateDirectPoWeight = (val) => {
        let cleaned = cleanMax(val, 100);
        const other = Number(st.coursePlan?.indirectPoWeight || 20);
        const req = Number(cleaned || 0);
        if (req + other > 100) {
            cleaned = String(Math.max(0, 100 - other));
            addToast("Combined Direct and Indirect PO Weight % cannot exceed 100%.", "warning");
        }
        handleCourseChange('directPoWeight', cleaned);
    };

    const updateIndirectPoWeight = (val) => {
        let cleaned = cleanMax(val, 100);
        const other = Number(st.coursePlan?.directPoWeight || 80);
        const req = Number(cleaned || 0);
        if (req + other > 100) {
            cleaned = String(Math.max(0, 100 - other));
            addToast("Combined Direct and Indirect PO Weight % cannot exceed 100%.", "warning");
        }
        handleCourseChange('indirectPoWeight', cleaned);
    };

    const sumWeights = () => {
        const w = st.coursePlan?.weightage || { T1: '7', T2: '7', T3: '6', MSE: '30', ESE: '50' };
        return parseInt(w.T1 || 0) + parseInt(w.T2 || 0) + parseInt(w.T3 || 0) + parseInt(w.MSE || 0) + parseInt(w.ESE || 0);
    };

    const totalLtp = (Number(st.coursePlan?.ltp?.split('-')[0]) || 0) +
        (Number(st.coursePlan?.ltp?.split('-')[1]) || 0) +
        (Number(st.coursePlan?.ltp?.split('-')[2]) || 0) +
        (Number(st.coursePlan?.ltp?.split('-')[3]) || 0);

    const getMatrixCellStyle = (val) => {
        const v = String(val).trim();
        if (v === '3') return { background: '#dbeafe', color: '#1e40af', fontWeight: 700 };
        if (v === '2') return { background: '#eff6ff', color: '#2563eb', fontWeight: 600 };
        if (v === '1') return { background: '#f8fafc', color: '#475569', fontWeight: 500 };
        return { background: '#ffffff', color: '#94a3b8' };
    };

    return (
        <div style={{ paddingBottom: '40px' }}>
            <div style={{ marginBottom: 22, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                        <h1 className="pagetitle" style={{ margin: 0, color: '#1e3a8a', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
                            Course &amp; CO-PO Setup
                        </h1>
                        <span style={{ fontSize: 11.5, padding: '3px 9px', borderRadius: 16, background: '#ede9fe', color: '#6d28d9', fontWeight: 700, border: '1px solid #ddd6fe' }}>
                            Curriculum &amp; Outcomes Architecture
                        </span>
                        <span style={{ fontSize: 11.5, padding: '3px 10px', borderRadius: 16, background: '#ecfdf5', color: '#047857', fontWeight: 700, border: '1px solid #a7f3d0' }}>
                            {st.coursePlan?.code || st.course?.code || 'Course Workspace'}
                        </span>
                    </div>
                    <div className="pagesub" style={{ marginBottom: 0, color: '#64748b', fontSize: '13.5px' }}>
                        Course details, official outcomes, and the CO→PO/PSO articulation matrix feeding every calculation in this workspace.
                    </div>
                </div>
            </div>

            {/* AI Syllabus Upload */}
            <SyllabusUpload st={st} dispatch={dispatch} />

            {/* Course Information */}
            <div className="card" style={{ padding: '24px 26px', marginBottom: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 18, borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>
                    <div>
                        <h2 style={{ fontSize: 16, color: '#0f172a', margin: 0, fontWeight: 800 }}>
                            📚 Course Information &amp; Academic Classification
                        </h2>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            Course identity, curriculum classification, assigned faculty, and teaching contact breakdown.
                        </div>
                    </div>
                    <span style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: '#475569',
                        background: '#f1f5f9',
                        border: '1px solid #cbd5e1',
                        padding: '4px 10px',
                        borderRadius: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5
                    }}>
                        🔒 Synced from Curriculum Oversight (Read-Only)
                    </span>
                </div>

                {/* Row 1: 5-column course identity fields (Read-Only) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Course Name *</label>
                        <input
                            type="text"
                            value={st.coursePlan?.course || st.course?.name || '—'}
                            readOnly
                            disabled
                            style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }}
                        />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Course Code *</label>
                        <input
                            type="text"
                            value={st.coursePlan?.code || st.course?.code || '—'}
                            readOnly
                            disabled
                            style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontFamily: 'monospace', fontWeight: 600 }}
                        />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Course Category Code *</label>
                        <input
                            type="text"
                            value={categoryDisplay}
                            readOnly
                            disabled
                            style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }}
                        />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Programme / Degree</label>
                        <input
                            type="text"
                            value={st.programName || st.course?.programName || '—'}
                            readOnly
                            disabled
                            style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }}
                        />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Semester (e.g. I, II, .., VIII)</label>
                        <input
                            type="text"
                            value={st.selectedSemester || st.course?.semester || '—'}
                            readOnly
                            disabled
                            style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }}
                        />
                    </div>
                </div>

                {/* Row 2: Clean 4-column grid including Academic Year Cycle (Read-Only) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '14px', marginBottom: '18px' }}>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Academic Year (CAY)</label>
                        <input
                            type="text"
                            value={st.academicYear || st.course?.academicYear || '—'}
                            readOnly
                            disabled
                            style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }}
                        />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Assigned Faculty In-Charge</label>
                        <input
                            type="text"
                            value={resolvedAssignedFaculty}
                            readOnly
                            disabled
                            style={{
                                background: '#f8fafc',
                                color: resolvedAssignedFaculty === 'Unassigned' ? '#64748b' : '#1e3a8a',
                                border: '1px solid #e2e8f0',
                                cursor: 'default',
                                fontWeight: 600
                            }}
                        />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Total Academic Credits</label>
                        <input
                            type="text"
                            value={st.coursePlan?.credits ?? st.course?.credits ?? '—'}
                            readOnly
                            disabled
                            style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }}
                        />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                        <label>Academic Year Cycle (For 3-Year Attainment Tracking)</label>
                        <input
                            type="text"
                            value={academicCycleDisplay}
                            readOnly
                            disabled
                            style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }}
                        />
                    </div>
                </div>

                {/* Teaching Scheme (Read-Only) */}
                <div style={{ background: '#f8fafc', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', textTransform: 'uppercase' }}>
                            Teaching Scheme Breakdown (Hours / Week)
                        </span>
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#2563eb', background: '#eff6ff', border: '1px solid #bfdbfe', padding: '2px 8px', borderRadius: 12 }}>
                            Total Contact: {totalLtp} hrs/wk
                        </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '14px' }}>
                        <div className="field" style={{ marginBottom: 0 }}>
                            <label style={{ fontSize: 10, color: '#64748b' }}>Lecture (L)</label>
                            <input type="text" value={lHrsDisplay} readOnly disabled style={{ textAlign: 'left', paddingLeft: '12px', background: '#ffffff', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }} />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                            <label style={{ fontSize: 10, color: '#64748b' }}>Practical (P)</label>
                            <input type="text" value={pHrsDisplay} readOnly disabled style={{ textAlign: 'left', paddingLeft: '12px', background: '#ffffff', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }} />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                            <label style={{ fontSize: 10, color: '#64748b' }}>Tutorial (T)</label>
                            <input type="text" value={tHrsDisplay} readOnly disabled style={{ textAlign: 'left', paddingLeft: '12px', background: '#ffffff', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }} />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                            <label style={{ fontSize: 10, color: '#64748b' }}>Self-Study (S)</label>
                            <input type="text" value={sHrsDisplay} readOnly disabled style={{ textAlign: 'left', paddingLeft: '12px', background: '#ffffff', color: '#0f172a', border: '1px solid #e2e8f0', cursor: 'default', fontWeight: 600 }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Course Outcomes (COs) */}
            <div className="card" style={{ padding: '24px 26px', marginBottom: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>
                    <div>
                        <h2 style={{ fontSize: 16, color: '#0f172a', margin: 0, fontWeight: 800 }}>
                            🎯 Course Outcomes (COs) Statement Specifications
                        </h2>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            Define observable competencies students will attain upon successful course completion.
                        </div>
                    </div>
                    <span style={{ fontSize: 11.5, background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: 12, padding: '2px 9px', fontWeight: 700 }}>
                        {cos.length} Outcomes Defined
                    </span>
                </div>

                <div className="tablewrap" style={{ marginBottom: '16px' }}>
                    <table className="data">
                        <thead>
                            <tr>
                                <th style={{ width: '85px', textAlign: 'center' }}>Outcome</th>
                                <th className="left">Competency Description</th>
                                <th style={{ width: '55px', textAlign: 'center' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {cos.length === 0 ? (
                                <tr>
                                    <td colSpan="3" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                                        No Course Outcomes added yet. Click "+ Add Course Outcome" below or use AI auto-extraction.
                                    </td>
                                </tr>
                            ) : (
                                cos.map((co, index) => (
                                    <tr key={index}>
                                        <td style={{ fontWeight: 700, color: '#2563eb' }}>
                                            <span style={{ background: '#eff6ff', padding: '3px 8px', borderRadius: 4, border: '1px solid #bfdbfe' }}>
                                                {co.id || co.coNumber}
                                            </span>
                                        </td>
                                        <td className="left">
                                            <input
                                                type="text"
                                                value={co.description || co.desc || ""}
                                                onChange={(e) => handleCOChange(index, 'desc', e.target.value)}
                                                placeholder="e.g. Understand the laws of thermodynamics and apply them to closed and open engineering systems."
                                                style={{ width: '100%' }}
                                            />
                                        </td>
                                        <td style={{ textAlign: 'center' }}>
                                            <button
                                                onClick={() => handleDeleteCO(index)}
                                                className="btn danger small"
                                                style={{ width: 28, height: 28, padding: 0 }}
                                                title="Remove CO"
                                            >×</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <button onClick={handleAddCO} className="btn small" style={{ fontWeight: 600 }}>+ Add Course Outcome</button>
            </div>

            {/* CO -> PO/PSO Articulation Matrix */}
            <div className="card" style={{ padding: '24px 26px', marginBottom: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                    <div>
                        <h2 style={{ fontSize: 16, color: '#0f172a', margin: 0, fontWeight: 800 }}>
                            📐 CO → PO/PSO Articulation Matrix
                        </h2>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            Map Course Outcomes to NBA Program Outcomes (PO1–PO11) and Program Specific Outcomes (PSO1–PSO3).
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, background: '#f8fafc', padding: '4px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                        <span style={{ color: '#1e40af', fontWeight: 700 }}>3: High</span>
                        <span>•</span>
                        <span style={{ color: '#2563eb', fontWeight: 600 }}>2: Medium</span>
                        <span>•</span>
                        <span style={{ color: '#475569', fontWeight: 500 }}>1: Low</span>
                        <span>•</span>
                        <span style={{ color: '#94a3b8' }}>Blank: None</span>
                    </div>
                </div>

                <div className="tablewrap">
                    <table className="data" style={{ textAlign: 'center' }}>
                        <thead>
                            <tr>
                                <th style={{ width: '70px', textAlign: 'center' }}>CO</th>
                                {['PO1', 'PO2', 'PO3', 'PO4', 'PO5', 'PO6', 'PO7', 'PO8', 'PO9', 'PO10', 'PO11', 'PSO1', 'PSO2', 'PSO3'].map(p => (
                                    <th key={p} style={{ width: '50px', padding: '10px 4px', fontSize: '11px' }}>{p}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {cos.map((co) => (
                                <tr key={co.id || co.coNumber}>
                                    <td style={{ fontWeight: 700, color: '#1e3a8a', background: '#f8fafc' }}>
                                        {co.id || co.coNumber}
                                    </td>
                                    {['PO1', 'PO2', 'PO3', 'PO4', 'PO5', 'PO6', 'PO7', 'PO8', 'PO9', 'PO10', 'PO11', 'PSO1', 'PSO2', 'PSO3'].map(p => {
                                        const currentVal = st.copoMap?.[co.id || co.coNumber]?.[p] || "";
                                        return (
                                            <td key={p} style={{ padding: '4px', ...getMatrixCellStyle(currentVal) }}>
                                                <input
                                                    type="text"
                                                    style={{
                                                        width: '34px', height: '32px', textAlign: 'center', padding: '2px',
                                                        border: '1px solid #cbd5e1', borderRadius: '6px',
                                                        ...getMatrixCellStyle(currentVal)
                                                    }}
                                                    value={currentVal}
                                                    onChange={(e) => dispatch({ type: 'SET_COPO', co: (co.id || co.coNumber), po: p, val: cleanMax(e.target.value, 3) })}
                                                />
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                            {cos.length === 0 && (
                                <tr><td colSpan="15" style={{ padding: '20px', color: '#64748b', fontSize: '13px' }}>Add Course Outcomes to populate articulation matrix</td></tr>
                            )}
                            <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                                <td style={{ color: '#0f172a', fontWeight: 800 }}>Average</td>
                                {['PO1', 'PO2', 'PO3', 'PO4', 'PO5', 'PO6', 'PO7', 'PO8', 'PO9', 'PO10', 'PO11', 'PSO1', 'PSO2', 'PSO3'].map(p => {
                                    let sum = 0, count = 0;
                                    cos.forEach(co => {
                                        const v = parseInt(st.copoMap?.[co.id || co.coNumber]?.[p]);
                                        if (v > 0) { sum += v; count++; }
                                    });
                                    return (
                                        <td key={p} style={{ padding: '10px 4px', fontSize: '12px', color: '#1e40af' }}>
                                            {count > 0 ? (sum / count).toFixed(1) : "0.0"}
                                        </td>
                                    );
                                })}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Assessment weightage & targets */}
            <div className="card" style={{ padding: '24px 26px', marginBottom: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>
                    <div>
                        <h2 style={{ fontSize: 16, color: '#0f172a', margin: 0, fontWeight: 800 }}>
                            ⚖️ Assessment Weightages, Attainment Thresholds &amp; Targets
                        </h2>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            Configure evaluation components (T1, T2, T3, MSE, ESE), direct/indirect ratios, and achievement levels.
                        </div>
                    </div>
                    <div>
                        <span style={{
                            fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 12,
                            background: sumWeights() === 100 ? '#ecfdf5' : '#fef2f2',
                            color: sumWeights() === 100 ? '#047857' : '#b91c1c',
                            border: `1px solid ${sumWeights() === 100 ? '#a7f3d0' : '#fecaca'}`
                        }}>
                            Total: {sumWeights()}% / 100%
                        </span>
                    </div>
                </div>

                <div className="tablewrap" style={{ marginBottom: '18px' }}>
                    <table className="data">
                        <thead>
                            <tr>
                                <th className="left">Evaluation Component</th>
                                {['T1', 'T2', 'T3', 'MSE', 'ESE', 'TOTAL'].map(c => (
                                    <th key={c} style={{ width: '100px', textAlign: 'center' }}>{c}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="left" style={{ fontWeight: 600, color: '#1e293b' }}>Weightage Allocation (%)</td>
                                <td style={{ textAlign: 'center' }}><input type="text" value={getCompWeight('T1')} onChange={(e) => updateCompWeight('T1', e.target.value)} style={{ width: '56px', textAlign: 'center' }} /></td>
                                <td style={{ textAlign: 'center' }}><input type="text" value={getCompWeight('T2')} onChange={(e) => updateCompWeight('T2', e.target.value)} style={{ width: '56px', textAlign: 'center' }} /></td>
                                <td style={{ textAlign: 'center' }}><input type="text" value={getCompWeight('T3')} onChange={(e) => updateCompWeight('T3', e.target.value)} style={{ width: '56px', textAlign: 'center' }} /></td>
                                <td style={{ textAlign: 'center' }}><input type="text" value={getCompWeight('MSE')} onChange={(e) => updateCompWeight('MSE', e.target.value)} style={{ width: '56px', textAlign: 'center' }} /></td>
                                <td style={{ textAlign: 'center' }}><input type="text" value={getCompWeight('ESE')} onChange={(e) => updateCompWeight('ESE', e.target.value)} style={{ width: '56px', textAlign: 'center' }} /></td>
                                <td style={{ textAlign: 'center', fontSize: '13.5px', fontWeight: 800, color: sumWeights() === 100 ? '#059669' : '#dc2626' }}>
                                    {sumWeights()}%
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {sumWeights() !== 100 && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 16px', marginBottom: '18px', fontSize: '13px', color: '#b91c1c' }}>
                        ⚠️ <strong>Validation Warning:</strong> Assessment component weightages currently sum to <strong>{sumWeights()}%</strong>, but must equal exactly <strong>100%</strong>.
                    </div>
                )}

                <div className="grid2" style={{ marginBottom: '18px' }}>
                    <div className="field">
                        <label>Student Pass Threshold Per CO (% Marks in questions to count as attained)</label>
                        <input type="text" value={st.coursePlan?.passThreshold || "60"} onChange={(e) => handleCourseChange('passThreshold', cleanMax(e.target.value, 100))} />
                    </div>
                    <div className="field">
                        <label>PO/PSO Attainment Target Level (0-3 Scale)</label>
                        <input type="text" value={st.coursePlan?.poTarget || "2"} onChange={(e) => handleCourseChange('poTarget', cleanMax(e.target.value, 3))} />
                    </div>

                    <div className="field">
                        <label>Direct Attainment Weight % (Exam Components)</label>
                        <input type="text" value={st.directWeight || "80"} onChange={(e) => updateDirectWeight(e.target.value)} />
                    </div>
                    <div className="field">
                        <label>Indirect Attainment Weight % (Course-Exit Feedback)</label>
                        <input type="text" value={st.indirectWeight || "20"} onChange={(e) => updateIndirectWeight(e.target.value)} />
                    </div>

                    <div className="field">
                        <label>Direct PO Weight % (In Final PO Attainment)</label>
                        <input type="text" value={st.coursePlan?.directPoWeight || "80"} onChange={(e) => updateDirectPoWeight(e.target.value)} />
                    </div>
                    <div className="field">
                        <label>Indirect PO Weight % (Alumni / Employer Surveys)</label>
                        <input type="text" value={st.coursePlan?.indirectPoWeight || "20"} onChange={(e) => updateIndirectPoWeight(e.target.value)} />
                    </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', textTransform: 'uppercase', marginBottom: 10 }}>
                        CO Attainment Level Bands (% of Class Passing CO Threshold)
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px' }}>
                        <div className="field" style={{ marginBottom: 0 }}>
                            <label style={{ fontSize: 10, color: '#047857' }}>Level 3 (High) if ≥ %</label>
                            <input type="text" value={st.coursePlan?.level3 || "70"} onChange={(e) => handleCourseChange('level3', cleanMax(e.target.value, 100))} style={{ textAlign: 'center' }} />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                            <label style={{ fontSize: 10, color: '#2563eb' }}>Level 2 (Medium) if ≥ %</label>
                            <input type="text" value={st.coursePlan?.level2 || "60"} onChange={(e) => handleCourseChange('level2', cleanMax(e.target.value, 100))} style={{ textAlign: 'center' }} />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                            <label style={{ fontSize: 10, color: '#d97706' }}>Level 1 (Low) if ≥ %</label>
                            <input type="text" value={st.coursePlan?.level1 || "50"} onChange={(e) => handleCourseChange('level1', cleanMax(e.target.value, 100))} style={{ textAlign: 'center' }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Access Control */}
            <div className="card" style={{ padding: '24px 26px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                        <h2 style={{ fontSize: 16, color: '#0f172a', margin: 0, fontWeight: 800 }}>
                            👥 Course Access Control &amp; Ownership
                        </h2>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            Assigned course ownership and editing privileges for faculty and departmental reviewers.
                        </div>
                    </div>
                </div>

                <div className="tablewrap" style={{ marginBottom: '14px' }}>
                    <table className="data">
                        <thead>
                            <tr>
                                <th className="left">Faculty Member</th>
                                <th style={{ width: '160px', textAlign: 'center' }}>Role Privileges</th>
                                <th style={{ width: '80px', textAlign: 'center' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="left">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div className="studio-avatar" style={{ width: 32, height: 32 }}>
                                            {getInitials(resolvedAssignedFaculty !== 'Unassigned' ? resolvedAssignedFaculty : (user?.name || 'Faculty'))}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{resolvedAssignedFaculty !== 'Unassigned' ? resolvedAssignedFaculty : (user?.name || 'Unassigned')}</div>
                                            <div style={{ fontSize: 11.5, color: '#64748b' }}>Primary Course In-Charge</div>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <span className="role-badge owner">Owner</span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <span style={{ fontSize: 11, fontWeight: 700, color: '#047857', background: '#ecfdf5', padding: '2px 8px', borderRadius: 10 }}>Active</span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                    Course ownership and delegation can be managed from the main CO-PO Attainment Dashboard.
                </div>
            </div>
        </div>
    );
}
