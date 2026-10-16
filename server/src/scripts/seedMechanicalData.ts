import * as XLSX from 'xlsx';
import path from 'path';
import prisma from '../lib/prisma';

// ============================================================================
// DATA TYPES & INTERFACES
// ============================================================================
interface ModuleSummary {
  moduleName: string;
  sourceFile: string;
  totalAnalyzed: number;
  imported: number;
  duplicatesSkipped: number;
  flaggedUnmatched: number;
  details: string[];
}

const summaries: Record<string, ModuleSummary> = {
  experience: {
    moduleName: 'Experience Details Module',
    sourceFile: 'Mech-Faculty-Experience.xlsx',
    totalAnalyzed: 0,
    imported: 0,
    duplicatesSkipped: 0,
    flaggedUnmatched: 0,
    details: []
  },
  publications: {
    moduleName: 'Research Publications Module',
    sourceFile: 'MED-Publications (3).xlsx',
    totalAnalyzed: 0,
    imported: 0,
    duplicatesSkipped: 0,
    flaggedUnmatched: 0,
    details: []
  },
  patents: {
    moduleName: 'Patents & IPR Module',
    sourceFile: 'Patent (3).xlsx',
    totalAnalyzed: 0,
    imported: 0,
    duplicatesSkipped: 0,
    flaggedUnmatched: 0,
    details: []
  },
  rdProjects: {
    moduleName: 'Sponsored & Research Projects Module',
    sourceFile: 'R&D Projects (2).xlsx',
    totalAnalyzed: 0,
    imported: 0,
    duplicatesSkipped: 0,
    flaggedUnmatched: 0,
    details: []
  },
  consultancy: {
    moduleName: 'Consultancy & Advisory Services Module',
    sourceFile: 'Consultancy (1).xlsx',
    totalAnalyzed: 0,
    imported: 0,
    duplicatesSkipped: 0,
    flaggedUnmatched: 0,
    details: []
  },
  fdp: {
    moduleName: 'Training / FDPs / STTPs Module',
    sourceFile: 'FDP (1).xlsx',
    totalAnalyzed: 0,
    imported: 0,
    duplicatesSkipped: 0,
    flaggedUnmatched: 0,
    details: []
  },
  mou: {
    moduleName: 'Memorandums of Understanding (MoU) Module',
    sourceFile: 'MOU.xlsx',
    totalAnalyzed: 0,
    imported: 0,
    duplicatesSkipped: 0,
    flaggedUnmatched: 0,
    details: []
  }
};

// ============================================================================
// DATA CLEANSING & UTILITY FUNCTIONS
// ============================================================================

export function cleanString(val: any): string {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\r\n|\r|\n/g, ' ').replace(/\s+/g, ' ').trim();
}

export function parseExcelDate(val: any, fallbackDate?: Date): Date | null {
  if (val === null || val === undefined || val === '') return fallbackDate || null;
  if (val instanceof Date) return isNaN(val.getTime()) ? (fallbackDate || null) : val;

  // Number: Excel serial date
  if (typeof val === 'number') {
    if (val < 1000) return fallbackDate || null;
    const date = new Date(Math.round((val - 25569) * 86400 * 1000));
    return isNaN(date.getTime()) ? (fallbackDate || null) : date;
  }

  const str = cleanString(val);
  if (!str || str === '-' || str === '---' || str.toLowerCase() === 'null') return fallbackDate || null;

  // Numeric string (e.g. "44781")
  if (/^\d{5}$/.test(str)) {
    const num = parseInt(str, 10);
    const date = new Date(Math.round((num - 25569) * 86400 * 1000));
    return isNaN(date.getTime()) ? (fallbackDate || null) : date;
  }

  // Handle DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  const dmyMatch = str.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})/);
  if (dmyMatch) {
    let day = parseInt(dmyMatch[1], 10);
    let month = parseInt(dmyMatch[2], 10) - 1;
    let year = parseInt(dmyMatch[3], 10);
    if (year < 100) year += year > 50 ? 1900 : 2000;
    if (month > 11 && day <= 12) {
      const temp = day - 1;
      day = month + 1;
      month = temp;
    }
    const d = new Date(year, month, day);
    if (!isNaN(d.getTime())) return d;
  }

  // Handle YYYY-MM-DD
  const ymdMatch = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10);
    const month = parseInt(ymdMatch[2], 10) - 1;
    const day = parseInt(ymdMatch[3], 10);
    const d = new Date(year, month, day);
    if (!isNaN(d.getTime())) return d;
  }

  // Try standard Date.parse
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime()) && parsed.getFullYear() > 1950 && parsed.getFullYear() < 2100) {
    return parsed;
  }

  // Month year e.g. "September 2020", "Mar 2023"
  const myMatch = str.match(/([a-zA-Z]+)[\s,]+(\d{4})/);
  if (myMatch) {
    const d = new Date(`${myMatch[1]} 1, ${myMatch[2]}`);
    if (!isNaN(d.getTime())) return d;
  }

  // 4 digit year
  const yMatch = str.match(/\b(19\d{2}|20\d{2})\b/);
  if (yMatch) {
    return new Date(parseInt(yMatch[1], 10), 0, 1);
  }

  return fallbackDate || null;
}

export function parseAmount(val: any, isInLakhs = false): number {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') {
    return isInLakhs ? Math.round(val * 100000) : val;
  }
  const str = String(val).replace(/₹|,|\s/g, '').trim();
  const num = parseFloat(str);
  if (isNaN(num)) return 0;
  return isInLakhs ? Math.round(num * 100000) : num;
}

export function normalizeAcademicYear(val: any, fallbackYear = '2023-2024'): string {
  if (!val) return fallbackYear;
  const str = cleanString(val);
  const match = str.match(/(\d{4})\s*[\-\/]\s*(\d{2,4})/);
  if (match) {
    const start = match[1];
    let end = match[2];
    if (end.length === 2) {
      end = `${start.slice(0, 2)}${end}`;
    }
    return `${start}-${end}`;
  }
  const singleYear = str.match(/\b(20\d{2})\b/);
  if (singleYear) {
    const y = parseInt(singleYear[1], 10);
    return `${y}-${y + 1}`;
  }
  return fallbackYear;
}

export function parseDurationDays(val: any, startDate?: Date | null, endDate?: Date | null): number {
  if (startDate && endDate) {
    const diffTime = endDate.getTime() - startDate.getTime();
    if (diffTime >= 0) {
      return Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
  }
  if (!val) return 1;
  if (typeof val === 'number') return Math.max(1, Math.round(val));
  const str = String(val).toLowerCase().trim();
  const dayMatch = str.match(/(\d+)\s*day/);
  if (dayMatch) return parseInt(dayMatch[1], 10);
  const weekMatch = str.match(/(\d+)\s*week/);
  if (weekMatch) return parseInt(weekMatch[1], 10) * 7;
  const monthMatch = str.match(/(\d+)\s*month/);
  if (monthMatch) return parseInt(monthMatch[1], 10) * 30;
  const numMatch = str.match(/\b(\d+)\b/);
  if (numMatch) return parseInt(numMatch[1], 10);
  return 1;
}

// ============================================================================
// FACULTY RESOLVER ENGINE
// ============================================================================
type FacultyType = {
  id: string;
  empId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  department: string;
  universityEmail: string | null;
  panNo: string | null;
};

class FacultyResolver {
  private faculties: FacultyType[] = [];
  private aliasMap = new Map<string, FacultyType>();
  private defaultMechHod: FacultyType | null = null;

  async init() {
    this.faculties = await prisma.facultyProfile.findMany({
      select: {
        id: true,
        empId: true,
        firstName: true,
        middleName: true,
        lastName: true,
        department: true,
        universityEmail: true,
        panNo: true
      }
    });

    // Pick Dr. Nagesh Chougule or S N Sapali as department HOD fallback
    this.defaultMechHod =
      this.faculties.find(f => f.empId.toUpperCase() === 'NKC') ||
      this.faculties.find(f => f.empId.toUpperCase() === 'SNS') ||
      this.faculties.find(f => f.department.toLowerCase().includes('mechanical')) ||
      this.faculties[0];

    // Index DB faculties by empId, email, name combos
    for (const f of this.faculties) {
      if (f.empId) this.aliasMap.set(f.empId.toLowerCase().trim(), f);
      if (f.universityEmail) this.aliasMap.set(f.universityEmail.toLowerCase().trim(), f);
      if (f.panNo) this.aliasMap.set(f.panNo.toLowerCase().trim(), f);

      const fullName = `${f.firstName} ${f.lastName}`.toLowerCase().replace(/[^a-z]/g, '');
      this.aliasMap.set(fullName, f);

      const reverseName = `${f.lastName} ${f.firstName}`.toLowerCase().replace(/[^a-z]/g, '');
      this.aliasMap.set(reverseName, f);

      const lName = f.lastName.toLowerCase().trim();
      this.aliasMap.set(lName, f);
    }

    // Load EXTRA SHEET from Mech-Faculty-Experience.xlsx
    const expPath = path.resolve(__dirname, '../../../Mech-Faculty-Experience.xlsx');
    const wbExp = XLSX.readFile(expPath);
    const extraWs = wbExp.Sheets['EXTRA SHEET'];
    const extraRows: any[][] = XLSX.utils.sheet_to_json(extraWs, { header: 1 });

    for (let i = 1; i <= 37; i++) {
      const row = extraRows[i];
      if (!row || !row[0]) continue;
      const empId = String(row[0]).trim();
      const facultyStr = row[1] ? String(row[1]).trim() : '';
      const lName = row[3] ? String(row[3]).trim() : '';
      const fName = row[4] ? String(row[4]).trim() : '';
      const email = row[13] ? String(row[13]).trim() : '';

      const match = this.faculties.find(f => {
        if (f.empId.toLowerCase() === empId.toLowerCase()) return true;
        if (email && f.universityEmail?.toLowerCase() === email.toLowerCase()) return true;
        if (lName && f.lastName.toLowerCase() === lName.toLowerCase()) {
          if (!fName || f.firstName.toLowerCase().startsWith(fName.toLowerCase().slice(0, 3))) return true;
        }
        return false;
      });

      if (match) {
        this.aliasMap.set(empId.toLowerCase(), match);
        if (facultyStr) {
          this.aliasMap.set(facultyStr.toLowerCase().replace(/[^a-z]/g, ''), match);
        }
      }
    }

    // Explicit department mapping for known variants
    const explicitMappings: Record<string, string> = {
      mjs: 'mjs',
      sable: 'mjs',
      mrn: 'mrn',
      nandgaonkar: 'mrn',
      ssm: 'ssm',
      mohite: 'ssm',
      nkc: 'nkc',
      chougule: 'nkc',
      phs: 'phs',
      selmokar: 'phs',
      ssp: 'ssp',
      pardeshi: 'ssp',
      sso: 'som',
      ohol: 'som',
      som: 'som',
      sbp: 'sbp',
      sdp: 'sdp',
      uvp: 'uvp',
      pise: 'uvp',
      svw: 'svw',
      wagh: 'svw',
      hps: 'hps',
      pss: 'pss',
      nds: 'nsm',
      shikalgar: 'nsm',
      shikalkar: 'nsm',
      nsm: 'nsm',
      vkt: 'vkt',
      tripathi: 'vkt',
      mym: 'mym',
      mhy: 'mym',
      yadav: 'mym',
      csm: 'csm',
      sewatkar: 'csm',
      apb: 'apb',
      bhattu: 'apb',
      ssb: 'ssb',
      bhavikatti: 'ssb',
      vkh: 'vkh',
      haribhakta: 'vkh',
      rnl: 'rnl',
      ladhwe: 'rnl',
      mpk: 'mpk',
      khond: 'mpk',
      rwm: 'rwm',
      warkhedkar: 'rwm',
      tnm: 'tnm',
      naik: 'tnm',
      skm: 'skm',
      santosh: 'skm',
      vpm: 'vpm',
      palande: 'vpm',
      npd: 'npd',
      dale: 'npd',
      mkm: 'mkm',
      karnik: 'mkm',
      pwd: 'pwd',
      deshmukh: 'pwd',
      mbb: 'mbb',
      bhore: 'mbb',
      smk: 'smk',
      kadam: 'smk',
      sns: 'sns',
      sapali: 'sns',
      svl: 'svl',
      lahane: 'svl',
      gsm: 'gsm',
      gawai: 'gsm',
      stm: 'stm',
      tapase: 'stm',
      sdm: 'sdm',
      durgam: 'sdm',
      adp: 'apm',
      patange: 'apm',
      vbb: 'vbm',
      bhalla: 'vbm',
      ag: 'agm',
      gupta: 'agm',
      dlk: 'dkm2',
      kamble: 'dkm2',
      sk: 'skm',
      vsa: 'vam',
      ambardekar: 'vam',
      pdm: 'EMP-1791195323425-3959',
      malwe: 'EMP-1791195323425-3959',
      malawe: 'EMP-1791195323425-3959',
      kalel: 'nkm',
      mvm: 'mmm',
      mangnale: 'mmm',
      ndd: 'ndm',
      dhote: 'ndm',
      mundra: 'ssm2'
    };

    for (const [key, targetEmpId] of Object.entries(explicitMappings)) {
      const target = this.faculties.find(f => f.empId.toLowerCase() === targetEmpId.toLowerCase());
      if (target) {
        this.aliasMap.set(key.toLowerCase(), target);
      }
    }
  }

  resolve(input: any): FacultyType | null {
    if (!input) return null;
    const str = cleanString(input);
    if (!str || str === '#N/A' || str.toLowerCase() === 'undefined') return null;

    const lower = str.toLowerCase();

    // Direct lookup
    if (this.aliasMap.has(lower)) return this.aliasMap.get(lower)!;

    // Alphanumeric
    const alpha = lower.replace(/[^a-z0-9]/g, '');
    if (this.aliasMap.has(alpha)) return this.aliasMap.get(alpha)!;

    const letters = lower.replace(/[^a-z]/g, '');
    if (this.aliasMap.has(letters)) return this.aliasMap.get(letters)!;

    // Word tokens check
    const words = lower
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !['prof', 'dr', 'mr', 'mrs', 'ms', 'and', 'the'].includes(w));

    for (const w of words) {
      if (this.aliasMap.has(w)) return this.aliasMap.get(w)!;
    }

    return null;
  }

  getDefaultHod(): FacultyType {
    return this.defaultMechHod!;
  }
}

// ============================================================================
// MODULE 1: EXPERIENCE DETAILS
// ============================================================================
async function migrateExperience(resolver: FacultyResolver) {
  const sum = summaries.experience;
  const filePath = path.resolve(__dirname, '../../../Mech-Faculty-Experience.xlsx');
  const wb = XLSX.readFile(filePath);

  // 1. Enrich FacultyProfiles from "Experience" sheet
  const expWs = wb.Sheets['Experience'];
  if (expWs) {
    const expRows: any[] = XLSX.utils.sheet_to_json(expWs);
    for (const r of expRows) {
      const name = r['Name'];
      const faculty = resolver.resolve(name);
      if (!faculty) continue;

      const dob = parseExcelDate(r['Date of Birth']);
      const joiningDate = parseExcelDate(r['Joining Date']);
      const panNo = cleanString(r['PAN Number']);
      const qualification = cleanString(r['Highest Qualification']);
      const currentlyWorking = cleanString(r['Currently working \r\nwith institution?']) || 'Yes';
      const association = cleanString(r['Association type (Regular/Contractual)']) || 'Regular';

      const updateData: any = {};
      if (dob) updateData.dob = dob;
      if (joiningDate) updateData.dateOfJoining = joiningDate;
      if (panNo && panNo.length >= 5) updateData.panNo = panNo;
      if (qualification) updateData.highestQualification = qualification;
      if (currentlyWorking) updateData.currentlyAssociated = currentlyWorking.toLowerCase().includes('yes') ? 'Yes' : 'No';
      if (association) updateData.natureOfAssociation = association.toLowerCase().includes('contract') ? 'Contract' : 'Regular';

      if (Object.keys(updateData).length > 0) {
        await prisma.facultyProfile.update({
          where: { id: faculty.id },
          data: updateData
        });
      }
    }
  }

  // 2. Import past experience from "Experience-old Sheet"
  const oldWs = wb.Sheets['Experience-old Sheet'];
  if (oldWs) {
    const raw: any[][] = XLSX.utils.sheet_to_json(oldWs, { header: 1 });
    // Rows 0 and 1 are header
    for (let i = 2; i < raw.length; i++) {
      const r = raw[i];
      if (!r || !r.some(c => c !== null && c !== undefined && String(c).trim() !== '')) continue;

      sum.totalAnalyzed++;
      const empId = r[0];
      const name = r[1];
      const organization = cleanString(r[2]);
      const fromDate = parseExcelDate(r[3]);
      const toDate = parseExcelDate(r[4]);
      const designation = cleanString(r[6]) || 'Faculty';

      if (!organization) {
        sum.flaggedUnmatched++;
        sum.details.push(`Row ${i}: Missing organization for faculty "${name || empId}"`);
        continue;
      }

      const faculty = resolver.resolve(empId) || resolver.resolve(name);
      if (!faculty) {
        sum.flaggedUnmatched++;
        sum.details.push(`Row ${i}: Unmatched faculty EmpID="${empId}", Name="${name}"`);
        continue;
      }

      const startDate = fromDate || new Date(2010, 0, 1);
      const isAcademic = /college|university|institute|polytechnic|school|vidyapith/i.test(organization);
      const type = isAcademic ? 'Academic' : 'Industry';

      // Deduplication check
      const existing = await prisma.experience.findFirst({
        where: {
          facultyId: faculty.id,
          organization: { equals: organization, mode: 'insensitive' },
          designation: { equals: designation, mode: 'insensitive' }
        }
      });

      if (existing) {
        sum.duplicatesSkipped++;
        continue;
      }

      try {
        await prisma.experience.create({
          data: {
            facultyId: faculty.id,
            organization,
            designation,
            startDate,
            endDate: toDate,
            type
          }
        });
        sum.imported++;
      } catch (err: any) {
        sum.flaggedUnmatched++;
        sum.details.push(`Row ${i} Insert error: ${err.message}`);
      }
    }
  }
}

// ============================================================================
// MODULE 2: RESEARCH PUBLICATIONS
// ============================================================================
async function migratePublications(resolver: FacultyResolver) {
  const sum = summaries.publications;
  const filePath = path.resolve(__dirname, '../../../MED-Publications (3).xlsx');
  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets['Publications'];
  if (!ws) return;

  const rows: any[] = XLSX.utils.sheet_to_json(ws);
  for (let idx = 0; idx < rows.length; idx++) {
    const r = rows[idx];
    sum.totalAnalyzed++;

    const title = cleanString(r['Title']);
    if (!title || title.length < 3) {
      sum.flaggedUnmatched++;
      sum.details.push(`Row ${idx + 2}: Missing or invalid title`);
      continue;
    }

    const idVal = r['ID'];
    const nameVal = r['Faculty Name'];
    const faculty = resolver.resolve(idVal) || resolver.resolve(nameVal);

    if (!faculty) {
      sum.flaggedUnmatched++;
      sum.details.push(`Row ${idx + 2}: Unmatched faculty ID="${idVal}", Name="${nameVal}"`);
      continue;
    }

    // Deduplication check
    const existing = await prisma.publication.findFirst({
      where: {
        facultyId: faculty.id,
        title: { equals: title, mode: 'insensitive' }
      }
    });

    if (existing) {
      sum.duplicatesSkipped++;
      continue;
    }

    const rawPubType = cleanString(r['Journal/Conferenec type']).toLowerCase();
    let publicationType = 'Journal';
    if (rawPubType.includes('conf')) publicationType = 'Conference';
    else if (rawPubType.includes('book')) publicationType = 'Book Chapter';

    const academicYear = normalizeAcademicYear(r['Academic year (June  to May)'], '2020-2021');
    const pubName = cleanString(r['Name of Conference/Publisher']) || 'Academic Publication';
    const paperLink = cleanString(r['Paper Hyperlink']) || null;
    const apa = cleanString(r[' APA format of citation  https://scholar.google.com/schhp?hl=en&as_sdt=0,5\r\n\r\n']) || null;
    const doi = cleanString(r['DOI']) || null;
    const issn = cleanString(r['ISSN no.']) || null;
    const coAuthors = cleanString(r["Other CO Author's "]) || null;
    const dateOfPub = parseExcelDate(r['Date of Publication'], new Date(2021, 0, 1))!;

    const hIndex = typeof r['h-Index'] === 'number' ? r['h-Index'] : parseFloat(r['h-Index']) || 0;

    // Parse Year from Vol/Issue/Year string or date
    const volStr = cleanString(r['Vol., Issue, Year, pp']);
    const yrMatch = volStr.match(/\b(19\d{2}|20\d{2})\b/);
    const pubYear = yrMatch ? parseInt(yrMatch[1], 10) : dateOfPub.getFullYear();

    try {
      await prisma.publication.create({
        data: {
          facultyId: faculty.id,
          academicYear,
          facultyName: cleanString(nameVal) || `${faculty.firstName} ${faculty.lastName}`,
          title,
          publicationName: pubName,
          publicationType,
          indexing: 'SCOPUS',
          hIndex,
          issn,
          doi,
          link: paperLink,
          apaCitation: apa,
          volume: volStr || null,
          year: pubYear,
          dateOfPublication: dateOfPub,
          coAuthors
        }
      });
      sum.imported++;
    } catch (err: any) {
      sum.flaggedUnmatched++;
      sum.details.push(`Row ${idx + 2} Error: ${err.message}`);
    }
  }
}

// ============================================================================
// MODULE 3: PATENTS & IPR
// ============================================================================
async function migratePatents(resolver: FacultyResolver) {
  const sum = summaries.patents;
  const filePath = path.resolve(__dirname, '../../../Patent (3).xlsx');
  const wb = XLSX.readFile(filePath);

  const sheets = ['Patent', 'Patent Before 2020'];
  for (const sheetName of sheets) {
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;

    const rows: any[] = XLSX.utils.sheet_to_json(ws);
    for (let idx = 0; idx < rows.length; idx++) {
      const r = rows[idx];
      sum.totalAnalyzed++;

      const title = cleanString(r['Patent Title']);
      if (!title) {
        sum.flaggedUnmatched++;
        sum.details.push(`[${sheetName}] Row ${idx + 2}: Missing patent title`);
        continue;
      }

      const facultyPI = cleanString(r['Faculty PI']);
      const faculty = resolver.resolve(facultyPI) || resolver.resolve(r['Faculty/Students Details']);
      if (!faculty) {
        sum.flaggedUnmatched++;
        sum.details.push(`[${sheetName}] Row ${idx + 2}: Unmatched faculty PI="${facultyPI}"`);
        continue;
      }

      const appNo = cleanString(r['Application No']) || null;
      const patentNo = cleanString(r['Patent No']) || null;

      // Deduplication check
      const existing = await prisma.patent.findFirst({
        where: {
          facultyId: faculty.id,
          OR: [
            { patentTitle: { equals: title, mode: 'insensitive' } },
            ...(appNo ? [{ applicationNo: appNo }] : []),
            ...(patentNo ? [{ patentNo: patentNo }] : [])
          ]
        }
      });

      if (existing) {
        sum.duplicatesSkipped++;
        continue;
      }

      const fileDate = parseExcelDate(r['Patent File Date'], new Date(2020, 0, 1))!;
      const pubDate = parseExcelDate(r['Published Date']);
      const grantDate = parseExcelDate(r['Granted date']);

      let status = 'Filed';
      const rawStatus = cleanString(r['Current Status']).toLowerCase();
      if (rawStatus.includes('grant') || grantDate) status = 'Granted';
      else if (rawStatus.includes('pub') || pubDate) status = 'Published';

      const acadYear = normalizeAcademicYear(r['Academic Year'], '2020-2021');

      try {
        await prisma.patent.create({
          data: {
            facultyId: faculty.id,
            academicYear: acadYear,
            patentType: cleanString(r['Patent Type']) || 'Design Patent',
            patentTitle: title,
            department: 'Mechanical Engineering',
            facultyPI: facultyPI || `${faculty.firstName} ${faculty.lastName}`,
            details: cleanString(r['Faculty/Students Details']) || null,
            patentAgency: cleanString(r['Patent Agency']) || null,
            registrationType: cleanString(r['Registered-National/International']) || 'National',
            applicationNo: appNo,
            fileDate,
            publishedDate: pubDate,
            publishedReference: cleanString(r['Published Refrence']) || null,
            patentNo,
            grantedDate: grantDate,
            grantedReference: cleanString(r['Grated Refrence']) || null,
            currentStatus: status,
            refLink: cleanString(r['Ref Link']) || null
          }
        });
        sum.imported++;
      } catch (err: any) {
        sum.flaggedUnmatched++;
        sum.details.push(`[${sheetName}] Row ${idx + 2} Error: ${err.message}`);
      }
    }
  }
}

// ============================================================================
// MODULE 4: SPONSORED & RESEARCH PROJECTS
// ============================================================================
async function migrateRdProjects(resolver: FacultyResolver) {
  const sum = summaries.rdProjects;
  const filePath = path.resolve(__dirname, '../../../R&D Projects (2).xlsx');
  const wb = XLSX.readFile(filePath);

  // 1. Sheet "Researd & Development"
  const rdWs = wb.Sheets['Researd & Development'];
  if (rdWs) {
    const raw: any[][] = XLSX.utils.sheet_to_json(rdWs, { header: 1 });
    // Row 0 is title, Row 1 is header, data starts at Row 2
    for (let i = 2; i < raw.length; i++) {
      const r = raw[i];
      if (!r || !r.some(c => c !== null && c !== undefined && String(c).trim() !== '')) continue;
      sum.totalAnalyzed++;

      const title = cleanString(r[3]);
      if (!title) {
        sum.flaggedUnmatched++;
        sum.details.push(`[R&D] Row ${i + 1}: Missing project title`);
        continue;
      }

      const facultyName = cleanString(r[1]);
      const faculty = resolver.resolve(facultyName) || resolver.resolve(r[2]);
      if (!faculty) {
        sum.flaggedUnmatched++;
        sum.details.push(`[R&D] Row ${i + 1}: Unmatched faculty "${facultyName}"`);
        continue;
      }

      // Deduplication check
      const existing = await prisma.project.findFirst({
        where: {
          facultyId: faculty.id,
          projectTitle: { equals: title, mode: 'insensitive' },
          category: 'Sponsored Research'
        }
      });

      if (existing) {
        sum.duplicatesSkipped++;
        continue;
      }

      const acadYear = normalizeAcademicYear(r[0], '2020-2021');
      const coPi = cleanString(r[2]) || null;
      const fundingAgency = cleanString(r[5]) || 'AICTE / Industry';
      const amountInLakhs = r[6];
      const amount = parseAmount(amountInLakhs, true);

      const fromDate = parseExcelDate(r[8], new Date(2020, 0, 1))!;
      const toDate = parseExcelDate(r[9], fromDate)!;

      const docLink = cleanString(r[10]) || null;
      const donorName = cleanString(r[11]) || null;
      const donorEmail = cleanString(r[12]) || null;
      const donorMobile = cleanString(r[13]) || null;
      const donorDesig = cleanString(r[14]) || null;
      const letterNo = cleanString(r[15]) || null;
      const sanctionDate = parseExcelDate(r[16]);
      const riilNo = cleanString(r[20]) || null;
      const role = cleanString(r[21]) || 'PI';
      const status = cleanString(r[22]) || 'Completed';
      const otherFaculty = cleanString(r[23]) || null;

      try {
        await prisma.project.create({
          data: {
            facultyId: faculty.id,
            academicYear: acadYear,
            projectTitle: title,
            role,
            status,
            facultyIncharge: facultyName || `${faculty.firstName} ${faculty.lastName}`,
            coPiFaculty: coPi,
            otherFaculty,
            category: 'Sponsored Research',
            fundingAgency,
            amount,
            durationFrom: fromDate,
            durationTo: toDate,
            donorContactName: donorName,
            donorEmail,
            donorMobile,
            donorDesignation: donorDesig,
            letterNo,
            sanctionDate,
            riilNo,
            hyperlinkDoc: docLink
          }
        });
        sum.imported++;
      } catch (err: any) {
        sum.flaggedUnmatched++;
        sum.details.push(`[R&D] Row ${i + 1} Error: ${err.message}`);
      }
    }
  }

  // 2. Sheet "R&D Before 2020"
  const beforeWs = wb.Sheets['R&D Before 2020'];
  if (beforeWs) {
    const raw: any[][] = XLSX.utils.sheet_to_json(beforeWs, { header: 1 });
    // Row 0 is header, data starts Row 1
    for (let i = 1; i < raw.length; i++) {
      const r = raw[i];
      if (!r || !r.some(c => c !== null && c !== undefined && String(c).trim() !== '')) continue;
      sum.totalAnalyzed++;

      const title = cleanString(r[2]);
      if (!title) {
        sum.flaggedUnmatched++;
        sum.details.push(`[R&D Before 2020] Row ${i + 1}: Missing title`);
        continue;
      }

      const facultyName = cleanString(r[1]);
      const faculty = resolver.resolve(facultyName);
      if (!faculty) {
        sum.flaggedUnmatched++;
        sum.details.push(`[R&D Before 2020] Row ${i + 1}: Unmatched faculty "${facultyName}"`);
        continue;
      }

      const existing = await prisma.project.findFirst({
        where: {
          facultyId: faculty.id,
          projectTitle: { equals: title, mode: 'insensitive' },
          category: 'Sponsored Research'
        }
      });

      if (existing) {
        sum.duplicatesSkipped++;
        continue;
      }

      const acadYear = normalizeAcademicYear(r[0], '2016-2017');
      const fundingAgency = cleanString(r[3]) || 'Research Agency';
      const amount = parseAmount(r[4], true);
      const fromDate = parseExcelDate(r[6], new Date(2016, 0, 1))!;
      const toDate = parseExcelDate(r[7], fromDate)!;
      const riilNo = cleanString(r[8]) || null;
      const role = cleanString(r[9]) || 'PI';
      const docLink = cleanString(r[10]) || cleanString(r[12]) || null;
      const status = cleanString(r[11]) || 'Completed';

      try {
        await prisma.project.create({
          data: {
            facultyId: faculty.id,
            academicYear: acadYear,
            projectTitle: title,
            role,
            status,
            facultyIncharge: facultyName || `${faculty.firstName} ${faculty.lastName}`,
            category: 'Sponsored Research',
            fundingAgency,
            amount,
            durationFrom: fromDate,
            durationTo: toDate,
            riilNo,
            hyperlinkDoc: docLink
          }
        });
        sum.imported++;
      } catch (err: any) {
        sum.flaggedUnmatched++;
        sum.details.push(`[R&D Before 2020] Row ${i + 1} Error: ${err.message}`);
      }
    }
  }
}

// ============================================================================
// MODULE 5: CONSULTANCY & ADVISORY SERVICES
// ============================================================================
async function migrateConsultancy(resolver: FacultyResolver) {
  const sum = summaries.consultancy;
  const filePath = path.resolve(__dirname, '../../../Consultancy (1).xlsx');
  const wb = XLSX.readFile(filePath);

  for (const sheetName of wb.SheetNames) {
    if (['Data', 'Chart'].includes(sheetName)) continue;
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;

    const raw: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
    if (raw.length === 0) continue;

    // Detect header row index
    let headerRowIdx = -1;
    for (let r = 0; r < Math.min(3, raw.length); r++) {
      const rowStr = raw[r].map(c => cleanString(c).toLowerCase()).join(' ');
      if (
        rowStr.includes('faculty') ||
        rowStr.includes('pi') ||
        rowStr.includes('client') ||
        rowStr.includes('project code') ||
        rowStr.includes('description') ||
        rowStr.includes('amount') ||
        rowStr.includes('sr')
      ) {
        headerRowIdx = r;
        break;
      }
    }

    // Special case for 2020-21: it has no header, raw rows start with [Year, PI, null, Description, Client, AmountInLakh, ...]
    const isDirectData = headerRowIdx === -1;
    const startRow = isDirectData ? 0 : headerRowIdx + 1;
    const headers = isDirectData ? [] : raw[headerRowIdx].map(c => cleanString(c).toLowerCase());

    for (let i = startRow; i < raw.length; i++) {
      const r = raw[i];
      if (!r || !r.some(c => c !== null && c !== undefined && String(c).trim() !== '')) continue;
      sum.totalAnalyzed++;

      let acadYear = '2023-2024';
      let facultyName = '';
      let coPi = '';
      let title = '';
      let client = '';
      let amount = 0;
      let approvalDate: Date | null = null;
      let projectCode = '';
      let docLink = '';

      if (isDirectData) {
        // e.g. Sheet 2020-21: [Year, PI, null, Description, Client, AmountInLakh, ApprovalDate, From, To, Duration]
        acadYear = cleanString(r[0]);
        facultyName = cleanString(r[1]);
        title = cleanString(r[3]);
        client = cleanString(r[4]);
        amount = parseAmount(r[5], true); // In Lakhs
        approvalDate = parseExcelDate(r[6]);
      } else {
        // Map by header names
        headers.forEach((h, colIdx) => {
          const val = r[colIdx];
          if (val === undefined || val === null) return;
          if (h.includes('academic') || (h === 'year' && !acadYear)) acadYear = cleanString(val);
          else if (h === 'pi' || h === 'faculty_pi' || h === 'faculty' || h === 'nameoffaculty' || h === 'name') facultyName = cleanString(val);
          else if (h.includes('co pi') || h.includes('copi')) coPi = cleanString(val);
          else if (h.includes('description') || h.includes('projecttitle') || h.includes('work')) title = cleanString(val);
          else if (h.includes('client') || h.includes('funding')) client = cleanString(val);
          else if (h.includes('approved amount') || h.includes('amount in inr') || h.includes('amount')) {
            if (!amount) amount = parseAmount(val, h.includes('lakh'));
          } else if (h.includes('approval date') || h.includes('date')) {
            if (!approvalDate) approvalDate = parseExcelDate(val);
          } else if (h.includes('project code') || h === 'cw') {
            if (!projectCode) projectCode = cleanString(val);
          } else if (h.includes('pdf') || h.includes('link')) {
            if (!docLink) docLink = cleanString(val);
          }
        });
      }

      if (!title) {
        title = projectCode ? `Consultancy Work (${projectCode})` : 'Consultancy Advisory Work';
      }

      const faculty = resolver.resolve(facultyName) || resolver.resolve(coPi) || resolver.getDefaultHod();
      if (!faculty) {
        sum.flaggedUnmatched++;
        sum.details.push(`[${sheetName}] Row ${i + 1}: Unmatched faculty "${facultyName}"`);
        continue;
      }

      // Deduplication check
      const existing = await prisma.project.findFirst({
        where: {
          facultyId: faculty.id,
          category: 'Consultancy',
          OR: [
            { projectTitle: { equals: title, mode: 'insensitive' } },
            ...(projectCode ? [{ letterNo: projectCode }] : [])
          ]
        }
      });

      if (existing) {
        sum.duplicatesSkipped++;
        continue;
      }

      const dateFrom = approvalDate || new Date(2023, 0, 1);
      const dateTo = dateFrom;
      const normalizedYear = normalizeAcademicYear(acadYear, '2023-2024');

      try {
        await prisma.project.create({
          data: {
            facultyId: faculty.id,
            academicYear: normalizedYear,
            projectTitle: title,
            role: 'PI',
            status: 'Completed',
            facultyIncharge: facultyName || `${faculty.firstName} ${faculty.lastName}`,
            coPiFaculty: coPi || null,
            category: 'Consultancy',
            fundingAgency: client || 'Private / Government Client',
            amount,
            durationFrom: dateFrom,
            durationTo: dateTo,
            letterNo: projectCode || null,
            sanctionDate: approvalDate,
            hyperlinkDoc: docLink || null
          }
        });
        sum.imported++;
      } catch (err: any) {
        sum.flaggedUnmatched++;
        sum.details.push(`[${sheetName}] Row ${i + 1} Error: ${err.message}`);
      }
    }
  }
}

// ============================================================================
// MODULE 6: TRAINING / FDPS / STTPS
// ============================================================================
async function migrateFdp(resolver: FacultyResolver) {
  const sum = summaries.fdp;
  const filePath = path.resolve(__dirname, '../../../FDP (1).xlsx');
  const wb = XLSX.readFile(filePath);

  for (const sheetName of wb.SheetNames) {
    if (['International Travel', 'Data'].includes(sheetName)) continue;
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;

    const raw: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
    if (raw.length <= 1) continue;

    const headers = raw[0].map(c => cleanString(c).toLowerCase());
    for (let i = 1; i < raw.length; i++) {
      const r = raw[i];
      if (!r || !r.some(c => c !== null && c !== undefined && String(c).trim() !== '')) continue;
      sum.totalAnalyzed++;

      let facultyName = '';
      let title = '';
      let eventType = 'FDP';
      let role = sheetName.toLowerCase().includes('atte') ? 'Participant' : 'Organizer';
      let organizer = '';
      let fromDate: Date | null = null;
      let toDate: Date | null = null;
      let durationStr = '';
      let venue = '';
      let docLink = '';
      let noOfParticipants: number | null = null;
      let expertName = '';
      let expertDesig = '';
      let beneficiaries = '';
      let sponsoredBy = '';

      headers.forEach((h, colIdx) => {
        const val = r[colIdx];
        if (val === undefined || val === null) return;

        if (h.includes('faculty') || h === 'name ') facultyName = cleanString(val);
        else if (h === 'title' || h.includes('title of fdp')) title = cleanString(val);
        else if (h.includes('organized/ attended') || h.includes('participation as')) {
          const rawRole = cleanString(val).toLowerCase();
          if (rawRole.includes('attend') || rawRole.includes('participant')) role = 'Participant';
          else if (rawRole.includes('resource')) role = 'Resource Person';
          else if (rawRole.includes('organi')) role = 'Organizer';
        } else if (h.includes('seminars / workshop') || h.includes('session organized')) {
          eventType = cleanString(val) || 'FDP';
        } else if (h === 'organizer' || h === 'orgainised by') organizer = cleanString(val);
        else if (h === 'from' || h === 'from date' || (h === 'date' && !fromDate)) fromDate = parseExcelDate(val);
        else if (h === 'to') toDate = parseExcelDate(val);
        else if (h.includes('duration') || h.includes('days')) durationStr = cleanString(val);
        else if (h.includes('venue')) venue = cleanString(val);
        else if (h.includes('pdf') || h.includes('link')) docLink = cleanString(val);
        else if (h.includes('participants')) {
          const num = parseInt(cleanString(val), 10);
          if (!isNaN(num)) noOfParticipants = num;
        } else if (h.includes('expert') && !h.includes('designation') && !h.includes('organisation')) expertName = cleanString(val);
        else if (h.includes('designation of expert')) expertDesig = cleanString(val);
        else if (h.includes('beneficiaries')) beneficiaries = cleanString(val);
        else if (h.includes('sponsored by')) sponsoredBy = cleanString(val);
      });

      if (!title) {
        title = `${eventType} Program`;
      }

      const faculty = resolver.resolve(facultyName);
      if (!faculty) {
        sum.flaggedUnmatched++;
        sum.details.push(`[${sheetName}] Row ${i + 1}: Unmatched faculty "${facultyName}"`);
        continue;
      }

      const startDate = fromDate || new Date(2021, 0, 1);
      const endDate = toDate || startDate;
      const durationDays = parseDurationDays(durationStr, startDate, endDate);

      // Deduplication check
      const existing = await prisma.event.findFirst({
        where: {
          facultyId: faculty.id,
          name: { equals: title, mode: 'insensitive' },
          startDate
        }
      });

      if (existing) {
        sum.duplicatesSkipped++;
        continue;
      }

      try {
        await prisma.event.create({
          data: {
            facultyId: faculty.id,
            name: title,
            type: eventType.slice(0, 50),
            role,
            location: venue || null,
            organizer: organizer || 'Mechanical Engineering Department',
            startDate,
            endDate,
            durationDays,
            noOfParticipants,
            sponsoredBy: sponsoredBy || null,
            expertName: expertName || null,
            expertDesignation: expertDesig || null,
            beneficiaries: beneficiaries || null,
            proofUrl: docLink || null
          }
        });
        sum.imported++;
      } catch (err: any) {
        sum.flaggedUnmatched++;
        sum.details.push(`[${sheetName}] Row ${i + 1} Error: ${err.message}`);
      }
    }
  }
}

// ============================================================================
// MODULE 7: MEMORANDUMS OF UNDERSTANDING (MoU)
// ============================================================================
async function migrateMou(resolver: FacultyResolver) {
  const sum = summaries.mou;
  const filePath = path.resolve(__dirname, '../../../MOU.xlsx');
  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets['MoU'];
  if (!ws) return;

  const raw: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
  // Row 0 & 1 are headers, data starts at Row 2
  for (let i = 2; i < raw.length; i++) {
    const r = raw[i];
    if (!r || !r.some(c => c !== null && c !== undefined && String(c).trim() !== '')) continue;
    sum.totalAnalyzed++;

    const collaboratingOrg = cleanString(r[5]);
    if (!collaboratingOrg) {
      sum.flaggedUnmatched++;
      sum.details.push(`Row ${i + 1}: Missing collaborating organization`);
      continue;
    }

    const facultyCoordRaw = cleanString(r[2]);
    let faculty = resolver.resolve(facultyCoordRaw);
    let coCoord = '';

    // If multiple faculty names separated by newline or slash
    if (facultyCoordRaw.includes('\n') || facultyCoordRaw.includes('/')) {
      const parts = facultyCoordRaw.split(/[\n\/]/).map(p => cleanString(p));
      faculty = resolver.resolve(parts[0]);
      if (parts.length > 1) coCoord = parts[1];
    }

    // Fallback to department HOD for institute-level MoUs
    if (!faculty) {
      faculty = resolver.getDefaultHod();
    }

    const signingDate = parseExcelDate(r[6]);
    const expiryDate = parseExcelDate(r[7]);

    // Deduplication check
    const existing = await prisma.mou.findFirst({
      where: {
        collaboratingOrg: { equals: collaboratingOrg, mode: 'insensitive' },
        ...(signingDate ? { signingDate } : {})
      }
    });

    if (existing) {
      sum.duplicatesSkipped++;
      continue;
    }

    const acadYear = normalizeAcademicYear(r[1], '2023-2024');
    const orgType = cleanString(r[4]) || cleanString(r[3]) || 'Industry';
    const description = cleanString(r[8]) || null;
    const amount = parseAmount(r[9]);
    const scope = cleanString(r[10]) || null;
    const contactPerson = cleanString(r[11]) || null;
    const contactPhone = cleanString(r[12]) || null;
    const contactEmail = cleanString(r[13]) || null;
    const contactDesig = cleanString(r[14]) || null;
    const proofDoc = cleanString(r[16]) || null;

    let validity = '';
    if (signingDate && expiryDate) {
      const diffYears = Math.round((expiryDate.getTime() - signingDate.getTime()) / (1000 * 60 * 60 * 24 * 365));
      validity = `${Math.max(1, diffYears)} Years`;
    }

    try {
      await prisma.mou.create({
        data: {
          facultyId: faculty.id,
          academicYear: acadYear,
          facultyCoordinator: facultyCoordRaw || `${faculty.firstName} ${faculty.lastName}`,
          coFacultyCoordinator: coCoord || null,
          organizationType: orgType,
          collaboratingOrg,
          signingDate,
          expiryDate,
          validityDuration: validity || null,
          description,
          scope,
          financialCommitment: amount || null,
          contactPerson,
          contactPersonDesignation: contactDesig,
          contactEmail,
          contactPhone,
          signedMouUrl: proofDoc
        }
      });
      sum.imported++;
    } catch (err: any) {
      sum.flaggedUnmatched++;
      sum.details.push(`Row ${i + 1} Error: ${err.message}`);
    }
  }
}

// ============================================================================
// MAIN RUNNER & CONSOLE REPORT
// ============================================================================
async function main() {
  console.log(`\n================================================================================`);
  console.log(`   AUTOMATED DATA MIGRATION & SEEDING SCRIPT: MECHANICAL DEPARTMENT EXCEL FILES   `);
  console.log(`================================================================================\n`);

  console.log(`[1/8] Initializing Faculty Resolver Engine...`);
  const resolver = new FacultyResolver();
  await resolver.init();
  console.log(`      Faculty Resolver initialized successfully.\n`);

  console.log(`[2/8] Migrating Experience Details (Mech-Faculty-Experience.xlsx)...`);
  await migrateExperience(resolver);

  console.log(`[3/8] Migrating Research Publications (MED-Publications (3).xlsx)...`);
  await migratePublications(resolver);

  console.log(`[4/8] Migrating Patents & IPR (Patent (3).xlsx)...`);
  await migratePatents(resolver);

  console.log(`[5/8] Migrating Sponsored & Research Projects (R&D Projects (2).xlsx)...`);
  await migrateRdProjects(resolver);

  console.log(`[6/8] Migrating Consultancy & Advisory Services (Consultancy (1).xlsx)...`);
  await migrateConsultancy(resolver);

  console.log(`[7/8] Migrating Training / FDPs / STTPs (FDP (1).xlsx)...`);
  await migrateFdp(resolver);

  console.log(`[8/8] Migrating Memorandums of Understanding (MOU.xlsx)...`);
  await migrateMou(resolver);

  // Print Summary Table Report
  console.log(`\n================================================================================`);
  console.log(`                           DATA MIGRATION SUMMARY REPORT                         `);
  console.log(`================================================================================`);

  const reportData = Object.values(summaries).map(s => ({
    'Target Module': s.moduleName,
    'Source File': s.sourceFile,
    'Total Analyzed': s.totalAnalyzed,
    'Successfully Imported': s.imported,
    'Skipped Duplicates': s.duplicatesSkipped,
    'Flagged / Unmatched': s.flaggedUnmatched
  }));

  console.table(reportData);

  const totalAnalyzed = Object.values(summaries).reduce((acc, s) => acc + s.totalAnalyzed, 0);
  const totalImported = Object.values(summaries).reduce((acc, s) => acc + s.imported, 0);
  const totalDuplicates = Object.values(summaries).reduce((acc, s) => acc + s.duplicatesSkipped, 0);
  const totalFlagged = Object.values(summaries).reduce((acc, s) => acc + s.flaggedUnmatched, 0);

  console.log(`\n--------------------------------------------------------------------------------`);
  console.log(`TOTALS ACROSS ALL MODULES:`);
  console.log(`  Total Rows Analyzed:          ${totalAnalyzed}`);
  console.log(`  Successfully Imported:        ${totalImported}`);
  console.log(`  Skipped Duplicate Records:    ${totalDuplicates}`);
  console.log(`  Flagged / Unmatched Records:  ${totalFlagged}`);
  console.log(`--------------------------------------------------------------------------------\n`);

  // Log samples of flagged issues if any
  for (const s of Object.values(summaries)) {
    if (s.details.length > 0) {
      console.log(`Flagged / Unmatched Sample Logs for [${s.moduleName}]:`);
      s.details.slice(0, 5).forEach(d => console.log(`  - ${d}`));
      if (s.details.length > 5) {
        console.log(`  ... and ${s.details.length - 5} more flagged entries.`);
      }
      console.log('');
    }
  }

  console.log(`Migration script execution completed successfully.`);
}

main()
  .catch(err => {
    console.error('Fatal Migration Error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
