import React, { useState, useRef, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import {
    parseSpreadsheetFile,
    exportRowsToXlsx,
    getCellByAliases,
    parseCoTokens,
    formatExcelDate,
    printTableDocument,
    ImportConfirmModal
} from '../utils/sheetImportExport';

export default function Plans({ st, dispatch }) {
    const { addToast } = useToast();
    const fileInputRef = useRef(null);
    const downloadMenuRef = useRef(null);
    const [showDownloadMenu, setShowDownloadMenu] = useState(false);
    const [pendingImport, setPendingImport] = useState(null);
    const [importMode, setImportMode] = useState('append');

    const rows = st.coursePlan?.teachingPlan || [];
    const courseCode = st.coursePlan?.code || st.course?.code || 'Course';
    const courseName = st.coursePlan?.course || st.course?.name || 'Subject';

    useEffect(() => {
        const handleOutside = (e) => {
            if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target)) {
                setShowDownloadMenu(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const setRows = (newRows) => {
        dispatch({ type: 'SET_COURSE_FIELD', field: 'teachingPlan', val: newRows });
    };

    const handleAddRow = () => {
        const newId = rows.length > 0 ? Math.max(...rows.map(r => r.id)) + 1 : 1;
        const lastLec = rows.length > 0 ? Math.max(...rows.map(r => parseInt(r.lec) || 0)) : 0;
        const lastWeek = rows.length > 0 ? Math.max(...rows.map(r => parseInt(r.week) || 0)) : 0;

        setRows([
            ...rows,
            {
                id: newId,
                week: lastWeek + 1,
                lec: lastLec + 1,
                unit: "I",
                topic: "",
                cos: [],
                bloom: "",
                pedagogy: "",
                activity: "",
                assessment: "",
                date: ""
            }
        ]);
    };

    const handleRemoveRow = (id) => {
        setRows(rows.filter(r => r.id !== id));
    };

    const handleChange = (id, field, value) => {
        setRows(rows.map(r => r.id === id ? { ...r, [field]: value } : r));
    };

    const handleCoChange = (id, coNum) => {
        setRows(rows.map(r => {
            if (r.id === id) {
                const hasCo = r.cos.includes(coNum);
                return {
                    ...r,
                    cos: hasCo ? r.cos.filter(c => c !== coNum) : [...r.cos, coNum]
                };
            }
            return r;
        }));
    };

    const handleDownloadDemoFormat = () => {
        const demoRows = [
            {
                'Week': 1,
                'Lec.#': 1,
                'Unit': 'I',
                'Topic': 'Course introduction, fundamental principles, and real-world scope',
                'CO': 'CO1',
                'Bloom': 'L2',
                'Pedagogy': 'Interactive Lecture',
                'Learning Activity': 'Concept Discussion',
                'Planned Assessment': 'Quiz / TA',
                'Date': '2026-07-15'
            },
            {
                'Week': 1,
                'Lec.#': 2,
                'Unit': 'I',
                'Topic': 'Governing equations and worked numerical examples',
                'CO': 'CO1, CO2',
                'Bloom': 'L3',
                'Pedagogy': 'Problem Solving',
                'Learning Activity': 'In-class Worksheet',
                'Planned Assessment': 'Assignment 1',
                'Date': '2026-07-17'
            }
        ];
        exportRowsToXlsx(
            demoRows,
            'Teaching Plan',
            `${courseCode}_Teaching_Plan_Demo_Format.xlsx`,
            [8, 8, 8, 40, 14, 10, 22, 22, 20, 14]
        );
        addToast('Downloaded Theory Teaching Plan demo format (.xlsx).', 'success');
    };

    const handleFileSelected = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        try {
            const rawRows = await parseSpreadsheetFile(file);
            const baseId = Date.now();
            const parsed = rawRows
                .map((r, idx) => {
                    const topic = String(getCellByAliases(r, ['Topic', 'Topics', 'Lecture Topic']) || '').trim();
                    const weekVal = getCellByAliases(r, ['Week', 'Wk']);
                    const lecVal = getCellByAliases(r, ['Lec.#', 'Lec #', 'Lec', 'Lecture', 'Lecture No']);
                    const unit = String(getCellByAliases(r, ['Unit', 'Unit No']) || 'I').trim() || 'I';
                    const coRaw = getCellByAliases(r, ['CO', 'COs', 'CO Mapping']);
                    const bloom = String(getCellByAliases(r, ['Bloom', 'Bloom Level', 'BT Level']) || '').trim();
                    const pedagogy = String(getCellByAliases(r, ['Pedagogy', 'Teaching Method']) || '').trim();
                    const activity = String(getCellByAliases(r, ['Learning Activity', 'Activity']) || '').trim();
                    const assessment = String(getCellByAliases(r, ['Planned Assessment', 'Assessment']) || '').trim();
                    const date = formatExcelDate(getCellByAliases(r, ['Date', 'Planned Date']));

                    if (!topic && weekVal === '' && lecVal === '') return null;

                    const coTokens = parseCoTokens(coRaw);
                    const coNums = coTokens
                        .map((tok) => parseInt(tok.replace(/\D/g, ''), 10))
                        .filter((n) => !isNaN(n) && n > 0);

                    return {
                        id: baseId + idx,
                        week: weekVal !== '' ? weekVal : idx + 1,
                        lec: lecVal !== '' ? lecVal : idx + 1,
                        unit,
                        topic,
                        cos: coNums,
                        bloom,
                        pedagogy,
                        activity,
                        assessment,
                        date
                    };
                })
                .filter(Boolean);

            if (parsed.length === 0) {
                addToast('No valid lecture rows found. Check column headers (Week, Lec.#, Unit, Topic, CO, Bloom, Pedagogy, Learning Activity, Planned Assessment, Date).', 'warning');
                return;
            }
            setImportMode(rows.length > 0 ? 'append' : 'replace');
            setPendingImport({ fileName: file.name, rows: parsed });
        } catch (err) {
            console.error('Teaching plan import parse error:', err);
            addToast('Failed to read uploaded file. Please use a valid .xlsx or .csv template.', 'error');
        }
    };

    const handleConfirmImport = () => {
        if (!pendingImport) return;
        const nextRows = importMode === 'replace'
            ? pendingImport.rows
            : [...rows, ...pendingImport.rows];
        setRows(nextRows);
        addToast(
            `${importMode === 'replace' ? 'Replaced' : 'Added'} ${pendingImport.rows.length} lecture row${pendingImport.rows.length !== 1 ? 's' : ''} in Theory Teaching Plan.`,
            'success'
        );
        setPendingImport(null);
    };

    const planExportRows = rows.map((r) => ({
        week: r.week ?? '',
        lec: r.lec ?? r.lecture ?? '',
        unit: r.unit ?? 'I',
        topic: r.topic ?? '',
        cos: Array.isArray(r.cos)
            ? r.cos.map((c) => (String(c).toUpperCase().startsWith('CO') ? c : `CO${c}`)).join(', ')
            : '',
        bloom: r.bloom ?? '',
        pedagogy: r.pedagogy ?? '',
        activity: r.activity ?? '',
        assessment: r.assessment ?? '',
        date: r.date ?? ''
    }));

    const handleExportExcel = () => {
        setShowDownloadMenu(false);
        const excelRows = planExportRows.map((r) => ({
            'Week': r.week,
            'Lec.#': r.lec,
            'Unit': r.unit,
            'Topic': r.topic,
            'CO': r.cos,
            'Bloom': r.bloom,
            'Pedagogy': r.pedagogy,
            'Learning Activity': r.activity,
            'Planned Assessment': r.assessment,
            'Date': r.date
        }));
        exportRowsToXlsx(
            excelRows,
            'Teaching Plan',
            `${courseCode}_Teaching_Plan.xlsx`,
            [8, 8, 8, 40, 14, 10, 22, 22, 20, 14]
        );
        addToast('Exported Theory Teaching Plan to Excel.', 'success');
    };

    const handlePrint = () => {
        setShowDownloadMenu(false);
        printTableDocument({
            title: `Theory Teaching Plan — ${courseCode} (${courseName})`,
            subtitle: 'Week-by-week lecture plan: topic, CO, Bloom level, pedagogy, activity, assessment, and date.',
            meta: [
                { label: 'Course', value: `${courseCode} — ${courseName}` },
                { label: 'Semester', value: st.selectedSemester || st.course?.semester || '—' },
                { label: 'Academic Year', value: st.academicYear || st.course?.academicYear || '—' },
                { label: 'Total Lectures', value: rows.length }
            ],
            columns: [
                { key: 'week', label: 'Week' },
                { key: 'lec', label: 'Lec.#' },
                { key: 'unit', label: 'Unit' },
                { key: 'topic', label: 'Topic' },
                { key: 'cos', label: 'CO' },
                { key: 'bloom', label: 'Bloom' },
                { key: 'pedagogy', label: 'Pedagogy' },
                { key: 'activity', label: 'Learning Activity' },
                { key: 'assessment', label: 'Planned Assessment' },
                { key: 'date', label: 'Date' }
            ],
            rows: planExportRows
        });
    };

    return (
        <div style={{ paddingBottom: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: '20px' }}>
                <div>
                    <h1 className="pagetitle" style={{ marginBottom: 4 }}>Theory Teaching Plan</h1>
                    <div className="pagesub" style={{ marginBottom: 0, color: '#64748b', fontSize: '13px', lineHeight: '1.5' }}>
                        Week-by-week lecture plan: topic, CO, Bloom level, pedagogy, activity, assessment and progress tracking.
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        onClick={handleDownloadDemoFormat}
                        style={{
                            padding: '8px 13px', background: '#ffffff', border: '1px solid #94a3b8',
                            borderRadius: 7, color: '#334155', fontSize: 12.5, fontWeight: 600, cursor: 'pointer'
                        }}
                    >
                        📄 Download Demo Format
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleFileSelected}
                        style={{ display: 'none' }}
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                            padding: '8px 13px', background: '#eff6ff', border: '1px solid #3b82f6',
                            borderRadius: 7, color: '#1d4ed8', fontSize: 12.5, fontWeight: 700, cursor: 'pointer'
                        }}
                    >
                        📤 Upload Teaching Plan
                    </button>

                    <div ref={downloadMenuRef} style={{ position: 'relative' }}>
                        <button
                            type="button"
                            onClick={() => setShowDownloadMenu((v) => !v)}
                            style={{
                                padding: '8px 14px', background: '#0a4d68', border: 'none',
                                borderRadius: 7, color: '#ffffff', fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
                                display: 'inline-flex', alignItems: 'center', gap: 6
                            }}
                        >
                            <span>🖨️ Download / Print</span>
                            <span style={{ fontSize: 10 }}>▼</span>
                        </button>
                        {showDownloadMenu && (
                            <div style={{
                                position: 'absolute', right: 0, top: 'calc(100% + 6px)',
                                background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 8,
                                boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)', minWidth: 205, zIndex: 50, overflow: 'hidden'
                            }}>
                                <button
                                    type="button"
                                    onClick={handleExportExcel}
                                    style={{ width: '100%', textAlign: 'left', padding: '10px 14px', background: '#fff', border: 'none', borderBottom: '1px solid #f1f5f9', fontSize: 13, fontWeight: 600, color: '#0f172a', cursor: 'pointer' }}
                                >
                                    📊 Download Excel (.xlsx)
                                </button>
                                <button
                                    type="button"
                                    onClick={handlePrint}
                                    style={{ width: '100%', textAlign: 'left', padding: '10px 14px', background: '#fff', border: 'none', fontSize: 13, fontWeight: 600, color: '#0f172a', cursor: 'pointer' }}
                                >
                                    🖨️ Print / Save as PDF
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="card" style={{ background: '#fff', borderRadius: '8px', padding: '24px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h2 style={{ fontSize: '14px', color: '#1e293b', fontWeight: 'bold' }}>Lecture-wise plan ({rows.length} lectures)</h2>
                    <button onClick={handleAddRow} style={{ background: '#fff', border: '1px solid #cbd5e1', color: '#334155', padding: '6px 12px', borderRadius: '4px', fontSize: '11px', fontWeight: '500', cursor: 'pointer' }}>+ Add lecture row</button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>WEEK</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>LEC.#</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>UNIT</th>
                                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>TOPIC</th>
                                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>CO</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>BLOOM</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>PEDAGOGY</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>LEARNING<br />ACTIVITY</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>PLANNED<br />ASSESSMENT</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', textTransform: 'uppercase' }}>DATE</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '9px', color: '#475569', borderBottom: '1px solid #e2e8f0', textTransform: 'uppercase', width: '30px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.length === 0 ? (
                                <tr>
                                    <td colSpan="11" style={{ padding: '20px', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
                                        No lecture rows added yet.
                                    </td>
                                </tr>
                            ) : (
                                rows.map((row) => (
                                    <tr key={row.id}>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <input type="text" value={row.week} onChange={e => handleChange(row.id, 'week', e.target.value)} style={{ width: '42px', padding: '6px', border: '1px solid #94a3b8', borderRadius: '5px', textAlign: 'center', fontSize: '11.5px', color: '#0f172a', background: '#ffffff' }} />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <input type="text" value={row.lec} onChange={e => handleChange(row.id, 'lec', e.target.value)} style={{ width: '42px', padding: '6px', border: '1px solid #94a3b8', borderRadius: '5px', textAlign: 'center', fontSize: '11.5px', color: '#0f172a', background: '#ffffff' }} />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <select value={row.unit} onChange={e => handleChange(row.id, 'unit', e.target.value)} style={{ padding: '6px', border: '1px solid #94a3b8', borderRadius: '5px', fontSize: '11.5px', color: '#0f172a', background: '#ffffff' }}>
                                                <option value="I">I</option>
                                                <option value="II">II</option>
                                                <option value="III">III</option>
                                                <option value="IV">IV</option>
                                                <option value="V">V</option>
                                                <option value="VI">VI</option>
                                                <option value="VII">VII</option>
                                                <option value="VIII">VIII</option>
                                            </select>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <input type="text" value={row.topic} onChange={e => handleChange(row.id, 'topic', e.target.value)} placeholder="Enter topic..." style={{ width: '180px', padding: '6px 8px', border: '1px solid #94a3b8', borderRadius: '5px', fontSize: '11.5px', color: '#0f172a', background: '#ffffff' }} />
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '10px', color: '#334155' }}>
                                                {[1, 2, 3, 4, 5, 6].map(coNum => (
                                                    <label key={coNum} style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                                                        <input type="checkbox" checked={Array.isArray(row.cos) && row.cos.includes(coNum)} onChange={() => handleCoChange(row.id, coNum)} style={{ width: '11px', height: '11px', accentColor: '#2563eb' }} />
                                                        CO{coNum}
                                                    </label>
                                                ))}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <input type="text" value={row.bloom} onChange={e => handleChange(row.id, 'bloom', e.target.value)} placeholder="e.g. L2" style={{ width: '56px', padding: '6px', border: '1px solid #94a3b8', borderRadius: '5px', textAlign: 'center', fontSize: '11.5px', color: '#0f172a', background: '#ffffff' }} />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <input type="text" value={row.pedagogy} onChange={e => handleChange(row.id, 'pedagogy', e.target.value)} placeholder="Pedagogy..." style={{ width: '125px', padding: '6px 8px', border: '1px solid #94a3b8', borderRadius: '5px', fontSize: '11.5px', color: '#0f172a', background: '#ffffff' }} />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <input type="text" value={row.activity} onChange={e => handleChange(row.id, 'activity', e.target.value)} placeholder="Activity..." style={{ width: '115px', padding: '6px 8px', border: '1px solid #94a3b8', borderRadius: '5px', fontSize: '11.5px', color: '#0f172a', background: '#ffffff' }} />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <input type="text" value={row.assessment} onChange={e => handleChange(row.id, 'assessment', e.target.value)} placeholder="Assessment..." style={{ width: '115px', padding: '6px 8px', border: '1px solid #94a3b8', borderRadius: '5px', fontSize: '11.5px', color: '#0f172a', background: '#ffffff' }} />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <input type="date" value={row.date} onChange={e => handleChange(row.id, 'date', e.target.value)} style={{ width: '112px', padding: '6px', border: '1px solid #94a3b8', borderRadius: '5px', textAlign: 'center', fontSize: '11px', color: '#0f172a', background: '#ffffff' }} />
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                            <button onClick={() => handleRemoveRow(row.id)} style={{ background: '#fee2e2', color: '#ef4444', border: '1px solid #fecaca', borderRadius: '5px', width: '26px', height: '26px', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ImportConfirmModal
                isOpen={Boolean(pendingImport)}
                title="Confirm Theory Teaching Plan Upload"
                fileName={pendingImport?.fileName || ''}
                rows={(pendingImport?.rows || []).map((r) => ({
                    week: r.week,
                    lec: r.lec,
                    unit: r.unit,
                    topic: r.topic,
                    cos: (r.cos || []).map((n) => `CO${n}`).join(', ') || '—',
                    bloom: r.bloom || '—',
                    pedagogy: r.pedagogy || '—',
                    date: r.date || '—'
                }))}
                columns={[
                    { key: 'week', label: 'Week' },
                    { key: 'lec', label: 'Lec.#' },
                    { key: 'unit', label: 'Unit' },
                    { key: 'topic', label: 'Topic' },
                    { key: 'cos', label: 'CO' },
                    { key: 'bloom', label: 'Bloom' },
                    { key: 'pedagogy', label: 'Pedagogy' },
                    { key: 'date', label: 'Date' }
                ]}
                existingCount={rows.length}
                importMode={importMode}
                setImportMode={setImportMode}
                onCancel={() => setPendingImport(null)}
                onConfirm={handleConfirmImport}
            />
        </div>
    );
}
