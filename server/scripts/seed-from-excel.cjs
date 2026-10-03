// =============================================================================
// scripts/seed-from-excel.cjs
//
// Imports faculty data from the four Excel workbooks into the FIMS database.
//
// Tables populated:
//   • FacultyProfile + User (upsert by empId/email)
//   • Publication      (from MED-Publications – "Publications" sheet)
//   • Patent           (from Patent – "Patent" and "Patent Before 2020" sheets)
//   • Project          (from R&D Projects – "Researd & Development" and
//                       "R&D Before 2020" sheets)
//   • IndustryCollaboration (from Consultancy – "Master", "NKC-25-26",
//                            "2023-24", "2022-23" sheets)
//
// Run with:
//   node scripts/seed-from-excel.cjs
// or (dry-run – prints without writing):
//   node scripts/seed-from-excel.cjs --dry-run
// =============================================================================

'use strict';

const XLSX     = require('xlsx');
const path     = require('path');
const bcrypt   = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma  = new PrismaClient();
const DRY_RUN = process.argv.includes('--dry-run');
const BASE    = path.resolve(__dirname, '../..');

// ─── helpers ────────────────────────────────────────────────────────────────

const s = (v) => (v != null ? String(v).trim() : null);
const sOr = (v, def = null) => s(v) || def;

/** Parse a flexible date string / Excel serial into a JS Date, or null */
function parseDate(raw) {
  if (!raw) return null;
  if (raw instanceof Date) return isNaN(raw) ? null : raw;
  const str = String(raw).trim().replace(/--/g, '-');
  if (!str || str === '---' || str === '-') return null;

  // common Indian formats: dd-mm-yyyy / dd/mm/yyyy / dd.mm.yyyy
  const m = str.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/);
  if (m) {
    const d = new Date(`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`);
    return isNaN(d) ? null : d;
  }

  // dd-Mon-yy / dd-Mon-yyyy
  const m2 = str.match(/^(\d{1,2})[-\s]([A-Za-z]+)[-\s](\d{2,4})$/);
  if (m2) {
    const d = new Date(str);
    return isNaN(d) ? null : d;
  }

  // year-only like "2047"
  if (/^\d{4}$/.test(str)) {
    return new Date(`${str}-01-01`);
  }

  const d = new Date(str);
  return isNaN(d) ? null : d;
}

/** Parse a float from a messy money / lakh string */
function parseFloat2(v) {
  if (!v) return null;
  const n = parseFloat(String(v).replace(/[₹,\s]/g, ''));
  return isNaN(n) ? null : n;
}

function ws2rows(wb, sheetName) {
  const ws = wb.Sheets[sheetName];
  if (!ws) return [];
  return XLSX.utils.sheet_to_json(ws, { defval: null, raw: false });
}

// ─── 1.  Master sheet → FacultyProfile rows ──────────────────────────────────

async function loadMasterFile() {
  const file = path.join(BASE, 'Mech-Faculty-Master(Main Sheet) (1).xlsx');
  const wb   = XLSX.readFile(file, { cellDates: true });

  // "Main Sheet" is the first sheet
  const rawRows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
    defval: null, raw: false,
  });

  // Pull the "EXTRA SHEET" for richer contact data (keyed by Employee ID)
  const extraSheet = ws2rows(wb, 'EXTRA SHEET');
  const extraByEmpId = {};
  for (const r of extraSheet) {
    const eid = sOr(r['Employee ID']);
    if (eid) extraByEmpId[eid] = r;
  }

  // Pull the "Experience" sheet for designation/qualification cross-reference
  const expSheet  = ws2rows(wb, 'Experience');
  const expByName = {};
  for (const r of expSheet) {
    const name = sOr(r['Name']);
    if (name) expByName[name] = r;
  }

  // Pull "Faculty Documents" for area-of-specialisation
  const docSheet   = ws2rows(wb, 'Faculty Documents');
  const docByEmpId = {};
  for (const r of docSheet) {
    const eid = sOr(r['ID']);
    if (eid) docByEmpId[eid] = r;
  }

  const faculty = [];

  for (const r of rawRows) {
    // Skip rows without a useful employee ID or both first+last name
    const empId = sOr(r['Employee ID'] || r['Employee ID_1']);
    const firstName = sOr(r['F_Name']);
    const lastName  = sOr(r['L_Name']);
    const email     = sOr(r['University Email id']);

    if (!firstName && !lastName) continue;
    if (!empId && !email) continue;

    const extra = empId ? (extraByEmpId[empId] || {}) : {};
    const doc   = empId ? (docByEmpId[empId]   || {}) : {};

    const displayName = s(r['Faculty'])
      || `${s(r['F_Name']) || ''} ${s(r['M_Name']) || ''} ${s(r['L_Name']) || ''}`.trim();

    faculty.push({
      empId:                empId || (email ? email.split('@')[0] : displayName.replace(/\s+/g,'_')),
      firstName:            sOr(r['F_Name'], 'Unknown'),
      middleName:           s(r['M_Name']),
      lastName:             sOr(r['L_Name'], 'Unknown'),
      displayName,
      email:                sOr(r['University Email id']) || sOr(extra['Email id']),
      gmailAccount:         sOr(r['gmail Account'] || extra['gmail Account']),
      contactNo:            sOr(r['Contact No'] || extra['Contact No']),
      intercomNo:           sOr(r['Intercom No'] || extra['Intercom No']),
      gender:               s(r['Gender']),
      caste:                s(r['Caste']),
      dob:                  parseDate(r['DOB (dd/mm/yyyy)']),
      presentAddress:       sOr(r['Present Address'] || extra['Present Address']),
      permanentAddress:     sOr(r['Permanent Address'] || extra['Permanent Address']),
      bloodGroup:           s(r['Blood Group']),
      aadharNo:             s(r['AADHAR Card No.']),
      panNo:                s(r['Pan no']),
      passportNo:           s(r['passport No.']),
      misNo:                s(r['MIS No']),
      designation:          sOr(r['Designation'], 'Faculty'),
      highestQualification: sOr(r['Highest Qualification'] || doc['Highest Qualification']),
      areaOfSpecialization: sOr(doc['Area of Specialization']),
      department:           'Mechanical Engineering',
      dateOfJoining:        parseDate(r['Date of Joining at COEP']) || new Date('2000-01-01'),
      initialDateOfJoining: parseDate(r['Date of Joining (1st Joining)']),
      dateOfRetirement:     parseDate(r['Date of Retirement']),
      status:               (sOr(r['At present working with the Institution (Yes / No)'], 'Yes') === 'Yes')
                              ? 'Active' : 'Resigned',
    });
  }

  return faculty;
}

// ─── 2.  Publications ─────────────────────────────────────────────────────────

function loadPublications() {
  const file = path.join(BASE, 'MED-Publications (2).xlsx');
  const wb   = XLSX.readFile(file, { cellDates: true });

  // Find the main publications sheet (not Data / Summery / M / Students)
  const skip = new Set(['Data', 'Summery', 'Students Publication', 'M']);
  const pubs = [];

  for (const sn of wb.SheetNames) {
    if (skip.has(sn)) continue;
    const rows = ws2rows(wb, sn);
    for (const r of rows) {
      const title   = sOr(r['Title']);
      const faculty = sOr(r['Faculty Name']);
      const empId   = sOr(r['ID']);
      if (!title || !empId) continue;

      // Parse date – "Sep. 2020" → approximate
      let pubDate = parseDate(r['Date of Publication']);
      if (!pubDate) {
        const yr = parseInt(sOr(r['Academic year (June  to May)'], '').split('-')[0]);
        pubDate = isNaN(yr) ? new Date('2020-01-01') : new Date(`${yr}-07-01`);
      }

      const volIssue = sOr(r['Vol., Issue, Year, pp']);
      let year = new Date().getFullYear();
      if (volIssue) {
        const m = volIssue.match(/\d{4}/);
        if (m) year = parseInt(m[0]);
      } else if (pubDate) {
        year = pubDate.getFullYear();
      }

      pubs.push({
        empId,
        facultyName:      faculty,
        academicYear:     sOr(r['Academic year (June  to May)'], ''),
        title,
        publicationName:  sOr(r['Name of Conference/Publisher'] || r['Name of Journal'], ''),
        publicationType:  sOr(r['Journal/Conferenec type'], 'Journal'),
        indexing:         sOr(r['SCI/ESCI/SCOPUS/Web of Science'], 'Others'),
        quartile:         sOr(r['Specify Q1/Q2/Q3']),
        impactFactor:     parseFloat2(r['Impact Factor (Thomson Reuters only)']) || 0,
        hIndex:           parseFloat2(r['h-Index']) || 0,
        i10Index:         parseFloat2(r['I-10-Index']) || 0,
        issn:             sOr(r['ISSN no.']),
        volume:           null,
        issue:            null,
        year,
        pages:            null,
        doi:              sOr(r['DOI']),
        link:             sOr(r['Paper Hyperlink']),
        apaCitation:      sOr(r[' APA format of citation  https://scholar.google.com/schhp?hl=en&as_sdt=0,5\r\n\r\n']),
        mlaCitation:      sOr(r['MLA formate citation']),
        dateOfPublication: pubDate,
        coAuthors:        sOr(r["CO Author's "]),
        sponsoredBy:      sOr(r['Sponsered by, if any']),
      });
    }
  }

  return pubs;
}

// ─── 3.  Patents ──────────────────────────────────────────────────────────────

function loadPatents() {
  const file = path.join(BASE, 'Patent (2).xlsx');
  const wb   = XLSX.readFile(file, { cellDates: true });
  const patents = [];

  // ── "Patent" sheet (has merged-header row as ROW 1) ──
  const raw1 = ws2rows(wb, 'Patent');
  const hdr  = raw1[0] || {}; // first row IS the header mapping
  // The actual data starts at row index 1
  for (const r of raw1.slice(1)) {
    const academicYear = sOr(r['Patent ']);
    const facultyPI    = sOr(r['__EMPTY']);
    const title        = sOr(r['__EMPTY_4']);
    if (!academicYear || !facultyPI || !title) continue;

    patents.push({
      empId:             null,
      facultyPI,
      academicYear,
      patentType:        sOr(r['__EMPTY_3'], 'Design Patent'),
      patentTitle:       title,
      department:        sOr(r['__EMPTY_2'], 'Mechanical Engineering'),
      details:           sOr(r['__EMPTY_1'], facultyPI),
      patentAgency:      sOr(r['__EMPTY_5'], ''),
      registrationType:  sOr(r['__EMPTY_15'], 'National'),
      applicationNo:     sOr(r['__EMPTY_6'], ''),
      fileDate:          parseDate(r['__EMPTY_7']) || new Date('2020-01-01'),
      publishedDate:     parseDate(r['__EMPTY_8']),
      publishedReference:sOr(r['__EMPTY_9']),
      patentNo:          sOr(r['__EMPTY_10']),
      grantedDate:       parseDate(r['__EMPTY_11']),
      grantedReference:  sOr(r['__EMPTY_12']),
      currentStatus:     sOr(r['__EMPTY_13'], 'Filed'),
      refLink:           sOr(r['__EMPTY_14']),
    });
  }

  // ── "Patent Before 2020" (clean headers) ──
  for (const r of ws2rows(wb, 'Patent Before 2020')) {
    const facultyPI = sOr(r['Faculty PI']);
    const title     = sOr(r['Patent Title']);
    if (!facultyPI || !title) continue;

    patents.push({
      empId:             null,
      facultyPI,
      academicYear:      sOr(r['Academic Year'], ''),
      patentType:        sOr(r['Patent Type'], 'Design Patent'),
      patentTitle:       title,
      department:        sOr(r['Department'], 'Mechanical Engineering'),
      details:           sOr(r['Faculty/Students Details'], facultyPI),
      patentAgency:      '',
      registrationType:  sOr(r['Registered-National/International'], 'National'),
      applicationNo:     sOr(r['Application No'], ''),
      fileDate:          parseDate(r['Patent File Date']) || new Date('2019-01-01'),
      publishedDate:     parseDate(r['Published Date']),
      publishedReference:sOr(r['Published Refrence']),
      patentNo:          sOr(r['Patent No']),
      grantedDate:       parseDate(r['Granted date']),
      grantedReference:  sOr(r['Grated Refrence']),
      currentStatus:     sOr(r['Current Status'], 'Filed'),
      refLink:           sOr(r['Ref Link']),
    });
  }

  return patents;
}

// ─── 4.  R&D Projects ────────────────────────────────────────────────────────

function loadProjects() {
  const file = path.join(BASE, 'R&D Projects (1).xlsx');
  const wb   = XLSX.readFile(file, { cellDates: true });
  const projects = [];

  // ── "Researd & Development" – first row is headers (merged cols) ──
  const raw1 = ws2rows(wb, 'Researd & Development');
  const hdrRow = raw1[0] || {};
  // Build a column-key → readable-name map from the header row
  const colMap = {};
  for (const [k, v] of Object.entries(hdrRow)) {
    if (v) colMap[k] = String(v).trim();
  }

  for (const r of raw1.slice(1)) {
    const get = (label) => {
      const key = Object.keys(colMap).find(k => colMap[k] === label);
      return key ? sOr(r[key]) : null;
    };

    const facultyIncharge = get('Name of  faculty incharge') || sOr(r['__EMPTY']);
    const projectTitle    = get('project title') || sOr(r['__EMPTY_2']);
    const academicYear    = sOr(r['Research Project']);

    if (!facultyIncharge || !projectTitle) continue;

    const amtLakh = parseFloat2(get('Amount in lakhs') || r['__EMPTY_4']) || 0;

    projects.push({
      empId:          null,
      facultyIncharge,
      coPiFaculty:    get('CO-PI faculty') || sOr(r['__EMPTY_1']),
      otherFaculty:   get('Other Faculty') || sOr(r['__EMPTY_21']),
      academicYear:   academicYear || '',
      projectTitle,
      fundingAgency:  get('Funding agency') || sOr(r['__EMPTY_3']) || '',
      amount:         amtLakh,
      durationFrom:   parseDate(get('from DD-MM-YYYY') || r['__EMPTY_6']) || new Date('2020-01-01'),
      durationTo:     parseDate(get('To DD-MM-YYYY')   || r['__EMPTY_7']) || new Date('2023-01-01'),
      role:           get('Role: PI/ CO_PI/ Other') || sOr(r['__EMPTY_19']) || 'PI',
      status:         get('Ongoing/ Completed/ Cancelled') || sOr(r['__EMPTY_20']) || 'Completed',
      category:       'Sponsored Research',
      riilNo:         get('RIIL No.') || sOr(r['__EMPTY_18']),
      hyperlinkDoc:   get('Hyperlink DOC') || sOr(r['__EMPTY_8']),
    });
  }

  // ── "R&D Before 2020" (clean headers) ──
  for (const r of ws2rows(wb, 'R&D Before 2020')) {
    const facultyIncharge = sOr(r['Name ']);
    const projectTitle    = sOr(r['Title']);
    if (!facultyIncharge || !projectTitle) continue;

    projects.push({
      empId:          null,
      facultyIncharge,
      coPiFaculty:    null,
      otherFaculty:   null,
      academicYear:   sOr(r['Academic year (June  to May)'], ''),
      projectTitle,
      fundingAgency:  sOr(r['Funding agency'], ''),
      amount:         parseFloat2(r['Amount Rs.in lakhs']) || 0,
      durationFrom:   parseDate(r['from ']) || new Date('2016-01-01'),
      durationTo:     parseDate(r['To'])     || new Date('2020-01-01'),
      role:           sOr(r['Role: PI/ CO_PI/ Other'], 'PI'),
      status:         sOr(r['Staus'], 'Completed'),
      category:       'Sponsored Research',
      riilNo:         sOr(r['RIIL No.']),
      hyperlinkDoc:   sOr(r['Hyperlink DOC']),
    });
  }

  return projects;
}

// ─── 5.  Consultancy ─────────────────────────────────────────────────────────

function loadConsultancy() {
  const file = path.join(BASE, 'Consultancy.xlsx');
  const wb   = XLSX.readFile(file, { cellDates: true });
  const items = [];

  // ── "Master" sheet – first row is real header row inside the data ──
  {
    const rows = ws2rows(wb, 'Master');
    const hdrRow = rows[0] || {};
    const colMap = {};
    for (const [k, v] of Object.entries(hdrRow)) { if (v) colMap[k] = String(v).trim(); }
    const get = (row, label) => {
      const key = Object.keys(colMap).find(k => colMap[k] === label);
      return key ? sOr(row[key]) : null;
    };
    for (const r of rows.slice(1)) {
      const fi = get(r, 'FACULTY_PI') || sOr(r['__EMPTY_1']);
      const desc = get(r, 'Description of Work') || sOr(r['__EMPTY_2']);
      if (!fi || !desc) continue;
      items.push({
        empId: null, facultyPI: fi,
        academicYear: get(r,'Year') || sOr(r['__EMPTY'], ''),
        description:  desc,
        fundingAgency: get(r,'Funding agency') || sOr(r['__EMPTY_3'], ''),
        amountLakh:    parseFloat2(get(r,'Amount in Lakh') || r['__EMPTY_4']) || 0,
        approvalDate:  parseDate(get(r,'Approval Date') || r['__EMPTY_5']),
        fromDate:      parseDate(get(r,'From') || r['__EMPTY_6']),
        toDate:        parseDate(get(r,'To')   || r['__EMPTY_7']),
        duration:      get(r,'Duration') || sOr(r['__EMPTY_8']),
        projectCode:   get(r,'Project code') || sOr(r['__EMPTY_9']),
      });
    }
  }

  // ── "NKC-25-26" sheet ──
  {
    const rows = ws2rows(wb, 'NKC-25-26');
    const hdrRow = rows[0] || {};
    const colMap = {};
    for (const [k, v] of Object.entries(hdrRow)) { if (v) colMap[k] = String(v).trim(); }
    const get = (row, label) => {
      const key = Object.keys(colMap).find(k => colMap[k] === label);
      return key ? sOr(row[key]) : null;
    };
    for (const r of rows.slice(1)) {
      const fi = get(r,'PI') || sOr(r['__EMPTY_3']);
      const desc = get(r,'Description of Work') || sOr(r['__EMPTY_2']);
      if (!fi || !desc) continue;
      items.push({
        empId: null, facultyPI: fi,
        academicYear:  get(r,'Academic Year') || sOr(r['__EMPTY'], ''),
        description:   desc,
        fundingAgency: get(r,'NAME OF CLIENT') || sOr(r['__EMPTY_5'], ''),
        amountLakh:    parseFloat2(get(r,'APPROVED AMOUNT') || r['__EMPTY_7']) ? 
                         (parseFloat2(get(r,'APPROVED AMOUNT') || r['__EMPTY_7']) || 0) / 100000 : 0,
        approvalDate:  parseDate(get(r,'APPROVAL DATE') || r['__EMPTY_6']),
        fromDate:      null,
        toDate:        null,
        duration:      null,
        projectCode:   get(r,'PROJECT CODE') || sOr(r['__EMPTY_1']),
      });
    }
  }

  // ── "2023-24" sheet ──
  {
    const rows = ws2rows(wb, '2023-24');
    for (const r of rows) {
      const fi = sOr(r['FACULTY_PI']);
      const desc = sOr(r['Description of Work']);
      if (!fi || !desc) continue;
      const amtStr = sOr(r['Amount in INR']) || '';
      const amtNum = parseFloat2(amtStr) || 0;
      items.push({
        empId: null, facultyPI: fi,
        academicYear:  sOr(r['Academic Year'], '2023-24'),
        description:   desc,
        fundingAgency: sOr(r['Name of client'], ''),
        amountLakh:    amtNum / 100000,
        approvalDate:  parseDate(r['Approval Date']),
        fromDate:      parseDate(r['Start date']),
        toDate:        parseDate(r['End Date']),
        duration:      null,
        projectCode:   sOr(r['Project Code']),
      });
    }
  }

  // ── "2022-23" sheet ──
  {
    const rows = ws2rows(wb, '2022-23');
    for (const r of rows) {
      const fi = sOr(r['NameofFaculty']);
      const desc = sOr(r['Description of Work']);
      if (!fi || !desc) continue;
      const amtNum = parseFloat2(r['Amount in INR']) || 0;
      items.push({
        empId: null, facultyPI: fi,
        academicYear:  sOr(r['Year'], '2022-23'),
        description:   desc,
        fundingAgency: sOr(r['Name of client'], ''),
        amountLakh:    amtNum / 100000,
        approvalDate:  parseDate(r['Approval Date']),
        fromDate:      parseDate(r['Start date']),
        toDate:        parseDate(r['End Date']),
        duration:      null,
        projectCode:   sOr(r['Project Code']),
      });
    }
  }

  return items;
}

// ─── faculty-name → empId lookup helpers ─────────────────────────────────────

/**
 * Build a lookup map  normalized-last-name → facultyProfile
 * so we can match "Dr. Khond M P", "KHOND M P", "M P KHOND", empId "MPK" etc.
 */
function buildNameLookup(profiles) {
  const map = new Map();
  for (const p of profiles) {
    map.set(p.empId.toUpperCase(), p);

    const fn = (p.firstName  || '').toUpperCase().trim();
    const mn = (p.middleName || '').toUpperCase().trim();
    const ln = (p.lastName   || '').toUpperCase().trim();
    const fi = fn[0] || '';
    const mi = mn[0] || '';
    const li = ln[0] || '';

    const variants = [
      // full combos
      `${fn} ${mn} ${ln}`,
      `${ln} ${fn} ${mn}`,
      `${fn} ${ln}`,
      `${ln} ${fn}`,
      // abbreviated: "KHOND M P", "M P KHOND", "M. P. KHOND"
      `${ln} ${fi} ${mi}`,
      `${ln} ${fi}${mi}`,
      `${fi} ${mi} ${ln}`,
      `${fi}${mi} ${ln}`,
      // display-name style e.g. "DR CHOUGULE N K" → ln + initials
      `${ln} ${fi}`,
      `${fi} ${ln}`,
      // empId-style code e.g. "NKC"
      `${fi}${mi}${li}`,
      `${fn}`,
      `${ln}`,
    ];
    for (const v of variants) {
      const key = v.replace(/\./g,'').replace(/\s+/g,' ').trim();
      if (key.length > 1) map.set(key, p);
    }
  }
  return map;
}

/**
 * Try to resolve a free-text faculty name to a profile.
 * Returns null when no match is found.
 */
function resolve(nameRaw, lookup) {
  if (!nameRaw) return null;

  const stripPrefixes = (s) =>
    s.replace(/^(Dr\.?|Prof\.?|Mr\.?|Mrs\.?|Shri\.?)\s*/i, '').trim();

  const normalise = (s) =>
    s.replace(/\./g,'').replace(/\s+/g,' ').trim().toUpperCase();

  const clean = normalise(stripPrefixes(nameRaw));

  if (lookup.has(clean)) return lookup.get(clean);

  // Try token-based matching: split clean into tokens and look for
  // a map key that contains ALL tokens (handles word-order differences)
  const tokens = clean.split(/\s+/).filter(t => t.length > 1);
  for (const [k, v] of lookup.entries()) {
    // Exact subset match
    if (tokens.every(t => k.includes(t))) return v;
    // Last-name only fallback (single token >= 4 chars)
    if (tokens.length === 1 && tokens[0].length >= 4 && k.startsWith(tokens[0])) return v;
  }

  return null;
}

// ─── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(DRY_RUN ? '🔍 DRY-RUN mode – nothing will be written\n' : '⚡ LIVE mode – writing to DB\n');

  // ── Step 1: faculty profiles ────────────────────────────────────────────────
  console.log('📋 Loading faculty master sheet…');
  const facultyRows = await loadMasterFile();
  console.log(`  Found ${facultyRows.length} faculty rows`);

  const savedProfiles = [];   // { empId, id (facultyProfile.id) }

  for (const f of facultyRows) {
    const email = f.email || `${f.empId.toLowerCase()}@coeptech.ac.in`;

    if (DRY_RUN) {
      console.log(`  [DRY] Would upsert faculty: ${f.displayName} (${f.empId}) <${email}>`);
      savedProfiles.push({ empId: f.empId, id: `dry-${f.empId}`, ...f });
      continue;
    }

    try {
      // Upsert user
      const passwordHash = await bcrypt.hash('COEP@2024', 10);
      const user = await prisma.user.upsert({
        where:  { email },
        update: {},
        create: { email, password: passwordHash, role: 'FACULTY' },
      });

      // Check if a facultyProfile already exists for this userId (might have a different empId)
      const existingByUser = await prisma.facultyProfile.findUnique({ where: { userId: user.id } });

      const profileData = {
        firstName:            f.firstName,
        middleName:           f.middleName,
        lastName:             f.lastName,
        contactNo:            f.contactNo,
        intercomNo:           f.intercomNo,
        universityEmail:      f.email,
        gmailAccount:         f.gmailAccount,
        gender:               f.gender,
        caste:                f.caste,
        dob:                  f.dob,
        presentAddress:       f.presentAddress,
        permanentAddress:     f.permanentAddress,
        bloodGroup:           f.bloodGroup,
        aadharNo:             f.aadharNo,
        panNo:                f.panNo,
        passportNo:           f.passportNo,
        misNo:                f.misNo,
        designation:          f.designation,
        highestQualification: f.highestQualification,
        areaOfSpecialization: f.areaOfSpecialization,
        dateOfJoining:        f.dateOfJoining,
        initialDateOfJoining: f.initialDateOfJoining,
        dateOfRetirement:     f.dateOfRetirement,
        status:               f.status,
      };

      let profile;
      if (existingByUser) {
        // Update the existing profile (keep its id/empId, update fields)
        profile = await prisma.facultyProfile.update({
          where:  { id: existingByUser.id },
          data:   profileData,
        });
      } else {
        // Upsert by empId
        profile = await prisma.facultyProfile.upsert({
          where:  { empId: f.empId },
          update: profileData,
          create: {
            userId:               user.id,
            empId:                f.empId,
            department:           f.department,
            ...profileData,
          },
        });
      }

      savedProfiles.push({ empId: f.empId, id: profile.id, ...f });
      process.stdout.write('.');
    } catch (err) {
      console.error(`\n  ✗ ${f.displayName} (${f.empId}): ${err.message}`);
    }
  }
  console.log(`\n  ✓ ${savedProfiles.length} faculty profiles processed`);

  // Build name lookup
  const lookup = buildNameLookup(savedProfiles);

  // Helper to find facultyProfile.id by ID sheet empId
  const byEmpId = new Map(savedProfiles.map(p => [p.empId.toUpperCase(), p]));
  const getFacultyId = (empIdRaw, nameRaw) => {
    if (empIdRaw) {
      const p = byEmpId.get(String(empIdRaw).toUpperCase());
      if (p) return p.id;
    }
    const p = resolve(nameRaw, lookup);
    return p ? p.id : null;
  };

  // ── Step 2: Publications ─────────────────────────────────────────────────────
  console.log('\n📰 Loading publications…');
  const pubs = loadPublications();
  console.log(`  Found ${pubs.length} publication rows`);

  let pubOk = 0, pubSkip = 0;
  for (const p of pubs) {
    const facultyId = getFacultyId(p.empId, p.facultyName);
    if (!facultyId) { pubSkip++; continue; }

    if (DRY_RUN) {
      console.log(`  [DRY] Pub: "${p.title.substring(0,60)}…" → faculty ${facultyId}`);
      pubOk++; continue;
    }

    try {
      await prisma.publication.create({
        data: {
          facultyId,
          academicYear:      p.academicYear,
          facultyName:       p.facultyName || '',
          title:             p.title,
          publicationName:   p.publicationName,
          publicationType:   p.publicationType,
          indexing:          p.indexing,
          quartile:          p.quartile,
          impactFactor:      p.impactFactor,
          hIndex:            p.hIndex,
          i10Index:          p.i10Index,
          issn:              p.issn,
          year:              p.year,
          doi:               p.doi,
          link:              p.link,
          apaCitation:       p.apaCitation,
          mlaCitation:       p.mlaCitation,
          dateOfPublication: p.dateOfPublication,
          coAuthors:         p.coAuthors,
          sponsoredBy:       p.sponsoredBy,
        },
      });
      pubOk++;
    } catch (err) {
      console.error(`\n  ✗ pub "${p.title?.substring(0,50)}": ${err.message}`);
      pubSkip++;
    }
  }
  console.log(`  ✓ ${pubOk} publications created, ${pubSkip} skipped (faculty not found or error)`);

  // ── Step 3: Patents ──────────────────────────────────────────────────────────
  console.log('\n🔬 Loading patents…');
  const patents = loadPatents();
  console.log(`  Found ${patents.length} patent rows`);

  let patOk = 0, patSkip = 0;
  for (const p of patents) {
    const facultyId = getFacultyId(p.empId, p.facultyPI);
    if (!facultyId) { patSkip++; continue; }

    if (DRY_RUN) {
      console.log(`  [DRY] Patent: "${p.patentTitle.substring(0,60)}" → faculty ${facultyId}`);
      patOk++; continue;
    }

    try {
      await prisma.patent.create({
        data: {
          facultyId,
          academicYear:       p.academicYear,
          patentType:         p.patentType,
          patentTitle:        p.patentTitle,
          department:         p.department,
          facultyPI:          p.facultyPI,
          details:            p.details || p.facultyPI,
          patentAgency:       p.patentAgency || '',
          registrationType:   p.registrationType || 'National',
          applicationNo:      p.applicationNo || '',
          fileDate:           p.fileDate,
          publishedDate:      p.publishedDate,
          publishedReference: p.publishedReference,
          patentNo:           p.patentNo,
          grantedDate:        p.grantedDate,
          grantedReference:   p.grantedReference,
          currentStatus:      p.currentStatus,
          refLink:            p.refLink,
        },
      });
      patOk++;
    } catch (err) {
      console.error(`\n  ✗ patent "${p.patentTitle?.substring(0,50)}": ${err.message}`);
      patSkip++;
    }
  }
  console.log(`  ✓ ${patOk} patents created, ${patSkip} skipped`);

  // ── Step 4: R&D Projects ─────────────────────────────────────────────────────
  console.log('\n🔭 Loading R&D projects…');
  const projects = loadProjects();
  console.log(`  Found ${projects.length} project rows`);

  let projOk = 0, projSkip = 0;
  for (const p of projects) {
    const facultyId = getFacultyId(p.empId, p.facultyIncharge);
    if (!facultyId) { projSkip++; continue; }

    if (DRY_RUN) {
      console.log(`  [DRY] Project: "${p.projectTitle.substring(0,60)}" → faculty ${facultyId}`);
      projOk++; continue;
    }

    try {
      await prisma.project.create({
        data: {
          facultyId,
          academicYear:    p.academicYear,
          projectTitle:    p.projectTitle,
          role:            p.role || 'PI',
          status:          p.status || 'Completed',
          facultyIncharge: p.facultyIncharge,
          coPiFaculty:     p.coPiFaculty,
          otherFaculty:    p.otherFaculty,
          category:        p.category || 'Sponsored Research',
          fundingAgency:   p.fundingAgency,
          amount:          p.amount || 0,
          durationFrom:    p.durationFrom,
          durationTo:      p.durationTo,
          riilNo:          p.riilNo,
          hyperlinkDoc:    p.hyperlinkDoc,
          photos:          [],
        },
      });
      projOk++;
    } catch (err) {
      console.error(`\n  ✗ project "${p.projectTitle?.substring(0,50)}": ${err.message}`);
      projSkip++;
    }
  }
  console.log(`  ✓ ${projOk} projects created, ${projSkip} skipped`);

  // ── Step 5: Consultancy → IndustryCollaboration ───────────────────────────────
  console.log('\n🤝 Loading consultancy projects…');
  const consultancies = loadConsultancy();
  console.log(`  Found ${consultancies.length} consultancy rows`);

  // Also create them as Project (category=Consultancy) AND IndustryCollaboration
  let consOk = 0, consSkip = 0;
  for (const c of consultancies) {
    // Try to resolve multiple faculty PIs (comma-separated)
    const piNames = (c.facultyPI || '').split(/,|;/).map(n => n.trim()).filter(Boolean);
    const facultyId = piNames.map(n => getFacultyId(null, n)).find(Boolean);
    if (!facultyId) { consSkip++; continue; }

    if (DRY_RUN) {
      console.log(`  [DRY] Consultancy: "${c.description.substring(0,60)}" → faculty ${facultyId}`);
      consOk++; continue;
    }

    try {
      // Store as Project (Consultancy category)
      await prisma.project.create({
        data: {
          facultyId,
          academicYear:    c.academicYear,
          projectTitle:    c.description,
          role:            'PI',
          status:          'Completed',
          facultyIncharge: c.facultyPI,
          category:        'Consultancy',
          fundingAgency:   c.fundingAgency,
          amount:          c.amountLakh || 0,
          durationFrom:    c.fromDate || c.approvalDate || new Date('2020-01-01'),
          durationTo:      c.toDate   || new Date('2025-01-01'),
          letterNo:        c.projectCode,
          sanctionDate:    c.approvalDate,
          photos:          [],
        },
      });

      // Also store as IndustryCollaboration
      await prisma.industryCollaboration.create({
        data: {
          facultyId,
          title:       c.description,
          companyName: c.fundingAgency,
          duration:    c.duration,
        },
      });

      consOk++;
    } catch (err) {
      console.error(`\n  ✗ consultancy "${c.description?.substring(0,50)}": ${err.message}`);
      consSkip++;
    }
  }
  console.log(`  ✓ ${consOk} consultancy entries created, ${consSkip} skipped`);

  // ── Summary ──────────────────────────────────────────────────────────────────
  console.log('\n════════════════════════════════');
  console.log('✅ IMPORT COMPLETE');
  console.log(`   Faculty   : ${savedProfiles.length}`);
  console.log(`   Pubs      : ${pubOk}  (${pubSkip} skipped)`);
  console.log(`   Patents   : ${patOk}  (${patSkip} skipped)`);
  console.log(`   R&D Proj  : ${projOk}  (${projSkip} skipped)`);
  console.log(`   Consult.  : ${consOk}  (${consSkip} skipped)`);
  console.log('════════════════════════════════\n');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
