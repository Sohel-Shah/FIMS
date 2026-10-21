// server/src/config/fpmsAppraisalTemplate.ts
// Cell-level map of the official "Annexure 2: Faculty Self-Appraisal Form"
// workbook (server/templates/Faculty_Appraisal_Form.xlsx). Each KPI table
// records which sheet rows/columns hold its entries, which cell holds its
// operational parameter, and a scoring rule that is a direct port of the
// Excel formula behind its "Self-review score" cell (including the template's
// own quirks, e.g. A7 summing attendance and A7/A9 reading other KPI tables),
// so the score shown in FIMS is exactly what the exported workbook computes.
//
// Row values are keyed by Excel column letter ("F", "G", ...). Percent
// columns hold fractions (0.85 = 85%), as the workbook's thresholds expect.

export type Triple = [number, number, number]; // Professor, Associate Professor, Assistant Professor

export type ColumnKind = "text" | "number" | "percent";

export interface AppraisalColumn {
  col: string;
  label: string;
  kind?: ColumnKind; // default "text"
  options?: string[]; // template drop-down values (must match exactly for COUNTIF)
  aggregate?: "sum" | "avg"; // how an overflow row combines this column
  computed?: boolean; // filled by FIMS from other columns (e.g. % conducted = conducted / scheduled)
}

export type ParamDef =
  | { kind: "input"; cell: string; label: string; help?: string } // typed by faculty, defaults to the entry count
  | { kind: "counta"; label: string } // =COUNTA() over the first column, not stored
  | { kind: "selfScore"; cell: string; label: string; help?: string }; // E1/E2/E4 self-declared score

export type MetricDef = { kind: "avg" | "sum"; col: string } | { kind: "param" };

export type ScoreRule =
  | { type: "countLookup"; labels: number[]; values: Triple[]; fallback: Triple }
  | { type: "threshold"; metric: MetricDef; steps: { min: number; value: Triple }[]; otherwise: Triple }
  | { type: "weighted"; col: string; weights: Record<string, Triple>; cap: Triple }
  | { type: "selfCapped"; caps: Triple };

export interface AppraisalTableDef {
  code: string; // "A1"
  kpiId: string; // "A.1" - matches fpmsKpiConfig.ts
  form: "2A" | "2B" | "2C" | "2D" | "2E";
  sheet: string;
  title: string;
  hint?: string;
  firstRow: number;
  lastRow: number;
  columns: AppraisalColumn[];
  param: ParamDef;
  rule: ScoreRule;
  scoreCell: string;
  fixedRows?: { label: string; row: number }[]; // B3 metric table: one row per metric, first column is read-only
  priority?: { col: string; order: string[] }; // keep highest-scoring entries when the table overflows
}

const Z: Triple = [0, 0, 0];

export const CADRE_INDEX: Record<string, number> = { Professor: 0, "Associate Professor": 1, "Assistant Professor": 2 };

// Home!C19 drop-down values (G19:G21). Note the leading spaces: VLOOKUP into
// G19:H21 only resolves the cadre number when C19 matches them exactly.
export const HOME_DESIGNATION_VALUE: Record<string, string> = {
  Professor: "Professor",
  "Associate Professor": " Associate Professor",
  "Assistant Professor": " Assistant Professor",
};

export const FORM_META: { form: AppraisalTableDef["form"]; sheet: string; title: string }[] = [
  { form: "2A", sheet: "Form 2A", title: "A. Teaching & Learning Excellence" },
  { form: "2B", sheet: "Form 2B", title: "B. Research, Innovation & Industry Engagement" },
  { form: "2C", sheet: "Form 2C", title: "C. Professional Growth & Career Development" },
  { form: "2D", sheet: "Form 2D", title: "D. Student Mentorship & Placement Support" },
  { form: "2E", sheet: "Form 2E", title: "E. Institutional Contribution & Social Impact" },
];

const lookup = (values: Triple[], fallback: Triple): ScoreRule => ({
  type: "countLookup",
  labels: values.map((_v, i) => i),
  values,
  fallback,
});

export const APPRAISAL_TABLES: AppraisalTableDef[] = [
  // ======================= Form 2A =======================
  {
    code: "A1", kpiId: "A.1", form: "2A", sheet: "Form 2A", scoreCell: "C9",
    title: "Curriculum Development and enhancement/revision",
    firstRow: 7, lastRow: 12,
    columns: [
      { col: "F", label: "Type of activity" },
      { col: "G", label: "Department" },
      { col: "H", label: "Subject/course name" },
      { col: "I", label: "Total members in the team", kind: "number" },
      { col: "J", label: "Your contribution (Leadership/design/content update)" },
    ],
    param: { kind: "input", cell: "C10", label: "No. of courses developed/updated" },
    rule: lookup([Z, [1.25, 0.75, 0.25], [2.5, 1.5, 0.5], [3.75, 2.25, 0.75], [5, 3, 1]], [5, 3, 1]),
  },
  {
    code: "A2", kpiId: "A.2", form: "2A", sheet: "Form 2A", scoreCell: "C20",
    title: "Outcome Based Education (OBE) compliance",
    firstRow: 18, lastRow: 23,
    columns: [
      { col: "F", label: "Course Code" },
      { col: "G", label: "Subject/course name" },
      { col: "H", label: "Learning Outcome Achieved" },
      { col: "I", label: "Percentage of outcome achieved", kind: "percent", aggregate: "avg" },
    ],
    param: { kind: "counta", label: "Average % of outcomes achieved" },
    rule: {
      type: "threshold", metric: { kind: "avg", col: "I" },
      steps: [
        { min: 0.71, value: [2, 3, 5] },
        { min: 0.51, value: [1.5, 2.25, 3.75] },
        { min: 0.41, value: [1, 1.5, 2.5] },
        { min: 0.21, value: [0.5, 0.75, 1.25] },
      ],
      otherwise: [0.2, 0.3, 0.5],
    },
  },
  {
    code: "A3", kpiId: "A.3", form: "2A", sheet: "Form 2A", scoreCell: "C31",
    title: "Innovation in Teaching-Learning methods",
    firstRow: 29, lastRow: 31,
    columns: [
      { col: "F", label: "Course Code" },
      { col: "G", label: "Subject/course name" },
      { col: "H", label: "Details about new and innovative method used" },
      { col: "I", label: "Outcome of the new and innovative method" },
    ],
    param: { kind: "input", cell: "C32", label: "No. of innovative methods used" },
    rule: lookup([Z, [1, 1.5, 1.5], [2, 3, 3]], [2, 3, 3]),
  },
  {
    code: "A4", kpiId: "A.4", form: "2A", sheet: "Form 2A", scoreCell: "C39",
    title: "Project Based Learning Activities",
    firstRow: 37, lastRow: 40,
    columns: [
      { col: "F", label: "Course Code" },
      { col: "G", label: "Subject/course name" },
      { col: "H", label: "Detail about project conducted" },
      { col: "I", label: "Remarks" },
    ],
    param: { kind: "input", cell: "C40", label: "No. of PBL activities" },
    rule: lookup([Z, [1, 1.5, 1.5], [1.5, 2.25, 2.25], [2, 3, 3]], [2, 3, 3]),
  },
  {
    code: "A5", kpiId: "A.5", form: "2A", sheet: "Form 2A", scoreCell: "C48",
    title: "Timely Completion of Syllabus",
    firstRow: 46, lastRow: 51,
    columns: [
      { col: "F", label: "Semester" },
      { col: "G", label: "Class" },
      { col: "H", label: "Course Taught" },
      { col: "I", label: "Course Type (Th/Lab/Tut/Div)" },
      { col: "J", label: "No. of hours scheduled", kind: "number", aggregate: "sum" },
      { col: "K", label: "No. of hours conducted", kind: "number", aggregate: "sum" },
      { col: "L", label: "% Conducted", kind: "percent", aggregate: "avg", computed: true },
    ],
    param: { kind: "counta", label: "Average % syllabus conducted" },
    rule: {
      type: "threshold", metric: { kind: "avg", col: "L" },
      steps: [
        { min: 0.91, value: [2, 4, 7] },
        { min: 0.81, value: [1.5, 3, 5.25] },
        { min: 0.71, value: [1, 2, 3.5] },
      ],
      otherwise: Z,
    },
  },
  {
    code: "A6", kpiId: "A.6", form: "2A", sheet: "Form 2A", scoreCell: "C59",
    title: "Student's Feedback on Teaching Effectiveness",
    firstRow: 57, lastRow: 62,
    columns: [
      { col: "F", label: "Course Code" },
      { col: "G", label: "Course Name" },
      { col: "H", label: "Class Taught" },
      { col: "I", label: "Semester" },
      { col: "J", label: "Avg Feedback Score", kind: "percent", aggregate: "avg" },
    ],
    param: { kind: "counta", label: "Average feedback score" },
    rule: {
      type: "threshold", metric: { kind: "avg", col: "J" },
      steps: [
        { min: 0.81, value: [1, 4, 5] },
        { min: 0.61, value: [0.75, 3, 3.75] },
        { min: 0.31, value: [0.5, 2, 2.5] },
        { min: 0.21, value: [0.25, 1, 1.25] },
      ],
      otherwise: Z,
    },
  },
  {
    code: "A7", kpiId: "A.7", form: "2A", sheet: "Form 2A", scoreCell: "C70",
    title: "Student Attendance & Engagement",
    hint: "The template totals (sums) the attendance column and scores it against the A6 table.",
    firstRow: 68, lastRow: 73,
    columns: [
      { col: "F", label: "Course Code" },
      { col: "G", label: "Subject/course name" },
      { col: "H", label: "Average student attendance", kind: "percent", aggregate: "sum" },
      { col: "I", label: "Remarks" },
    ],
    param: { kind: "counta", label: "Total of attendance column" },
    rule: {
      type: "threshold", metric: { kind: "sum", col: "H" },
      steps: [
        { min: 0.81, value: [0.5, 2, 2.5] },
        { min: 0.51, value: [0.25, 1, 1.25] },
      ],
      otherwise: Z,
    },
  },
  {
    code: "A8", kpiId: "A.8", form: "2A", sheet: "Form 2A", scoreCell: "C81",
    title: "Content Delivery Beyond Syllabus",
    firstRow: 79, lastRow: 81,
    columns: [
      { col: "F", label: "Course Code" },
      { col: "G", label: "Subject/course name" },
      { col: "H", label: "Detail about delivered content" },
      { col: "I", label: "Remarks" },
    ],
    param: { kind: "input", cell: "C82", label: "No. of beyond-syllabus deliveries" },
    rule: lookup([Z, [1, 1.5, 1.5], [1.5, 2.25, 2.25]], [2, 3, 3]),
  },
  {
    code: "A9", kpiId: "A.9", form: "2A", sheet: "Form 2A", scoreCell: "C89",
    title: "Development of Online Educational Resources (OER)",
    firstRow: 87, lastRow: 90,
    columns: [
      { col: "F", label: "Type of Material" },
      { col: "G", label: "Title/Description" },
      { col: "H", label: "Your Role" },
      { col: "I", label: "Publisher/Platform & Year" },
      { col: "J", label: "Accessibility" },
    ],
    param: { kind: "input", cell: "C90", label: "No. of OER developed" },
    rule: { type: "threshold", metric: { kind: "param" }, steps: [{ min: 0.01, value: [1, 2, 3.5] }], otherwise: Z },
  },
  {
    code: "A10", kpiId: "A.10", form: "2A", sheet: "Form 2A", scoreCell: "C98",
    title: "Student Performance in University Exams",
    firstRow: 96, lastRow: 101,
    columns: [
      { col: "F", label: "Course Code" },
      { col: "G", label: "Course Name" },
      { col: "H", label: "Class" },
      { col: "I", label: "Sem" },
      { col: "J", label: "Students Appeared", kind: "number", aggregate: "sum" },
      { col: "K", label: "Students Passed", kind: "number", aggregate: "sum" },
      { col: "L", label: "Pass %", kind: "percent", aggregate: "avg", computed: true },
      { col: "M", label: "Avg Marks/Grade (as %)", kind: "percent", aggregate: "avg" },
    ],
    param: { kind: "counta", label: "Average marks" },
    rule: {
      type: "threshold", metric: { kind: "avg", col: "M" },
      steps: [
        { min: 0.61, value: [1, 2, 4] },
        { min: 0.51, value: [0.75, 1.5, 3] },
        { min: 0.41, value: [0.5, 1, 2] },
      ],
      otherwise: Z,
    },
  },

  // ======================= Form 2B =======================
  {
    code: "B1", kpiId: "B.1", form: "2B", sheet: "Form 2B", scoreCell: "C9",
    title: "No of research papers published",
    firstRow: 7, lastRow: 12,
    columns: [
      { col: "F", label: "Title of Paper/Book/Chapter" },
      { col: "G", label: "Author(s)" },
      { col: "H", label: "Journal/Conference/Publisher Name" },
      { col: "I", label: "Vol, Issue, Page Nos., Year, DOI / ISBN" },
      { col: "J", label: "Indexing & Impact Factor/Quartile" },
      { col: "K", label: "Type (Journal/Conf. Paper/Book/Book Ch.)" },
      { col: "L", label: "Role (Main Author/Corresponding/Co-author)" },
      { col: "M", label: "Quartile as applicable" },
    ],
    param: { kind: "input", cell: "C10", label: "No. of research papers published" },
    rule: lookup([Z, [2.5, 2.5, 1.5], [5, 5, 3]], [5, 5, 3]),
  },
  {
    code: "B2", kpiId: "B.2", form: "2B", sheet: "Form 2B", scoreCell: "C19",
    title: "Quality of the research journal publications",
    firstRow: 17, lastRow: 25,
    columns: [
      { col: "F", label: "Title of Paper" },
      { col: "G", label: "Journal Quartile / Category", options: ["Q1 / D", "Q2 / C", "Q3 / B", "Q4 / A", "WOS", "Scopus / ABDC Conference"] },
      { col: "H", label: "Year" },
    ],
    param: { kind: "counta", label: "Weighted publication quality" },
    rule: {
      type: "weighted", col: "G",
      weights: {
        "Q1 / D": [5, 5, 3],
        "Q2 / C": [4, 4, 2.25],
        "Q3 / B": [3.75, 3.75, 1.5],
        "Q4 / A": [2.5, 2.5, 1],
        WOS: [3.75, 3.75, 2.25],
        "Scopus / ABDC Conference": [2.5, 2.5, 1],
      },
      cap: [5, 5, 3],
    },
    priority: { col: "G", order: ["Q1 / D", "Q2 / C", "Q3 / B", "WOS", "Q4 / A", "Scopus / ABDC Conference"] },
  },
  {
    code: "B3", kpiId: "B.3", form: "2B", sheet: "Form 2B", scoreCell: "C34",
    title: "Total Citations Received for Published Research",
    firstRow: 32, lastRow: 34,
    fixedRows: [
      { label: "Total Citations", row: 32 },
      { label: "h-index", row: 33 },
      { label: "i10-index", row: 34 },
    ],
    columns: [
      { col: "E", label: "Metric" },
      { col: "F", label: "Value at Start of Assessment Year", kind: "number" },
      { col: "G", label: "Value at End of Assessment Year", kind: "number" },
      { col: "I", label: "Source (Scopus/WoS/Google Scholar ID)" },
    ],
    param: { kind: "input", cell: "C35", label: "Operational parameter", help: "Defaults to your h-index at the end of the year" },
    rule: {
      type: "threshold", metric: { kind: "param" },
      steps: [
        { min: 6, value: [3, 3, 3] },
        { min: 5, value: [2.55, 2.55, 2.55] },
        { min: 3, value: [1.5, 1.5, 1.5] },
        { min: 1, value: [0.75, 0.75, 0.75] },
      ],
      otherwise: Z,
    },
  },
  {
    code: "B4", kpiId: "B.4", form: "2B", sheet: "Form 2B", scoreCell: "C45",
    title: "Scholarly Publications: Books, Book Chapters, and Monographs",
    firstRow: 43, lastRow: 46,
    columns: [
      { col: "F", label: "Type of Output" },
      { col: "G", label: "Title / Brief Description" },
      { col: "H", label: "Your Role" },
      { col: "I", label: "Publisher/Platform & Year" },
      { col: "J", label: "Significance/Impact" },
    ],
    param: { kind: "input", cell: "C46", label: "No. of books/chapters/monographs" },
    rule: { type: "threshold", metric: { kind: "param" }, steps: [{ min: 1, value: [1, 1, 1] }], otherwise: Z },
  },
  {
    code: "B5", kpiId: "B.5", form: "2B", sheet: "Form 2B", scoreCell: "C55",
    title: "Supervision of Doctoral Research Scholars (PhD)",
    firstRow: 53, lastRow: 55,
    columns: [
      { col: "F", label: "Name of PhD Scholar" },
      { col: "G", label: "Thesis Title" },
      { col: "H", label: "University" },
      { col: "I", label: "Role (Main Guide/Co-Guide)" },
      { col: "J", label: "Date of Registration" },
      { col: "K", label: "Status & Date of Award/Submission" },
    ],
    param: { kind: "input", cell: "C56", label: "No. of PhD scholars supervised" },
    rule: {
      type: "threshold", metric: { kind: "param" },
      steps: [
        { min: 4, value: [5, 3, 1] },
        { min: 3, value: [3.75, 2.25, 0.75] },
        { min: 2, value: [2.5, 1.5, 0.5] },
        { min: 1, value: [1.25, 0.75, 0.25] },
      ],
      otherwise: Z,
    },
  },
  {
    code: "B6", kpiId: "B.6", form: "2B", sheet: "Form 2B", scoreCell: "C67",
    title: "Generation of Patents or Intellectual Property",
    firstRow: 65, lastRow: 70,
    columns: [
      { col: "F", label: "Title of Patent/Technology" },
      { col: "G", label: "Patent Application No. / Tech Transfer Ref. & Date" },
      { col: "H", label: "Status", options: ["Filed", "Published", "Granted"] },
      { col: "I", label: "National/International" },
      { col: "J", label: "Inventors/Contributors" },
      { col: "K", label: "Commercialization Details & Revenue" },
    ],
    param: { kind: "counta", label: "Weighted patent score" },
    rule: { type: "weighted", col: "H", weights: { Filed: [1, 0.5, 0.5], Published: [2, 1, 1], Granted: [4, 2, 2] }, cap: [4, 2, 2] },
    priority: { col: "H", order: ["Granted", "Published", "Filed"] },
  },
  {
    code: "B7", kpiId: "B.7", form: "2B", sheet: "Form 2B", scoreCell: "C77",
    title: "Sponsored research project",
    hint: "The template's thresholds are in rupees, so amounts are entered in INR (not lakhs).",
    firstRow: 75, lastRow: 80,
    columns: [
      { col: "F", label: "Title of Project" },
      { col: "G", label: "Funding Agency & Scheme" },
      { col: "H", label: "Role (PI/Co-PI)" },
      { col: "I", label: "Sanctioned Amount (INR)", kind: "number", aggregate: "sum" },
      { col: "J", label: "Grant Received (INR)", kind: "number", aggregate: "sum" },
      { col: "K", label: "Duration (From-To) & Current Status" },
    ],
    param: { kind: "counta", label: "Total grant received (INR)" },
    rule: {
      type: "threshold", metric: { kind: "sum", col: "J" },
      steps: [
        { min: 2500001, value: [4, 3, 2] },
        { min: 1000001, value: [3, 2.25, 1.5] },
        { min: 100001, value: [2, 1.5, 1] },
        { min: 1, value: [1, 0.75, 0.5] },
      ],
      otherwise: Z,
    },
  },
  {
    code: "B8", kpiId: "B.8", form: "2B", sheet: "Form 2B", scoreCell: "C87",
    title: "Industry Consultancy",
    hint: "The template's thresholds are in rupees, so amounts are entered in INR (not lakhs).",
    firstRow: 85, lastRow: 90,
    columns: [
      { col: "F", label: "Title of Consultancy Project" },
      { col: "G", label: "Client Industry/Organization" },
      { col: "H", label: "Role (Lead Consultant/Team Member)" },
      { col: "I", label: "Amount Received (INR)", kind: "number", aggregate: "sum" },
      { col: "J", label: "Duration & Status" },
      { col: "K", label: "Brief Outcome/Impact" },
    ],
    param: { kind: "counta", label: "Total consultancy revenue (INR)" },
    rule: {
      type: "threshold", metric: { kind: "sum", col: "I" },
      steps: [
        { min: 500001, value: [4, 2.25, 2] },
        { min: 100001, value: [3, 1.5, 1.5] },
        { min: 1, value: [2, 0.75, 1] },
      ],
      otherwise: Z,
    },
  },
  {
    code: "B9", kpiId: "B.9", form: "2B", sheet: "Form 2B", scoreCell: "C97",
    title: "Establishment of MoUs with academic and industry partners",
    firstRow: 95, lastRow: 100,
    columns: [
      { col: "F", label: "Industry/Institution with whom MoU is signed" },
      { col: "G", label: "Key Objectives of MoU" },
      { col: "H", label: "Your Role in Establishing/Executing MoU" },
      { col: "I", label: "Date of Signing & Validity" },
      { col: "J", label: "Tangible Outcomes/Activities under MoU" },
    ],
    param: { kind: "counta", label: "No. of MoUs" },
    rule: lookup([Z, [1.5, 1.5, 1], [3, 3, 2]], [3, 3, 2]),
  },
  {
    code: "B10", kpiId: "B.10", form: "2B", sheet: "Form 2B", scoreCell: "C107",
    title: "Reviewer for Academic Journals and Conferences",
    firstRow: 105, lastRow: 110,
    columns: [
      { col: "F", label: "Name of Journal/Conference" },
      { col: "G", label: "Publisher/Organizer" },
      { col: "H", label: "Role (Reviewer/Guest Editor etc.)" },
      { col: "I", label: "Duration / No. of Papers Reviewed" },
      { col: "J", label: "Indexing/Repute of Journal/Conf." },
    ],
    param: { kind: "counta", label: "No. of journals/conferences" },
    rule: {
      type: "threshold", metric: { kind: "param" },
      steps: [
        { min: 4, value: [3, 2, 1] },
        { min: 3, value: [2.25, 1.5, 0.75] },
        { min: 2, value: [1.5, 1, 0.5] },
        { min: 1, value: [0.75, 0.5, 0.25] },
      ],
      otherwise: Z,
    },
  },
  {
    code: "B11", kpiId: "B.11", form: "2B", sheet: "Form 2B", scoreCell: "C117",
    title: "Editorial Board Membership in Academic Journals",
    firstRow: 115, lastRow: 120,
    columns: [
      { col: "F", label: "Name of Journal/Conference" },
      { col: "G", label: "Publisher/Organizer" },
      { col: "H", label: "Role (Editorial Board Member/special role etc.)" },
      { col: "I", label: "Duration" },
      { col: "J", label: "Indexing/Repute of Journal/Conf." },
    ],
    param: { kind: "counta", label: "No. of editorial roles" },
    rule: lookup([Z, [1.5, 1, 0.5], [3, 2, 1]], [3, 2, 1]),
  },

  // ======================= Form 2C =======================
  {
    code: "C1", kpiId: "C.1", form: "2C", sheet: "Form 2C", scoreCell: "C9",
    title: "Pursuit of higher Qualifications",
    firstRow: 7, lastRow: 11,
    columns: [
      { col: "F", label: "Title of Program/Qualification" },
      { col: "G", label: "Organized by & Location (or Online Platform)" },
      { col: "H", label: "Type", options: ["short-term certifications ", "long-term academic program"] },
      { col: "I", label: "Final Grade/Marks" },
      { col: "J", label: "Additional remarks" },
    ],
    param: { kind: "counta", label: "Weighted qualification score" },
    rule: { type: "weighted", col: "H", weights: { "short-term certifications ": [0.5, 1.5, 3], "long-term academic program": [1, 3, 6] }, cap: [1, 3, 6] },
    priority: { col: "H", order: ["long-term academic program", "short-term certifications "] },
  },
  {
    code: "C2", kpiId: "C.2", form: "2C", sheet: "Form 2C", scoreCell: "C18",
    title: "Participation in Faculty Development Programs (FDPs)",
    firstRow: 16, lastRow: 20,
    columns: [
      { col: "F", label: "Title of Program/Conference/Course/Training" },
      { col: "G", label: "Organized by & Location (or Online Platform)" },
      { col: "H", label: "Type (FDP/CEP/Workshop/Conf./Online Course/Ind. Training)" },
      { col: "I", label: "Duration (No. of Days/Weeks) & Dates" },
      { col: "J", label: "Role (Participant/Resource Person/Organizer/Coordinator)" },
      { col: "K", label: "Key Learnings/Contributions" },
    ],
    param: { kind: "counta", label: "No. of programs" },
    rule: lookup([Z, [0.5, 1.5, 2.5], [1, 3, 5]], [1, 3, 5]),
  },
  {
    code: "C3", kpiId: "C.3", form: "2C", sheet: "Form 2C", scoreCell: "C27",
    title: "Engagement as Speaker or Guest Lecturer in Seminars and Conferences",
    firstRow: 25, lastRow: 29,
    columns: [
      { col: "F", label: "Nature of Activity (Expert Talk/Session Chair etc.)" },
      { col: "G", label: "Organization/Institution Served" },
      { col: "H", label: "Event/Purpose & Date(s)" },
      { col: "I", label: "Your Specific Role & Contribution" },
      { col: "J", label: "National/International/State Level" },
    ],
    param: { kind: "counta", label: "No. of engagements" },
    rule: lookup([Z, [1.5, 1, 1], [3, 2, 2]], [3, 2, 2]),
  },
  {
    code: "C4", kpiId: "C.4", form: "2C", sheet: "Form 2C", scoreCell: "C37",
    title: "Active Membership in Professional and Academic Associations",
    firstRow: 35, lastRow: 39,
    columns: [
      { col: "F", label: "Name of Professional Body/Association" },
      { col: "G", label: "Membership Grade/Level" },
      { col: "H", label: "Role & Duration" },
      { col: "I", label: "National/International" },
      { col: "J", label: "Key Contributions/Activities Undertaken" },
    ],
    param: { kind: "counta", label: "No. of memberships" },
    rule: lookup([Z, [1.5, 0.5, 0.5], [2.25, 0.75, 0.75]], [3, 1, 1]),
  },
  {
    code: "C5", kpiId: "C.5", form: "2C", sheet: "Form 2C", scoreCell: "C48",
    title: "Recognition through Awards and Honors at National or International Level",
    firstRow: 46, lastRow: 51,
    columns: [
      { col: "F", label: "Name of Award/Honor/Recognition" },
      { col: "G", label: "Awarding Body/Agency" },
      { col: "H", label: "Level & Year" },
      { col: "I", label: "Nature of Achievement/Contribution Recognized" },
      { col: "J", label: "Significance/Prestige of Award" },
    ],
    param: { kind: "counta", label: "No. of awards" },
    rule: lookup([Z, [1, 0.5, 0.5], [2, 1, 1]], [2, 1, 1]),
  },

  // ======================= Form 2D =======================
  {
    code: "D1", kpiId: "D.1", form: "2D", sheet: "Form 2D", scoreCell: "C9",
    title: "Participation in Student Development and Support Initiatives",
    firstRow: 7, lastRow: 11,
    columns: [
      { col: "F", label: "Name of Student(s)/Groups guided" },
      { col: "G", label: "Program & Year" },
      { col: "H", label: "Nature of Guidance Provided" },
      { col: "I", label: "Details about the Activity/Project guided" },
      { col: "J", label: "Duration/Frequency of Interaction" },
      { col: "K", label: "Key Outcomes/Impact on Student(s)" },
    ],
    param: { kind: "counta", label: "No. of initiatives" },
    rule: lookup([Z, [1.5, 1.5, 1], [2.25, 2.25, 1.5]], [3, 3, 2]),
  },
  {
    code: "D2", kpiId: "D.2", form: "2D", sheet: "Form 2D", scoreCell: "C18",
    title: "Academic Mentoring and Advising",
    firstRow: 16, lastRow: 20,
    columns: [
      { col: "F", label: "Name of Student(s) / Group Mentored" },
      { col: "G", label: "Program & Year" },
      { col: "H", label: "Nature of Mentorship/Guidance Provided" },
      { col: "I", label: "Duration/Frequency of Interaction" },
      { col: "J", label: "Key Outcomes/Impact on Student(s)" },
    ],
    param: { kind: "counta", label: "No. of mentoring groups" },
    rule: lookup([Z, [1, 1.5, 2], [1.5, 2.25, 3]], [2, 3, 4]),
  },
  {
    code: "D3", kpiId: "D.3", form: "2D", sheet: "Form 2D", scoreCell: "C28",
    title: "Contribution to Student Placement and Career Guidance",
    firstRow: 26, lastRow: 31,
    columns: [
      { col: "F", label: "Type of Support" },
      { col: "G", label: "Target Student Group/Program" },
      { col: "H", label: "Specific Activities Undertaken & Your Role" },
      { col: "I", label: "No. of Students Benefitted / Placed / Counseled" },
      { col: "J", label: "Collaboration with Placement Cell/Industry" },
    ],
    param: { kind: "counta", label: "No. of support activities" },
    rule: lookup([Z, [2, 1, 0.5], [4, 2, 1]], [4, 2, 1]),
  },
  {
    code: "D4", kpiId: "D.4", form: "2D", sheet: "Form 2D", scoreCell: "C39",
    title: "Facilitation of Student Engagement in Extracurricular Activities",
    firstRow: 37, lastRow: 42,
    columns: [
      { col: "F", label: "Name of Activity/Event/Club" },
      { col: "G", label: "Nature of Support Provided" },
      { col: "H", label: "Date(s) / Duration of Involvement" },
      { col: "I", label: "Level of Activity" },
      { col: "J", label: "No. of Students Involved/Impact" },
    ],
    param: { kind: "counta", label: "No. of activities" },
    rule: lookup([Z, [0.5, 1, 1.5], [1, 2, 3]], [1, 2, 3]),
  },

  // ======================= Form 2E =======================
  {
    code: "E1", kpiId: "E.1", form: "2E", sheet: "Form 2E", scoreCell: "C9",
    title: "Active Participation in Departmental Operations and Initiatives",
    firstRow: 8, lastRow: 13,
    columns: [
      { col: "F", label: "Description of Activity / Name of Committee/Responsibility" },
      { col: "G", label: "Your Specific Role & Nature of Contribution" },
      { col: "H", label: "Duration / Dates of Involvement" },
      { col: "I", label: "Outcome / Impact of Contribution" },
    ],
    param: { kind: "selfScore", cell: "C10", label: "Self score", help: "Capped at 2 / 5 / 3 (Prof / Assoc / Asst)" },
    rule: { type: "selfCapped", caps: [2, 5, 3] },
  },
  {
    code: "E2", kpiId: "E.2", form: "2E", sheet: "Form 2E", scoreCell: "C19",
    title: "Involvement in University-Level Committees and Strategic Activities",
    firstRow: 18, lastRow: 23,
    columns: [
      { col: "F", label: "Description of Activity / Name of Committee/Responsibility" },
      { col: "G", label: "Your Specific Role & Nature of Contribution" },
      { col: "H", label: "Duration / Dates of Involvement" },
      { col: "I", label: "Outcome / Impact of Contribution" },
    ],
    param: { kind: "selfScore", cell: "C20", label: "Self score", help: "Capped at 4 / 2 / 1 (Prof / Assoc / Asst)" },
    rule: { type: "selfCapped", caps: [4, 2, 1] },
  },
  {
    code: "E3", kpiId: "E.3", form: "2E", sheet: "Form 2E", scoreCell: "C29",
    title: "Mentorship and Capacity Building for Junior Faculty and Staff",
    firstRow: 27, lastRow: 32,
    columns: [
      { col: "F", label: "Name of faculty mentored" },
      { col: "G", label: "Your Specific Role & Nature of Contribution" },
      { col: "H", label: "Duration / Dates of Involvement" },
      { col: "I", label: "Outcome / Impact of Contribution" },
    ],
    param: { kind: "counta", label: "No. of faculty/staff mentored" },
    rule: lookup([Z, [3, 1.5, 0.5], [6, 3, 1]], [3, 3, 1]),
  },
  {
    code: "E4", kpiId: "E.4", form: "2E", sheet: "Form 2E", scoreCell: "C39",
    title: "Collaboration with Alumni Networks and Associations",
    firstRow: 37, lastRow: 41,
    columns: [
      { col: "F", label: "Type of Activity Led" },
      { col: "G", label: "Your Specific Role & Nature of Contribution" },
      { col: "H", label: "Duration / Dates of Involvement" },
      { col: "I", label: "Outcome / Impact of Contribution" },
    ],
    param: { kind: "selfScore", cell: "C40", label: "Self score", help: "Capped at 6 / 6 / 3 (Prof / Assoc / Asst)" },
    rule: { type: "selfCapped", caps: [6, 6, 3] },
  },
  {
    code: "E5", kpiId: "E.5", form: "2E", sheet: "Form 2E", scoreCell: "C49",
    title: "Engagement in Community Outreach and Social Impact Programs",
    firstRow: 48, lastRow: 53,
    columns: [
      { col: "F", label: "Description of Outreach Activity" },
      { col: "G", label: "Nature of Activity & Target Audience/Community" },
      { col: "H", label: "Your Specific Role & Nature of Contribution" },
      { col: "I", label: "Date(s) / Duration of Involvement" },
      { col: "J", label: "Outcome / Impact / No. of Beneficiaries" },
    ],
    param: { kind: "counta", label: "No. of outreach activities" },
    rule: lookup([Z, [0.5, 2, 3.5], [1.5, 3, 5.25]], [2, 4, 7]),
  },
];

// Form 2F (scores) and the hidden "Form 2F O" (narratives). Max 10 marks each.
export const QUALITATIVE_TOPICS: { name: string; prompt?: string; scoreCell: string; narrativeScoreCell?: string; narrativeCell?: string }[] = [
  { name: "Teaching Effectiveness & Pedagogy", scoreCell: "C8", narrativeScoreCell: "C8", narrativeCell: "F12",
    prompt: "Reflect on your teaching philosophy, innovative pedagogical approaches adopted, methods used to engage diverse learners, and effectiveness in achieving learning outcomes." },
  { name: "Research and Scholarly Activities", scoreCell: "C13", narrativeScoreCell: "C17", narrativeCell: "F21",
    prompt: "Comment on your research contributions, efforts towards securing funding, publications, dissemination of work, and development of research capacity." },
  { name: "Student Support and Mentorship", scoreCell: "C17", narrativeScoreCell: "C26", narrativeCell: "F30",
    prompt: "Describe your approach to student mentoring, availability to students, and support provided for their academic and personal development." },
  { name: "Collaboration and Teamwork", scoreCell: "C21", narrativeScoreCell: "C35", narrativeCell: "F39",
    prompt: "Provide examples of how you collaborate effectively with colleagues within and outside your department and contribute to team goals." },
  { name: "Professional Development & Contribution to Academic Community", scoreCell: "C25", narrativeScoreCell: "C44", narrativeCell: "F48",
    prompt: "Explain your engagement in continuous professional development and how you contribute to the academic community." },
  { name: "Ethics & Professional Conduct", scoreCell: "C29", narrativeScoreCell: "C53", narrativeCell: "F57",
    prompt: "Reflect on how you maintain high ethical standards, adhere to university policies, and demonstrate professional conduct." },
  { name: "Community Engagement & Outreach", scoreCell: "C33", narrativeScoreCell: "C62", narrativeCell: "F66",
    prompt: "Describe your participation in community engagement activities and contributions to social initiatives." },
  { name: "Participation in University Administrative Activities", scoreCell: "C37", narrativeScoreCell: "C71", narrativeCell: "F75",
    prompt: "Detail your involvement in planning and implementation of university initiatives and administrative requirements." },
  { name: "Leadership", scoreCell: "C41" },
  { name: "Professional and Working Knowledge", scoreCell: "C45" },
];

export const QUALITATIVE_MAX = 10;

export const HOME_CELLS = { academicYear: "C16", facultyName: "C17", department: "C18", designation: "C19", email: "C21" };

// Home!C23 grade bands (L16:O22)
export const GRADE_BANDS: { min: number; grade: string; performance: string }[] = [
  { min: 90, grade: "O", performance: "Outstanding" },
  { min: 80, grade: "A+", performance: "Excellent" },
  { min: 70, grade: "A", performance: "Good" },
  { min: 60, grade: "B+", performance: "Satisfactory" },
  { min: 50, grade: "B", performance: "Average" },
  { min: 40, grade: "C", performance: "Needs Improvement" },
  { min: 0, grade: "D", performance: "Unsatisfactory" },
];

export function getTableDef(code: string): AppraisalTableDef | undefined {
  return APPRAISAL_TABLES.find((t) => t.code === code);
}
