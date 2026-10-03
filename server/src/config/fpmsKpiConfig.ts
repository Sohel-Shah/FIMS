// server/src/config/fpmsKpiConfig.ts
// Faculty Performance Management System (FPMS) scoring config, sourced
// verbatim from the "Faculty Performance Management System (FPMS) Manual"
// (COEP Technological University, draft 22-8-25), Section 4 (KPI
// definitions) and Annexure 1 (cadre-wise max-marks tables, Section 12).
// This is a data-driven config, not per-KPI if/else - the shape is uniform
// across all 35 KPIs (id, description, scoring bands, cadre max marks), so
// scoring logic (fpmsScoring.ts) stays generic and reads from here.

export type Cadre = "Professor" | "Associate Professor" | "Assistant Professor";

export interface ScoringBand {
  pct: number; // 0 | 25 | 50 | 75 | 100
  label: string;
}

export interface FpmsKpiDef {
  id: string; // "A.1".."E.5"
  category: "A" | "B" | "C" | "D" | "E";
  name: string;
  description: string;
  performanceIndicator: string;
  scoringBands: ScoringBand[];
  maxMarksByCadre: Record<Cadre, number>;
}

export interface FpmsCategoryDef {
  id: "A" | "B" | "C" | "D" | "E";
  name: string;
  maxMarksByCadre: Record<Cadre, number>;
}

export interface FpmsQualitativeParamDef {
  id: string; // "Q1".."Q8"
  name: string;
  maxMarks: number; // fixed across cadres
}

const STANDARD_BANDS = (unit: string): ScoringBand[] => [
  { pct: 0, label: `No ${unit}` },
  { pct: 25, label: `1 ${unit}` },
  { pct: 50, label: `2-3 ${unit}` },
  { pct: 75, label: `4-5 ${unit}` },
  { pct: 100, label: `5+ ${unit}` },
];

export const FPMS_CATEGORIES: FpmsCategoryDef[] = [
  {
    id: "A",
    name: "Teaching & Learning Excellence",
    maxMarksByCadre: { Professor: 20, "Associate Professor": 30, "Assistant Professor": 40 },
  },
  {
    id: "B",
    name: "Research, Innovation & Industry Engagement",
    maxMarksByCadre: { Professor: 40, "Associate Professor": 30, "Assistant Professor": 20 },
  },
  {
    id: "C",
    name: "Professional Growth & Career Development",
    maxMarksByCadre: { Professor: 10, "Associate Professor": 10, "Assistant Professor": 15 },
  },
  {
    id: "D",
    name: "Student Mentorship & Placement Support",
    maxMarksByCadre: { Professor: 10, "Associate Professor": 10, "Assistant Professor": 10 },
  },
  {
    id: "E",
    name: "Institutional Contribution & Social Impact",
    maxMarksByCadre: { Professor: 20, "Associate Professor": 20, "Assistant Professor": 15 },
  },
];

export const FPMS_KPIS: FpmsKpiDef[] = [
  // ---------------- Category A: Teaching & Learning Excellence ----------------
  {
    id: "A.1",
    category: "A",
    name: "Curriculum development and enhancement/revision",
    description: "Faculty engages in curriculum design, revision, or is a member of the curriculum development team.",
    performanceIndicator: "Evaluates faculty's role in curriculum design, updates, and leadership based on course contributions.",
    scoringBands: [
      { pct: 0, label: "Not involved in curriculum development" },
      { pct: 25, label: "1 course developed/updated" },
      { pct: 50, label: "2 courses developed/updated" },
      { pct: 75, label: "3 courses developed/updated" },
      { pct: 100, label: "4+ courses developed/updated" },
    ],
    maxMarksByCadre: { Professor: 5, "Associate Professor": 3, "Assistant Professor": 1 },
  },
  {
    id: "A.2",
    category: "A",
    name: "Outcome Based Education (OBE) compliance",
    description: "Faculty focuses on achieving learning outcomes of their courses.",
    performanceIndicator: "Percentage of outcomes achieved from courses taught and evaluations/examination papers combined.",
    scoringBands: [
      { pct: 0, label: "<20% of outcomes achieved" },
      { pct: 25, label: "21% to 40% outcomes achieved" },
      { pct: 50, label: "41% to 50% outcomes achieved" },
      { pct: 75, label: "51% to 70% outcomes achieved" },
      { pct: 100, label: ">70% outcomes achieved" },
    ],
    maxMarksByCadre: { Professor: 2, "Associate Professor": 3, "Assistant Professor": 5 },
  },
  {
    id: "A.3",
    category: "A",
    name: "Innovation in Teaching-Learning methods",
    description: "Faculty demonstrates innovations in pedagogy and evaluations impacting the learning outcomes of students.",
    performanceIndicator: "Utilization of pedagogical methods (Flipped Classroom, Blended Learning, Experiential Learning, Collaborative Learning, Inquiry-Based Learning, Microlearning, Design Thinking, etc.), supported by evidence.",
    scoringBands: [
      { pct: 0, label: "No new and innovative method used" },
      { pct: 25, label: "1 new method used" },
      { pct: 50, label: "2-3 methods used" },
      { pct: 75, label: "4-5 methods used" },
      { pct: 100, label: ">5 methods used" },
    ],
    maxMarksByCadre: { Professor: 2, "Associate Professor": 3, "Assistant Professor": 3 },
  },
  {
    id: "A.4",
    category: "A",
    name: "Project Based Learning Activities",
    description: "Faculty conducts projects to apply the concepts taught in their courses.",
    performanceIndicator: "Total number of projects conducted.",
    scoringBands: STANDARD_BANDS("projects"),
    maxMarksByCadre: { Professor: 2, "Associate Professor": 3, "Assistant Professor": 3 },
  },
  {
    id: "A.5",
    category: "A",
    name: "Timely Completion of Syllabus",
    description: "Faculty completes 100% of syllabus within the speculated period (semester/annual).",
    performanceIndicator: "Percentage of syllabus completed on average.",
    scoringBands: [
      { pct: 0, label: "Below 80% completed" },
      { pct: 25, label: "81-85% completed" },
      { pct: 50, label: "86-90% completed" },
      { pct: 75, label: "91-95% completed" },
      { pct: 100, label: "96-100% completed" },
    ],
    maxMarksByCadre: { Professor: 2, "Associate Professor": 4, "Assistant Professor": 7 },
  },
  {
    id: "A.6",
    category: "A",
    name: "Student Feedback on Teaching Effectiveness",
    description: "Faculty receives student feedback indicating their teaching effectiveness.",
    performanceIndicator: "Average satisfaction score provided by students in mid-sem and end-sem surveys.",
    scoringBands: [
      { pct: 0, label: "<20% satisfaction score" },
      { pct: 25, label: "21%-30% satisfaction score" },
      { pct: 50, label: "31%-60% satisfaction score" },
      { pct: 75, label: "61%-80% satisfaction score" },
      { pct: 100, label: ">80% satisfaction score" },
    ],
    maxMarksByCadre: { Professor: 1, "Associate Professor": 4, "Assistant Professor": 5 },
  },
  {
    id: "A.7",
    category: "A",
    name: "Student Attendance & Engagement",
    description: "Faculty maintains a student attendance rate exceeding 80% in their classes.",
    performanceIndicator: "Average attendance of students in each class/course of the faculty.",
    scoringBands: [
      { pct: 0, label: "Below 70% attendance" },
      { pct: 25, label: "71%-80% attendance" },
      { pct: 50, label: "81%-90% attendance" },
      { pct: 75, label: "91%-95% attendance" },
      { pct: 100, label: "96%-100% attendance" },
    ],
    maxMarksByCadre: { Professor: 1, "Associate Professor": 2, "Assistant Professor": 5 },
  },
  {
    id: "A.8",
    category: "A",
    name: "Content Delivery Beyond Syllabus",
    description: "Faculty makes efforts and teach content beyond syllabus to improve student's knowledge and skills in the field.",
    performanceIndicator: "Number of courses or topics in which the faculty has delivered content beyond the prescribed syllabus, along with evidence.",
    scoringBands: STANDARD_BANDS("course/topic"),
    maxMarksByCadre: { Professor: 2, "Associate Professor": 3, "Assistant Professor": 3 },
  },
  {
    id: "A.9",
    category: "A",
    name: "Development of Online Educational Resources (OER)",
    description: "Faculty creates online educational learning materials for their courses/specialisation.",
    performanceIndicator: "Total percentage of course content created as online educational resources.",
    scoringBands: [
      { pct: 0, label: "No online content created" },
      { pct: 25, label: "1%-10% online content created" },
      { pct: 50, label: "11%-20% online content created" },
      { pct: 75, label: "21%-30% online content created" },
      { pct: 100, label: ">40% online content created" },
    ],
    maxMarksByCadre: { Professor: 2, "Associate Professor": 3, "Assistant Professor": 4 },
  },
  {
    id: "A.10",
    category: "A",
    name: "Student Performance in University Exams",
    description: "Reflects the academic outcomes of students in university examinations for courses taught by the faculty.",
    performanceIndicator: "Average percentage score achieved by student batches in the faculty's courses.",
    scoringBands: [
      { pct: 0, label: "<35% avg score" },
      { pct: 25, label: "36%-55% avg score" },
      { pct: 50, label: "56%-75% avg score" },
      { pct: 75, label: "76%-90% avg score" },
      { pct: 100, label: ">90% avg score" },
    ],
    maxMarksByCadre: { Professor: 1, "Associate Professor": 2, "Assistant Professor": 4 },
  },

  // ---------------- Category B: Research, Innovation & Industry Engagement ----------------
  {
    id: "B.1",
    category: "B",
    name: "No of research papers published",
    description: "Research papers published by faculty in one year.",
    performanceIndicator: "Total number of research papers published by faculty.",
    scoringBands: STANDARD_BANDS("research papers"),
    maxMarksByCadre: { Professor: 5, "Associate Professor": 5, "Assistant Professor": 3 },
  },
  {
    id: "B.2",
    category: "B",
    name: "Quality of the research journal publications",
    description: "Assessing the quality of journal publications by faculty.",
    performanceIndicator: "Minimum one publication in top journals.",
    scoringBands: [
      { pct: 0, label: "No paper published" },
      { pct: 25, label: "1+ paper published in Q4 journals" },
      { pct: 50, label: "1+ paper published in Q3 journals" },
      { pct: 75, label: "1+ paper published in Q1/Q2 journals" },
      { pct: 100, label: "3+ papers published in Q1/Q2 journals" },
    ],
    maxMarksByCadre: { Professor: 5, "Associate Professor": 3, "Assistant Professor": 2 },
  },
  {
    id: "B.3",
    category: "B",
    name: "Total Citations Received for Published Research",
    description: "Faculty receives a minimum of 2 citations in a year.",
    performanceIndicator: "Total number of citations received in a year.",
    scoringBands: [
      { pct: 0, label: "No citations received in the year" },
      { pct: 25, label: "Received 1-2 citations in the year" },
      { pct: 50, label: "Received 3-4 citations in the year" },
      { pct: 75, label: "Received 5-6 citations in the year" },
      { pct: 100, label: "Received 6+ citations in the year" },
    ],
    maxMarksByCadre: { Professor: 3, "Associate Professor": 3, "Assistant Professor": 3 },
  },
  {
    id: "B.4",
    category: "B",
    name: "Scholarly Publications: Books, Book Chapters, and Monographs",
    description: "Faculty also publishes books, chapters, etc in a year.",
    performanceIndicator: "Total number of scholarly publications such as books, book chapters, etc.",
    scoringBands: STANDARD_BANDS("publications"),
    maxMarksByCadre: { Professor: 1, "Associate Professor": 1, "Assistant Professor": 1 },
  },
  {
    id: "B.5",
    category: "B",
    name: "Supervision of Doctoral Research Scholars (PhD)",
    description: "Guiding and mentoring PhD students through their research journey to successful completion.",
    performanceIndicator: "Total number of Ph.D scholars guided.",
    scoringBands: STANDARD_BANDS("PhD scholars"),
    maxMarksByCadre: { Professor: 5, "Associate Professor": 3, "Assistant Professor": 1 },
  },
  {
    id: "B.6",
    category: "B",
    name: "Generation of Patents or Intellectual Property",
    description: "Publishing or granting of patents, copyrights, or other forms of intellectual property resulting from research or innovation.",
    performanceIndicator: "Total number of IPs published and granted in a year.",
    scoringBands: [
      { pct: 0, label: "No patents published/granted" },
      { pct: 25, label: "1+ patents published" },
      { pct: 50, label: "2+ patents granted" },
      { pct: 75, label: "1+ international patent published" },
      { pct: 100, label: "1+ international patent granted" },
    ],
    maxMarksByCadre: { Professor: 4, "Associate Professor": 2, "Assistant Professor": 2 },
  },
  {
    id: "B.7",
    category: "B",
    name: "Sponsored research project",
    description: "Research projects funded by external agencies, industries, or government bodies.",
    performanceIndicator: "Amount of funding (INR Lakhs), agency type.",
    scoringBands: [
      { pct: 0, label: "No sponsored project" },
      { pct: 25, label: "Less than 1 lakh" },
      { pct: 50, label: "1 to 10 lakhs" },
      { pct: 75, label: "10 to 25 lakhs" },
      { pct: 100, label: "Above 25 lakhs" },
    ],
    maxMarksByCadre: { Professor: 4, "Associate Professor": 3, "Assistant Professor": 2 },
  },
  {
    id: "B.8",
    category: "B",
    name: "Industry Consultancy",
    description: "Providing expert advice or solutions to industry partners through formal consultancy engagements.",
    performanceIndicator: "Industrial consultancy undertaken in the year.",
    scoringBands: [
      { pct: 0, label: "No consultancy project" },
      { pct: 25, label: "Less than 1 lakh" },
      { pct: 50, label: "1 to 10 lakhs" },
      { pct: 75, label: "10 to 25 lakhs" },
      { pct: 100, label: "Above 25 lakhs" },
    ],
    maxMarksByCadre: { Professor: 4, "Associate Professor": 3, "Assistant Professor": 2 },
  },
  {
    id: "B.9",
    category: "B",
    name: "Establishment of MoUs with academic and industry partners",
    description: "Formal agreements signed for collaboration in research, training, or knowledge exchange.",
    performanceIndicator: "Number of MoUs at department and university level.",
    scoringBands: [
      { pct: 0, label: "No MoU signed" },
      { pct: 25, label: "1-2 MoUs with Indian partners" },
      { pct: 50, label: "3-4 MoUs with Indian partners" },
      { pct: 75, label: "1-2 MoUs with international partners" },
      { pct: 100, label: "3+ MoUs with international partners" },
    ],
    maxMarksByCadre: { Professor: 3, "Associate Professor": 3, "Assistant Professor": 2 },
  },
  {
    id: "B.10",
    category: "B",
    name: "Reviewer for Academic Journals and Conferences",
    description: "Serving as a peer reviewer for scholarly articles or conference submissions.",
    performanceIndicator: "Number of journals and conferences.",
    scoringBands: [
      { pct: 0, label: "No peer reviews done" },
      { pct: 25, label: "1-2 at national level" },
      { pct: 50, label: "3-4 at national level" },
      { pct: 75, label: "1-2 at international level" },
      { pct: 100, label: "3-4 at international level" },
    ],
    maxMarksByCadre: { Professor: 3, "Associate Professor": 2, "Assistant Professor": 1 },
  },
  {
    id: "B.11",
    category: "B",
    name: "Editorial Board Membership in Academic Journals",
    description: "Holding a formal position on the editorial board of a peer-reviewed academic journal.",
    performanceIndicator: "Number of journals and conferences.",
    scoringBands: [
      { pct: 0, label: "No position held" },
      { pct: 25, label: "1-2 positions at national level" },
      { pct: 50, label: "3-4 positions at national level" },
      { pct: 75, label: "1-2 positions at international level" },
      { pct: 100, label: "3-4 positions at international level" },
    ],
    maxMarksByCadre: { Professor: 3, "Associate Professor": 2, "Assistant Professor": 1 },
  },

  // ---------------- Category C: Professional Growth & Career Development ----------------
  {
    id: "C.1",
    category: "C",
    name: "Pursuit of higher Qualifications",
    description: "Faculty is actively pursuing or has completed additional academic degrees or certifications beyond their current qualification (e.g., second PhD, postdoctoral studies, specialized certifications).",
    performanceIndicator: "Enrolment in or completion of higher academic programs or recognized certifications.",
    scoringBands: [
      { pct: 0, label: "No additional qualifications" },
      { pct: 25, label: "Completed short-term certifications" },
      { pct: 50, label: "Completed a long-term academic program" },
      { pct: 100, label: "Completed a higher academic degree" },
    ],
    maxMarksByCadre: { Professor: 1, "Associate Professor": 3, "Assistant Professor": 6 },
  },
  {
    id: "C.2",
    category: "C",
    name: "Participation in Faculty Development Programs (FDPs)",
    description: "Faculty engages with various workshops, conferences, training programs, etc for continuous learning and skill enhancement.",
    performanceIndicator: "Number of workshops/training programs attended; certifications obtained.",
    scoringBands: STANDARD_BANDS("attended"),
    maxMarksByCadre: { Professor: 1, "Associate Professor": 3, "Assistant Professor": 5 },
  },
  {
    id: "C.3",
    category: "C",
    name: "Engagement as Speaker or Guest Lecturer in Seminars and Conferences",
    description: "Faculty participates in seminars/conferences as speaker for sharing knowledge and expertise in wider academic circles.",
    performanceIndicator: "Number of seminars/conferences participated as speaker in a year.",
    scoringBands: STANDARD_BANDS("events"),
    maxMarksByCadre: { Professor: 3, "Associate Professor": 2, "Assistant Professor": 2 },
  },
  {
    id: "C.4",
    category: "C",
    name: "Active Membership in Professional and Academic Associations",
    description: "Faculty engages with professional communities.",
    performanceIndicator: "Number of memberships, active participation.",
    scoringBands: [
      { pct: 0, label: "No membership" },
      { pct: 25, label: "1 at national level" },
      { pct: 50, label: "2+ at national level" },
      { pct: 75, label: "1 at international level" },
      { pct: 100, label: "2+ at international level" },
    ],
    maxMarksByCadre: { Professor: 3, "Associate Professor": 1, "Assistant Professor": 1 },
  },
  {
    id: "C.5",
    category: "C",
    name: "Recognition through Awards and Honors at National or International Level",
    description: "Faculty has received an award for their outstanding contribution.",
    performanceIndicator: "Number of National and international recognitions in last 3 years.",
    scoringBands: [
      { pct: 0, label: "No external recognition" },
      { pct: 25, label: "1-2 recognitions" },
      { pct: 50, label: "3-4 recognitions" },
      { pct: 75, label: "5-6 recognitions" },
      { pct: 100, label: "6+ recognitions" },
    ],
    maxMarksByCadre: { Professor: 2, "Associate Professor": 1, "Assistant Professor": 1 },
  },

  // ---------------- Category D: Student Mentorship & Placement Support ----------------
  {
    id: "D.1",
    category: "D",
    name: "Participation in Student Development and Support Initiatives",
    description: "Faculty guides students beyond the classroom with a special focus on disadvantaged students.",
    performanceIndicator: "Total number of students guided by faculty in extracurricular activities such as project competitions, seminars, conferences, hackathons, training disadvantaged students.",
    scoringBands: STANDARD_BANDS("students supported"),
    maxMarksByCadre: { Professor: 3, "Associate Professor": 3, "Assistant Professor": 2 },
  },
  {
    id: "D.2",
    category: "D",
    name: "Academic Mentoring and Advising",
    description: "Faculty takes various efforts and initiatives to support weak and bright students improving their learning outcomes and grades.",
    performanceIndicator: "Efforts taken for total number of students.",
    scoringBands: STANDARD_BANDS("students supported"),
    maxMarksByCadre: { Professor: 2, "Associate Professor": 3, "Assistant Professor": 4 },
  },
  {
    id: "D.3",
    category: "D",
    name: "Contribution to Student Placement and Career Guidance",
    description: "Faculty assists students in preparing for professional career and securing internships and jobs.",
    performanceIndicator: "Number of career related training sessions conducted.",
    scoringBands: STANDARD_BANDS("sessions conducted"),
    maxMarksByCadre: { Professor: 4, "Associate Professor": 2, "Assistant Professor": 1 },
  },
  {
    id: "D.4",
    category: "D",
    name: "Facilitation of Student Engagement in Extracurricular Activities",
    description: "Faculty encourages and supports student involvement beyond academics and various student club activities of university.",
    performanceIndicator: "Number of student clubs/committees coordinated/supported.",
    scoringBands: [
      { pct: 0, label: "No involvement" },
      { pct: 50, label: "Coordinator of 1 club/committee" },
      { pct: 100, label: "Coordinator of 1+ club/committee" },
    ],
    maxMarksByCadre: { Professor: 1, "Associate Professor": 2, "Assistant Professor": 3 },
  },

  // ---------------- Category E: Institutional Contribution & Social Impact ----------------
  {
    id: "E.1",
    category: "E",
    name: "Active Participation in Departmental Operations and Initiatives",
    description: "Faculty engages in department level leadership roles, committees, and activities.",
    performanceIndicator: "Number of department level leadership roles/activities/member of committee.",
    scoringBands: [
      { pct: 0, label: "No participation" },
      { pct: 25, label: "1-2 activities supported" },
      { pct: 50, label: "3-4 activities supported" },
      { pct: 75, label: "Key member of committees" },
      { pct: 100, label: "Leading at least 1 department level committee/lab" },
    ],
    maxMarksByCadre: { Professor: 2, "Associate Professor": 5, "Assistant Professor": 3 },
  },
  {
    id: "E.2",
    category: "E",
    name: "Involvement in University-Level Committees and Strategic Activities",
    description: "Faculty engages in university level activities or as member of university level committees.",
    performanceIndicator: "Number of university level activities participated in or leading.",
    scoringBands: [
      { pct: 0, label: "No participation" },
      { pct: 25, label: "1-2 activities supported" },
      { pct: 50, label: "3-4 activities supported" },
      { pct: 75, label: "Key member of committees" },
      { pct: 100, label: "Leading at least 1 university level committee/center" },
    ],
    maxMarksByCadre: { Professor: 4, "Associate Professor": 2, "Assistant Professor": 1 },
  },
  {
    id: "E.3",
    category: "E",
    name: "Mentorship and Capacity Building for Junior Faculty and Staff",
    description: "Faculty mentors and supports the junior or the new join faculties.",
    performanceIndicator: "Number of junior faculty/new join faculties mentored/supported.",
    scoringBands: STANDARD_BANDS("faculty mentored"),
    maxMarksByCadre: { Professor: 6, "Associate Professor": 3, "Assistant Professor": 1 },
  },
  {
    id: "E.4",
    category: "E",
    name: "Collaboration with Alumni Networks and Associations",
    description: "Faculty constantly engages with the alumni of university through various activities like connecting alumni for research collaborations.",
    performanceIndicator: "Number of activities conducted with alumni/alumni body.",
    scoringBands: [
      { pct: 0, label: "No engagement" },
      { pct: 25, label: "Coordinated for student activities" },
      { pct: 50, label: "Coordinated for research and industry collaboration" },
      { pct: 75, label: "Conducted more than 5+ activities" },
      { pct: 100, label: "Led alumni association/body" },
    ],
    maxMarksByCadre: { Professor: 6, "Associate Professor": 6, "Assistant Professor": 3 },
  },
  {
    id: "E.5",
    category: "E",
    name: "Engagement in Community Outreach and Social Impact Programs",
    description: "Faculty participates in or leads initiatives that benefit the community, such as awareness drives, educational outreach, sustainability efforts, or social service programs.",
    performanceIndicator: "Number and impact of community outreach or social impact programs participated in or led.",
    scoringBands: [
      { pct: 0, label: "No participation" },
      { pct: 25, label: "Participated in 1-2 activities" },
      { pct: 50, label: "Participated in 3-4 activities" },
      { pct: 75, label: "Participated in 5+ activities" },
      { pct: 100, label: "Led at least one major outreach or social impact initiative" },
    ],
    maxMarksByCadre: { Professor: 2, "Associate Professor": 4, "Assistant Professor": 7 },
  },
];

// 8 qualitative parameters, fixed max marks across all cadres, total /100.
export const FPMS_QUALITATIVE_PARAMS: FpmsQualitativeParamDef[] = [
  { id: "Q1", name: "Teaching Effectiveness & Pedagogy", maxMarks: 15 },
  { id: "Q2", name: "Research and Scholarly Activities", maxMarks: 15 },
  { id: "Q3", name: "Student Support and Mentorship", maxMarks: 15 },
  { id: "Q4", name: "Collaboration and Teamwork", maxMarks: 10 },
  { id: "Q5", name: "Professional Development & Contribution to Academic Community", maxMarks: 15 },
  { id: "Q6", name: "Ethics & Professional Conduct", maxMarks: 10 },
  { id: "Q7", name: "Community Engagement & Outreach", maxMarks: 10 },
  { id: "Q8", name: "Participation in University Administrative Activities", maxMarks: 10 },
];

export function getKpiDef(kpiId: string): FpmsKpiDef | undefined {
  return FPMS_KPIS.find((k) => k.id === kpiId);
}

export function getMaxMarks(kpiId: string, cadre: Cadre): number {
  const kpi = getKpiDef(kpiId);
  return kpi ? kpi.maxMarksByCadre[cadre] : 0;
}

export function getQualitativeParamDef(parameterId: string): FpmsQualitativeParamDef | undefined {
  return FPMS_QUALITATIVE_PARAMS.find((p) => p.id === parameterId);
}

// FacultyProfile.designation is free text (imported from real HR data), so it
// needs normalizing to the three Annexure 1 cadre buckets. Case-insensitive,
// matches common abbreviations seen in real designation values.
export function cadreFromDesignation(designation: string | null | undefined): Cadre {
  const d = (designation || "").toLowerCase();
  if (d.includes("professor") && !d.includes("associate") && !d.includes("assistant") && !d.includes("asst") && !d.includes("assoc")) {
    return "Professor";
  }
  if (d.includes("associate") || d.includes("assoc")) return "Associate Professor";
  return "Assistant Professor"; // default/fallback for "Assistant Professor", "Asst. Prof.", or anything unmatched
}
