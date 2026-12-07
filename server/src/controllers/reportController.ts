// server/src/controllers/reportController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import PdfPrinter from "pdfmake";
import fs from 'fs';
import path from 'path';
import { computeYearLabel, getCurrentAcademicYear } from "../utils/academicYear";

import prisma from "../lib/prisma";

const fonts = {
  Roboto: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique'
  }
};

const printer = new PdfPrinter(fonts);

// Helper: Format Date
const formatDate = (date: Date | null | undefined, isDateLeft = false) => {
  if (!date) {
    if (isDateLeft) return 'NA';
    return '-';
  }
  return new Date(date).toLocaleDateString('en-GB');
};

// ==================================================================
// 1. DEPARTMENT REPORT (NBA TABLE 5A - LANDSCAPE)
// ==================================================================
export const generateDepartmentReport = async (req: AuthRequest, res: Response) => {
  try {
    const { department } = req.query;

    if (!department) return res.status(400).send("Department is required");

    const profiles = await prisma.facultyProfile.findMany({
      where: { department: String(department) },
      include: { qualifications: true }
    });

    // Helper: Highest Degree Logic
    const getHighestDegree = (quals: any[]) => {
      if (!quals || quals.length === 0) return { degree: '-', uni: '-', spec: '-' };

      const phd = quals.find(q => q.degree.toLowerCase().includes('ph') || q.degree.toLowerCase().includes('doc'));
      if (phd) return { degree: phd.degree, uni: phd.university, spec: phd.specialization };

      const master = quals.find(q => q.degree.toLowerCase().startsWith('m') || q.degree.toLowerCase().includes('master'));
      if (master) return { degree: master.degree, uni: master.university, spec: master.specialization };

      const sorted = quals.sort((a, b) => b.yearOfPassing - a.yearOfPassing);
      const latest = sorted[0];
      return { degree: latest.degree, uni: latest.university, spec: latest.specialization };
    };

    const calculateExperience = (doj: Date) => {
      if (!doj) return '-';
      const diff = Date.now() - new Date(doj).getTime();
      const years = diff / (1000 * 60 * 60 * 24 * 365.25);
      return Math.floor(years).toString();
    };

    const tableBody = [
      [
        { text: 'S.N.', style: 'th' },
        { text: 'Name of Faculty', style: 'th' },
        { text: 'PAN No.', style: 'th' },
        { text: 'APAAR ID', style: 'th' },
        { text: 'Highest Degree', style: 'th' },
        { text: 'University', style: 'th' },
        { text: 'Specialization', style: 'th' },
        { text: 'Joining Date', style: 'th' },
        { text: 'Exp (Yrs)', style: 'th' },
        { text: 'Desig. at Joining', style: 'th' },
        { text: 'Present Desig.', style: 'th' },
        { text: 'Date Promoted', style: 'th' },
        { text: 'Assoc. Type', style: 'th' },
        { text: 'Contract Type', style: 'th' },
        { text: 'Associated?', style: 'th' },
        { text: 'Date Left', style: 'th' }
      ]
    ];

    profiles.forEach((prof, index) => {
      const degreeInfo = getHighestDegree(prof.qualifications);
      const contractDisplay = (prof.contractType && prof.contractType.trim() !== '') ? prof.contractType : '-';

      tableBody.push([
        { text: (index + 1).toString(), style: 'td' },
        { text: `${prof.firstName} ${prof.lastName}`, style: 'td' },
        { text: prof.panNo || '-', style: 'td' },
        { text: prof.apaarId || '-', style: 'td' },
        { text: degreeInfo.degree, style: 'td' },
        { text: degreeInfo.uni, style: 'td' },
        { text: degreeInfo.spec, style: 'td' },
        { text: formatDate(prof.dateOfJoining), style: 'td' },
        { text: calculateExperience(prof.dateOfJoining), style: 'td' },
        { text: prof.designationAtJoining || '-', style: 'td' },
        { text: prof.designation, style: 'td' },
        { text: formatDate(prof.dateDesignatedAsProfessor), style: 'td' },
        { text: prof.natureOfAssociation, style: 'td' },
        { text: contractDisplay, style: 'td' },
        { text: prof.currentlyAssociated || 'Yes', style: 'td' },
        { text: formatDate(prof.dateOfLeaving, true), style: 'td' }
      ]);
    });

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageSize: 'A3',
      content: [
        { text: `Criterion 5: Faculty Information (Table 5A) - ${department}`, style: 'header', alignment: 'center', margin: [0, 0, 0, 10] },
        {
          table: {
            headerRows: 1,
            widths: ['auto', 'auto', 'auto', 'auto', 'auto', '*', '*', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
            body: tableBody
          },
          layout: { fillColor: function (rowIndex: number) { return (rowIndex === 0) ? '#CCCCCC' : null; } }
        }
      ],
      styles: {
        header: { fontSize: 16, bold: true },
        th: { bold: true, fontSize: 9, alignment: 'center' },
        td: { fontSize: 9, alignment: 'center' }
      },
      defaultStyle: { font: 'Roboto' }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${department}_Table5A.pdf`);
    pdfDoc.pipe(res);
    pdfDoc.end();

  } catch (error) {
    console.error(error);
    res.status(500).send("Error generating report");
  }
};


// ==================================================================
// 1B. FULL NBA REPORT - CRITERIA 5 TO 8 (EXACT SAR TABLE STRUCTURE)
// ==================================================================
export const generateNbaCriteria5to8Report = async (req: AuthRequest, res: Response) => {
  try {
    const { department } = req.query;
    if (!department) return res.status(400).send("Department is required");

    const profiles = await prisma.facultyProfile.findMany({
      where: { department: String(department) },
      include: {
        qualifications: true, memberships: true, publications: true,
        patents: true, projects: true, thesis: true, events: true,
        moocRecords: true, industryCollaborations: true
      }
    });

    const getHighestDegree = (quals: any[]) => {
      if (!quals || quals.length === 0) return { degree: '-', uni: '-', spec: '-' };
      const phd = quals.find(q => q.degree.toLowerCase().includes('ph') || q.degree.toLowerCase().includes('doc'));
      if (phd) return { degree: phd.degree, uni: phd.university, spec: phd.specialization };
      const master = quals.find(q => q.degree.toLowerCase().startsWith('m') || q.degree.toLowerCase().includes('master'));
      if (master) return { degree: master.degree, uni: master.university, spec: master.specialization };
      const sorted = [...quals].sort((a, b) => b.yearOfPassing - a.yearOfPassing);
      const latest = sorted[0];
      return { degree: latest.degree, uni: latest.university, spec: latest.specialization };
    };

    const isPhd = (quals: any[]) => quals.some(q => q.degree.toLowerCase().includes('ph') || q.degree.toLowerCase().includes('doc'));
    const isMTech = (quals: any[]) => quals.some(q => {
      const d = q.degree.toLowerCase();
      return (d.startsWith('m') || d.includes('master')) && !d.includes('ph') && !d.includes('doc');
    });

    const yearsSince = (d: Date | null) => {
      if (!d) return null;
      return (Date.now() - new Date(d).getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    };

    const calculateExperience = (doj: Date) => {
      const yrs = yearsSince(doj);
      return yrs === null ? '-' : Math.floor(yrs).toString();
    };

    const P = (text: string, reason: string) => ({
      table: {
        widths: ['*'],
        body: [[{ text: `PENDING — ${reason} [Open link: to be connected once the Student Management System is built]`, italics: true, color: '#555555', fontSize: 9, margin: [4, 4, 4, 4] }]]
      },
      layout: 'noBorders'
    });

    const subHeader = (text: string, margin: number[] = [0, 15, 0, 4]) => ({ text, style: 'subHeader', margin });
    const grey = (text: string) => ({ text, italics: true, color: '#555555', fontSize: 9, margin: [0, 0, 0, 6] });
    const zebra = { fillColor: (r: number) => r === 0 ? '#CCCCCC' : null };

    // ---------------- Criterion 5: Faculty Information ----------------

    // Table 5A
    const table5ABody: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of the Faculty', style: 'th' }, { text: 'PAN No.', style: 'th' },
      { text: 'APAAR faculty ID', style: 'th' }, { text: 'Highest degree', style: 'th' }, { text: 'University', style: 'th' },
      { text: 'Area of Specialization', style: 'th' }, { text: 'Date of Joining in this Institution', style: 'th' },
      { text: 'Experience in years in current institute', style: 'th' }, { text: 'Designation at Time Joining', style: 'th' },
      { text: 'Present Designation', style: 'th' }, { text: 'Date Designated as Professor/Assoc. Prof.', style: 'th' },
      { text: 'Nature of Association', style: 'th' }, { text: 'Full time / Part time (if contractual)', style: 'th' },
      { text: 'Currently Associated (Y/N)', style: 'th' }, { text: 'Date of Leaving (if any)', style: 'th' }
    ]];
    profiles.forEach((prof, i) => {
      const d = getHighestDegree(prof.qualifications);
      table5ABody.push([
        { text: String(i + 1), style: 'td' }, { text: `${prof.firstName} ${prof.lastName}`, style: 'td' },
        { text: prof.panNo || '-', style: 'td' }, { text: prof.apaarId || '-', style: 'td' },
        { text: d.degree, style: 'td' }, { text: d.uni, style: 'td' }, { text: d.spec, style: 'td' },
        { text: formatDate(prof.dateOfJoining), style: 'td' }, { text: calculateExperience(prof.dateOfJoining), style: 'td' },
        { text: prof.designationAtJoining || '-', style: 'td' }, { text: prof.designation, style: 'td' },
        { text: formatDate(prof.dateDesignatedAsProfessor), style: 'td' }, { text: prof.natureOfAssociation, style: 'td' },
        { text: prof.contractType || '-', style: 'td' }, { text: prof.currentlyAssociated || 'Yes', style: 'td' },
        { text: formatDate(prof.dateOfLeaving, true), style: 'td' }
      ] as any);
    });

    // --- Student counts (Student Management System) feeding SFR/FQI/Cadre/Retention ---
    const reportAcademicYear = req.query.academicYear ? String(req.query.academicYear) : getCurrentAcademicYear();
    const totalActiveStudents = await prisma.studentProfile.count({
      where: { department: String(department), status: 'Active' }
    });
    const activeStudentsForSfr = await prisma.studentProfile.findMany({
      where: { department: String(department), status: 'Active' },
      select: { admissionYear: true, admissionType: true }
    });
    const sfrStudents = activeStudentsForSfr.filter(
      (s) => computeYearLabel(s.admissionYear, s.admissionType, reportAcademicYear) !== 'First Year'
    ).length;
    const hasStudentData = totalActiveStudents > 0;
    const F = profiles.length;
    const RF = hasStudentData ? Math.round((sfrStudents / 20) * 100) / 100 : 0;
    const SFR = hasStudentData && F > 0 ? Math.round((sfrStudents / F) * 100) / 100 : 0;

    const table512Body = [
      [{ text: 'Item', style: 'th' }, { text: 'Current', style: 'th' }],
      ['S = Active students in Dept, excluding 1st year (UG 2nd-4th yr + PG)', String(sfrStudents)],
      ['F = Total faculty in Department', String(F)],
      ['Student-Faculty Ratio (SFR) = S/F', hasStudentData ? String(SFR) : 'Pending (no active students on record yet)'],
    ];

    // 5.1 SFR, 5.2 FQI - X/Y real, RF/FQI now real once student data exists
    const X = profiles.filter(p => isPhd(p.qualifications)).length;
    const Y = profiles.filter(p => isMTech(p.qualifications)).length;
    const FQI = hasStudentData && RF > 0 ? Math.round((2.5 * ((10 * X) + (4 * Y)) / RF) * 100) / 100 : 0;

    const table521Body = [
      [{ text: 'Year', style: 'th' }, { text: 'X (Ph.D.)', style: 'th' }, { text: 'Y (M.Tech/ME)', style: 'th' }, { text: 'RF', style: 'th' }, { text: 'FQI = 2.5*[(10X+4Y)/RF]', style: 'th' }],
      ['Current', String(X), String(Y), hasStudentData ? String(RF) : 'Pending', hasStudentData ? String(FQI) : 'Pending']
    ];

    // 5.3 Faculty Cadre Proportion - AF real, RF now real once student data exists
    let AF1 = 0, AF2 = 0, AF3 = 0, otherCadre = 0;
    profiles.forEach(p => {
      const d = p.designation.toLowerCase();
      if (d.includes('associate professor')) AF2++;
      else if (d.includes('assistant professor')) AF3++;
      else if (d.includes('professor') && !d.includes('associate') && !d.includes('assistant')) AF1++;
      else otherCadre++;
    });
    const RF1 = hasStudentData ? Math.round((RF * (1 / 9)) * 100) / 100 : 0;
    const RF2 = hasStudentData ? Math.round((RF * (2 / 9)) * 100) / 100 : 0;
    const RF3 = hasStudentData ? Math.round((RF * (6 / 9)) * 100) / 100 : 0;
    const table531Body = [
      [{ text: 'Year', style: 'th' }, { text: 'Professors Required', style: 'th' }, { text: 'Professors Available', style: 'th' },
       { text: 'Assoc. Prof. Required', style: 'th' }, { text: 'Assoc. Prof. Available', style: 'th' },
       { text: 'Asst. Prof. Required', style: 'th' }, { text: 'Asst. Prof. Available', style: 'th' }],
      ['Current',
       hasStudentData ? String(RF1) : 'Pending', String(AF1),
       hasStudentData ? String(RF2) : 'Pending', String(AF2),
       hasStudentData ? String(RF3) : 'Pending', String(AF3)]
    ];

    // 5.4 Visiting/Adjunct/Emeritus/Professor of Practice
    const adjunctRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of the Person', style: 'th' }, { text: 'Designation & Organization', style: 'th' },
      { text: 'Name of the Course', style: 'th' }, { text: 'No. of hours handled', style: 'th' }
    ]];
    const adjunctFaculty = profiles.filter(p => {
      const d = p.designation.toLowerCase();
      return d.includes('adjunct') || d.includes('visiting') || d.includes('emeritus') || d.includes('professor of practice');
    });
    adjunctFaculty.forEach((p, i) => {
      adjunctRows.push([String(i + 1), `${p.firstName} ${p.lastName}`, p.designation, 'Pending', 'Pending']);
    });
    if (adjunctRows.length === 1) adjunctRows.push([{ text: 'No visiting/adjunct/emeritus faculty on record.', colSpan: 5, italics: true, color: '#777' }, {}, {}, {}, {}]);

    // 5.5 Faculty Retention - AF and A-E buckets real, RF/FR pending
    let bA = 0, bB = 0, bC = 0, bD = 0, bE = 0;
    profiles.forEach(p => {
      const yrs = yearsSince(p.dateOfJoining);
      if (yrs === null) return;
      if (yrs < 1) bA++;
      else if (yrs < 2) bB++;
      else if (yrs < 3) bC++;
      else if (yrs < 4) bD++;
      else bE++;
    });
    const FR_raw = hasStudentData && RF > 0 ? (((bA * 0) + (bB * 1) + (bC * 2) + (bD * 3) + (bE * 4)) / RF) * 2.5 : 0;
    const FR = Math.min(Math.round(FR_raw * 100) / 100, 10);
    const table551Body = [
      [{ text: 'Item', style: 'th' }, { text: 'Current', style: 'th' }],
      ['RF = Required faculty (20:1 ratio)', hasStudentData ? String(RF) : 'Pending'],
      ['AF = Available faculty', String(profiles.length)],
      ['A = <1 year experience', String(bA)],
      ['B = 1-2 years experience', String(bB)],
      ['C = 2-3 years experience', String(bC)],
      ['D = 3-4 years experience', String(bD)],
      ['E = >4 years experience', String(bE)],
      ['FR (points, limited to 10)', hasStudentData ? String(FR) : 'Pending — needs active student records'],
    ];

    // ---------------- Criterion 6: Faculty Contribution ----------------

    // 6.1.1.1 Memberships
    const membershipRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of the Faculty', style: 'th' },
      { text: 'Professional Society/Body (National/International)', style: 'th' }, { text: 'Grade/Level/Position', style: 'th' }
    ]];
    let mCount = 0;
    profiles.forEach(p => p.memberships.forEach((m: any) => {
      mCount++;
      membershipRows.push([String(mCount), `${p.firstName} ${p.lastName}`, m.societyName, m.grade || '-']);
    }));
    if (membershipRows.length === 1) membershipRows.push([{ text: 'No membership records added yet.', colSpan: 4, italics: true, color: '#777' }, {}, {}, {}]);

    // 6.1.5.1 FDP/STTP organized by department (Event model, role = Organizer)
    const eventRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of the Program', style: 'th' }, { text: 'Date', style: 'th' },
      { text: 'Duration (days)', style: 'th' }, { text: 'Organized By', style: 'th' }
    ]];
    let eCount = 0;
    profiles.forEach(p => p.events.filter((ev: any) => (ev.role || 'Organizer') === 'Organizer').forEach((ev: any) => {
      eCount++;
      eventRows.push([String(eCount), ev.name, formatDate(ev.startDate), String(ev.durationDays), ev.organizer]);
    }));
    if (eventRows.length === 1) eventRows.push([{ text: 'No FDP/STTP events organized by the department on record.', colSpan: 5, italics: true, color: '#777' }, {}, {}, {}, {}]);

    // 6.1.2.1.1 Faculty as Resource Person in STTP/FDP (Event model, role = Resource Person)
    const resourcePersonRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of Faculty as Resource Person', style: 'th' },
      { text: 'Name of STTP/FDP', style: 'th' }, { text: 'Date', style: 'th' }, { text: 'Location', style: 'th' }, { text: 'Organized By', style: 'th' }
    ]];
    let rpCount = 0;
    profiles.forEach(p => p.events.filter((ev: any) => ev.role === 'Resource Person').forEach((ev: any) => {
      rpCount++;
      resourcePersonRows.push([String(rpCount), `${p.firstName} ${p.lastName}`, ev.name, formatDate(ev.startDate), ev.location || '-', ev.organizer]);
    }));
    if (resourcePersonRows.length === 1) resourcePersonRows.push([{ text: 'No resource-person records added yet.', colSpan: 6, italics: true, color: '#777' }, {}, {}, {}, {}, {}]);

    // 6.1.2.2.1 Faculty Participation in STTP/FDP (Event model, role = Participant)
    const participantRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of Faculty as Participant', style: 'th' },
      { text: 'Name of STTP/FDP', style: 'th' }, { text: 'Date', style: 'th' }, { text: 'Organized By', style: 'th' }
    ]];
    let partCount = 0;
    profiles.forEach(p => p.events.filter((ev: any) => ev.role === 'Participant').forEach((ev: any) => {
      partCount++;
      participantRows.push([String(partCount), `${p.firstName} ${p.lastName}`, ev.name, formatDate(ev.startDate), ev.organizer]);
    }));
    if (participantRows.length === 1) participantRows.push([{ text: 'No participation records added yet.', colSpan: 5, italics: true, color: '#777' }, {}, {}, {}, {}]);

    // 6.1.3.1 MOOC Development
    const moocDevRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of the Faculty', style: 'th' }, { text: 'Name of the Course Developed', style: 'th' }, { text: 'Platform', style: 'th' }
    ]];
    let mdCount = 0;
    profiles.forEach(p => p.moocRecords.filter((m: any) => m.type === 'Developed').forEach((m: any) => {
      mdCount++;
      moocDevRows.push([String(mdCount), `${p.firstName} ${p.lastName}`, m.courseName, m.platform || '-']);
    }));
    if (moocDevRows.length === 1) moocDevRows.push([{ text: 'No MOOC development records added yet.', colSpan: 4, italics: true, color: '#777' }, {}, {}, {}]);

    // 6.1.4.1 MOOC Certification
    const moocCertRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of the Faculty', style: 'th' }, { text: 'Name of Course Passed', style: 'th' },
      { text: 'Course Offered By', style: 'th' }, { text: 'Grade Obtained', style: 'th' }
    ]];
    let mcCount = 0;
    profiles.forEach(p => p.moocRecords.filter((m: any) => m.type === 'Certified').forEach((m: any) => {
      mcCount++;
      moocCertRows.push([String(mcCount), `${p.firstName} ${p.lastName}`, m.courseName, m.offeredBy || '-', m.gradeObtained || '-']);
    }));
    if (moocCertRows.length === 1) moocCertRows.push([{ text: 'No MOOC certification records added yet.', colSpan: 5, italics: true, color: '#777' }, {}, {}, {}, {}]);

    // 6.1.7.1 Faculty Internship/Training/Collaboration with Industry
    const industryRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Name of the Faculty', style: 'th' }, { text: 'Name of Internship/Training/Collaboration', style: 'th' },
      { text: 'Company & Place', style: 'th' }, { text: 'Duration', style: 'th' }, { text: 'Outcomes', style: 'th' }
    ]];
    let icCount = 0;
    profiles.forEach(p => p.industryCollaborations.forEach((ic: any) => {
      icCount++;
      industryRows.push([String(icCount), `${p.firstName} ${p.lastName}`, ic.title, `${ic.companyName}${ic.place ? ', ' + ic.place : ''}`, ic.duration || '-', ic.outcomes || '-']);
    }));
    if (industryRows.length === 1) industryRows.push([{ text: 'No industry collaboration records added yet.', colSpan: 6, italics: true, color: '#777' }, {}, {}, {}, {}, {}]);

    // 6.2.1.1 Publication counts (totals on record — CAY-wise breakdown pending)
    let journalCount = 0, confCount = 0, bookCount = 0;
    profiles.forEach(p => p.publications.forEach((pub: any) => {
      const t = (pub.publicationType || '').toLowerCase();
      if (t.includes('journal')) journalCount++;
      else if (t.includes('conf')) confCount++;
      else if (t.includes('book')) bookCount++;
    }));

    // 6.2.2.1 Ph.D. student details (via ThesisSupervision)
    let phdEnrolled = 0, phdGraduated = 0;
    profiles.forEach(p => p.thesis.forEach((t: any) => {
      if (!/ph\.?d/i.test(t.program)) return;
      if (/completed/i.test(t.status)) phdGraduated++;
      else phdEnrolled++;
    }));
    const hasThesisData = profiles.some(p => p.thesis.length > 0);

    // 6.2.3 Patents (supporting Development Activities — no fixed table no. in SAR format)
    const patentRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Faculty', style: 'th' }, { text: 'Patent Title', style: 'th' },
      { text: 'Type', style: 'th' }, { text: 'Status', style: 'th' }
    ]];
    let ptCount = 0;
    profiles.forEach(p => p.patents.forEach((pt: any) => {
      ptCount++;
      patentRows.push([String(ptCount), `${p.firstName} ${p.lastName}`, pt.patentTitle, pt.patentType, pt.currentStatus]);
    }));
    if (patentRows.length === 1) patentRows.push([{ text: 'No patent records added yet.', colSpan: 5, italics: true, color: '#777' }, {}, {}, {}, {}]);

    // 6.2.4.1 / 6.2.5.1 / 6.2.6.1 Projects, split by category
    const projectTableHeader = [
      { text: 'S.N.', style: 'th' }, { text: 'PI Name', style: 'th' }, { text: 'Co-PI', style: 'th' },
      { text: 'Project Title', style: 'th' }, { text: 'Funding Agency', style: 'th' }, { text: 'Amount (₹ / Rupees)', style: 'th' }
    ];
    const buildProjectRows = (category: string) => {
      const rows: any[] = [projectTableHeader];
      let n = 0;
      profiles.forEach(p => p.projects.filter((pr: any) => pr.category === category).forEach((pr: any) => {
        n++;
        rows.push([String(n), pr.facultyIncharge || `${p.firstName} ${p.lastName}`, pr.coPiFaculty || '-', pr.projectTitle, pr.fundingAgency, pr.amount ? `₹ ${Number(pr.amount).toLocaleString('en-IN')}` : '-']);
      }));
      if (rows.length === 1) rows.push([{ text: `No ${category.toLowerCase()} project records added yet.`, colSpan: 6, italics: true, color: '#777' }, {}, {}, {}, {}, {}]);
      return rows;
    };
    const sponsoredRows = buildProjectRows('Sponsored Research');
    const consultancyRows = buildProjectRows('Consultancy');

    // 6.2.6.1 Seed Money - has extra Amount Utilized / Outcomes columns
    const seedMoneyRows: any[] = [[
      { text: 'S.N.', style: 'th' }, { text: 'Faculty Name', style: 'th' }, { text: 'Project Title', style: 'th' },
      { text: 'Amount (₹ / Rupees)', style: 'th' }, { text: 'Amount Utilized (₹ / Rupees)', style: 'th' }, { text: 'Outcomes', style: 'th' }
    ]];
    let smCount = 0;
    profiles.forEach(p => p.projects.filter((pr: any) => pr.category === 'Seed Money').forEach((pr: any) => {
      smCount++;
      seedMoneyRows.push([String(smCount), `${p.firstName} ${p.lastName}`, pr.projectTitle, pr.amount ? `₹ ${Number(pr.amount).toLocaleString('en-IN')}` : '-', pr.amountUtilized != null ? `₹ ${Number(pr.amountUtilized).toLocaleString('en-IN')}` : '-', pr.outcomes || '-']);
    }));
    if (seedMoneyRows.length === 1) seedMoneyRows.push([{ text: 'No seed money project records added yet.', colSpan: 6, italics: true, color: '#777' }, {}, {}, {}, {}, {}]);

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageSize: 'A3',
      content: [
        { text: `NBA SAR Report — Criteria 5 to 8 — ${department}`, style: 'header', alignment: 'center', margin: [0, 0, 0, 4] },
        { text: `Generated on ${new Date().toLocaleDateString('en-GB')} via Faculty Information Management System`, alignment: 'center', italics: true, fontSize: 9, margin: [0, 0, 0, 15] },

        { text: 'Criterion 5: Faculty Information (100)', style: 'sectionHeader' },
        subHeader('Table No. 5A: Faculty details', [0, 5, 0, 4]),
        { table: { headerRows: 1, widths: ['auto', '*', 'auto', 'auto', 'auto', '*', '*', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'], body: table5ABody }, layout: zebra },

        subHeader('5.1 Student-Faculty Ratio (SFR) (30) — Table No. 5.1.2'),
        grey(hasStudentData
          ? 'Computed from active Student records on file. Simplified to a single department-wide figure (not broken out per UG/PG program as the full official table allows).'
          : 'PENDING — no active students recorded yet for this department in the Student Management System. Add students via Student Directory to populate this.'),
        { table: { headerRows: 1, widths: ['*', 'auto'], body: table512Body }, layout: zebra },

        subHeader('5.2 Faculty Qualification (25) — Table No. 5.2.1'),
        grey('X and Y are computed from records on file; RF now comes from real active-student counts (Student Management System).'),
        { table: { headerRows: 1, widths: ['*', '*', '*', '*', '*'], body: table521Body }, layout: zebra },

        subHeader('5.3 Faculty Cadre Proportion (25) — Table No. 5.3.1'),
        grey('"Available" columns are computed from faculty records; "Required" columns now come from real active-student counts.'),
        { table: { headerRows: 1, widths: ['*', '*', '*', '*', '*', '*', '*'], body: table531Body }, layout: zebra },

        subHeader('5.4 Visiting/Adjunct Faculty/Professor of Practice (10) — Table No. 5.4.1'),
        grey('Course names and hours handled per faculty are not yet tracked — add an hours log to populate those columns.'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', '*', 'auto'], body: adjunctRows }, layout: zebra },

        subHeader('5.5 Faculty Retention (10) — Table No. 5.5.1'),
        grey('AF and experience buckets (A-E) are computed from faculty records; RF and FR now come from real active-student counts.'),
        { table: { headerRows: 1, widths: ['*', 'auto'], body: table551Body }, layout: zebra },

        { text: 'Criterion 6: Faculty Contribution (120)', style: 'sectionHeader', pageBreak: 'before' },
        subHeader('6.1.1 Memberships in Professional Societies (05) — Table No. 6.1.1.1', [0, 5, 0, 4]),
        { table: { headerRows: 1, widths: ['auto', '*', '*', 'auto'], body: membershipRows }, layout: zebra },

        subHeader('6.1.2.1 Faculty as Resource Persons in STTP/FDP (05) — Table No. 6.1.2.1.1'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', 'auto', '*', '*'], body: resourcePersonRows }, layout: zebra },

        subHeader('6.1.2.2 Faculty Participation in STTP/FDP (05) — Table No. 6.1.2.2.1', [0, 15, 0, 4]),
        { table: { headerRows: 1, widths: ['auto', '*', '*', 'auto', '*'], body: participantRows }, layout: zebra },

        subHeader('6.1.3 Faculty Contribution to SWAYAM/MOOCs Development (05) — Table No. 6.1.3.1'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', '*'], body: moocDevRows }, layout: zebra },

        subHeader('6.1.4 Faculty Certification of MOOCs (10) — Table No. 6.1.4.1'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', '*', 'auto'], body: moocCertRows }, layout: zebra },

        subHeader('6.1.5 FDP/STTP Organized by the Department (10) — Table No. 6.1.5.1'),
        { table: { headerRows: 1, widths: ['auto', '*', 'auto', 'auto', '*'], body: eventRows }, layout: zebra },

        subHeader('6.1.6 Faculty Support in Student Innovative Projects (10) — Table No. 6.1.6.1'),
        P('', 'requires linkage to the Student Management System'),

        subHeader('6.1.7 Faculty Internship/Training/Collaboration with Industry (10) — Table No. 6.1.7.1'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', '*', 'auto', '*'], body: industryRows }, layout: zebra },

        subHeader('6.2.1 Academic Research: Publication Details (10) — Table No. 6.2.1.1'),
        {
          table: {
            widths: ['*', 'auto'],
            body: [
              [{ text: 'Item', style: 'th' }, { text: 'Count on record', style: 'th' }],
              ['No. of peer reviewed journal papers published', String(journalCount)],
              ['No. of peer reviewed conference papers published', String(confCount)],
              ['No. of books/book chapters published', String(bookCount)],
            ]
          }
        },

        subHeader('6.2.2 Ph.D. Student Details (05) — Table No. 6.2.2.1'),
        grey(hasThesisData
          ? 'Computed from Thesis/PG-PhD Supervision records on file.'
          : 'Thesis Supervision records exist as a module but none are logged yet — will populate once faculty add Ph.D. supervision entries. Full accuracy also needs Student Management System linkage.'),
        {
          table: {
            widths: ['*', 'auto'],
            body: [
              [{ text: 'Item', style: 'th' }, { text: 'Count on record', style: 'th' }],
              ['No. of students enrolled for Ph.D. in the Department', String(phdEnrolled)],
              ['No. of Ph.D. students graduated in the Department', String(phdGraduated)],
            ]
          }
        },

        subHeader('6.2.3 Development Activities — Patents (10)', [0, 15, 0, 4]),
        grey('No fixed table number is specified for 6.2.3 in the SAR format — this table supports it using records on file.'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', 'auto', 'auto'], body: patentRows }, layout: zebra },

        subHeader('6.2.4 Sponsored Research Project (15) — Table No. 6.2.4.1'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', '*', '*', 'auto'], body: sponsoredRows }, layout: zebra },

        subHeader('6.2.5 Consultancy Work (15) — Table No. 6.2.5.1'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', '*', '*', 'auto'], body: consultancyRows }, layout: zebra },

        subHeader('6.2.6 Institution Seed Money / Internal Research Grant (05) — Table No. 6.2.6.1'),
        { table: { headerRows: 1, widths: ['auto', '*', '*', 'auto', 'auto', '*'], body: seedMoneyRows }, layout: zebra },

        { text: 'Criterion 7: Facilities and Technical Support (100)', style: 'sectionHeader', pageBreak: 'before' },
        subHeader('7.1 Laboratories and Technical Manpower (40) — Table No. 7.1.1', [0, 5, 0, 4]),
        P('', 'needs a new laboratory/equipment/technical-staff data module that does not yet exist in this system'),
        subHeader('7.2 Additional Facilities in Laboratories (20) — Table No. 7.2.1'),
        P('', 'needs the same laboratory/facilities data module as 7.1'),
        subHeader('7.4 Safety Measures in Laboratories (10) — Table No. 7.4.1'),
        P('', 'needs the same laboratory/facilities data module as 7.1'),
        subHeader('7.5 Project Laboratory/Research Laboratory/Centre of Excellence (20) — Table No. 7.5.1'),
        P('', 'needs the same laboratory/facilities data module as 7.1'),

        { text: 'Criterion 8: Continuous Improvement (80)', style: 'sectionHeader', margin: [0, 20, 0, 0] },
        subHeader('8.1 Actions Taken Based on CO/PO/PSO Attainment (40)', [0, 5, 0, 4]),
        P('', 'needs CO/PO attainment records (planned for the CO-PO Attainment module in a later phase)'),
        subHeader('8.2 Academic Audit and Actions Taken (15)'),
        P('', 'needs an academic-audit process/record type that does not yet exist in this system'),
        subHeader('8.3 Improvement in Faculty Qualification/Contribution (15) — Table No. 8.3.1'),
        grey('Current totals shown below (from records on file); the CAYm1/CAYm2/CAYm3 year-over-year breakdown needs historical/academic-year-cycle tracking not yet implemented.'),
        {
          table: {
            widths: ['*', 'auto'],
            body: [
              [{ text: 'Item', style: 'th' }, { text: 'Current total on record', style: 'th' }],
              ['No. of faculty members with Ph.D. degree', String(X)],
              ['No. of publications in peer reviewed journals', String(journalCount)],
              ['No. of publications in conferences', String(confCount)],
            ]
          }
        },
        subHeader('8.4 Improvement in Academic Performance (10) — Table No. 8.4.1'),
        P('', 'requires Academic Performance Index (API) data from the Student Management System'),
      ],
      styles: {
        header: { fontSize: 16, bold: true },
        sectionHeader: { fontSize: 14, bold: true, margin: [0, 10, 0, 0], color: '#1a237e' },
        subHeader: { fontSize: 11, bold: true },
        th: { bold: true, fontSize: 8, alignment: 'center' },
        td: { fontSize: 8, alignment: 'center' }
      },
      defaultStyle: { font: 'Roboto', fontSize: 9 }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${department}_NBA_Criteria5-8.pdf`);
    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (error) {
    console.error(error);
    res.status(500).send("Error generating NBA criteria 5-8 report");
  }
};

// ==================================================================
// 2. INDIVIDUAL FACULTY CV GENERATION (DETAILED & SHORT)
// ==================================================================

// Helper to fetch full faculty profile with all relationships
const getFacultyProfileForCv = async (req: AuthRequest) => {
  const facultyIdParam = req.query.facultyId as string | undefined;
  const userId = req.user?.userId;

  let profile: any = null;

  if (facultyIdParam) {
    profile = await prisma.facultyProfile.findFirst({
      where: {
        OR: [
          { id: facultyIdParam },
          { userId: facultyIdParam },
          { empId: facultyIdParam }
        ]
      },
      include: {
        user: true,
        qualifications: { orderBy: { yearOfPassing: 'desc' } },
        experiences: { orderBy: { startDate: 'desc' } },
        publications: { orderBy: [{ year: 'desc' }, { dateOfPublication: 'desc' }] },
        projects: { orderBy: { durationFrom: 'desc' } },
        patents: { orderBy: { fileDate: 'desc' } },
        events: { orderBy: { startDate: 'desc' } },
        thesis: { orderBy: { year: 'desc' } },
        memberships: true,
        awards: { orderBy: { year: 'desc' } },
        moocRecords: true,
        industryCollaborations: true,
        portfolioAssignments: { include: { portfolio: true } },
        courses: true
      }
    });
  }

  if (!profile && userId) {
    profile = await prisma.facultyProfile.findUnique({
      where: { userId },
      include: {
        user: true,
        qualifications: { orderBy: { yearOfPassing: 'desc' } },
        experiences: { orderBy: { startDate: 'desc' } },
        publications: { orderBy: [{ year: 'desc' }, { dateOfPublication: 'desc' }] },
        projects: { orderBy: { durationFrom: 'desc' } },
        patents: { orderBy: { fileDate: 'desc' } },
        events: { orderBy: { startDate: 'desc' } },
        thesis: { orderBy: { year: 'desc' } },
        memberships: true,
        awards: { orderBy: { year: 'desc' } },
        moocRecords: true,
        industryCollaborations: true,
        portfolioAssignments: { include: { portfolio: true } },
        courses: true
      }
    });
  }

  return profile;
};

// Helper to get faculty image object for pdfmake
const getFacultyImageObject = (photoUrl?: string | null, width = 85, height = 100) => {
  if (!photoUrl) return null;
  const cleanPath = photoUrl.replace(/\\/g, '/').replace(/^\//, '');
  const photoPath = path.join(process.cwd(), cleanPath);

  if (fs.existsSync(photoPath)) {
    try {
      return {
        image: photoPath,
        width,
        height,
        fit: [width, height],
        alignment: 'center'
      };
    } catch {
      return null;
    }
  }
  return null;
};

// ------------------------------------------------------------------
// 2A. DETAILED CURRICULUM VITAE (Comprehensive Academic CV)
// ------------------------------------------------------------------
export const generateDetailedCvReport = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getFacultyProfileForCv(req);
    if (!profile) return res.status(404).send("Faculty profile not found");

    const facultyFullName = `${profile.firstName} ${profile.middleName ? profile.middleName + ' ' : ''}${profile.lastName}`.trim();
    const userImage = getFacultyImageObject(profile.photoUrl, 90, 110);

    // Calculate metrics
    const totalGrants = profile.projects?.reduce((acc: number, p: any) => acc + (p.amount || 0), 0) || 0;
    const totalPubs = profile.publications?.length || 0;
    const totalPatents = profile.patents?.length || 0;
    const totalTheses = profile.thesis?.length || 0;
    const totalEvents = profile.events?.length || 0;
    const totalConsultancy = profile.industryCollaborations?.length || 0;

    const content: any[] = [];

    // --- Institutional Header ---
    content.push({
      stack: [
        { text: 'COEP TECHNOLOGICAL UNIVERSITY', style: 'docMainTitle', alignment: 'center' },
        { text: '(A Unitary Public University of Government of Maharashtra)', style: 'docSubTitle', alignment: 'center' },
        { text: 'Wellesley Road, Shivajinagar, Pune - 411005, Maharashtra, India', style: 'docSubTitleAddress', alignment: 'center' },
        { text: 'FACULTY CURRICULUM VITAE (DETAILED)', style: 'docBadgeHeader', alignment: 'center', margin: [0, 8, 0, 12] },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, lineColor: '#15306B' }], margin: [0, 0, 0, 14] }
      ]
    });

    // --- Faculty Profile Card (Photo + Personal Details) ---
    const profileDetailsColumn: any[] = [
      { text: facultyFullName, style: 'facultyNameTitle' },
      { text: `${profile.designation || 'Faculty Member'}, Department of ${profile.department || 'Engineering'}`, style: 'facultyDesignation' },
      {
        columns: [
          {
            width: '50%',
            stack: [
              { text: [{ text: 'Employee ID: ', bold: true }, profile.empId || 'N/A'], fontSize: 9, margin: [0, 2, 0, 2] },
              { text: [{ text: 'University Email: ', bold: true }, profile.universityEmail || profile.user?.email || 'N/A'], fontSize: 9, margin: [0, 2, 0, 2] },
              { text: [{ text: 'Alternate Email: ', bold: true }, profile.gmailAccount || 'N/A'], fontSize: 9, margin: [0, 2, 0, 2] },
              { text: [{ text: 'Contact No: ', bold: true }, profile.contactNo || 'N/A'], fontSize: 9, margin: [0, 2, 0, 2] },
              { text: [{ text: 'Intercom: ', bold: true }, profile.intercomNo || 'N/A'], fontSize: 9, margin: [0, 2, 0, 2] }
            ]
          },
          {
            width: '50%',
            stack: [
              { text: [{ text: 'Area of Specialization: ', bold: true }, profile.areaOfSpecialization || 'N/A'], fontSize: 9, margin: [0, 2, 0, 2] },
              { text: [{ text: 'Highest Qualification: ', bold: true }, `${profile.highestQualification || 'N/A'} ${profile.highestQualYear ? `(${profile.highestQualYear})` : ''}`], fontSize: 9, margin: [0, 2, 0, 2] },
              { text: [{ text: 'Date of Joining: ', bold: true }, formatDate(profile.dateOfJoining)], fontSize: 9, margin: [0, 2, 0, 2] },
              { text: [{ text: 'Association: ', bold: true }, `${profile.natureOfAssociation || 'Regular'} (${profile.status || 'Active'})`], fontSize: 9, margin: [0, 2, 0, 2] },
              { text: [{ text: 'APAAR / AICTE ID: ', bold: true }, profile.apaarId || profile.aicteId || 'N/A'], fontSize: 9, margin: [0, 2, 0, 2] }
            ]
          }
        ],
        margin: [0, 4, 0, 0]
      }
    ];

    if (userImage) {
      content.push({
        columns: [
          { width: 95, stack: [userImage] },
          { width: '*', stack: profileDetailsColumn, margin: [12, 0, 0, 0] }
        ],
        margin: [0, 0, 0, 14]
      });
    } else {
      content.push({ stack: profileDetailsColumn, margin: [0, 0, 0, 14] });
    }

    // --- Key Academic Highlights Summary Box ---
    content.push({
      table: {
        widths: ['*', '*', '*', '*', '*', '*'],
        body: [
          [
            { text: 'Publications', style: 'metricHeader', alignment: 'center' },
            { text: 'R&D Grants', style: 'metricHeader', alignment: 'center' },
            { text: 'Patents', style: 'metricHeader', alignment: 'center' },
            { text: 'Theses Guided', style: 'metricHeader', alignment: 'center' },
            { text: 'FDPs / STTPs', style: 'metricHeader', alignment: 'center' },
            { text: 'Consultancies', style: 'metricHeader', alignment: 'center' }
          ],
          [
            { text: String(totalPubs), style: 'metricValue', alignment: 'center' },
            { text: totalGrants > 0 ? `₹ ${totalGrants.toFixed(2)} L` : '0', style: 'metricValue', alignment: 'center' },
            { text: String(totalPatents), style: 'metricValue', alignment: 'center' },
            { text: String(totalTheses), style: 'metricValue', alignment: 'center' },
            { text: String(totalEvents), style: 'metricValue', alignment: 'center' },
            { text: String(totalConsultancy), style: 'metricValue', alignment: 'center' }
          ]
        ]
      },
      layout: {
        fillColor: (rowIndex: number) => (rowIndex === 0 ? '#E8EEF8' : '#FAFBFD'),
        hLineColor: () => '#CBD5E1',
        vLineColor: () => '#CBD5E1'
      },
      margin: [0, 0, 0, 16]
    });

    // --- Section 1: Educational Qualifications ---
    content.push({ text: '1. Educational Qualifications', style: 'sectionHeading' });
    if (profile.qualifications && profile.qualifications.length > 0) {
      const qualRows = profile.qualifications.map((q: any) => [
        { text: q.degree || '-', style: 'tableBodyCellBold' },
        { text: q.specialization || '-', style: 'tableBodyCell' },
        { text: q.university || '-', style: 'tableBodyCell' },
        { text: String(q.yearOfPassing || '-'), style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['22%', '30%', '36%', '12%'],
          body: [
            [
              { text: 'Degree', style: 'tableHeaderCell' },
              { text: 'Specialization / Field', style: 'tableHeaderCell' },
              { text: 'University / Institute', style: 'tableHeaderCell' },
              { text: 'Year', style: 'tableHeaderCellCenter' }
            ],
            ...qualRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    } else {
      content.push({ text: 'No formal qualification records registered.', style: 'emptyNotice', margin: [0, 0, 0, 16] });
    }

    // --- Section 2: Academic & Professional Experience ---
    content.push({ text: '2. Professional & Academic Experience', style: 'sectionHeading' });
    if (profile.experiences && profile.experiences.length > 0) {
      const expRows = profile.experiences.map((e: any) => [
        { text: e.organization || '-', style: 'tableBodyCellBold' },
        { text: e.designation || '-', style: 'tableBodyCell' },
        { text: e.type || 'Academic', style: 'tableBodyCellCenter' },
        { text: `${formatDate(e.startDate)} - ${e.endDate ? formatDate(e.endDate) : 'Present'}`, style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['34%', '28%', '16%', '22%'],
          body: [
            [
              { text: 'Organization / Institution', style: 'tableHeaderCell' },
              { text: 'Designation', style: 'tableHeaderCell' },
              { text: 'Type', style: 'tableHeaderCellCenter' },
              { text: 'Period', style: 'tableHeaderCellCenter' }
            ],
            ...expRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    } else {
      content.push({ text: 'No external experience records registered.', style: 'emptyNotice', margin: [0, 0, 0, 16] });
    }

    // --- Section 3: Publications ---
    content.push({ text: `3. Research Publications & Scholarly Output (${totalPubs})`, style: 'sectionHeading' });
    if (profile.publications && profile.publications.length > 0) {
      const pubRows = profile.publications.map((p: any, idx: number) => {
        const details = [
          { text: `${idx + 1}. `, bold: true },
          { text: `${p.title}. `, bold: true, color: '#15306B' },
          { text: `${p.publicationName || 'Journal/Conference'}` },
          p.volume ? `, Vol. ${p.volume}` : '',
          p.issue ? `, Issue ${p.issue}` : '',
          p.pages ? `, pp. ${p.pages}` : '',
          p.year ? ` (${p.year})` : '',
          p.doi ? `. DOI: ${p.doi}` : '',
          p.indexing ? ` [${p.indexing}${p.quartile ? ` - ${p.quartile}` : ''}]` : ''
        ];
        return [
          { text: details, style: 'citationText' },
          { text: p.publicationType || 'Journal', style: 'tableBodyCellCenter' },
          { text: p.academicYear || (p.year ? String(p.year) : '-'), style: 'tableBodyCellCenter' }
        ];
      });

      content.push({
        table: {
          headerRows: 1,
          widths: ['74%', '14%', '12%'],
          body: [
            [
              { text: 'Publication Details & Citations', style: 'tableHeaderCell' },
              { text: 'Type', style: 'tableHeaderCellCenter' },
              { text: 'Year', style: 'tableHeaderCellCenter' }
            ],
            ...pubRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    } else {
      content.push({ text: 'No publication records added yet.', style: 'emptyNotice', margin: [0, 0, 0, 16] });
    }

    // --- Section 4: Patents & Intellectual Property ---
    content.push({ text: `4. Patents & Intellectual Property (${totalPatents})`, style: 'sectionHeading' });
    if (profile.patents && profile.patents.length > 0) {
      const patentRows = profile.patents.map((pt: any) => [
        { text: pt.patentTitle || '-', style: 'tableBodyCellBold' },
        { text: pt.patentType || 'Patent', style: 'tableBodyCell' },
        { text: pt.applicationNo || pt.patentNo || '-', style: 'tableBodyCell' },
        { text: pt.currentStatus || 'Filed', style: 'tableBodyCellCenter' },
        { text: formatDate(pt.fileDate || pt.publishedDate || pt.grantedDate), style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['38%', '16%', '18%', '14%', '14%'],
          body: [
            [
              { text: 'Patent Title', style: 'tableHeaderCell' },
              { text: 'Category', style: 'tableHeaderCell' },
              { text: 'App / Patent No.', style: 'tableHeaderCell' },
              { text: 'Status', style: 'tableHeaderCellCenter' },
              { text: 'Date', style: 'tableHeaderCellCenter' }
            ],
            ...patentRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    } else {
      content.push({ text: 'No patent records added yet.', style: 'emptyNotice', margin: [0, 0, 0, 16] });
    }

    // --- Section 5: Sponsored Research & Consultancy Projects ---
    content.push({ text: `5. Sponsored Research & Consultancy Projects (${profile.projects?.length || 0})`, style: 'sectionHeading' });
    if (profile.projects && profile.projects.length > 0) {
      const projRows = profile.projects.map((pr: any) => [
        { text: pr.projectTitle || '-', style: 'tableBodyCellBold' },
        { text: pr.fundingAgency || '-', style: 'tableBodyCell' },
        { text: pr.role || 'PI', style: 'tableBodyCellCenter' },
        { text: pr.amount ? `₹ ${Number(pr.amount).toLocaleString('en-IN')}` : '-', style: 'tableBodyCellCenter' },
        { text: pr.status || 'Completed', style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['38%', '24%', '10%', '16%', '12%'],
          body: [
            [
              { text: 'Project Title', style: 'tableHeaderCell' },
              { text: 'Funding Agency', style: 'tableHeaderCell' },
              { text: 'Role', style: 'tableHeaderCellCenter' },
              { text: 'Amount', style: 'tableHeaderCellCenter' },
              { text: 'Status', style: 'tableHeaderCellCenter' }
            ],
            ...projRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    } else {
      content.push({ text: 'No sponsored research or grant projects registered.', style: 'emptyNotice', margin: [0, 0, 0, 16] });
    }

    // --- Section 6: Postgraduate & Doctoral Research Supervision ---
    content.push({ text: `6. Thesis & Research Supervision (${totalTheses})`, style: 'sectionHeading' });
    if (profile.thesis && profile.thesis.length > 0) {
      const thesisRows = profile.thesis.map((th: any) => [
        { text: th.studentName || '-', style: 'tableBodyCellBold' },
        { text: th.program || 'M.Tech', style: 'tableBodyCellCenter' },
        { text: th.status || 'Completed', style: 'tableBodyCellCenter' },
        { text: String(th.year || '-'), style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['46%', '22%', '18%', '14%'],
          body: [
            [
              { text: 'Scholar / Student Name', style: 'tableHeaderCell' },
              { text: 'Program / Degree', style: 'tableHeaderCellCenter' },
              { text: 'Status', style: 'tableHeaderCellCenter' },
              { text: 'Year', style: 'tableHeaderCellCenter' }
            ],
            ...thesisRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    } else {
      content.push({ text: 'No thesis guidance records registered.', style: 'emptyNotice', margin: [0, 0, 0, 16] });
    }

    // --- Section 7: FDPs, Workshops, Seminars & Training ---
    content.push({ text: `7. Faculty Development Programs, Workshops & STTPs (${totalEvents})`, style: 'sectionHeading' });
    if (profile.events && profile.events.length > 0) {
      const eventRows = profile.events.map((ev: any) => [
        { text: ev.name || '-', style: 'tableBodyCellBold' },
        { text: ev.role || 'Participant', style: 'tableBodyCellCenter' },
        { text: ev.organizer || '-', style: 'tableBodyCell' },
        { text: `${formatDate(ev.startDate)} (${ev.durationDays || 1} days)`, style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['40%', '18%', '24%', '18%'],
          body: [
            [
              { text: 'Program Title', style: 'tableHeaderCell' },
              { text: 'Role', style: 'tableHeaderCellCenter' },
              { text: 'Organizer / Venue', style: 'tableHeaderCell' },
              { text: 'Duration & Date', style: 'tableHeaderCellCenter' }
            ],
            ...eventRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    } else {
      content.push({ text: 'No FDP/training event records added yet.', style: 'emptyNotice', margin: [0, 0, 0, 16] });
    }

    // --- Section 8: MOOCs & Online Courses Developed / Certified ---
    if (profile.moocRecords && profile.moocRecords.length > 0) {
      content.push({ text: `8. MOOCs & Digital Courseware (${profile.moocRecords.length})`, style: 'sectionHeading' });
      const moocRows = profile.moocRecords.map((m: any) => [
        { text: m.courseName || '-', style: 'tableBodyCellBold' },
        { text: m.type || 'Certified', style: 'tableBodyCellCenter' },
        { text: m.platform || m.offeredBy || 'NPTEL/SWAYAM', style: 'tableBodyCell' },
        { text: m.gradeObtained || 'Completed', style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['44%', '18%', '22%', '16%'],
          body: [
            [
              { text: 'Course Name', style: 'tableHeaderCell' },
              { text: 'Type', style: 'tableHeaderCellCenter' },
              { text: 'Platform / Certifying Agency', style: 'tableHeaderCell' },
              { text: 'Grade / Result', style: 'tableHeaderCellCenter' }
            ],
            ...moocRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    }

    // --- Section 9: Industry Collaborations ---
    if (profile.industryCollaborations && profile.industryCollaborations.length > 0) {
      content.push({ text: `9. Industry Collaborations & Consultancy (${profile.industryCollaborations.length})`, style: 'sectionHeading' });
      const indRows = profile.industryCollaborations.map((ind: any) => [
        { text: ind.title || '-', style: 'tableBodyCellBold' },
        { text: ind.companyName || '-', style: 'tableBodyCell' },
        { text: ind.duration || '-', style: 'tableBodyCellCenter' },
        { text: ind.outcomes || '-', style: 'tableBodyCell' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['34%', '28%', '16%', '22%'],
          body: [
            [
              { text: 'Collaboration / Title', style: 'tableHeaderCell' },
              { text: 'Industry Partner', style: 'tableHeaderCell' },
              { text: 'Duration', style: 'tableHeaderCellCenter' },
              { text: 'Key Outcomes', style: 'tableHeaderCell' }
            ],
            ...indRows
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16]
      });
    }

    // --- Section 10: Professional Memberships & Honors ---
    const hasMemberships = profile.memberships && profile.memberships.length > 0;
    const hasAwards = profile.awards && profile.awards.length > 0;

    if (hasMemberships || hasAwards) {
      content.push({ text: '10. Professional Memberships & Honors', style: 'sectionHeading' });

      if (hasMemberships) {
        content.push({ text: 'Professional Memberships:', style: 'subSectionHeading' });
        const memRows = profile.memberships.map((m: any) => [
          { text: m.societyName || '-', style: 'tableBodyCellBold' },
          { text: m.grade || 'Member', style: 'tableBodyCellCenter' },
          { text: m.type || 'National', style: 'tableBodyCellCenter' },
          { text: m.membershipId || '-', style: 'tableBodyCellCenter' }
        ]);
        content.push({
          table: {
            headerRows: 1,
            widths: ['40%', '22%', '18%', '20%'],
            body: [
              [
                { text: 'Society / Professional Body', style: 'tableHeaderCell' },
                { text: 'Grade / Status', style: 'tableHeaderCellCenter' },
                { text: 'Scope', style: 'tableHeaderCellCenter' },
                { text: 'Membership ID', style: 'tableHeaderCellCenter' }
              ],
              ...memRows
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 0, 0, 12]
        });
      }

      if (hasAwards) {
        content.push({ text: 'Awards & Recognitions:', style: 'subSectionHeading' });
        const awardRows = profile.awards.map((a: any) => [
          { text: a.title || '-', style: 'tableBodyCellBold' },
          { text: a.agency || '-', style: 'tableBodyCell' },
          { text: String(a.year || '-'), style: 'tableBodyCellCenter' },
          { text: a.description || '-', style: 'tableBodyCell' }
        ]);
        content.push({
          table: {
            headerRows: 1,
            widths: ['34%', '28%', '12%', '26%'],
            body: [
              [
                { text: 'Award / Honor Title', style: 'tableHeaderCell' },
                { text: 'Awarding Agency', style: 'tableHeaderCell' },
                { text: 'Year', style: 'tableHeaderCellCenter' },
                { text: 'Description', style: 'tableHeaderCell' }
              ],
              ...awardRows
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 0, 0, 16]
        });
      }
    }

    const docDefinition: any = {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: [36, 45, 36, 40],
      header: function (currentPage: number) {
        if (currentPage === 1) return null;
        return {
          columns: [
            { text: `${facultyFullName} — Detailed Curriculum Vitae`, fontSize: 8, color: '#64748B', margin: [36, 16, 0, 0] },
            { text: 'COEP Technological University', alignment: 'right', fontSize: 8, color: '#64748B', margin: [0, 16, 36, 0] }
          ]
        };
      },
      footer: function (currentPage: number, pageCount: number) {
        return {
          columns: [
            { text: `Generated via FIMS • ${new Date().toLocaleDateString('en-GB')}`, fontSize: 8, color: '#94A3B8', margin: [36, 0, 0, 14] },
            { text: `Page ${currentPage} of ${pageCount}`, alignment: 'right', fontSize: 8, color: '#94A3B8', margin: [0, 0, 36, 14] }
          ]
        };
      },
      content,
      styles: {
        docMainTitle: { fontSize: 13, bold: true, color: '#15306B', letterSpacing: 0.5 },
        docSubTitle: { fontSize: 8.5, color: '#475569', margin: [0, 1, 0, 1] },
        docSubTitleAddress: { fontSize: 8, color: '#64748B', margin: [0, 1, 0, 4] },
        docBadgeHeader: { fontSize: 10, bold: true, color: '#15306B', characterSpacing: 0.5 },
        facultyNameTitle: { fontSize: 15, bold: true, color: '#15306B' },
        facultyDesignation: { fontSize: 10, italics: true, color: '#334155', margin: [0, 2, 0, 6] },
        metricHeader: { fontSize: 8, bold: true, color: '#334155' },
        metricValue: { fontSize: 11, bold: true, color: '#15306B', margin: [0, 2, 0, 2] },
        sectionHeading: { fontSize: 11, bold: true, color: '#15306B', margin: [0, 10, 0, 5] },
        subSectionHeading: { fontSize: 9.5, bold: true, color: '#334155', margin: [0, 4, 0, 4] },
        tableHeaderCell: { fontSize: 8.5, bold: true, color: '#1E293B', fillColor: '#F1F5F9' },
        tableHeaderCellCenter: { fontSize: 8.5, bold: true, color: '#1E293B', fillColor: '#F1F5F9', alignment: 'center' },
        tableBodyCell: { fontSize: 8.5, color: '#334155' },
        tableBodyCellBold: { fontSize: 8.5, bold: true, color: '#1E293B' },
        tableBodyCellCenter: { fontSize: 8.5, color: '#334155', alignment: 'center' },
        citationText: { fontSize: 8.5, color: '#1E293B', leadingIndent: 0 },
        emptyNotice: { fontSize: 8.5, italics: true, color: '#94A3B8' }
      },
      defaultStyle: { font: 'Roboto' }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    const sanitizedFilename = `${facultyFullName.replace(/[^a-zA-Z0-9_-]/g, '_')}_Detailed_CV.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${sanitizedFilename}"`);
    pdfDoc.pipe(res);
    pdfDoc.end();

  } catch (error) {
    console.error("Detailed CV Generation Error:", error);
    res.status(500).send("Error generating detailed CV");
  }
};

// ------------------------------------------------------------------
// 2B. SHORT CURRICULUM VITAE (Executive Summary / 2-Page Resume)
// ------------------------------------------------------------------
export const generateShortCvReport = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getFacultyProfileForCv(req);
    if (!profile) return res.status(404).send("Faculty profile not found");

    const facultyFullName = `${profile.firstName} ${profile.middleName ? profile.middleName + ' ' : ''}${profile.lastName}`.trim();
    const userImage = getFacultyImageObject(profile.photoUrl, 75, 90);

    const totalGrants = profile.projects?.reduce((acc: number, p: any) => acc + (p.amount || 0), 0) || 0;
    const totalPubs = profile.publications?.length || 0;
    const totalPatents = profile.patents?.length || 0;
    const totalTheses = profile.thesis?.length || 0;

    // Calculate experience in years
    const diff = profile.dateOfJoining ? Date.now() - new Date(profile.dateOfJoining).getTime() : 0;
    const expYears = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)));

    const content: any[] = [];

    // --- Header ---
    content.push({
      stack: [
        { text: 'COEP TECHNOLOGICAL UNIVERSITY, PUNE', style: 'shortDocTitle', alignment: 'center' },
        { text: 'FACULTY EXECUTIVE RESUME / SHORT CV', style: 'shortDocSubtitle', alignment: 'center' },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.2, lineColor: '#15306B' }], margin: [0, 4, 0, 10] }
      ]
    });

    // --- Bio Header Columns ---
    const bioDetails: any[] = [
      { text: facultyFullName, style: 'shortFacultyName' },
      { text: `${profile.designation || 'Faculty Member'} • Dept. of ${profile.department || 'Mechanical Engineering'}`, style: 'shortDesignation' },
      {
        columns: [
          {
            width: '55%',
            stack: [
              { text: [{ text: 'Email: ', bold: true }, profile.universityEmail || profile.user?.email || 'N/A'], fontSize: 8.5 },
              { text: [{ text: 'Contact: ', bold: true }, profile.contactNo || 'N/A'], fontSize: 8.5 },
              { text: [{ text: 'Emp ID: ', bold: true }, profile.empId || 'N/A'], fontSize: 8.5 }
            ]
          },
          {
            width: '45%',
            stack: [
              { text: [{ text: 'Specialization: ', bold: true }, profile.areaOfSpecialization || 'N/A'], fontSize: 8.5 },
              { text: [{ text: 'Experience: ', bold: true }, `${expYears} Years at COEP`], fontSize: 8.5 },
              { text: [{ text: 'Highest Degree: ', bold: true }, profile.highestQualification || 'N/A'], fontSize: 8.5 }
            ]
          }
        ],
        margin: [0, 4, 0, 0]
      }
    ];

    if (userImage) {
      content.push({
        columns: [
          { width: 80, stack: [userImage] },
          { width: '*', stack: bioDetails, margin: [10, 0, 0, 0] }
        ],
        margin: [0, 0, 0, 10]
      });
    } else {
      content.push({ stack: bioDetails, margin: [0, 0, 0, 10] });
    }

    // --- Key Metrics Snapshot Grid ---
    content.push({
      table: {
        widths: ['*', '*', '*', '*', '*'],
        body: [
          [
            { text: 'Teaching Experience', style: 'shortMetricHeader', alignment: 'center' },
            { text: 'Total Publications', style: 'shortMetricHeader', alignment: 'center' },
            { text: 'Research Grants', style: 'shortMetricHeader', alignment: 'center' },
            { text: 'Patents', style: 'shortMetricHeader', alignment: 'center' },
            { text: 'Theses Guided', style: 'shortMetricHeader', alignment: 'center' }
          ],
          [
            { text: `${expYears}+ Yrs`, style: 'shortMetricValue', alignment: 'center' },
            { text: String(totalPubs), style: 'shortMetricValue', alignment: 'center' },
            { text: totalGrants > 0 ? `₹ ${totalGrants.toFixed(2)} L` : '0', style: 'shortMetricValue', alignment: 'center' },
            { text: String(totalPatents), style: 'shortMetricValue', alignment: 'center' },
            { text: String(totalTheses), style: 'shortMetricValue', alignment: 'center' }
          ]
        ]
      },
      layout: {
        fillColor: (rowIndex: number) => (rowIndex === 0 ? '#E2E8F0' : '#F8FAFC'),
        hLineColor: () => '#CBD5E1',
        vLineColor: () => '#CBD5E1'
      },
      margin: [0, 0, 0, 10]
    });

    // --- Educational Background ---
    content.push({ text: 'Educational Background', style: 'shortSectionHeader' });
    if (profile.qualifications && profile.qualifications.length > 0) {
      const topQuals = profile.qualifications.slice(0, 3).map((q: any) => [
        { text: q.degree || '-', style: 'tableBodyCellBold' },
        { text: q.specialization || '-', style: 'tableBodyCell' },
        { text: q.university || '-', style: 'tableBodyCell' },
        { text: String(q.yearOfPassing || '-'), style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['22%', '32%', '34%', '12%'],
          body: [
            [
              { text: 'Degree', style: 'tableHeaderCell' },
              { text: 'Field / Specialization', style: 'tableHeaderCell' },
              { text: 'University / Institute', style: 'tableHeaderCell' },
              { text: 'Year', style: 'tableHeaderCellCenter' }
            ],
            ...topQuals
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 10]
      });
    } else {
      content.push({ text: 'No qualification records.', style: 'emptyNotice', margin: [0, 0, 0, 8] });
    }

    // --- Academic & Industrial Appointments ---
    content.push({ text: 'Academic & Industry Appointments', style: 'shortSectionHeader' });
    const currentRole = [{
      text: `• Present: ${profile.designation || 'Faculty Member'}, Department of ${profile.department || 'Mechanical Engineering'}, COEP Technological University (${formatDate(profile.dateOfJoining)} - Present)`,
      style: 'shortBullet'
    }];
    const pastRoles = (profile.experiences || []).slice(0, 3).map((e: any) => ({
      text: `• ${e.designation} at ${e.organization} (${formatDate(e.startDate)} - ${e.endDate ? formatDate(e.endDate) : 'Present'}) [${e.type}]`,
      style: 'shortBullet'
    }));
    content.push({ stack: [...currentRole, ...pastRoles], margin: [0, 0, 0, 10] });

    // --- Selected Key Publications (Top 5 Recent) ---
    content.push({ text: `Key Publications (Selected ${Math.min(5, totalPubs)} of ${totalPubs})`, style: 'shortSectionHeader' });
    if (profile.publications && profile.publications.length > 0) {
      const selectedPubs = profile.publications.slice(0, 5).map((p: any, i: number) => ({
        text: [
          { text: `[${i + 1}] `, bold: true },
          { text: `${p.title}. `, bold: true, color: '#15306B' },
          { text: `${p.publicationName || 'Journal'}${p.year ? ` (${p.year})` : ''}` },
          p.indexing ? ` • ${p.indexing}${p.quartile ? ` (${p.quartile})` : ''}` : '',
          p.doi ? ` • DOI: ${p.doi}` : ''
        ],
        fontSize: 8,
        margin: [0, 1, 0, 2]
      }));
      content.push({ stack: selectedPubs, margin: [0, 0, 0, 10] });
    } else {
      content.push({ text: 'No publications registered.', style: 'emptyNotice', margin: [0, 0, 0, 8] });
    }

    // --- Funded Research & Major Consultancy Grants ---
    if (profile.projects && profile.projects.length > 0) {
      content.push({ text: `Major Sponsored Research & Grants (${profile.projects.length})`, style: 'shortSectionHeader' });
      const topProjects = profile.projects.slice(0, 4).map((pr: any) => [
        { text: pr.projectTitle || '-', style: 'tableBodyCellBold' },
        { text: pr.fundingAgency || '-', style: 'tableBodyCell' },
        { text: pr.role || 'PI', style: 'tableBodyCellCenter' },
        { text: pr.amount ? `₹ ${Number(pr.amount).toLocaleString('en-IN')}` : '-', style: 'tableBodyCellCenter' },
        { text: pr.status || 'Completed', style: 'tableBodyCellCenter' }
      ]);
      content.push({
        table: {
          headerRows: 1,
          widths: ['40%', '24%', '10%', '14%', '12%'],
          body: [
            [
              { text: 'Project Title', style: 'tableHeaderCell' },
              { text: 'Funding Agency', style: 'tableHeaderCell' },
              { text: 'Role', style: 'tableHeaderCellCenter' },
              { text: 'Grant', style: 'tableHeaderCellCenter' },
              { text: 'Status', style: 'tableHeaderCellCenter' }
            ],
            ...topProjects
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 10]
      });
    }

    // --- Patents & Key Innovations ---
    if (profile.patents && profile.patents.length > 0) {
      content.push({ text: `Patents & Innovations (${profile.patents.length})`, style: 'shortSectionHeader' });
      const topPatents = profile.patents.slice(0, 3).map((pt: any) => ({
        text: `• ${pt.patentTitle} (${pt.patentType || 'Patent'}) - Status: ${pt.currentStatus || 'Filed'}, App No: ${pt.applicationNo || 'N/A'}`,
        fontSize: 8,
        margin: [0, 1, 0, 2]
      }));
      content.push({ stack: topPatents, margin: [0, 0, 0, 10] });
    }

    // --- Professional Memberships & Honors ---
    const topMemberships = (profile.memberships || []).slice(0, 3).map((m: any) => `${m.societyName} (${m.grade || 'Member'})`).join(' • ');
    const topAwards = (profile.awards || []).slice(0, 3).map((a: any) => `${a.title} (${a.agency || 'Award'}, ${a.year || ''})`).join(' • ');

    if (topMemberships || topAwards) {
      content.push({ text: 'Memberships & Recognitions', style: 'shortSectionHeader' });
      const items: any[] = [];
      if (topMemberships) items.push({ text: [{ text: 'Professional Bodies: ', bold: true }, topMemberships], fontSize: 8, margin: [0, 1, 0, 2] });
      if (topAwards) items.push({ text: [{ text: 'Honors & Awards: ', bold: true }, topAwards], fontSize: 8, margin: [0, 1, 0, 2] });
      content.push({ stack: items, margin: [0, 0, 0, 10] });
    }

    const docDefinition: any = {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: [36, 36, 36, 36],
      header: function (currentPage: number) {
        if (currentPage === 1) return null;
        return {
          columns: [
            { text: `${facultyFullName} — Executive Resume`, fontSize: 8, color: '#64748B', margin: [36, 14, 0, 0] },
            { text: 'COEP Technological University', alignment: 'right', fontSize: 8, color: '#64748B', margin: [0, 14, 36, 0] }
          ]
        };
      },
      footer: function (currentPage: number, pageCount: number) {
        return {
          columns: [
            { text: `FIMS Executive Resume • ${new Date().toLocaleDateString('en-GB')}`, fontSize: 7.5, color: '#94A3B8', margin: [36, 0, 0, 12] },
            { text: `Page ${currentPage} of ${pageCount}`, alignment: 'right', fontSize: 7.5, color: '#94A3B8', margin: [0, 0, 36, 12] }
          ]
        };
      },
      content,
      styles: {
        shortDocTitle: { fontSize: 11, bold: true, color: '#15306B' },
        shortDocSubtitle: { fontSize: 8.5, bold: true, color: '#475569', margin: [0, 1, 0, 2] },
        shortFacultyName: { fontSize: 13, bold: true, color: '#15306B' },
        shortDesignation: { fontSize: 9, italics: true, color: '#334155', margin: [0, 1, 0, 4] },
        shortMetricHeader: { fontSize: 7.5, bold: true, color: '#334155' },
        shortMetricValue: { fontSize: 9.5, bold: true, color: '#15306B', margin: [0, 1, 0, 1] },
        shortSectionHeader: { fontSize: 9.5, bold: true, color: '#15306B', margin: [0, 6, 0, 3] },
        shortBullet: { fontSize: 8, color: '#1E293B', margin: [0, 1, 0, 2] },
        tableHeaderCell: { fontSize: 8, bold: true, color: '#1E293B', fillColor: '#F1F5F9' },
        tableHeaderCellCenter: { fontSize: 8, bold: true, color: '#1E293B', fillColor: '#F1F5F9', alignment: 'center' },
        tableBodyCell: { fontSize: 8, color: '#334155' },
        tableBodyCellBold: { fontSize: 8, bold: true, color: '#1E293B' },
        tableBodyCellCenter: { fontSize: 8, color: '#334155', alignment: 'center' },
        emptyNotice: { fontSize: 8, italics: true, color: '#94A3B8' }
      },
      defaultStyle: { font: 'Roboto' }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    const sanitizedFilename = `${facultyFullName.replace(/[^a-zA-Z0-9_-]/g, '_')}_Short_CV.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${sanitizedFilename}"`);
    pdfDoc.pipe(res);
    pdfDoc.end();

  } catch (error) {
    console.error("Short CV Generation Error:", error);
    res.status(500).send("Error generating short CV");
  }
};

// Backwards-compatible router handler
export const generateProfileReport = async (req: AuthRequest, res: Response) => {
  if (req.query.type === 'short') {
    return generateShortCvReport(req, res);
  }
  return generateDetailedCvReport(req, res);
};

// ==================================================================
// 3. DEPARTMENT SUMMARY JSON (FOR SUPERADMIN DASHBOARD)
// ==================================================================
export const getDepartmentSummary = async (req: AuthRequest, res: Response) => {
  try {
    const { department } = req.query;
    const selectedDept = department ? String(department) : 'All Departments';

    const ALL_DEPARTMENTS = [
      "Mechanical Engineering",
      "Computer Engineering",
      "Civil Engineering",
      "Electrical Engineering",
      "Electronics and Telecommunication",
      "Instrumentation and Control",
      "Information Technology",
      "Metallurgy and Materials Science",
      "Production Engineering and Industrial Management",
      "Planning Engineering",
      "Physics",
      "Chemistry",
      "Mathematics"
    ];

    const isNonTeaching = (p: any) => {
      const d = (p.designation || '').toLowerCase();
      return (
        d.includes('non-teaching') ||
        d.includes('non teaching') ||
        d.includes('lab assistant') ||
        d.includes('laboratory assistant') ||
        d.includes('technical') ||
        d.includes('system admin') ||
        d.includes('librar') ||
        d.includes('infra') ||
        d.includes('storekeeper') ||
        d.includes('store keeper') ||
        d.includes('clerk') ||
        d.includes('cleark') ||
        d.includes('attendant') ||
        d.includes('peon') ||
        d.includes('helper') ||
        (!d.includes('professor') && ['Administration', 'Library Services', 'Estate Office'].includes(p.department))
      );
    };

    // Resolve active CAY from Central Academic Year Management (fallback to date-based CAY)
    let activeCay = getCurrentAcademicYear();
    try {
      const activeYearRec = await prisma.academicYear.findFirst({
        where: { isActive: true },
        select: { year: true }
      });
      if (activeYearRec?.year) activeCay = activeYearRec.year;
    } catch { }

    const cayMatch = String(activeCay || '').match(/(\d{4})/);
    const cayStartYear = cayMatch ? parseInt(cayMatch[1], 10) : new Date().getFullYear();
    const cayYearStart = new Date(`${cayStartYear}-06-01`);
    const cayYearEnd = new Date(`${cayStartYear + 1}-05-31`);

    // 1. Fetch CAY-scoped faculty, students, labs, programs, and HOD authorities in parallel
    const [rawProfiles, rawStudents, rawLabs, allPrograms, allHodAuthorities] = await Promise.all([
      prisma.facultyProfile.findMany({
        where: {
          AND: [
            { dateOfJoining: { lte: cayYearEnd } },
            {
              OR: [
                { dateOfLeaving: null },
                { dateOfLeaving: { gte: cayYearStart } }
              ]
            }
          ]
        },
        include: {
          qualifications: true,
          user: { select: { email: true } },
          _count: {
            select: {
              publications: true,
              projects: true,
              patents: true,
              events: true,
              awards: true
            }
          }
        },
        orderBy: [{ isHOD: 'desc' }, { firstName: 'asc' }]
      }),
      prisma.studentProfile.findMany({
        where: {
          status: { notIn: ['Dropped', 'Terminated', 'Migrated', 'Graduated'] }
        },
        select: {
          id: true,
          prn: true,
          department: true,
          program: true,
          admissionYear: true,
          admissionType: true,
          currentYear: true,
          status: true
        }
      }),
      prisma.laboratory.findMany({
        select: {
          id: true,
          name: true,
          department: true,
          academicYear: true,
          link: true,
          _count: { select: { equipment: true } }
        },
        orderBy: { name: 'asc' }
      }),
      prisma.departmentProgram.findMany({
        where: { status: 'Active' },
        orderBy: [{ level: 'asc' }, { name: 'asc' }]
      }),
      prisma.institutionalAuthority.findMany({
        where: { roleKey: 'HOD', status: 'Active' },
        include: {
          faculty: {
            select: { id: true, firstName: true, middleName: true, lastName: true, designation: true, photoUrl: true, department: true }
          }
        }
      })
    ]);

    // Deduplicate faculty profiles identically to Faculty Directory (preferring real institutional email/empId)
    const isGeneratedEmail = (email?: string) => {
      const e = String(email || '').trim().toLowerCase();
      return !e || /^emp-\d+/i.test(e) || e.endsWith('@fims.local');
    };
    const isGeneratedEmpId = (empId?: string) => {
      const id = String(empId || '').trim();
      return !id || /^EMP-\d+/i.test(id);
    };
    const scoreProfile = (p: any) => {
      let score = 0;
      if (!isGeneratedEmail(p.user?.email)) score += 10;
      if (!isGeneratedEmpId(p.empId)) score += 5;
      if (p.photoUrl) score += 3;
      if (p.isHOD) score += 2;
      if (p._count) {
        score += Object.values(p._count).reduce((sum: number, v: any) => sum + (Number(v) || 0), 0);
      }
      return score;
    };

    const allProfiles: any[] = [];
    const byNameDept = new Map<string, number[]>();
    const byEmail = new Map<string, number>();
    const byEmpId = new Map<string, number>();

    for (const prof of rawProfiles) {
      if (!prof) continue;
      const normName = `${prof.firstName || ''} ${prof.lastName || ''}`.trim().toLowerCase().replace(/\s+/g, ' ');
      const normDept = String(prof.department || '').trim().toLowerCase();
      const normEmail = String(prof.user?.email || '').trim().toLowerCase();
      const normEmpId = String(prof.empId || '').trim().toUpperCase();

      let dupIdx: number | undefined;
      if (normEmail && byEmail.has(normEmail)) {
        dupIdx = byEmail.get(normEmail);
      } else if (normEmpId && !isGeneratedEmpId(normEmpId) && byEmpId.has(normEmpId)) {
        dupIdx = byEmpId.get(normEmpId);
      } else if (normName) {
        const nameDeptKey = `${normName}::${normDept}`;
        const candidates = byNameDept.get(nameDeptKey) || [];
        for (const idx of candidates) {
          const existing = allProfiles[idx];
          const bothRealDistinctEmails =
            !isGeneratedEmail(existing.user?.email) &&
            !isGeneratedEmail(prof.user?.email) &&
            String(existing.user?.email || '').trim().toLowerCase() !== normEmail;
          const bothRealDistinctEmpIds =
            !isGeneratedEmpId(existing.empId) &&
            !isGeneratedEmpId(prof.empId) &&
            String(existing.empId || '').trim().toUpperCase() !== normEmpId;
          if (!bothRealDistinctEmails && !bothRealDistinctEmpIds) {
            dupIdx = idx;
            break;
          }
        }
      }

      if (dupIdx !== undefined) {
        if (scoreProfile(prof) > scoreProfile(allProfiles[dupIdx])) {
          allProfiles[dupIdx] = prof;
        }
        continue;
      }

      const newIdx = allProfiles.length;
      allProfiles.push(prof);
      if (normEmail) byEmail.set(normEmail, newIdx);
      if (normEmpId && !isGeneratedEmpId(normEmpId)) byEmpId.set(normEmpId, newIdx);
      if (normName) {
        const nameDeptKey = `${normName}::${normDept}`;
        byNameDept.set(nameDeptKey, [...(byNameDept.get(nameDeptKey) || []), newIdx]);
      }
    }

    // Filter students strictly to active CAY and deduplicate by PRN
    const seenStudentPrns = new Set<string>();
    const allStudents = rawStudents.filter((s: any) => {
      const prnKey = String(s.prn || s.id || '').trim().toLowerCase();
      if (prnKey) {
        if (seenStudentPrns.has(prnKey)) return false;
        seenStudentPrns.add(prnKey);
      }
      if (s.admissionYear) {
        const yearLabel = computeYearLabel(s.admissionYear, s.admissionType, activeCay);
        if (yearLabel === 'Not Yet Admitted' || yearLabel === 'Graduated') {
          return false;
        }
        const progLower = String(s.program || '').toLowerCase();
        const isPg = progLower.includes('m.tech') || progLower.includes('mtech') || progLower.includes('master');
        if (isPg) {
          const admitMatch = String(s.admissionYear).match(/(\d{4})/);
          if (admitMatch) {
            const elapsed = cayStartYear - parseInt(admitMatch[1], 10);
            if (elapsed < 0 || elapsed >= 2) return false;
          }
        }
      }
      return true;
    });

    // Filter labs strictly to active CAY (or unset academicYear) and deduplicate by name + department
    const seenLabKeys = new Set<string>();
    const allLabs = rawLabs.filter((l: any) => {
      if (l.academicYear) {
        const labMatch = String(l.academicYear).match(/(\d{4})/);
        if (labMatch && parseInt(labMatch[1], 10) !== cayStartYear) {
          return false;
        }
      }
      const key = `${String(l.department || '').trim().toLowerCase()}::${String(l.name || '').trim().toLowerCase()}`;
      if (seenLabKeys.has(key)) return false;
      seenLabKeys.add(key);
      return true;
    });

    // 2. University Summary Numbers (CAY, deduplicated, mutually exclusive Regular/Contractual/Non-Teaching)
    const totalDepartments = ALL_DEPARTMENTS.length;
    const totalNonTeachingStaff = allProfiles.filter(isNonTeaching).length;
    const teachingProfiles = allProfiles.filter(p => !isNonTeaching(p));
    const totalRegularFaculty = teachingProfiles.filter(p => p.natureOfAssociation === 'Regular').length;
    const totalContractFaculty = teachingProfiles.filter(p => p.natureOfAssociation !== 'Regular').length;
    const totalFaculty = totalRegularFaculty + totalContractFaculty;
    const totalStaff = totalRegularFaculty + totalContractFaculty + totalNonTeachingStaff;
    const totalEnrolledStudents = allStudents.length;
    const totalLabs = allLabs.length;

    // Helper: Match student program string to branch
    const matchBranch = (studProg: string, branches: any[]) => {
      const sp = (studProg || '').toLowerCase();
      for (const b of branches) {
        const bn = (b.name || '').toLowerCase();
        const bc = (b.code || '').toLowerCase();
        if (sp === bn || sp === bc) return b.name;
        if (sp.includes('robot') && (bn.includes('robot') || bc.includes('rai'))) return b.name;
        if (sp.includes('mech') && !sp.includes('robot') && (bn.includes('mech') && !bn.includes('robot') && b.level === 'UG')) return b.name;
        if (sp.includes('design') && bn.includes('design')) return b.name;
        if (sp.includes('therm') && bn.includes('therm')) return b.name;
        if (sp.includes('auto') && bn.includes('auto')) return b.name;
        if (sp.includes('phd') && b.level === 'PhD') return b.name;
        if (sp.includes('comp') && bn.includes('comp')) return b.name;
        if (sp.includes('civil') && bn.includes('civil')) return b.name;
      }
      return studProg || 'General / Unassigned';
    };

    // Helper to find designated HOD for a department
    const getHodInfo = (deptName: string, deptProfiles: any[]) => {
      // 1. Look up institutional authority mapping
      const auth = allHodAuthorities.find(
        a => a.department && a.department.toLowerCase() === deptName.toLowerCase() && a.faculty
      );
      if (auth && auth.faculty) {
        const f = auth.faculty;
        const fullName = [f.firstName, f.middleName, f.lastName].filter(Boolean).join(' ');
        return {
          id: f.id,
          name: fullName,
          designation: f.designation || 'Head of Department',
          title: auth.title || 'Head of Department',
          photoUrl: f.photoUrl || null,
          isAssigned: true
        };
      }

      // 2. Fallback to isHOD flag on facultyProfile
      const hodProf = deptProfiles.find(p => p.isHOD);
      if (hodProf) {
        const fullName = [hodProf.firstName, hodProf.middleName, hodProf.lastName].filter(Boolean).join(' ');
        return {
          id: hodProf.id,
          name: fullName,
          designation: hodProf.designation || 'Head of Department',
          title: 'Head of Department',
          photoUrl: hodProf.photoUrl || null,
          isAssigned: true
        };
      }

      return {
        id: null,
        name: 'Position Vacant',
        designation: 'Head of Department',
        title: 'Head of Department',
        photoUrl: null,
        isAssigned: false
      };
    };

    // 3. Compute per-department cards summary (CAY & deduplicated)
    const departmentCards = ALL_DEPARTMENTS.map(deptName => {
      const deptProfiles = allProfiles.filter(p => p.department?.toLowerCase() === deptName.toLowerCase());
      const deptStudents = allStudents.filter(s => s.department?.toLowerCase() === deptName.toLowerCase());
      const deptLabs = allLabs.filter(l => l.department?.toLowerCase() === deptName.toLowerCase());
      const deptBranches = allPrograms.filter(pr => pr.department?.toLowerCase() === deptName.toLowerCase());

      const deptNonTeaching = deptProfiles.filter(isNonTeaching).length;
      const deptTeaching = deptProfiles.filter(p => !isNonTeaching(p));
      const deptRegular = deptTeaching.filter(p => p.natureOfAssociation === 'Regular').length;
      const deptContract = deptTeaching.filter(p => p.natureOfAssociation !== 'Regular').length;
      const deptTotalStaff = deptRegular + deptContract + deptNonTeaching;

      return {
        name: deptName,
        totalFaculty: deptRegular + deptContract,
        totalStaff: deptTotalStaff,
        regularFaculty: deptRegular,
        contractFaculty: deptContract,
        nonTeachingStaff: deptNonTeaching,
        totalStudents: deptStudents.length,
        totalLabs: deptLabs.length,
        totalBranches: deptBranches.length,
        hod: getHodInfo(deptName, deptProfiles)
      };
    });

    // 4. Detail for selected department (or all)
    const isSpecific = selectedDept !== 'All Departments';
    const activeProfiles = isSpecific
      ? allProfiles.filter(p => p.department?.toLowerCase() === selectedDept.toLowerCase())
      : allProfiles;
    const activeStudents = isSpecific
      ? allStudents.filter(s => s.department?.toLowerCase() === selectedDept.toLowerCase())
      : allStudents;
    const activeLabs = isSpecific
      ? allLabs.filter(l => l.department?.toLowerCase() === selectedDept.toLowerCase())
      : allLabs;
    const activePrograms = isSpecific
      ? allPrograms.filter(pr => pr.department?.toLowerCase() === selectedDept.toLowerCase())
      : allPrograms;

    let phds = 0;
    let professors = 0;
    let associateProfs = 0;
    let assistantProfs = 0;
    let regular = 0;
    let contract = 0;
    let nonTeaching = 0;

    activeProfiles.forEach(p => {
      if (isNonTeaching(p)) {
        nonTeaching++;
      } else {
        if (p.natureOfAssociation === 'Regular') regular++;
        else contract++;
      }

      const hq = (p.highestQualification || '').toLowerCase();
      const hasPhdInHighest = hq.includes('ph') || hq.includes('doc');
      const hasPhdInList = (p.qualifications || []).some((q: any) =>
        q.degree && (q.degree.toLowerCase().includes('ph') || q.degree.toLowerCase().includes('doc'))
      );
      if (hasPhdInHighest || hasPhdInList) phds++;

      const desig = (p.designation || '').toLowerCase();
      if (desig.includes('associate professor')) associateProfs++;
      else if (desig.includes('assistant professor')) assistantProfs++;
      else if (desig.includes('professor') && !desig.includes('assistant') && !desig.includes('associate')) professors++;
    });

    // Compute student breakdown per branch for active department
    const branchCounts: { [name: string]: number } = {};
    activeStudents.forEach(s => {
      const bName = matchBranch(s.program || '', activePrograms);
      branchCounts[bName] = (branchCounts[bName] || 0) + 1;
    });

    const branchBreakdown = activePrograms.map(pr => ({
      id: pr.id,
      code: pr.code,
      name: pr.name,
      level: pr.level,
      degree: pr.degree,
      intakeCapacity: pr.intakeCapacity,
      studentCount: branchCounts[pr.name] || 0
    }));

    // If there are unmapped students, add them
    const mappedProgramNames = new Set(activePrograms.map(p => p.name));
    Object.keys(branchCounts).forEach(bName => {
      if (!mappedProgramNames.has(bName) && branchCounts[bName] > 0) {
        branchBreakdown.push({
          id: `unmapped-${bName}`,
          code: 'OTHER',
          name: bName,
          level: 'UG/PG',
          degree: 'Other',
          intakeCapacity: branchCounts[bName],
          studentCount: branchCounts[bName]
        });
      }
    });

    const stats = {
      department: selectedDept,
      activeAcademicYear: activeCay,
      // University Summary (always included for header or overview, scoped to CAY)
      universitySummary: {
        activeAcademicYear: activeCay,
        totalDepartments,
        totalFaculty,
        totalStaff,
        totalRegularFaculty,
        totalContractFaculty,
        totalNonTeachingStaff,
        totalEnrolledStudents,
        totalLabs
      },
      // Department Cards Grid
      departmentCards,
      // Department Detail metrics
      departmentDetail: {
        activeAcademicYear: activeCay,
        name: selectedDept,
        hod: getHodInfo(selectedDept, activeProfiles),
        totalStaff: regular + contract + nonTeaching,
        totalFaculty: regular + contract,
        regularFaculty: regular,
        contractFaculty: contract,
        nonTeachingStaff: nonTeaching,
        phds,
        professors,
        associateProfs,
        assistantProfs,
        totalStudents: activeStudents.length,
        totalBranches: activePrograms.length,
        branches: branchBreakdown,
        totalLabs: activeLabs.length,
        labs: activeLabs.map(l => ({
          id: l.id,
          name: l.name,
          department: l.department,
          link: l.link,
          equipmentCount: l._count.equipment
        }))
      },
      // Backward compatibility for existing properties
      totalFaculty: activeProfiles.length,
      phds,
      professors,
      associateProfs,
      assistantProfs,
      regular,
      contract,
      profiles: activeProfiles.map(p => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        designation: p.designation,
        department: p.department,
        highestQualification: p.highestQualification,
        isHOD: p.isHOD,
        photoUrl: p.photoUrl
      }))
    };

    res.json(stats);

  } catch (error) {
    console.error("Error fetching Department Summary:", error);
    res.status(500).json({ message: "Error fetching summary" });
  }
};

// ==================================================================
// 5. COMPREHENSIVE FACULTY REPORT DATA (Section-wise & Custom Report)
// ==================================================================
export const getComprehensiveFacultyReportData = async (req: AuthRequest, res: Response) => {
  try {
    const { department } = req.query;
    const where: any = {};
    if (department && department !== 'All Departments') {
      where.department = String(department);
    }

    const profiles = await prisma.facultyProfile.findMany({
      where,
      include: {
        user: { select: { email: true } },
        qualifications: true,
        experiences: { orderBy: { startDate: 'desc' } },
        publications: { orderBy: [{ year: 'desc' }, { dateOfPublication: 'desc' }] },
        projects: { orderBy: { durationFrom: 'desc' } },
        patents: { orderBy: { fileDate: 'desc' } },
        events: { orderBy: { startDate: 'desc' } },
        thesis: { orderBy: { year: 'desc' } },
        memberships: true,
        awards: { orderBy: { year: 'desc' } },
        industryCollaborations: true,
        mous: { orderBy: { signingDate: 'desc' } },
        _count: {
          select: {
            publications: true,
            projects: true,
            patents: true,
            thesis: true,
            events: true,
            experiences: true,
            memberships: true,
            awards: true,
            industryCollaborations: true,
            mous: true,
          }
        }
      },
      orderBy: { firstName: 'asc' }
    });

    res.json(profiles);
  } catch (error) {
    console.error("Error fetching comprehensive faculty report data:", error);
    res.status(500).json({ message: "Error fetching comprehensive report data" });
  }
};

// ==================================================================
// 6. FACULTY SELF REPORT DATA (Strict Self-Data Boundary Isolation)
// ==================================================================
export const getFacultySelfReportData = async (req: AuthRequest, res: Response) => {
  try {
    const currentUserId = req.user?.userId || (req.user as any)?.id;
    const currentUserRole = req.user?.role;
    if (!currentUserId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { academicYear, startDate, endDate, facultyId } = req.query;

    let whereClause: any = { userId: currentUserId };
    // If admin/superadmin and facultyId query param is provided, allow viewing that faculty's profile
    if ((currentUserRole === 'ADMIN' || currentUserRole === 'SUPERADMIN') && facultyId) {
      whereClause = { id: String(facultyId) };
    }

    // STRICT USER-LEVEL ISOLATION (or Admin-selected faculty)
    const profile = await prisma.facultyProfile.findUnique({
      where: whereClause,
      include: {
        user: { select: { email: true } },
        qualifications: true,
        experiences: { orderBy: { startDate: 'desc' } },
        publications: { orderBy: [{ year: 'desc' }, { dateOfPublication: 'desc' }] },
        projects: { orderBy: { durationFrom: 'desc' } },
        patents: { orderBy: { fileDate: 'desc' } },
        events: { orderBy: { startDate: 'desc' } },
        thesis: { orderBy: { year: 'desc' } },
        memberships: true,
        awards: { orderBy: { year: 'desc' } },
        moocRecords: true,
        industryCollaborations: true,
        mous: { orderBy: { signingDate: 'desc' } },
        _count: {
          select: {
            publications: true,
            projects: true,
            patents: true,
            thesis: true,
            events: true,
            experiences: true,
            memberships: true,
            awards: true,
            moocRecords: true,
            industryCollaborations: true,
            mous: true,
          }
        }
      }
    });

    if (!profile) {
      return res.status(404).json({ message: "Faculty profile not found for the logged-in user" });
    }

    const fromDate = startDate ? new Date(String(startDate)) : null;
    const toDate = endDate ? new Date(String(endDate)) : null;
    const acadYearStr = academicYear && academicYear !== 'All' && academicYear !== 'All Years' ? String(academicYear) : null;

    // Filter helper for records
    const matchesFilter = (item: any, dateField?: string, yearField: string = 'academicYear') => {
      if (acadYearStr && item[yearField] && item[yearField] !== acadYearStr) {
        return false;
      }
      if (dateField && item[dateField]) {
        const itemDate = new Date(item[dateField]);
        if (fromDate && itemDate < fromDate) return false;
        if (toDate && itemDate > toDate) return false;
      }
      return true;
    };

    const responsePayload = {
      faculty: {
        id: profile.id,
        empId: profile.empId,
        misNo: profile.misNo,
        firstName: profile.firstName,
        middleName: profile.middleName,
        lastName: profile.lastName,
        spouseName: profile.spouseName,
        motherName: profile.motherName,
        gender: profile.gender,
        caste: profile.caste,
        maritalStatus: profile.maritalStatus,
        bloodGroup: profile.bloodGroup,
        dob: profile.dob,
        department: profile.department,
        designation: profile.designation,
        areaOfSpecialization: profile.areaOfSpecialization,
        highestQualification: profile.highestQualification,
        highestQualYear: profile.highestQualYear,
        initialDateOfJoining: profile.initialDateOfJoining,
        dateOfJoining: profile.dateOfJoining,
        dateOfJoiningDepartment: profile.dateOfJoiningDepartment,
        dateOfRetirement: profile.dateOfRetirement,
        promotionDate: profile.promotionDate,
        dateDesignatedAsProfessor: profile.dateDesignatedAsProfessor,
        designationAtJoining: profile.designationAtJoining,
        payScale: profile.payScale,
        aicteId: profile.aicteId,
        dteId: profile.dteId,
        gpfNo: profile.gpfNo,
        passportNo: profile.passportNo,
        epicNo: profile.epicNo,
        aadharNo: profile.aadharNo,
        panNo: profile.panNo,
        apaarId: profile.apaarId,
        universityEmail: profile.universityEmail || profile.user?.email,
        gmailAccount: profile.gmailAccount,
        intercomNo: profile.intercomNo,
        contactNo: profile.contactNo,
        presentAddress: profile.presentAddress,
        permanentAddress: profile.permanentAddress,
        natureOfAssociation: profile.natureOfAssociation,
        contractType: profile.contractType,
        currentlyAssociated: profile.currentlyAssociated,
        dateOfLeaving: profile.dateOfLeaving
      },
      counts: profile._count,
      data: {
        qualifications: profile.qualifications,
        publications: profile.publications.filter(p => matchesFilter(p, 'dateOfPublication')),
        patents: profile.patents.filter(pt => matchesFilter(pt, 'fileDate')),
        sponsoredProjects: profile.projects.filter(pr => pr.category !== 'Consultancy' && matchesFilter(pr, 'durationFrom')),
        consultancyProjects: profile.projects.filter(pr => pr.category === 'Consultancy' && matchesFilter(pr, 'durationFrom')),
        events: profile.events.filter(ev => matchesFilter(ev, 'startDate')),
        thesis: profile.thesis.filter(th => {
          if (acadYearStr && th.year && !acadYearStr.includes(String(th.year))) return false;
          return true;
        }),
        experiences: profile.experiences.filter(exp => matchesFilter(exp, 'startDate')),
        memberships: profile.memberships,
        awards: profile.awards.filter(aw => {
          if (acadYearStr && aw.year && !acadYearStr.includes(String(aw.year))) return false;
          return true;
        }),
        moocRecords: profile.moocRecords,
        industryCollaborations: profile.industryCollaborations,
        mous: profile.mous.filter(m => matchesFilter(m, 'signingDate'))
      }
    };

    res.json(responsePayload);
  } catch (error) {
    console.error("Error fetching faculty self report data:", error);
    res.status(500).json({ message: "Error fetching report data" });
  }
};