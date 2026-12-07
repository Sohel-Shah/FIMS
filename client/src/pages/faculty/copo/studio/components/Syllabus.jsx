import React, { useState, useRef, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import {
    parseSpreadsheetFile,
    exportRowsToXlsx,
    getCellByAliases,
    parseCoTokens,
    printTableDocument,
    ImportConfirmModal
} from '../utils/sheetImportExport';

export default function Syllabus({ st, dispatch }) {
    const { addToast } = useToast();
    const fileInputRef = useRef(null);
    const downloadMenuRef = useRef(null);
    const [showDownloadMenu, setShowDownloadMenu] = useState(false);
    const [pendingImport, setPendingImport] = useState(null);
    const [importMode, setImportMode] = useState('append');

    const units = st.coursePlan?.units || [];
    const courseCode = st.coursePlan?.code || st.course?.code || 'Course';
    const courseName = st.coursePlan?.course || st.course?.name || 'Subject';
    const courseCoIds = (Array.isArray(st.courseOutcomes) && st.courseOutcomes.length > 0)
        ? st.courseOutcomes.map(c => c.id || c.coNumber).filter(Boolean)
        : ['CO1', 'CO2', 'CO3', 'CO4', 'CO5', 'CO6'];

    useEffect(() => {
        const handleOutside = (e) => {
            if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target)) {
                setShowDownloadMenu(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const setUnits = (newUnits) => {
        dispatch({ type: 'SET_UNITS', val: newUnits });
    };

    const isCoSelected = (u, co) => {
        if (u?.coMapping && typeof u.coMapping === 'object' && !Array.isArray(u.coMapping)) {
            return Boolean(u.coMapping[co]);
        }
        if (Array.isArray(u?.cos)) {
            return u.cos.includes(co);
        }
        return false;
    };

    const getUnitKey = (u, index) => (u?.id !== undefined && u?.id !== null && u?.id !== '' ? u.id : `idx-${index}`);

    const handleAddUnit = () => {
        const numericIds = units.map(u => Number(String(u.id || '').replace(/\D/g, ''))).filter(n => !isNaN(n) && n > 0);
        const nextNum = numericIds.length > 0 ? Math.max(...numericIds) + 1 : units.length + 1;
        const romanMap = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
        const newUnitStr = nextNum <= 10 ? romanMap[nextNum] : String(nextNum);
        const emptyMap = {};
        courseCoIds.forEach(co => { emptyMap[co] = false; });

        setUnits([
            ...units,
            {
                id: `U${nextNum}_${Date.now()}`,
                unit: newUnitStr,
                topics: '',
                coMapping: emptyMap,
                cos: [],
                bloomLevel: '',
                bloom: '',
                lectures: '0'
            }
        ]);
    };

    const handleRemoveUnit = (unitKey) => {
        setUnits(units.filter((u, idx) => getUnitKey(u, idx) !== unitKey));
    };

    const handleChange = (unitKey, field, value) => {
        setUnits(units.map((u, idx) => {
            if (getUnitKey(u, idx) !== unitKey) return u;
            const updated = { ...u, [field]: value };
            if (field === 'bloomLevel') updated.bloom = value;
            return updated;
        }));
    };

    const handleCoChange = (unitKey, co) => {
        setUnits(units.map((u, idx) => {
            if (getUnitKey(u, idx) !== unitKey) return u;
            const baseMap = {};
            courseCoIds.forEach(c => {
                baseMap[c] = isCoSelected(u, c);
            });
            if (u.coMapping && typeof u.coMapping === 'object' && !Array.isArray(u.coMapping)) {
                Object.keys(u.coMapping).forEach(k => {
                    if (!(k in baseMap)) baseMap[k] = Boolean(u.coMapping[k]);
                });
            }
            const nextMap = { ...baseMap, [co]: !baseMap[co] };
            const nextCos = Object.keys(nextMap).filter(k => nextMap[k]);
            return {
                ...u,
                coMapping: nextMap,
                cos: nextCos
            };
        }));
    };

    const totalLectures = units.reduce((sum, u) => sum + (parseInt(u.lectures) || 0), 0);

    const handleDownloadDemoFormat = () => {
        const demoRows = [
            {
                'Unit': 'I',
                'Topics': 'Introduction, fundamental concepts, governing equations, and engineering applications.',
                'CO Mapping': 'CO1, CO2',
                'Bloom Level': 'L2/L3',
                'Lectures': 8
            },
            {
                'Unit': 'II',
                'Topics': 'System modeling, performance analysis, and design considerations.',
                'CO Mapping': 'CO2, CO3',
                'Bloom Level': 'L3/L4',
                'Lectures': 10
            }
        ];
        exportRowsToXlsx(demoRows, 'Unit-wise Syllabus', `${courseCode}_Unit_Syllabus_Demo_Format.xlsx`, [10, 56, 18, 14, 12]);
        addToast('Downloaded Unit-wise Syllabus demo format (.xlsx).', 'success');
    };

    const handleFileSelected = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        try {
            const rawRows = await parseSpreadsheetFile(file);
            const parsed = rawRows
                .map((row, idx) => {
                    const unit = String(getCellByAliases(row, ['Unit', 'Unit No', 'Unit Number']) || '').trim();
                    const topics = String(getCellByAliases(row, ['Topics', 'Topic', 'Description', 'Syllabus']) || '').trim();
                    const coRaw = getCellByAliases(row, ['CO Mapping', 'COs', 'CO', 'Mapped COs']);
                    const bloom = String(getCellByAliases(row, ['Bloom Level', 'Bloom', 'BT Level']) || '').trim();
                    const lecturesVal = getCellByAliases(row, ['Lectures', 'No of Lectures', 'Hours']);
                    const lectures = lecturesVal !== '' ? String(lecturesVal).trim() : '0';
                    if (!unit && !topics) return null;
                    const cos = parseCoTokens(coRaw);
                    const coMapping = {};
                    courseCoIds.forEach((c) => { coMapping[c] = cos.includes(c); });
                    cos.forEach((c) => { coMapping[c] = true; });
                    return {
                        id: `U_imp_${Date.now()}_${idx}`,
                        unit: unit || String(idx + 1),
                        topics,
                        coMapping,
                        cos,
                        bloomLevel: bloom,
                        bloom,
                        lectures
                    };
                })
                .filter(Boolean);

            if (parsed.length === 0) {
                addToast('No valid unit rows found. Check column headers (Unit, Topics, CO Mapping, Bloom Level, Lectures).', 'warning');
                return;
            }
            setImportMode(units.length > 0 ? 'append' : 'replace');
            setPendingImport({ fileName: file.name, rows: parsed });
        } catch (err) {
            console.error('Syllabus import parse error:', err);
            addToast('Failed to read uploaded file. Please use a valid .xlsx or .csv template.', 'error');
        }
    };

    const handleConfirmImport = () => {
        if (!pendingImport) return;
        const nextUnits = importMode === 'replace'
            ? pendingImport.rows
            : [...units, ...pendingImport.rows];
        setUnits(nextUnits);
        addToast(
            `${importMode === 'replace' ? 'Replaced' : 'Added'} ${pendingImport.rows.length} unit${pendingImport.rows.length !== 1 ? 's' : ''} in Unit-wise Syllabus.`,
            'success'
        );
        setPendingImport(null);
    };

    const syllabusExportRows = units.map((u) => {
        const mapped = courseCoIds.filter((c) => isCoSelected(u, c)).join(', ');
        return {
            unit: u.unit || '',
            topics: u.topics || '',
            coMapping: mapped || '—',
            bloomLevel: u.bloomLevel ?? u.bloom ?? '',
            lectures: u.lectures ?? 0
        };
    });

    const handleExportExcel = () => {
        setShowDownloadMenu(false);
        const rows = syllabusExportRows.map((r) => ({
            'Unit': r.unit,
            'Topics': r.topics,
            'CO Mapping': r.coMapping,
            'Bloom Level': r.bloomLevel,
            'Lectures': r.lectures
        }));
        exportRowsToXlsx(rows, 'Unit-wise Syllabus', `${courseCode}_Unit_wise_Syllabus.xlsx`, [10, 56, 20, 14, 12]);
        addToast('Exported Unit-wise Syllabus to Excel.', 'success');
    };

    const handlePrint = () => {
        setShowDownloadMenu(false);
        printTableDocument({
            title: `Unit-wise Syllabus — ${courseCode} (${courseName})`,
            subtitle: 'Syllabus broken down by unit, mapped COs, Bloom level, and planned lectures.',
            meta: [
                { label: 'Course', value: `${courseCode} — ${courseName}` },
                { label: 'Semester', value: st.selectedSemester || st.course?.semester || '—' },
                { label: 'Academic Year', value: st.academicYear || st.course?.academicYear || '—' },
                { label: 'Total Planned Lectures', value: totalLectures }
            ],
            columns: [
                { key: 'unit', label: 'Unit' },
                { key: 'topics', label: 'Topics' },
                { key: 'coMapping', label: 'CO Mapping' },
                { key: 'bloomLevel', label: 'Bloom Level' },
                { key: 'lectures', label: 'Lectures' }
            ],
            rows: syllabusExportRows
        });
    };

    return (
        <div style={{ paddingBottom: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: '20px' }}>
                <div>
                    <h1 className="pagetitle" style={{ marginBottom: 4 }}>Unit-wise Syllabus</h1>
                    <div className="pagesub" style={{ marginBottom: 0, color: '#64748b', fontSize: '13px', lineHeight: '1.5' }}>
                        Syllabus broken down by unit, with the CO(s) it maps to, Bloom&apos;s level, and planned lecture count.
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
                        📤 Upload Syllabus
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
                    <h2 style={{ fontSize: '16px', color: '#1e293b' }}>Units</h2>
                    <div style={{ fontSize: '13px', color: '#475569', fontWeight: '500' }}>
                        Total planned lectures: <span style={{ fontWeight: 'bold' }}>{totalLectures}</span>
                    </div>
                </div>

                <div className="tablewrap" style={{ marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#334155', width: '60px' }}>UNIT</th>
                                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', color: '#334155' }}>TOPICS</th>
                                <th style={{ padding: '10px 12px', textAlign: 'left', fontSize: '11px', color: '#334155', width: '240px' }}>CO MAPPING</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#334155', width: '100px' }}>BLOOM LEVEL</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#334155', width: '85px' }}>LECTURES</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#334155', width: '105px' }}>IN TEACHING<br />PLAN</th>
                                <th style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#334155', width: '50px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {units.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '20px', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
                                        No units added yet.
                                    </td>
                                </tr>
                            ) : (
                                units.map((u, index) => {
                                    const uKey = getUnitKey(u, index);
                                    return (
                                        <tr key={uKey}>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <input
                                                    type="text"
                                                    value={u.unit || ''}
                                                    onChange={(e) => handleChange(uKey, 'unit', e.target.value)}
                                                    style={{ width: '44px', padding: '7px', border: '1px solid #cbd5e1', borderRadius: '4px', textAlign: 'center' }}
                                                />
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                <textarea
                                                    value={u.topics || ''}
                                                    onChange={(e) => handleChange(uKey, 'topics', e.target.value)}
                                                    style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', minHeight: '44px', fontSize: '13px', resize: 'vertical' }}
                                                />
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px', fontSize: '12px' }}>
                                                    {courseCoIds.map(co => {
                                                        const checked = isCoSelected(u, co);
                                                        return (
                                                            <label
                                                                key={co}
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '5px',
                                                                    padding: '4px 6px',
                                                                    borderRadius: '5px',
                                                                    border: checked ? '1px solid #3b82f6' : '1px solid #cbd5e1',
                                                                    background: checked ? '#eff6ff' : '#ffffff',
                                                                    color: checked ? '#1d4ed8' : '#475569',
                                                                    fontWeight: checked ? 700 : 500,
                                                                    cursor: 'pointer',
                                                                    userSelect: 'none',
                                                                    pointerEvents: 'auto'
                                                                }}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={checked}
                                                                    onChange={() => handleCoChange(uKey, co)}
                                                                    style={{ cursor: 'pointer', pointerEvents: 'auto', margin: 0, accentColor: '#2563eb' }}
                                                                />
                                                                <span>{co}</span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <input
                                                    type="text"
                                                    value={u.bloomLevel ?? u.bloom ?? ''}
                                                    onChange={(e) => handleChange(uKey, 'bloomLevel', e.target.value)}
                                                    style={{ width: '68px', padding: '7px', border: '1px solid #cbd5e1', borderRadius: '4px', textAlign: 'center' }}
                                                />
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <input
                                                    type="text"
                                                    value={u.lectures ?? ''}
                                                    onChange={(e) => handleChange(uKey, 'lectures', e.target.value)}
                                                    style={{ width: '48px', padding: '7px', border: '1px solid #cbd5e1', borderRadius: '4px', textAlign: 'center' }}
                                                />
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#475569' }}>
                                                {u.lectures || 0} rows
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <button onClick={() => handleRemoveUnit(uKey)} style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '4px', width: '28px', height: '28px', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <button onClick={handleAddUnit} style={{ background: '#328470', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', marginBottom: '8px' }}>+ Add unit</button>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                    *In teaching plan* cross-checks how many lecture rows in the Teaching Plan tab are currently tagged to this unit, so you can spot mismatches.
                </div>
            </div>

            <ImportConfirmModal
                isOpen={Boolean(pendingImport)}
                title="Confirm Unit-wise Syllabus Upload"
                fileName={pendingImport?.fileName || ''}
                rows={(pendingImport?.rows || []).map((r) => ({
                    unit: r.unit,
                    topics: r.topics,
                    cos: (r.cos || []).join(', ') || '—',
                    bloom: r.bloomLevel || '—',
                    lectures: r.lectures
                }))}
                columns={[
                    { key: 'unit', label: 'Unit' },
                    { key: 'topics', label: 'Topics' },
                    { key: 'cos', label: 'CO Mapping' },
                    { key: 'bloom', label: 'Bloom Level' },
                    { key: 'lectures', label: 'Lectures' }
                ]}
                existingCount={units.length}
                importMode={importMode}
                setImportMode={setImportMode}
                onCancel={() => setPendingImport(null)}
                onConfirm={handleConfirmImport}
            />
        </div>
    );
}
