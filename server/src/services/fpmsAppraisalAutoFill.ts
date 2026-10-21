// server/src/services/fpmsAppraisalAutoFill.ts
// Builds the Annexure 2 self-appraisal workbook rows from what FIMS already
// knows about a faculty member for one academic year: courses taught (lesson
// plans, CO attainment, feedback, attendance, results), publications, patents,
// sponsored/consultancy projects, MoUs, PhD supervision, FDPs/events,
// memberships, awards, advising, portfolios, labs and institutional roles.
// Everything produced here is a starting point - the faculty reviews and edits
// it before exporting/submitting.
import prisma from "../lib/prisma";
import { computeCoAttainment } from "../utils/attainmentCalculator";
import { AppraisalFormData, emptyFormData } from "../utils/fpmsAppraisalScoring";

// "2025-2026" / "2025-26" -> 2025
export function ayStartYear(ay: string | null | undefined): number | null {
  const m = String(ay || "").match(/(\d{4})/);
  return m ? parseInt(m[1], 10) : null;
}

export function sameAcademicYear(a: string | null | undefined, b: string | null | undefined): boolean {
  const x = ayStartYear(a);
  return x !== null && x === ayStartYear(b);
}

async function academicYearRange(ay: string): Promise<{ start: Date; end: Date }> {
  const y = ayStartYear(ay) ?? new Date().getFullYear();
  const record = await prisma.academicYear.findFirst({ where: { year: { startsWith: String(y) } } });
  if (record?.startDate && record?.endDate) return { start: record.startDate, end: record.endDate };
  // Same June-to-May convention the Publication/Project records use.
  return { start: new Date(Date.UTC(y, 5, 1)), end: new Date(Date.UTC(y + 1, 4, 31, 23, 59, 59)) };
}

const fmtDate = (d?: Date | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "");
const inRange = (d: Date | null | undefined, r: { start: Date; end: Date }) => !!d && d >= r.start && d <= r.end;
const join = (...parts: (string | number | null | undefined)[]) => parts.filter((p) => p !== null && p !== undefined && String(p).trim() !== "").join(", ");

const GRADE_POINTS: Record<string, number> = {
  O: 10, AA: 10, "A+": 9, AB: 9, A: 8, BB: 8, "B+": 7, BC: 7, B: 6, CC: 6, C: 5, CD: 5, D: 4, DD: 4, P: 4, F: 0, FF: 0, FAIL: 0,
};

// Excel templates expect percentages as fractions (0.82 = 82%).
const frac = (num: number, den: number) => (den > 0 ? Math.round((num / den) * 10000) / 10000 : null);

function journalCategory(p: { quartile: string | null; indexing: string; publicationType: string }): string | null {
  const q = (p.quartile || "").toUpperCase().match(/Q([1-4])/);
  if (q) return { "1": "Q1 / D", "2": "Q2 / C", "3": "Q3 / B", "4": "Q4 / A" }[q[1]] || null;
  const idx = (p.indexing || "").toLowerCase();
  const isConf = /conf/i.test(p.publicationType);
  if (!isConf && /(web of science|\bwos\b|\bsci\b|scie)/.test(idx)) return "WOS";
  if (/scopus|abdc/.test(idx)) return isConf ? "Scopus / ABDC Conference" : null;
  return null;
}

function patentStatus(s: string | null | undefined): string {
  const v = (s || "").toLowerCase();
  if (v.includes("grant")) return "Granted";
  if (v.includes("publish")) return "Published";
  return "Filed";
}

function parseAmount(s: string | null | undefined): number | null {
  if (!s) return null;
  const m = String(s).replace(/,/g, "").match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

export async function buildAutoFilledForm(facultyId: string, academicYear: string, cadre: string): Promise<AppraisalFormData> {
  const range = await academicYearRange(academicYear);
  const y = ayStartYear(academicYear) ?? range.start.getUTCFullYear();

  const faculty = await prisma.facultyProfile.findUnique({
    where: { id: facultyId },
    include: {
      user: { select: { email: true } },
      publications: true,
      projects: true,
      patents: true,
      events: true,
      thesis: true,
      memberships: true,
      awards: true,
      moocRecords: true,
      qualifications: true,
      mous: true,
      classAdvisorOf: true,
      portfolioAssignments: { include: { portfolio: true } },
      labAssignments: { include: { lab: true } },
      institutionalAuthorities: true,
      innovationsMentored: { include: { student: { select: { firstName: true, lastName: true, program: true, currentYear: true } } } },
      courses: {
        include: {
          lessonPlanEntries: true,
          activities: true,
          materials: true,
          courseOutcomes: true,
          enrollments: { select: { studentId: true, grade: true } },
        },
      },
    },
  });
  if (!faculty) throw new Error("Faculty profile not found");

  const fullName = [faculty.firstName, faculty.middleName, faculty.lastName].filter(Boolean).join(" ");
  const form = emptyFormData({
    academicYear,
    facultyName: fullName,
    department: faculty.department,
    designation: cadre,
    email: faculty.universityEmail || faculty.user?.email || "",
  });
  const t = form.tables;
  const sources: Record<string, string> = {};
  const note = (code: string, text: string) => { sources[code] = text; };

  // ---------------------------------------------------------------- Teaching
  const courses = faculty.courses.filter((c) => sameAcademicYear(c.academicYear, academicYear));
  const classLabel = (c: { semester: number; division: string | null }) => join(`Sem ${c.semester}`, c.division);

  for (const c of courses) {
    // A5 - lesson plan coverage
    const scheduled = c.lessonPlanEntries.length;
    const conducted = c.lessonPlanEntries.filter((e) => e.actualDate).length;
    t.A5.push({ F: `Sem ${c.semester}`, G: classLabel(c), H: `${c.courseCode} - ${c.courseName}`, I: "Th", J: scheduled || null, K: scheduled ? conducted : null, L: frac(conducted, scheduled) });

    // A4 / A3 / A8 - course activities and materials
    for (const a of c.activities) {
      if (/pbl|project/i.test(a.activityType)) t.A4.push({ F: c.courseCode, G: c.courseName, H: join(a.activityType, a.title), I: a.description || "" });
      else if (/case study/i.test(a.activityType)) t.A3.push({ F: c.courseCode, G: c.courseName, H: join(a.activityType, a.title), I: a.description || "" });
    }
    for (const m of c.materials) {
      if (/virtual lab/i.test(m.materialType)) t.A3.push({ F: c.courseCode, G: c.courseName, H: `Experiential learning via ${m.materialType}: ${m.title}`, I: m.description || "" });
      else if (/nptel|mooc|video/i.test(m.materialType)) t.A8.push({ F: c.courseCode, G: c.courseName, H: `${m.materialType}: ${m.title}`, I: m.url });
    }

    // A10 - university exam results from enrollment grades
    const graded = c.enrollments.filter((e) => e.grade);
    if (graded.length) {
      const points = graded.map((e) => GRADE_POINTS[String(e.grade).toUpperCase().trim()]).filter((p) => p !== undefined);
      const passed = points.filter((p) => p >= 4).length;
      t.A10.push({
        F: c.courseCode, G: c.courseName, H: classLabel(c), I: c.semester,
        J: graded.length, K: passed, L: frac(passed, graded.length),
        M: points.length ? Math.round((points.reduce((s, p) => s + p, 0) / points.length / 10) * 10000) / 10000 : null,
      });
    }
  }

  // A2 (CO attainment) / A6 (course-exit feedback) / A7 (attendance)
  for (const c of courses) {
    if (c.courseOutcomes.length) {
      const [exams, feedback] = await Promise.all([
        prisma.exam.findMany({ where: { courseId: c.id }, include: { questions: true } }),
        prisma.coExitFeedback.findMany({ where: { courseOutcome: { courseId: c.id } } }),
      ]);
      const questions = exams.flatMap((e) => e.questions.map((q) => ({ questionId: q.id, examId: e.id, maxMarks: q.maxMarks, courseOutcomeId: q.courseOutcomeId })));
      const marks = questions.length ? await prisma.studentMark.findMany({ where: { questionId: { in: questions.map((q) => q.questionId) } } }) : [];
      const results = computeCoAttainment(
        c.courseOutcomes,
        exams.map((e) => ({ id: e.id, examType: e.examType, totalMarks: e.totalMarks })),
        questions, marks, feedback,
        c.enrollments.map((e) => e.studentId),
        { coTargetPct: c.coTargetPct, directWeight: c.directWeight, indirectWeight: c.indirectWeight }
      );
      const hasData = exams.length > 0 || feedback.length > 0;
      if (hasData) {
        const met = results.filter((r) => r.targetMet).length;
        t.A2.push({ F: c.courseCode, G: c.courseName, H: `${met} of ${results.length} COs attained (target ${c.coTargetPct}%)`, I: frac(met, results.length) });
      }
      if (feedback.length) {
        const avg = feedback.reduce((s, f) => s + f.rating, 0) / feedback.length;
        t.A6.push({ F: c.courseCode, G: c.courseName, H: classLabel(c), I: c.semester, J: frac(avg, 5) });
      }
    }
    const attendance = await prisma.attendanceRecord.findMany({
      where: { subjectName: { equals: c.courseName, mode: "insensitive" }, semester: c.semester },
      select: { academicYear: true, totalLectures: true, attendedLectures: true },
    });
    const rows = attendance.filter((a) => sameAcademicYear(a.academicYear, academicYear));
    const total = rows.reduce((s, a) => s + a.totalLectures, 0);
    if (total > 0) {
      const attended = rows.reduce((s, a) => s + a.attendedLectures, 0);
      t.A7.push({ F: c.courseCode, G: c.courseName, H: frac(attended, total), I: `${rows.length} students` });
    }
  }
  if (courses.length) {
    for (const code of ["A2", "A3", "A4", "A5", "A6", "A7", "A8", "A10"]) note(code, `From ${courses.length} course(s) you teach in ${academicYear}`);
  }

  // A1 - curriculum roles from portfolios
  const portfolios = faculty.portfolioAssignments.filter((a) => sameAcademicYear(a.portfolio.academicYear, academicYear));
  const used = new Set<string>();
  for (const a of portfolios) {
    if (/curriculum|syllabus|board of studies|\bbos\b/i.test(a.portfolio.name)) {
      used.add(a.id);
      t.A1.push({ F: a.portfolio.name, G: a.portfolio.department, H: "", I: null, J: a.role === "INCHARGE" ? "Leadership (In-charge)" : "Team member" });
    }
  }
  if (t.A1.length) note("A1", "From your curriculum-related portfolios");

  // A9 - online educational resources developed
  for (const m of faculty.moocRecords.filter((r) => /develop/i.test(r.type))) {
    t.A9.push({ F: "MOOC / Online course", G: m.courseName, H: "Developer", I: join(m.platform, m.offeredBy), J: "Open (online)" });
  }
  if (t.A9.length) note("A9", "From your MOOC records (type: Developed)");

  // ---------------------------------------------------------------- Research
  const pubs = faculty.publications
    .filter((p) => sameAcademicYear(p.academicYear, academicYear))
    .sort((a, b) => +new Date(b.dateOfPublication) - +new Date(a.dateOfPublication));
  for (const p of pubs) {
    const isBook = /book|monograph/i.test(p.publicationType);
    if (isBook) {
      t.B4.push({ F: p.publicationType, G: p.title, H: "Author", I: join(p.publisherName || p.publicationName, p.year), J: join(p.issn && `ISBN/ISSN ${p.issn}`, p.indexing) });
    }
    t.B1.push({
      F: p.title,
      G: join(p.facultyName, p.coAuthors),
      H: p.publicationName,
      I: join(p.volume && `Vol ${p.volume}`, p.issue && `Issue ${p.issue}`, p.pages && `pp ${p.pages}`, p.year, p.doi ? `DOI ${p.doi}` : p.issn ? `ISSN ${p.issn}` : ""),
      J: join(p.indexing, p.impactFactor ? `IF ${p.impactFactor}` : "", p.quartile),
      K: p.publicationType,
      L: "",
      M: p.quartile || "",
    });
    const cat = journalCategory(p);
    if (cat) t.B2.push({ F: p.title, G: cat, H: String(p.year) });
  }
  if (pubs.length) {
    note("B1", `${pubs.length} publication(s) recorded for ${academicYear}`);
    if (t.B2.length) note("B2", "Journal quartile / indexing from your publications");
    if (t.B4.length) note("B4", "Books and book chapters from your publications");
  }

  // B3 - citation metrics (FIMS stores h-index / i10 per publication record)
  const maxOf = (list: typeof faculty.publications, key: "hIndex" | "i10Index") => list.reduce((m, p) => Math.max(m, p[key] || 0), 0);
  const before = faculty.publications.filter((p) => (ayStartYear(p.academicYear) ?? 0) < y);
  const hEnd = maxOf(faculty.publications, "hIndex");
  const i10End = maxOf(faculty.publications, "i10Index");
  t.B3 = [
    { E: "Total Citations", F: null, G: null, I: "" },
    { E: "h-index", F: hEnd ? maxOf(before, "hIndex") : null, G: hEnd || null, I: hEnd ? "FIMS publication records" : "" },
    { E: "i10-index", F: i10End ? maxOf(before, "i10Index") : null, G: i10End || null, I: i10End ? "FIMS publication records" : "" },
  ];
  if (hEnd || i10End) note("B3", "h-index / i10-index from your publication records - add total citations");

  // B5 - PhD supervision
  for (const s of faculty.thesis.filter((s) => /ph\.?\s*d/i.test(s.program) && (/ongoing/i.test(s.status) || s.year === y || s.year === y + 1))) {
    t.B5.push({ F: s.studentName, G: "", H: "COEP Technological University", I: "Main Guide", J: "", K: join(s.status, s.year) });
  }
  if (t.B5.length) note("B5", "From your thesis supervision records");

  // B6 - patents with activity in the year
  for (const p of faculty.patents) {
    const active = sameAcademicYear(p.academicYear, academicYear) || inRange(p.fileDate, range) || inRange(p.publishedDate, range) || inRange(p.grantedDate, range);
    if (!active) continue;
    const status = patentStatus(p.currentStatus);
    const date = status === "Granted" ? p.grantedDate : status === "Published" ? p.publishedDate : p.fileDate;
    t.B6.push({
      F: p.patentTitle,
      G: join(p.patentNo || p.applicationNo, date && `${status} ${fmtDate(date)}`),
      H: status,
      I: p.registrationType || p.patentType || "",
      J: p.facultyPI || p.details || "",
      K: "",
    });
  }
  if (t.B6.length) note("B6", "From your patent records");

  // B7 / B8 - sponsored research and consultancy (amounts in INR)
  const projects = faculty.projects.filter((p) => sameAcademicYear(p.academicYear, academicYear));
  for (const p of projects) {
    const duration = `${fmtDate(p.durationFrom)} - ${fmtDate(p.durationTo)} (${p.status})`;
    const role = /co/i.test(p.role) ? "Co-PI" : /pi/i.test(p.role) ? "PI" : p.role;
    if (/consult/i.test(p.category)) {
      t.B8.push({ F: p.projectTitle, G: p.fundingAgency, H: role === "PI" ? "Lead Consultant" : "Team Member", I: p.amount, J: duration, K: p.outcomes || "" });
    } else if (/sponsored/i.test(p.category)) {
      const installments = [p.firstInstallment, p.secondInstallment, p.thirdInstallment].map(parseAmount).filter((n): n is number => n !== null);
      const received = installments.length ? installments.reduce((s, n) => s + n, 0) : p.amount;
      t.B7.push({ F: p.projectTitle, G: p.fundingAgency, H: role, I: p.amount, J: received, K: duration });
    }
  }
  if (t.B7.length) note("B7", "Sponsored research projects for the year");
  if (t.B8.length) note("B8", "Consultancy projects for the year");

  // B9 - MoUs
  for (const m of faculty.mous.filter((m) => sameAcademicYear(m.academicYear, academicYear) || inRange(m.signingDate, range))) {
    const isCo = !!m.coFacultyCoordinator?.toLowerCase().includes(faculty.lastName.toLowerCase()) &&
      !m.facultyCoordinator?.toLowerCase().includes(faculty.lastName.toLowerCase());
    const role = isCo ? "Co-Coordinator" : "Faculty Coordinator";
    t.B9.push({
      F: m.collaboratingOrg,
      G: m.scope || m.description || m.organizationType || "",
      H: role,
      I: join(fmtDate(m.signingDate), m.validityDuration && `valid ${m.validityDuration}`, m.status),
      J: join(m.studentsBenefited ? `${m.studentsBenefited} students benefited` : "", m.facultyBenefited ? `${m.facultyBenefited} faculty benefited` : "", m.actualFundsReceived ? `INR ${m.actualFundsReceived} received` : ""),
    });
  }
  if (t.B9.length) note("B9", "From your MoU records");

  // ------------------------------------------------------ Professional growth
  for (const q of faculty.qualifications.filter((q) => q.yearOfPassing === y || q.yearOfPassing === y + 1)) {
    t.C1.push({ F: `${q.degree} (${q.specialization})`, G: q.university, H: "long-term academic program", I: "", J: `Completed ${q.yearOfPassing}` });
  }
  for (const m of faculty.moocRecords.filter((r) => /certif/i.test(r.type))) {
    t.C1.push({ F: m.courseName, G: m.offeredBy || m.platform || "", H: "short-term certifications ", I: m.gradeObtained || "", J: "" });
  }
  if (t.C1.length) note("C1", "Qualifications completed this year and MOOC certifications (undated - please review)");

  const events = faculty.events.filter((e) => inRange(e.startDate, range));
  for (const e of events) {
    const type = e.type === "Other" && e.otherType ? e.otherType : e.type;
    const dates = `${e.durationDays} day(s), ${fmtDate(e.startDate)}${e.endDate ? ` - ${fmtDate(e.endDate)}` : ""}`;
    if (/participant|attend/i.test(e.role)) {
      t.C2.push({ F: e.name, G: join(e.organizer, e.location), H: type, I: dates, J: "Participant", K: "" });
    } else if (/resource|speaker|expert/i.test(e.role)) {
      t.C3.push({ F: `Expert Talk / ${type}`, G: join(e.organizer, e.location), H: `${e.name} (${fmtDate(e.startDate)})`, I: "Resource Person", J: "" });
    } else if (/nss|outreach|social|community/i.test(type)) {
      t.E5.push({ F: e.name, G: join(type, e.beneficiaries), H: e.role, I: dates, J: e.noOfParticipants ? `${e.noOfParticipants} beneficiaries` : "" });
    } else {
      t.E1.push({ F: `${type}: ${e.name}`, G: e.role, H: dates, I: e.noOfParticipants ? `${e.noOfParticipants} participants` : "" });
    }
  }
  if (t.C2.length) note("C2", "FDPs/workshops you attended this year");
  if (t.C3.length) note("C3", "Events where you were a resource person");
  if (t.E5.length) note("E5", "Outreach events from your event records");

  for (const m of faculty.memberships) {
    t.C4.push({ F: m.societyName, G: m.grade, H: m.membershipId ? `Member ID ${m.membershipId}` : "Member", I: m.type, J: "" });
  }
  if (t.C4.length) note("C4", "From your professional memberships");

  for (const a of faculty.awards.filter((a) => a.year === y || a.year === y + 1)) {
    t.C5.push({ F: a.title, G: a.agency, H: String(a.year), I: a.description || "", J: "" });
  }
  if (t.C5.length) note("C5", "Awards received this year");

  // ---------------------------------------------------- Student mentorship
  for (const i of faculty.innovationsMentored.filter((i) => sameAcademicYear(i.academicYear, academicYear))) {
    const s = i.student;
    t.D1.push({ F: `${s.firstName} ${s.lastName}`, G: join(s.program, s.currentYear), H: "Innovation mentoring", I: join(i.title, i.category), J: "", K: join(i.status, i.ipFiled ? "IP filed" : "") });
  }
  if (t.D1.length) note("D1", "Student innovations you mentored");

  for (const ca of faculty.classAdvisorOf.filter((c) => sameAcademicYear(c.academicYear, academicYear))) {
    t.D2.push({ F: `Class: ${join(ca.className, ca.division)}`, G: join(ca.className, ca.academicYear), H: "Class Advisor - academic mentoring & advising", I: "Throughout the year", J: "" });
  }
  const advisees = await prisma.studentProfile.groupBy({
    by: ["program", "currentYear"],
    where: { facultyAdvisorId: facultyId },
    _count: { _all: true },
  });
  for (const g of advisees) {
    t.D2.push({ F: `${g._count._all} advisee(s)`, G: join(g.program, g.currentYear), H: "Faculty Advisor - academic mentoring", I: "Throughout the year", J: "" });
  }
  if (t.D2.length) note("D2", "Class advising and your advisees");

  for (const a of portfolios) {
    if (used.has(a.id)) continue;
    const name = a.portfolio.name;
    const role = a.role === "INCHARGE" ? "In-charge" : "Support";
    if (/placement|training|internship|career|t\s*&\s*p|tpo|higher stud/i.test(name)) {
      used.add(a.id);
      t.D3.push({ F: name, G: a.portfolio.department, H: join(role, a.portfolio.responsibilities), I: null, J: "Training & Placement Cell" });
    } else if (a.portfolio.category === "STUDENT_DEVELOPMENT") {
      used.add(a.id);
      t.D4.push({ F: name, G: role, H: a.portfolio.academicYear, I: "Department", J: a.portfolio.responsibilities || "" });
    } else if (/alumni/i.test(name)) {
      used.add(a.id);
      t.E4.push({ F: name, G: role, H: a.portfolio.academicYear, I: a.portfolio.responsibilities || "" });
    } else if (/university|institute|senate|academic council|naac|nirf|iqac/i.test(name)) {
      used.add(a.id);
      t.E2.push({ F: name, G: role, H: a.portfolio.academicYear, I: a.portfolio.responsibilities || "" });
    } else {
      used.add(a.id);
      t.E1.push({ F: name, G: role, H: a.portfolio.academicYear, I: a.portfolio.responsibilities || "" });
    }
  }
  if (t.D3.length) note("D3", "Placement / career-guidance portfolios");
  if (t.D4.length) note("D4", "Student-development portfolios");
  if (t.E4.length) note("E4", "Alumni portfolios");

  // ------------------------------------------------ Institutional contribution
  for (const l of faculty.labAssignments) {
    t.E1.push({ F: `Laboratory: ${l.lab.name}`, G: l.role === "INCHARGE" ? "Lab In-charge" : "Lab support faculty", H: academicYear, I: "Lab maintenance and development" });
  }
  for (const a of faculty.institutionalAuthorities.filter((a) => a.status === "Active")) {
    const row = { F: a.title, G: a.department ? `${a.title}, ${a.department}` : a.title, H: join(fmtDate(a.termStartDate), a.termEndDate && `to ${fmtDate(a.termEndDate)}`), I: a.permissions || "" };
    if (a.department) t.E1.push(row);
    else t.E2.push(row);
  }
  if (t.E1.length) note("E1", "Department portfolios, labs, roles and events you organised");
  if (t.E2.length) note("E2", "Institute-level roles and committees");

  form.sources = sources;
  form.autoFilledAt = new Date().toISOString();
  return form;
}
