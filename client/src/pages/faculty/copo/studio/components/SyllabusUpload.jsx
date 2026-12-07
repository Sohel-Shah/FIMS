import React, { useState, useRef } from 'react';
import { useToast } from '../context/ToastContext';

export default function SyllabusUpload({ st, dispatch }) {
    const { addToast } = useToast();
    const [isExtracting, setIsExtracting] = useState(false);
    const fileInputRef = useRef(null);

    const syncedSyllabus = st.syllabusFile || st.coursePlan?.syllabusFile || st.course?.syllabusFile || null;

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
        const isDoc = /\.(doc|docx|txt)$/i.test(file.name);
        if (!isPdf && !isDoc) {
            addToast("Please upload a valid PDF or Word document file.", "error");
            return;
        }

        setIsExtracting(true);
        addToast("Uploading and syncing syllabus with Curriculum Builder...", "info");

        const activeId = st.course?.id || st.course?.courseId || localStorage.getItem("active_course_id") || st.coursePlan?.code || '';
        const formData = new FormData();
        formData.append("file", file);
        if (activeId) formData.append("courseId", activeId);
        if (st.coursePlan?.code || st.course?.code) formData.append("courseCode", st.coursePlan?.code || st.course?.code);
        if (st.department || st.course?.department) formData.append("department", st.department || st.course?.department);
        if (st.programName || st.course?.programName) formData.append("programName", st.programName || st.course?.programName);
        formData.append("source", "copo-studio");

        try {
            const authToken = localStorage.getItem("app_token") || localStorage.getItem("token") || "";
            const res = await fetch(`/api/courses/extract-syllabus`, {
                method: "POST",
                body: formData,
                headers: authToken ? { 'Authorization': `Bearer ${authToken}` } : {}
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to upload syllabus");
            }

            if (data.syllabusFile) {
                dispatch({ type: 'SET_FIELD', field: 'syllabusFile', val: data.syllabusFile });
                dispatch({ type: 'SET_COURSE_FIELD', field: 'syllabusFile', val: data.syllabusFile });
            }

            // Populate state with extracted data if available
            if (data.course) {
                if (data.course.courseName) dispatch({ type: 'SET_COURSE_FIELD', field: 'course', val: data.course.courseName });
                if (data.course.courseCode) dispatch({ type: 'SET_COURSE_FIELD', field: 'code', val: data.course.courseCode });
                if (data.course.credits !== null && data.course.credits !== undefined) dispatch({ type: 'SET_COURSE_FIELD', field: 'credits', val: String(data.course.credits) });

                if (data.course.department) dispatch({ type: 'SET_FIELD', field: 'department', val: data.course.department });
                if (data.course.programName) dispatch({ type: 'SET_FIELD', field: 'programName', val: data.course.programName });
                if (data.course.academicYear) dispatch({ type: 'SET_FIELD', field: 'academicYear', val: data.course.academicYear });
                if (data.course.semester) dispatch({ type: 'SET_FIELD', field: 'selectedSemester', val: data.course.semester });

                if (data.course.lectureHrs !== null || data.course.tutorialHrs !== null || data.course.practicalHrs !== null || data.course.selfStudyHrs !== null) {
                    const l = data.course.lectureHrs || 0;
                    const t = data.course.tutorialHrs || 0;
                    const p = data.course.practicalHrs || 0;
                    const s = data.course.selfStudyHrs || 0;
                    dispatch({ type: 'SET_COURSE_FIELD', field: 'ltp', val: `${l}-${t}-${p}-${s}` });
                }
            }

            if (data.courseOutcomes && data.courseOutcomes.length > 0) {
                const mergedCos = data.courseOutcomes.map((extCo, i) => {
                    const id = extCo.id || `CO${i + 1}`;
                    return {
                        id,
                        coNumber: id,
                        desc: extCo.desc || "",
                        bloom: extCo.bloom || ""
                    };
                });
                dispatch({ type: 'SET_COURSE_OUTCOMES', val: mergedCos });
            }

            if (data.units && data.units.length > 0) {
                const mappedUnits = data.units.map((u, i) => ({
                    id: i + 1,
                    unit: u.unit || String(i + 1),
                    name: u.name || "",
                    topics: u.topics || "",
                    bloomLevel: u.bloomLevel || "",
                    lectures: u.lectures ? String(u.lectures) : "0",
                    coMapping: { CO1: false, CO2: false, CO3: false, CO4: false, CO5: false, CO6: false }
                }));
                dispatch({ type: 'SET_UNITS', val: mappedUnits });
            }

            if (data.references) {
                dispatch({ type: 'SET_REFERENCES', val: data.references });
            }

            addToast("Official syllabus uploaded and synced with Curriculum Builder!", "success");

        } catch (err) {
            console.error("Extraction error:", err);
            addToast(err.message || "An error occurred during syllabus upload.", "error");
        } finally {
            setIsExtracting(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    return (
        <div style={{
            background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 40%, #eff6ff 100%)',
            border: '1.5px dashed #10b981',
            borderRadius: '16px',
            padding: '28px 24px',
            marginBottom: '26px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 4px 16px -2px rgba(16, 185, 129, 0.08)'
        }}>
            <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 12px',
                borderRadius: 20,
                background: '#ffffff',
                border: '1px solid #a7f3d0',
                color: '#047857',
                fontSize: 12,
                fontWeight: 700,
                marginBottom: 10,
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
            }}>
                <span>✨</span>
                <span>AI-Powered Automated Ingestion &amp; Curriculum Sync</span>
            </div>

            <h3 style={{ fontSize: '18px', color: '#065f46', margin: '0 0 8px 0', fontWeight: '800', letterSpacing: '-0.015em' }}>
                AI Syllabus Auto-Extraction &amp; Outcome Mapping
            </h3>
            <p style={{ fontSize: '13.5px', color: '#047857', margin: '0 0 18px 0', maxWidth: '580px', lineHeight: 1.55 }}>
                Upload your official Subject Syllabus PDF. Uploaded syllabi stay synchronized automatically between Curriculum Builder and Course &amp; CO-PO Setup.
            </p>

            <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileChange}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isExtracting}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: isExtracting ? '#94a3b8' : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '11px 24px',
                        borderRadius: '10px',
                        fontSize: '14px',
                        fontWeight: '700',
                        cursor: isExtracting ? 'not-allowed' : 'pointer',
                        boxShadow: '0 4px 14px -1px rgba(5, 150, 105, 0.35)',
                        transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                >
                    {isExtracting ? (
                        <>
                            <svg className="spinner" viewBox="0 0 50 50" style={{ width: '20px', height: '20px', animation: 'spin 1s linear infinite' }}>
                                <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="31.4 31.4" strokeLinecap="round" />
                            </svg>
                            Uploading &amp; Syncing Syllabus...
                        </>
                    ) : (
                        <>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                            {syncedSyllabus?.url ? 'Replace Official Syllabus PDF' : 'Upload Official Syllabus PDF'}
                        </>
                    )}
                </button>

                {syncedSyllabus?.url && (
                    <a
                        href={syncedSyllabus.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            background: '#ffffff',
                            color: '#065f46',
                            border: '1px solid #10b981',
                            padding: '10px 18px',
                            borderRadius: '10px',
                            fontSize: '13.5px',
                            fontWeight: 700,
                            textDecoration: 'none',
                            boxShadow: '0 2px 8px rgba(16, 185, 129, 0.12)'
                        }}
                    >
                        📄 View Synced Syllabus ({syncedSyllabus.originalName || 'Syllabus'})
                    </a>
                )}
            </div>

            {syncedSyllabus?.url && (
                <div style={{ marginTop: 12, fontSize: 12, color: '#047857', fontWeight: 600 }}>
                    ✓ Synced from {syncedSyllabus.uploadedFrom === 'curriculum-builder' ? 'Curriculum Builder' : 'Course & CO-PO Setup'}
                    {syncedSyllabus.uploadedAt ? ` • ${new Date(syncedSyllabus.uploadedAt).toLocaleDateString()}` : ''}
                </div>
            )}

            <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
