import React, { useState } from 'react';
import { S, Donut, BarChart } from '../utils/ui-utils';

export default function Results({ st }) {
    const [sortBy, setSortBy] = useState("total");
    const [sortDir, setSortDir] = useState("desc");

    const getExamMax = (type, fallback) => {
        const papers = st.papers || st.exams || [];
        if (type === "Internal" || type === "TA") {
            const taPapers = papers.filter(p => ["T1", "T2", "T3", "INTERNAL", "TA"].some(k => (p.type || p.id || "").toUpperCase().includes(k)));
            const sum = taPapers.reduce((acc, p) => acc + Number(p.totalMarks || p.total || p.weight || 0), 0);
            return sum > 0 ? sum : 20;
        }
        if (type === "Midterm" || type === "MSE") {
            const msePaper = papers.find(p => ["MSE", "MID SEMESTER", "MIDTERM"].some(k => (p.type || p.id || "").toUpperCase().includes(k)));
            return msePaper ? Number(msePaper.totalMarks || msePaper.total || msePaper.weight || 30) : 30;
        }
        if (type === "Assignment" || type === "ESE") {
            const esePaper = papers.find(p => ["ESE", "END SEMESTER", "ASSIGNMENT"].some(k => (p.type || p.id || "").toUpperCase().includes(k)));
            return esePaper ? Number(esePaper.totalMarks || esePaper.total || esePaper.weight || 50) : 50;
        }
        return fallback || 100;
    };

    const rawStudents = (st.students && st.students.length > 0) ? st.students : [];
    const hasEnteredMarks = Boolean(
        st.marksState && Object.values(st.marksState).some((row) => row && Object.keys(row).length > 0)
    );

    const res = rawStudents.map((stu, index) => {
        const sid = stu.id || stu.rollNumber || stu.rollNo || stu.misNo || stu.prn;
        const roll = stu.roll || stu.rollNumber || stu.rollNo || stu.misNo || stu.prn || sid || `STU-${index + 1}`;
        const name = stu.name || roll;

        const mrow = st.marksState?.[sid] || st.marksState?.[roll] || {};

        const calcGroup = (keywords) => {
            const papers = st.papers || st.exams || [];
            const matchedPapers = papers.filter(p => {
                const str = (p.type || p.id || p.title || p.label || '').toUpperCase();
                return keywords.some(k => str.includes(k.toUpperCase()));
            });
            const qs = matchedPapers.flatMap(p => p.questions || []);
            if (qs.length > 0 && Object.keys(mrow).length > 0) {
                return qs.reduce((sum, q) => {
                    const val = mrow[q.id] !== undefined ? mrow[q.id] : 0;
                    return sum + Number(val || 0);
                }, 0);
            }
            return 0;
        };

        const internal = Math.round(calcGroup(['T1', 'T2', 'T3', 'INTERNAL', 'TA']));
        const midterm = Math.round(calcGroup(['MSE', 'MID SEMESTER', 'MIDTERM']));
        const assignment = Math.round(calcGroup(['ESE', 'END SEMESTER', 'ASSIGNMENT']));
        const total = internal + midterm + assignment;

        return {
            studentId: sid || roll,
            rollNo: roll,
            name,
            internal,
            midterm,
            assignment,
            total
        };
    });

    const sorted = [...res].sort((a, b) => sortDir === "desc" ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]);
    const hasMetrics = hasEnteredMarks && res.length > 0;
    const avg = k => (hasMetrics ? (res.reduce((s, r) => s + (r[k] || 0), 0) / res.length).toFixed(1) : "0.0");
    const mx = k => (hasMetrics ? Math.max(...res.map(r => r[k] || 0)) : 0);
    const mn = k => (hasMetrics ? Math.min(...res.map(r => r[k] || 0)) : 0);
    const passCount = hasMetrics ? res.filter(r => (r.total || 0) >= 40).length : 0;
    const toggleSort = k => { if (sortBy === k) setSortDir(d => d === "desc" ? "asc" : "desc"); else { setSortBy(k); setSortDir("desc"); } };

    const grades = [
        { l: "A+ (>80)", v: hasMetrics ? res.filter(r => r.total > 80).length : 0, c: "var(--success)" },
        { l: "A (60-80)", v: hasMetrics ? res.filter(r => r.total > 60 && r.total <= 80).length : 0, c: "var(--brand)" },
        { l: "B (40-60)", v: hasMetrics ? res.filter(r => r.total > 40 && r.total <= 60).length : 0, c: "var(--warning)" },
        { l: "C (≤40)", v: hasMetrics ? res.filter(r => r.total <= 40).length : 0, c: "var(--error)" },
    ];

    const compAvg = [
        { l: "TA / Internal", v: +avg("internal"), m: getExamMax("TA", 20) },
        { l: "MSE", v: +avg("midterm"), m: getExamMax("MSE", 30) },
        { l: "ESE", v: +avg("assignment"), m: getExamMax("ESE", 50) }
    ];
    const histData = Array.from({ length: 10 }, (_, i) => {
        const lo = i * 10, hi = (i + 1) * 10;
        return { l: `${lo}-${hi}`, v: hasMetrics ? res.filter(r => r.total >= lo && r.total < hi).length : 0 };
    });

    return (
        <div>
            <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
                <div>
                    <h1 className="pagetitle">Result Analysis</h1>
                    <p className="pagesub">Visualize class performance trends, grade distributions, and component metrics computed from entered marks.</p>
                </div>
            </div>
            {!hasMetrics && (
                <div style={{ ...S.card, marginBottom: 20, background: "#f8fafc", border: "1px dashed #94a3b8", padding: "16px 20px" }}>
                    <div style={{ fontWeight: 700, color: "#1e293b", fontSize: 14, marginBottom: 4 }}>No Assessment Marks Entered Yet</div>
                    <div style={{ fontSize: 13, color: "#64748b" }}>
                        {res.length === 0
                            ? "Allocate students in Student Roster and enter assessment marks in Marks Entry to view live result analysis."
                            : "Summary metrics and grade charts will populate automatically once marks are entered in the Marks Entry tab."}
                    </div>
                </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 12, marginBottom: 20 }}>
                {[
                    ["Class Avg", avg("total"), "#6366F1"],
                    ["Highest", mx("total"), "#10B981"],
                    ["Lowest", mn("total"), "#EF4444"],
                    ["Pass Rate", (hasMetrics ? Math.round(passCount / res.length * 100) : 0) + "%", "#3B82F6"],
                    ["Distinction", hasMetrics ? res.filter(r => r.total >= 75).length : 0, "#F59E0B"],
                    ["Failed", hasMetrics ? res.filter(r => r.total < 40).length : 0, "#EF4444"],
                ].map(([l, v, c], i) => (
                    <div key={i} style={{ ...S.card, padding: "14px 16px", borderTop: `3px solid ${c}`, textAlign: "center" }}>
                        <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 600 }}>{l}</div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "var(--navy-2)", marginTop: 4 }}>{v}</div>
                    </div>
                ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 20 }}>
                <div className="card">
                    <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, fontWeight: 600 }}>Grade Distribution</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <Donut data={grades} size={120} />
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            {grades.map((g, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: 2, background: g.c }} /><span style={{ fontSize: 11, color: "var(--text-muted)" }}>{g.l}: <b style={{ color: "var(--text-main)" }}>{g.v}</b></span></div>)}
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, fontWeight: 600 }}>Average by Component</div>
                    <BarChart data={compAvg} h={100} color="var(--brand)" />
                    <div style={{ display: "flex", justifyContent: "space-around", marginTop: 4 }}>
                        {compAvg.map((d, i) => <span key={i} style={{ fontSize: 11, color: "var(--text-muted)" }}>{d.v}/{d.m}</span>)}
                    </div>
                </div>
                <div className="card">
                    <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8, fontWeight: 600 }}>Score Distribution</div>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 100 }}>
                        {histData.map((d, i) => {
                            const mxH = Math.max(...histData.map(h => h.v), 1);
                            const lo = i * 10;
                            return (
                                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                                    {d.v > 0 && <span style={{ fontSize: 8, color: "var(--text-muted)" }}>{d.v}</span>}
                                    <div style={{ width: "100%", borderRadius: 3, height: `${d.v > 0 ? (d.v / mxH) * 80 : 2}%`, minHeight: d.v > 0 ? 6 : 2, background: lo < 40 ? "var(--error)" : lo < 60 ? "var(--warning)" : lo < 80 ? "var(--brand)" : "var(--success)" }} />
                                    <span style={{ fontSize: 7, color: "var(--text-muted)" }}>{d.l}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            {/* Table */}
            <div className="card">
                <div className="tablewrap" style={{ overflowY: "auto", maxHeight: 380 }}>
                    <table className="data">
                        <thead>
                            <tr style={{ position: "sticky", top: 0, background: "#f1f5f9", zIndex: 1 }}>
                                {[["rollNo", "Roll No"], ["name", "Name"], ["internal", `TA / Internal (${getExamMax("TA", 20)})`], ["midterm", `MSE (${getExamMax("MSE", 30)})`], ["assignment", `ESE (${getExamMax("ESE", 50)})`], ["total", "Total (100)"], ["grade", "Grade"]].map(([k, l]) => (
                                    <th key={k} onClick={() => ["internal", "midterm", "assignment", "total"].includes(k) && toggleSort(k)} style={{ padding: "12px 14px", textAlign: ["rollNo", "name"].includes(k) ? "left" : "center", fontSize: 11, color: "var(--navy)", textTransform: "uppercase", fontWeight: 700, letterSpacing: 0.5, cursor: ["internal", "midterm", "assignment", "total"].includes(k) ? "pointer" : "default" }}>
                                        {l} {sortBy === k ? (sortDir === "desc" ? "↓" : "↑") : ""}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {sorted.length === 0 ? (
                                <tr>
                                    <td colSpan={7} style={{ padding: "24px", textAlign: "center", fontSize: 13, color: "#64748b" }}>
                                        No student results available yet.
                                    </td>
                                </tr>
                            ) : sorted.map((r, idx) => {
                                const grade = !hasMetrics ? "—" : (r.total > 80 ? "A+" : r.total > 60 ? "A" : r.total > 40 ? "B" : "F");
                                const gc = grade === "A+" ? "var(--success)" : grade === "A" ? "var(--brand)" : grade === "B" ? "var(--warning)" : grade === "F" ? "var(--error)" : "#64748b";
                                return (
                                    <tr key={r.studentId} style={{ background: idx % 2 === 1 ? "#f8fafc" : "#ffffff" }}>
                                        <td style={{ padding: "10px 14px", textAlign: "left", fontSize: 12, color: "#334155", fontFamily: "monospace", fontWeight: 600 }}>{r.rollNo}</td>
                                        <td style={{ padding: "10px 14px", textAlign: "left", fontSize: 12.5, color: "var(--text-main)", fontWeight: 700 }}>{r.name}</td>
                                        <td style={{ padding: "10px 14px", fontSize: 12.5, color: "var(--text-muted)" }}>{hasMetrics ? r.internal : "—"}</td>
                                        <td style={{ padding: "10px 14px", fontSize: 12.5, color: "var(--text-muted)" }}>{hasMetrics ? r.midterm : "—"}</td>
                                        <td style={{ padding: "10px 14px", fontSize: 12.5, color: "var(--text-muted)" }}>{hasMetrics ? r.assignment : "—"}</td>
                                        <td style={{ padding: "10px 14px", fontSize: 13, color: "var(--text-main)", fontWeight: 700 }}>{hasMetrics ? r.total : "—"}</td>
                                        <td style={{ padding: "10px 14px" }}><span style={S.tag(`var(--bg-brand-trans)`, gc)}>{grade}</span></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
