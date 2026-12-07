import React, { useState, useMemo, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, MenuItem, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  InputAdornment, IconButton, Divider, Tooltip, CircularProgress, Stack,
  Popover, Checkbox, FormControlLabel
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  OpenInNew as OpenInNewIcon,
  CheckCircle as CheckCircleIcon,
  Checklist as ChecklistIcon,
  PlayArrow as PlayArrowIcon,
  RestartAlt as RestartAltIcon,
  FileDownload as FileDownloadIcon,
  TableChart as TableChartIcon,
  FilterAlt as FilterAltIcon,
  FilterList as FilterListIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import { formatAcademicYearRelative, getCurrentAcademicYear } from '../../utils/academicYear';

export type SectionReportType =
  | 'faculty_info'
  | 'publications'
  | 'patents'
  | 'projects'
  | 'consultancy'
  | 'events'
  | 'experience'
  | 'memberships'
  | 'awards'
  | 'industry'
  | 'mou';

interface FacultySectionReportsProps {
  reportType: SectionReportType;
  facultyList: any[];
  availableDepartments: string[];
  viewableAcademicYears: string[];
  loadingFaculty?: boolean;
  onFetchFacultyData?: () => Promise<void> | void;
  onExportDataReady?: (data: { headers: string[]; rows: (string | number)[][]; filename: string }) => void;
}

export interface ColumnDef {
  id: string;
  label: string;
  defaultVisible: boolean;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
}

export const parseStartYear = (val?: string | number | null): number | null => {
  if (val === null || val === undefined) return null;
  const clean = String(val).trim();
  if (!clean || clean === '-') return null;
  if (/^current$/i.test(clean)) {
    const cayMatch = getCurrentAcademicYear().match(/(\d{4})/);
    return cayMatch ? parseInt(cayMatch[1], 10) : null;
  }
  const m = clean.match(/(\d{4})/);
  return m ? parseInt(m[1], 10) : null;
};

export const getAcademicYearStartFromDate = (dateVal?: string | Date | null): number | null => {
  if (!dateVal) return null;
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return null;
  const month = d.getMonth(); // 0=Jan .. 5=Jun .. 11=Dec
  return month >= 5 ? d.getFullYear() : d.getFullYear() - 1;
};

export const formatAcademicYearFromDate = (dateVal?: string | Date | null): string => {
  const start = getAcademicYearStartFromDate(dateVal);
  return start !== null ? `${start}-${start + 1}` : '-';
};

export const matchesAcademicYear = (
  selectedYear: string,
  opts: {
    academicYear?: string | null;
    year?: number | string | null;
    dates?: Array<string | Date | null | undefined>;
    startDate?: string | Date | null;
    endDate?: string | Date | null;
    createdAt?: string | Date | null;
  }
): boolean => {
  if (!selectedYear || selectedYear === 'All Years') return true;
  const targetStart = parseStartYear(selectedYear);
  if (targetStart === null) return true;

  if (opts.academicYear && opts.academicYear !== '-') {
    const recStart = parseStartYear(opts.academicYear);
    if (recStart !== null) return recStart === targetStart;
  }

  const hasStart = Boolean(opts.startDate && !isNaN(new Date(opts.startDate).getTime()));
  const hasEnd = Boolean(opts.endDate && !isNaN(new Date(opts.endDate).getTime()));
  if (hasStart || hasEnd) {
    const yearStart = new Date(`${targetStart}-06-01T00:00:00`);
    const yearEnd = new Date(`${targetStart + 1}-05-31T23:59:59`);
    if (hasStart && new Date(opts.startDate as any) > yearEnd) return false;
    if (hasEnd && new Date(opts.endDate as any) < yearStart) return false;
    return true;
  }

  if (opts.dates && opts.dates.length > 0) {
    const validDates = opts.dates.filter(d => d && !isNaN(new Date(d as any).getTime()));
    if (validDates.length > 0) {
      return validDates.some(d => getAcademicYearStartFromDate(d) === targetStart);
    }
  }

  if (opts.year !== null && opts.year !== undefined && String(opts.year).trim() !== '' && String(opts.year).trim() !== '-') {
    const yrNum = parseStartYear(opts.year);
    if (yrNum !== null) return yrNum === targetStart;
  }

  if (opts.createdAt) {
    const cStart = getAcademicYearStartFromDate(opts.createdAt);
    if (cStart !== null) return cStart === targetStart;
  }

  return false;
};

export const formatDate = (date: any) => {
  if (!date) return '-';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-GB'); // DD/MM/YYYY
  } catch {
    return '-';
  }
};

export const formatExperienceDuration = (startDate: any, endDate?: any) => {
  if (!startDate) return '-';
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return '-';
  let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
  if (months < 0) months = 0;
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (remainingMonths > 0) parts.push(`${remainingMonths} mo${remainingMonths > 1 ? 's' : ''}`);
  return parts.length > 0 ? parts.join(' ') : '< 1 mo';
};

export const renderProofLink = (url?: string | null, label = 'View') => {
  if (!url || url === '-' || url.trim() === '') {
    return <Typography variant="caption" color="text.secondary">—</Typography>;
  }
  const cleanUrl = url.startsWith('http') ? url : (url.startsWith('/') ? url : `/${url}`);
  return (
    <Button
      size="small"
      variant="outlined"
      color="primary"
      href={cleanUrl}
      target="_blank"
      rel="noopener noreferrer"
      startIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
      sx={{ textTransform: 'none', py: 0.25, px: 1, fontSize: '0.72rem', borderRadius: 1 }}
    >
      {label}
    </Button>
  );
};

// Column definitions for each module
export const COLUMN_DEFS: Record<SectionReportType, ColumnDef[]> = {
  faculty_info: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'misNo', label: 'MIS No.', defaultVisible: true },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 180 },
    { id: 'designation', label: 'Designation', defaultVisible: true, minWidth: 160 },
    { id: 'highestQualification', label: 'Highest Qualification', defaultVisible: true },
    { id: 'gender', label: 'Gender', defaultVisible: true },
    { id: 'caste', label: 'Caste', defaultVisible: true },
    { id: 'dob', label: 'DOB', defaultVisible: true },
    { id: 'contactNo', label: 'Contact Number', defaultVisible: true },
    { id: 'universityEmail', label: 'University Email ID', defaultVisible: true, minWidth: 180 },
    { id: 'presentAddress', label: 'Present Address', defaultVisible: true, minWidth: 200 },
    { id: 'natureOfAssociation', label: 'Nature of Association', defaultVisible: true },
    { id: 'dateOfJoining', label: 'Date of Joining', defaultVisible: true },
    { id: 'currentlyAssociated', label: 'Currently Associated', defaultVisible: true, align: 'center' },
    { id: 'panNo', label: 'PAN No.', defaultVisible: true },
    { id: 'apaarId', label: 'APAAR faculty ID*(if any)', defaultVisible: true },
    { id: 'university', label: 'University', defaultVisible: true, minWidth: 180 },
    { id: 'areaOfSpecialization', label: 'Area of Specialization', defaultVisible: true, minWidth: 180 },
    { id: 'dateOfJoiningDepartment', label: 'Date of Joining in Department (if transfer)', defaultVisible: true },
    { id: 'designationAtJoining', label: 'Designation at Time Joining in this Institution', defaultVisible: true, minWidth: 180 },
    { id: 'dateDesignatedAsProfessor', label: 'Date Designated as Prof./Assoc. Prof.', defaultVisible: true },
    { id: 'contractType', label: 'Contractual Type (Full time / Part time)', defaultVisible: true },
    { id: 'dateOfLeaving', label: 'Date of Leaving (if Currently Associated = No)', defaultVisible: true },
    { id: 'experienceInCurrentInstitute', label: 'Experience in Current Institute (Years)', defaultVisible: true }
  ],
  publications: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 180 },
    { id: 'paperTitle', label: 'Paper Title', defaultVisible: true, minWidth: 240 },
    { id: 'journalConferenceName', label: 'Journal/Conference Name', defaultVisible: true, minWidth: 200 },
    { id: 'publisherName', label: 'Publisher Name', defaultVisible: true },
    { id: 'type', label: 'Type', defaultVisible: true },
    { id: 'indexing', label: 'Indexing', defaultVisible: true },
    { id: 'quartile', label: 'Quartile', defaultVisible: true },
    { id: 'volume', label: 'Volume', defaultVisible: true },
    { id: 'issue', label: 'Issue', defaultVisible: true },
    { id: 'pages', label: 'Pages', defaultVisible: true },
    { id: 'doi', label: 'DOI', defaultVisible: true },
    { id: 'dateOfPublication', label: 'Date of Publication', defaultVisible: true },
    { id: 'hyperlink', label: 'Hyperlink / Proof', defaultVisible: true, align: 'center' }
  ],
  patents: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 180 },
    { id: 'patentType', label: 'Patent Type', defaultVisible: true },
    { id: 'titleOfInvention', label: 'Title of Invention', defaultVisible: true, minWidth: 240 },
    { id: 'applicationNumber', label: 'Application Number', defaultVisible: true },
    { id: 'patentNumber', label: 'Patent Number', defaultVisible: true },
    { id: 'filingDate', label: 'Filing Date', defaultVisible: true },
    { id: 'publicationDate', label: 'Publication Date', defaultVisible: true },
    { id: 'grantedDate', label: 'Granted Date', defaultVisible: true },
    { id: 'status', label: 'Status', defaultVisible: true },
    { id: 'proofLink', label: 'Proof Link', defaultVisible: true, align: 'center' }
  ],
  projects: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyIncharge', label: 'Faculty In-charge (PI)', defaultVisible: true, minWidth: 180 },
    { id: 'coPi', label: 'Co-PI', defaultVisible: true },
    { id: 'projectTitle', label: 'Project Title', defaultVisible: true, minWidth: 240 },
    { id: 'fundingAgency', label: 'Funding Agency', defaultVisible: true },
    { id: 'category', label: 'Category', defaultVisible: true },
    { id: 'sanctionedAmount', label: 'Sanctioned Amount', defaultVisible: true },
    { id: 'status', label: 'Status', defaultVisible: true },
    { id: 'startDate', label: 'Start Date', defaultVisible: true },
    { id: 'endDate', label: 'End Date', defaultVisible: true },
    { id: 'viewAttachment', label: 'Attachment', defaultVisible: true, align: 'center' }
  ],
  consultancy: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyConsultant', label: 'Faculty Consultant (PI)', defaultVisible: true, minWidth: 180 },
    { id: 'coConsultant', label: 'Co-Consultant', defaultVisible: true },
    { id: 'titleWork', label: 'Title/Description of Work', defaultVisible: true, minWidth: 220 },
    { id: 'clientAgency', label: 'Client/Sponsoring Agency', defaultVisible: true },
    { id: 'consultancyAmount', label: 'Consultancy Amount', defaultVisible: true },
    { id: 'status', label: 'Status', defaultVisible: true },
    { id: 'duration', label: 'Duration', defaultVisible: true },
    { id: 'deliverablesRemarks', label: 'Deliverables/Remarks', defaultVisible: true, minWidth: 180 },
    { id: 'attachmentLink', label: 'Attachment Link', defaultVisible: true, align: 'center' }
  ],
  events: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 180 },
    { id: 'eventName', label: 'Event Name', defaultVisible: true, minWidth: 220 },
    { id: 'type', label: 'Type', defaultVisible: true },
    { id: 'role', label: 'Role', defaultVisible: true },
    { id: 'durationDays', label: 'Duration (Days)', defaultVisible: true },
    { id: 'startDate', label: 'Start Date', defaultVisible: true },
    { id: 'endDate', label: 'End Date', defaultVisible: true },
    { id: 'numberOfParticipants', label: 'Participants', defaultVisible: true, align: 'center' },
    { id: 'sponsoredBy', label: 'Sponsored By', defaultVisible: true },
    { id: 'expertDetails', label: 'Expert Details', defaultVisible: true },
    { id: 'beneficiaries', label: 'Beneficiaries', defaultVisible: true },
    { id: 'proofDocumentLink', label: 'Proof Document', defaultVisible: true, align: 'center' }
  ],
  experience: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 180 },
    { id: 'experienceType', label: 'Experience Type', defaultVisible: true },
    { id: 'organizationName', label: 'Organization Name', defaultVisible: true, minWidth: 200 },
    { id: 'designation', label: 'Designation', defaultVisible: true },
    { id: 'startDate', label: 'Start Date', defaultVisible: true },
    { id: 'endDate', label: 'End Date', defaultVisible: true },
    { id: 'totalExperience', label: 'Total Experience', defaultVisible: true },
    { id: 'proofDocumentLink', label: 'Proof Document', defaultVisible: true, align: 'center' }
  ],
  memberships: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 180 },
    { id: 'societyBodyName', label: 'Society/Body Name', defaultVisible: true, minWidth: 200 },
    { id: 'membershipType', label: 'Membership Type', defaultVisible: true },
    { id: 'membershipId', label: 'Membership ID', defaultVisible: true },
    { id: 'grade', label: 'Grade', defaultVisible: true },
    { id: 'proofDocumentLink', label: 'Proof Document', defaultVisible: true, align: 'center' }
  ],
  awards: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 180 },
    { id: 'awardTitle', label: 'Award Title', defaultVisible: true, minWidth: 220 },
    { id: 'awardingAgency', label: 'Awarding Agency', defaultVisible: true },
    { id: 'awardYear', label: 'Award Year', defaultVisible: true },
    { id: 'description', label: 'Description', defaultVisible: true, minWidth: 200 },
    { id: 'proofLink', label: 'Proof Link', defaultVisible: true, align: 'center' }
  ],
  industry: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 180 },
    { id: 'titleTopic', label: 'Title/Topic', defaultVisible: true, minWidth: 220 },
    { id: 'companyName', label: 'Company Name', defaultVisible: true },
    { id: 'locationPlace', label: 'Location/Place', defaultVisible: true },
    { id: 'duration', label: 'Duration', defaultVisible: true },
    { id: 'outcomes', label: 'Outcomes', defaultVisible: true, minWidth: 180 },
    { id: 'proofLink', label: 'Proof Link', defaultVisible: true, align: 'center' }
  ],
  mou: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 60, align: 'center' },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 160 },
    { id: 'primaryCoordinator', label: 'Primary Coordinator', defaultVisible: true, minWidth: 180 },
    { id: 'coCoordinator', label: 'Co-Coordinator', defaultVisible: true },
    { id: 'collaboratingOrg', label: 'Collaborating Organization', defaultVisible: true, minWidth: 220 },
    { id: 'orgType', label: 'Organization Type', defaultVisible: true },
    { id: 'mouSigningDate', label: 'Signing Date', defaultVisible: true },
    { id: 'durationValidity', label: 'Duration/Validity', defaultVisible: true },
    { id: 'expiryDate', label: 'Expiry Date', defaultVisible: true },
    { id: 'financialCommitment', label: 'Financial Commitment', defaultVisible: true },
    { id: 'actualFundsReceived', label: 'Actual Funds Received', defaultVisible: true },
    { id: 'description', label: 'Description', defaultVisible: true, minWidth: 200 },
    { id: 'scope', label: 'Scope of MoU', defaultVisible: true },
    { id: 'status', label: 'Status', defaultVisible: true },
    { id: 'signedMouLink', label: 'Signed MoU', defaultVisible: true, align: 'center' },
    { id: 'activityReportLink', label: 'Activity Report', defaultVisible: true, align: 'center' }
  ]
};

interface FilterState {
  searchTerm: string;

  // 1. Faculty Info
  infoYear: string;
  infoDept: string;
  infoDesignation: string;
  infoQualification: string;
  infoNature: string;
  infoCurrentlyAssoc: string;
  infoSortBy: 'name_asc' | 'desig' | 'qual' | 'doj';

  // 2. Publications
  pubYear: string;
  pubDept: string;
  pubFaculty: string;
  pubType: string;
  pubIndexing: string;
  pubQuartile: string;

  // 3. Patents
  patYear: string;
  patDept: string;
  patFaculty: string;
  patType: string;
  patStatus: string;

  // 4. Projects
  projYear: string;
  projDept: string;
  projFaculty: string;
  projCategory: string;
  projStatus: string;

  // 5. Consultancy
  consYear: string;
  consDept: string;
  consFaculty: string;
  consStatus: string;
  consSortBy: 'amount_desc' | 'amount_asc' | 'year_desc' | 'year_asc';

  // 6. Events
  evYear: string;
  evDept: string;
  evFaculty: string;
  evType: string;
  evRole: string;

  // 7. Experience
  expDept: string;
  expFaculty: string;
  expType: string;

  // 8. Memberships
  memYear: string;
  memDept: string;
  memFaculty: string;
  memType: string;

  // 9. Awards
  awardYear: string;
  awardDept: string;
  awardFaculty: string;
  awardAgency: string;

  // 10. Industry
  indYear: string;
  indDept: string;
  indFaculty: string;
  indCompany: string;

  // 11. MoU
  mouYear: string;
  mouDept: string;
  mouCoordinator: string;
  mouOrgType: string;
  mouStatus: string;
}

const DEFAULT_FILTERS: FilterState = {
  searchTerm: '',

  infoYear: 'All Years',
  infoDept: 'All Departments',
  infoDesignation: 'All Designations',
  infoQualification: 'All Qualifications',
  infoNature: 'All Natures',
  infoCurrentlyAssoc: 'All',
  infoSortBy: 'name_asc',

  pubYear: 'All Years',
  pubDept: 'All Departments',
  pubFaculty: 'All Faculty',
  pubType: 'All Types',
  pubIndexing: 'All Indexing',
  pubQuartile: 'All Quartiles',

  patYear: 'All Years',
  patDept: 'All Departments',
  patFaculty: 'All Faculty',
  patType: 'All Types',
  patStatus: 'All Statuses',

  projYear: 'All Years',
  projDept: 'All Departments',
  projFaculty: 'All Faculty',
  projCategory: 'All Categories',
  projStatus: 'All Statuses',

  consYear: 'All Years',
  consDept: 'All Departments',
  consFaculty: 'All Faculty',
  consStatus: 'All Statuses',
  consSortBy: 'amount_desc',

  evYear: 'All Years',
  evDept: 'All Departments',
  evFaculty: 'All Faculty',
  evType: 'All Types',
  evRole: 'All Roles',

  expDept: 'All Departments',
  expFaculty: 'All Faculty',
  expType: 'All Types',

  memYear: 'All Years',
  memDept: 'All Departments',
  memFaculty: 'All Faculty',
  memType: 'All Types',

  awardYear: 'All Years',
  awardDept: 'All Departments',
  awardFaculty: 'All Faculty',
  awardAgency: 'All Agencies',

  indYear: 'All Years',
  indDept: 'All Departments',
  indFaculty: 'All Faculty',
  indCompany: 'All Companies',

  mouYear: 'All Years',
  mouDept: 'All Departments',
  mouCoordinator: 'All Coordinators',
  mouOrgType: 'All Types',
  mouStatus: 'All Statuses'
};

// Standardized single-row input styling: uniform 38px height, matching borders, proper line-height and label headroom
const commonInputSx = {
  mt: 1, // Field margin (mt-1) so floating legend labels have ample breathing room
  bgcolor: '#f8fafc',
  '& .MuiOutlinedInput-root': {
    height: 38,
    borderRadius: 2,
    fontSize: '0.8rem',
    lineHeight: 1.5,
    fontWeight: 500,
    bgcolor: '#f8fafc',
    transition: 'all 0.15s ease-in-out',
    '&:hover': {
      bgcolor: '#ffffff'
    },
    '&.Mui-focused': {
      bgcolor: '#ffffff',
      boxShadow: '0 0 0 2px rgba(26, 35, 126, 0.12)'
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#cbd5e1'
    }
  },
  '& .MuiInputLabel-root': {
    fontSize: '0.78rem',
    lineHeight: 1.25,
    transform: 'translate(12px, 10px) scale(1)',
    '&.MuiInputLabel-shrink': {
      transform: 'translate(12px, -7px) scale(0.75)',
      bgcolor: '#ffffff',
      px: 0.6,
      borderRadius: '2px',
      zIndex: 2
    }
  },
  '& .MuiSelect-select': {
    py: 0,
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.8rem',
    lineHeight: 1.5
  },
  '& .MuiInputBase-input': {
    fontSize: '0.8rem',
    lineHeight: 1.5
  }
};

export const FacultySectionReports: React.FC<FacultySectionReportsProps> = ({
  reportType,
  facultyList,
  loadingFaculty = false,
  onFetchFacultyData,
  availableDepartments,
  viewableAcademicYears,
  onExportDataReady
}) => {
  // ---------------------------------------------------------------------------
  // FILTER STATES (Draft vs Applied for Explicit Report Generation)
  // ---------------------------------------------------------------------------
  const [draftFilters, setDraftFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Auto-enable report preview on tab switch if comprehensive faculty data is already loaded
  useEffect(() => {
    const hasFullData = facultyList.length > 0 && facultyList.some(f => Array.isArray(f?.publications));
    setHasGenerated(hasFullData);
    setColumnFilters({});
    setColumnSort(null);
  }, [reportType, facultyList]);

  // Excel-style Column Header Filter & Sort State
  const [columnFilters, setColumnFilters] = useState<Record<string, string[]>>({});
  const [columnSort, setColumnSort] = useState<{ colId: string; dir: 'asc' | 'desc' } | null>(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState<HTMLElement | null>(null);
  const [activeFilterCol, setActiveFilterCol] = useState<ColumnDef | null>(null);
  const [colFilterSearch, setColFilterSearch] = useState('');

  // ---------------------------------------------------------------------------
  // COLUMN PICKER STATE (Ordered array of selected colIds per reportType, all selected by default)
  // ---------------------------------------------------------------------------
  const [selectedColumnOrder, setSelectedColumnOrder] = useState<Record<SectionReportType, string[]>>(() => {
    const initial = {} as Record<SectionReportType, string[]>;
    (Object.keys(COLUMN_DEFS) as SectionReportType[]).forEach(k => {
      initial[k] = COLUMN_DEFS[k].map(c => c.id);
    });
    return initial;
  });

  // Toggle individual column: remove if present, or append to the end in selection order
  const toggleColumn = (colId: string) => {
    setSelectedColumnOrder(prev => {
      const current = prev[reportType] || [];
      const next = current.includes(colId)
        ? current.filter(id => id !== colId)
        : [...current, colId];
      return { ...prev, [reportType]: next };
    });
  };

  // Select all / Deselect all for current module
  const handleSelectAllColumns = (selectAll: boolean) => {
    setSelectedColumnOrder(prev => ({
      ...prev,
      [reportType]: selectAll ? (COLUMN_DEFS[reportType] || []).map(c => c.id) : []
    }));
  };

  // Active columns for current module in exact selection order
  const activeColumns = useMemo(() => {
    const defs = COLUMN_DEFS[reportType] || [];
    const defMap = new Map(defs.map(c => [c.id, c]));
    const order = selectedColumnOrder[reportType] ?? defs.map(c => c.id);
    return order
      .map(id => defMap.get(id))
      .filter((c): c is ColumnDef => Boolean(c));
  }, [reportType, selectedColumnOrder]);

  // Distinct Faculty Names for dropdowns
  const facultyNamesList = useMemo(() => {
    const names = new Set<string>();
    facultyList.forEach(f => {
      const name = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      if (name) names.add(name);
    });
    return ['All Faculty', ...Array.from(names).sort()];
  }, [facultyList]);

  // Update draft filter helper
  const updateDraft = (field: keyof FilterState, value: any) => {
    setDraftFilters(prev => ({ ...prev, [field]: value }));
    // For Academic Year dropdowns, also apply immediately when report is already generated
    if (String(field).endsWith('Year') && hasGenerated) {
      setAppliedFilters(prev => ({ ...prev, [field]: value }));
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setColumnFilters({});
    setColumnSort(null);
  };

  // Generate Report action: query API if not loaded (or missing nested relations) and apply current draft filters to live preview
  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const needsFullData =
        facultyList.length === 0 ||
        !facultyList.some(f => Array.isArray(f?.publications));
      if (onFetchFacultyData && needsFullData) {
        await onFetchFacultyData();
      }
      setAppliedFilters({ ...draftFilters });
      setHasGenerated(true);
    } catch (err) {
      console.error("Failed to generate report", err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Detect pending unapplied filter changes
  const hasFilterChanges = useMemo(() => {
    switch (reportType) {
      case 'faculty_info':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.infoYear !== appliedFilters.infoYear ||
          draftFilters.infoDept !== appliedFilters.infoDept ||
          draftFilters.infoDesignation !== appliedFilters.infoDesignation ||
          draftFilters.infoQualification !== appliedFilters.infoQualification ||
          draftFilters.infoNature !== appliedFilters.infoNature ||
          draftFilters.infoCurrentlyAssoc !== appliedFilters.infoCurrentlyAssoc ||
          draftFilters.infoSortBy !== appliedFilters.infoSortBy
        );
      case 'publications':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.pubYear !== appliedFilters.pubYear ||
          draftFilters.pubDept !== appliedFilters.pubDept ||
          draftFilters.pubFaculty !== appliedFilters.pubFaculty ||
          draftFilters.pubType !== appliedFilters.pubType ||
          draftFilters.pubIndexing !== appliedFilters.pubIndexing ||
          draftFilters.pubQuartile !== appliedFilters.pubQuartile
        );
      case 'patents':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.patYear !== appliedFilters.patYear ||
          draftFilters.patDept !== appliedFilters.patDept ||
          draftFilters.patFaculty !== appliedFilters.patFaculty ||
          draftFilters.patType !== appliedFilters.patType ||
          draftFilters.patStatus !== appliedFilters.patStatus
        );
      case 'projects':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.projYear !== appliedFilters.projYear ||
          draftFilters.projDept !== appliedFilters.projDept ||
          draftFilters.projFaculty !== appliedFilters.projFaculty ||
          draftFilters.projCategory !== appliedFilters.projCategory ||
          draftFilters.projStatus !== appliedFilters.projStatus
        );
      case 'consultancy':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.consYear !== appliedFilters.consYear ||
          draftFilters.consDept !== appliedFilters.consDept ||
          draftFilters.consFaculty !== appliedFilters.consFaculty ||
          draftFilters.consStatus !== appliedFilters.consStatus ||
          draftFilters.consSortBy !== appliedFilters.consSortBy
        );
      case 'events':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.evYear !== appliedFilters.evYear ||
          draftFilters.evDept !== appliedFilters.evDept ||
          draftFilters.evFaculty !== appliedFilters.evFaculty ||
          draftFilters.evType !== appliedFilters.evType ||
          draftFilters.evRole !== appliedFilters.evRole
        );
      case 'experience':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.expDept !== appliedFilters.expDept ||
          draftFilters.expFaculty !== appliedFilters.expFaculty ||
          draftFilters.expType !== appliedFilters.expType
        );
      case 'memberships':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.memYear !== appliedFilters.memYear ||
          draftFilters.memDept !== appliedFilters.memDept ||
          draftFilters.memFaculty !== appliedFilters.memFaculty ||
          draftFilters.memType !== appliedFilters.memType
        );
      case 'awards':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.awardYear !== appliedFilters.awardYear ||
          draftFilters.awardDept !== appliedFilters.awardDept ||
          draftFilters.awardFaculty !== appliedFilters.awardFaculty ||
          draftFilters.awardAgency !== appliedFilters.awardAgency
        );
      case 'industry':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.indYear !== appliedFilters.indYear ||
          draftFilters.indDept !== appliedFilters.indDept ||
          draftFilters.indFaculty !== appliedFilters.indFaculty ||
          draftFilters.indCompany !== appliedFilters.indCompany
        );
      case 'mou':
        return (
          draftFilters.searchTerm !== appliedFilters.searchTerm ||
          draftFilters.mouYear !== appliedFilters.mouYear ||
          draftFilters.mouDept !== appliedFilters.mouDept ||
          draftFilters.mouCoordinator !== appliedFilters.mouCoordinator ||
          draftFilters.mouOrgType !== appliedFilters.mouOrgType ||
          draftFilters.mouStatus !== appliedFilters.mouStatus
        );
      default:
        return false;
    }
  }, [reportType, draftFilters, appliedFilters]);

  // Handle enter key in search
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleGenerateReport();
    }
  };

  // ---------------------------------------------------------------------------
  // DATA EXTRACTION & FILTERING (Using appliedFilters ONLY)
  // ---------------------------------------------------------------------------

  // 1. Faculty Info
  const facultyInfoData = useMemo(() => {
    const { infoYear, infoDept, infoDesignation, infoQualification, infoNature, infoCurrentlyAssoc, searchTerm, infoSortBy } = appliedFilters;
    const targetStartYear = infoYear !== 'All Years' ? parseStartYear(infoYear) : null;

    let list = facultyList.filter(f => {
      if (targetStartYear !== null) {
        if (f.academicYear) {
          const recStart = parseStartYear(f.academicYear);
          if (recStart !== null && recStart !== targetStartYear) return false;
        } else {
          const yearStart = new Date(`${targetStartYear}-06-01`);
          const yearEnd = new Date(`${targetStartYear + 1}-05-31`);
          if (f.dateOfJoining && new Date(f.dateOfJoining) > yearEnd) return false;
          if (f.dateOfLeaving && new Date(f.dateOfLeaving) < yearStart) return false;
        }
      }
      return true;
    }).map(f => {
      const facultyName = `${f.firstName || ''} ${f.middleName ? f.middleName + ' ' : ''}${f.lastName || ''}`.trim();
      const highestDegree = f.highestQualification || (f.qualifications?.[0]?.degree) || '-';
      const displayYear = f.academicYear
        ? formatAcademicYearRelative(f.academicYear)
        : (infoYear !== 'All Years' ? formatAcademicYearRelative(infoYear) : 'Current');
      const quals = Array.isArray(f.qualifications) ? f.qualifications : [];
      const matchingQual = highestDegree && highestDegree !== '-'
        ? quals.find((q: any) => (q.degree || '').toLowerCase().includes(highestDegree.toLowerCase()))
        : null;
      const sortedQuals = [...quals].sort((a: any, b: any) => (Number(b.yearOfPassing) || 0) - (Number(a.yearOfPassing) || 0));
      const university = matchingQual?.university || sortedQuals[0]?.university || '—';

      const nature = (f.natureOfAssociation || 'Regular').toLowerCase();
      const isContractual = nature.includes('contract') || nature.includes('ad-hoc') || nature.includes('adhoc');
      const contractType = isContractual ? (f.contractType || '—') : '—';

      const currAssoc = f.currentlyAssociated || 'Yes';
      const rawLeave = f.dateOfLeaving || f.dateOfRetirement;
      const dateOfLeaving = currAssoc.toLowerCase() === 'no' && rawLeave ? formatDate(rawLeave) : '—';

      let experienceInCurrentInstitute = '—';
      if (f.dateOfJoining) {
        const start = new Date(f.dateOfJoining);
        const end = currAssoc.toLowerCase() === 'no' && rawLeave ? new Date(rawLeave) : new Date();
        if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end.getTime() >= start.getTime()) {
          const yrs = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
          experienceInCurrentInstitute = `${yrs.toFixed(1)} yrs`;
        }
      }

      return {
        id: f.id,
        academicYear: displayYear,
        department: f.department || '-',
        misNo: f.misNo || f.empId || '-',
        facultyName,
        designation: f.designation || '-',
        highestQualification: highestDegree,
        gender: f.gender || '-',
        caste: f.caste || '-',
        dob: formatDate(f.dob),
        contactNo: f.contactNo || '-',
        universityEmail: f.universityEmail || f.user?.email || '-',
        presentAddress: f.presentAddress || f.address || '-',
        natureOfAssociation: f.natureOfAssociation || 'Regular',
        dateOfJoining: formatDate(f.dateOfJoining),
        rawDoj: f.dateOfJoining,
        currentlyAssociated: currAssoc,
        panNo: f.panNo || '—',
        apaarId: f.apaarId || '—',
        university,
        areaOfSpecialization: f.areaOfSpecialization || '—',
        dateOfJoiningDepartment: f.dateOfJoiningDepartment ? formatDate(f.dateOfJoiningDepartment) : '—',
        designationAtJoining: f.designationAtJoining || '—',
        dateDesignatedAsProfessor: f.dateDesignatedAsProfessor
          ? formatDate(f.dateDesignatedAsProfessor)
          : (f.promotionDate ? formatDate(f.promotionDate) : '—'),
        contractType,
        dateOfLeaving,
        experienceInCurrentInstitute
      };
    });

    if (infoDept !== 'All Departments') {
      list = list.filter(item => item.department.toLowerCase() === infoDept.toLowerCase());
    }
    if (infoDesignation !== 'All Designations') {
      list = list.filter(item => item.designation.toLowerCase() === infoDesignation.toLowerCase());
    }
    if (infoQualification !== 'All Qualifications') {
      const q = infoQualification.toLowerCase();
      list = list.filter(item => item.highestQualification.toLowerCase().includes(q));
    }
    if (infoNature !== 'All Natures') {
      list = list.filter(item => item.natureOfAssociation.toLowerCase() === infoNature.toLowerCase());
    }
    if (infoCurrentlyAssoc !== 'All') {
      list = list.filter(item => item.currentlyAssociated.toLowerCase() === infoCurrentlyAssoc.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter(item =>
        item.facultyName.toLowerCase().includes(term) ||
        item.misNo.toLowerCase().includes(term) ||
        item.department.toLowerCase().includes(term) ||
        item.universityEmail.toLowerCase().includes(term)
      );
    }

    list.sort((a, b) => {
      if (infoSortBy === 'name_asc') return a.facultyName.localeCompare(b.facultyName);
      if (infoSortBy === 'desig') return a.designation.localeCompare(b.designation);
      if (infoSortBy === 'qual') return a.highestQualification.localeCompare(b.highestQualification);
      if (infoSortBy === 'doj') {
        const da = a.rawDoj ? new Date(a.rawDoj).getTime() : 0;
        const db = b.rawDoj ? new Date(b.rawDoj).getTime() : 0;
        return da - db;
      }
      return 0;
    });

    return list;
  }, [facultyList, appliedFilters]);

  // 2. Publications
  const publicationsData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.publications || []).forEach((pub: any) => {
        const rawAy = pub.academicYear || formatAcademicYearFromDate(pub.dateOfPublication) || (pub.year ? String(pub.year) : '-');
        list.push({
          id: pub.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: pub.academicYear,
          _rawYear: pub.year,
          _rawDateOfPublication: pub.dateOfPublication,
          _rawCreatedAt: pub.createdAt,
          _facultyFullName: fName,
          department: f.department || '-',
          facultyName: pub.facultyName || fName,
          paperTitle: pub.title || '-',
          journalConferenceName: pub.publicationName || '-',
          publisherName: pub.publisherName || '-',
          type: pub.publicationType || '-',
          indexing: pub.indexing || '-',
          quartile: pub.quartile || '-',
          volume: pub.volume || '-',
          issue: pub.issue || '-',
          pages: pub.pages || '-',
          doi: pub.doi || '-',
          dateOfPublication: pub.dateOfPublication ? formatDate(pub.dateOfPublication) : (pub.year ? String(pub.year) : '-'),
          hyperlink: pub.link || pub.proofUrl || '-'
        });
      });
    });

    const { pubYear, pubDept, pubFaculty, pubType, pubIndexing, pubQuartile, searchTerm } = appliedFilters;
    let filtered = list;

    if (pubYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(pubYear, {
        academicYear: item._rawAcademicYear,
        year: item._rawYear,
        dates: [item._rawDateOfPublication],
        createdAt: item._rawCreatedAt
      }));
    }
    if (pubDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === pubDept.toLowerCase());
    }
    if (pubFaculty !== 'All Faculty') {
      const targetFac = pubFaculty.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase() === targetFac ||
        item._facultyFullName.toLowerCase() === targetFac
      );
    }
    if (pubType !== 'All Types') {
      filtered = filtered.filter(item => item.type.toLowerCase() === pubType.toLowerCase());
    }
    if (pubIndexing !== 'All Indexing') {
      filtered = filtered.filter(item => item.indexing.toLowerCase() === pubIndexing.toLowerCase());
    }
    if (pubQuartile !== 'All Quartiles') {
      filtered = filtered.filter(item => (item.quartile || '').toUpperCase() === pubQuartile.toUpperCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase().includes(term) ||
        item.paperTitle.toLowerCase().includes(term) ||
        item.journalConferenceName.toLowerCase().includes(term) ||
        item.publisherName.toLowerCase().includes(term) ||
        item.indexing.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // 3. Patents
  const patentData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.patents || []).forEach((pat: any) => {
        const rawAy = pat.academicYear || formatAcademicYearFromDate(pat.fileDate || pat.publishedDate || pat.grantedDate);
        list.push({
          id: pat.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: pat.academicYear,
          _rawDates: [pat.fileDate, pat.publishedDate, pat.grantedDate],
          _rawCreatedAt: pat.createdAt,
          _facultyFullName: fName,
          department: pat.department || f.department || '-',
          facultyName: pat.facultyPI || fName,
          patentType: pat.patentType || '-',
          titleOfInvention: pat.patentTitle || '-',
          applicationNumber: pat.applicationNo || '-',
          patentNumber: pat.patentNo || '-',
          filingDate: formatDate(pat.fileDate),
          publicationDate: formatDate(pat.publishedDate),
          grantedDate: formatDate(pat.grantedDate),
          status: pat.currentStatus || 'Filed',
          proofLink: pat.proofUrl || pat.refLink || '-'
        });
      });
    });

    const { patYear, patDept, patFaculty, patType, patStatus, searchTerm } = appliedFilters;
    let filtered = list;

    if (patYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(patYear, {
        academicYear: item._rawAcademicYear,
        dates: item._rawDates,
        createdAt: item._rawCreatedAt
      }));
    }
    if (patDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === patDept.toLowerCase());
    }
    if (patFaculty !== 'All Faculty') {
      const targetFac = patFaculty.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase() === targetFac ||
        item._facultyFullName.toLowerCase() === targetFac
      );
    }
    if (patType !== 'All Types') {
      filtered = filtered.filter(item => item.patentType.toLowerCase() === patType.toLowerCase());
    }
    if (patStatus !== 'All Statuses') {
      filtered = filtered.filter(item => item.status.toLowerCase() === patStatus.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase().includes(term) ||
        item.titleOfInvention.toLowerCase().includes(term) ||
        item.applicationNumber.toLowerCase().includes(term) ||
        item.patentNumber.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // 4. Projects
  const researchProjectData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.projects || []).filter((p: any) => p.category !== 'Consultancy').forEach((proj: any) => {
        const rawAy = proj.academicYear || formatAcademicYearFromDate(proj.durationFrom || proj.sanctionDate);
        list.push({
          id: proj.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: proj.academicYear,
          _rawStartDate: proj.durationFrom,
          _rawEndDate: proj.durationTo,
          _rawCreatedAt: proj.createdAt,
          _facultyFullName: fName,
          department: f.department || '-',
          facultyIncharge: proj.facultyIncharge || fName,
          coPi: proj.coPiFaculty || '-',
          projectTitle: proj.projectTitle || '-',
          fundingAgency: proj.fundingAgency || '-',
          category: proj.category || 'Sponsored Research',
          sanctionedAmount: proj.amount ? `₹ ${Number(proj.amount).toLocaleString('en-IN')}` : '-',
          rawAmount: proj.amount || 0,
          status: proj.status || 'Ongoing',
          startDate: formatDate(proj.durationFrom),
          endDate: formatDate(proj.durationTo),
          viewAttachment: proj.hyperlinkDoc || '-'
        });
      });
    });

    const { projYear, projDept, projFaculty, projCategory, projStatus, searchTerm } = appliedFilters;
    let filtered = list;

    if (projYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(projYear, {
        academicYear: item._rawAcademicYear,
        startDate: item._rawStartDate,
        endDate: item._rawEndDate,
        createdAt: item._rawCreatedAt
      }));
    }
    if (projDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === projDept.toLowerCase());
    }
    if (projFaculty !== 'All Faculty') {
      const targetFac = projFaculty.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyIncharge.toLowerCase() === targetFac ||
        item._facultyFullName.toLowerCase() === targetFac
      );
    }
    if (projCategory !== 'All Categories') {
      filtered = filtered.filter(item => item.category.toLowerCase() === projCategory.toLowerCase());
    }
    if (projStatus !== 'All Statuses') {
      filtered = filtered.filter(item => item.status.toLowerCase() === projStatus.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyIncharge.toLowerCase().includes(term) ||
        item.projectTitle.toLowerCase().includes(term) ||
        item.fundingAgency.toLowerCase().includes(term) ||
        item.coPi.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // 5. Consultancy
  const consultancyData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.projects || []).filter((p: any) => p.category === 'Consultancy').forEach((proj: any) => {
        const rawAy = proj.academicYear || formatAcademicYearFromDate(proj.durationFrom || proj.sanctionDate);
        list.push({
          id: proj.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: proj.academicYear,
          _rawStartDate: proj.durationFrom,
          _rawEndDate: proj.durationTo,
          _rawCreatedAt: proj.createdAt,
          _facultyFullName: fName,
          department: f.department || '-',
          facultyConsultant: proj.facultyIncharge || fName,
          coConsultant: proj.coPiFaculty || '-',
          titleWork: proj.projectTitle || '-',
          clientAgency: proj.fundingAgency || '-',
          consultancyAmount: proj.amount ? `₹ ${Number(proj.amount).toLocaleString('en-IN')}` : '-',
          rawAmount: proj.amount || 0,
          status: proj.status || 'Ongoing',
          duration: `${formatDate(proj.durationFrom)} to ${formatDate(proj.durationTo)}`,
          deliverablesRemarks: proj.outcomes || proj.role || '-',
          attachmentLink: proj.hyperlinkDoc || '-'
        });
      });
    });

    const { consYear, consDept, consFaculty, consStatus, consSortBy, searchTerm } = appliedFilters;
    let filtered = list;

    if (consYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(consYear, {
        academicYear: item._rawAcademicYear,
        startDate: item._rawStartDate,
        endDate: item._rawEndDate,
        createdAt: item._rawCreatedAt
      }));
    }
    if (consDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === consDept.toLowerCase());
    }
    if (consFaculty !== 'All Faculty') {
      const targetFac = consFaculty.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyConsultant.toLowerCase() === targetFac ||
        item._facultyFullName.toLowerCase() === targetFac
      );
    }
    if (consStatus !== 'All Statuses') {
      filtered = filtered.filter(item => item.status.toLowerCase() === consStatus.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyConsultant.toLowerCase().includes(term) ||
        item.titleWork.toLowerCase().includes(term) ||
        item.clientAgency.toLowerCase().includes(term) ||
        item.coConsultant.toLowerCase().includes(term)
      );
    }

    filtered.sort((a, b) => {
      if (consSortBy === 'amount_desc') return b.rawAmount - a.rawAmount;
      if (consSortBy === 'amount_asc') return a.rawAmount - b.rawAmount;
      if (consSortBy === 'year_desc') return (b.academicYear || '').localeCompare(a.academicYear || '');
      if (consSortBy === 'year_asc') return (a.academicYear || '').localeCompare(b.academicYear || '');
      return 0;
    });

    return filtered;
  }, [facultyList, appliedFilters]);

  // 6. Events
  const eventData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.events || []).forEach((ev: any) => {
        const typeDisplay = ev.type === 'Other' && ev.otherType ? ev.otherType : (ev.type || '-');
        const rawAy = ev.academicYear || formatAcademicYearFromDate(ev.startDate || ev.createdAt);
        list.push({
          id: ev.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: ev.academicYear,
          _rawStartDate: ev.startDate,
          _rawEndDate: ev.endDate,
          _rawCreatedAt: ev.createdAt,
          department: f.department || '-',
          facultyName: fName,
          eventName: ev.name || '-',
          type: typeDisplay,
          role: ev.role || 'Organizer',
          durationDays: ev.durationDays ? `${ev.durationDays} Days` : '-',
          startDate: formatDate(ev.startDate),
          endDate: formatDate(ev.endDate),
          numberOfParticipants: ev.noOfParticipants != null ? ev.noOfParticipants : '-',
          sponsoredBy: ev.sponsoredBy || '-',
          expertDetails: ev.expertName ? `${ev.expertName}${ev.expertDesignation ? ` (${ev.expertDesignation})` : ''}` : '-',
          beneficiaries: ev.beneficiaries || '-',
          proofDocumentLink: ev.proofUrl || '-'
        });
      });
    });

    const { evYear, evDept, evFaculty, evType, evRole, searchTerm } = appliedFilters;
    let filtered = list;

    if (evYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(evYear, {
        academicYear: item._rawAcademicYear,
        startDate: item._rawStartDate,
        endDate: item._rawEndDate,
        createdAt: item._rawCreatedAt
      }));
    }
    if (evDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === evDept.toLowerCase());
    }
    if (evFaculty !== 'All Faculty') {
      filtered = filtered.filter(item => item.facultyName.toLowerCase() === evFaculty.toLowerCase());
    }
    if (evType !== 'All Types') {
      filtered = filtered.filter(item => item.type.toLowerCase().includes(evType.toLowerCase()));
    }
    if (evRole !== 'All Roles') {
      filtered = filtered.filter(item => item.role.toLowerCase() === evRole.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase().includes(term) ||
        item.eventName.toLowerCase().includes(term) ||
        item.type.toLowerCase().includes(term) ||
        item.sponsoredBy.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // 7. Experience
  const experienceData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.experiences || []).forEach((exp: any) => {
        list.push({
          id: exp.id,
          department: f.department || '-',
          facultyName: fName,
          experienceType: exp.type || 'Academic',
          organizationName: exp.organization || '-',
          designation: exp.designation || '-',
          startDate: formatDate(exp.startDate),
          endDate: exp.endDate ? formatDate(exp.endDate) : 'Present',
          totalExperience: formatExperienceDuration(exp.startDate, exp.endDate),
          proofDocumentLink: exp.proofUrl || '-'
        });
      });
    });

    const { expDept, expFaculty, expType, searchTerm } = appliedFilters;
    let filtered = list;

    if (expDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === expDept.toLowerCase());
    }
    if (expFaculty !== 'All Faculty') {
      filtered = filtered.filter(item => item.facultyName.toLowerCase() === expFaculty.toLowerCase());
    }
    if (expType !== 'All Types') {
      filtered = filtered.filter(item => item.experienceType.toLowerCase() === expType.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase().includes(term) ||
        item.organizationName.toLowerCase().includes(term) ||
        item.designation.toLowerCase().includes(term) ||
        item.experienceType.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // 8. Memberships
  const membershipData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.memberships || []).forEach((mem: any) => {
        const rawAy = mem.academicYear || formatAcademicYearFromDate(mem.createdAt);
        list.push({
          id: mem.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: mem.academicYear,
          _rawCreatedAt: mem.createdAt,
          department: f.department || '-',
          facultyName: fName,
          societyBodyName: mem.societyName || '-',
          membershipType: mem.type || '-',
          membershipId: mem.membershipId || '-',
          grade: mem.grade || '-',
          proofDocumentLink: mem.proofUrl || '-'
        });
      });
    });

    const { memYear, memDept, memFaculty, memType, searchTerm } = appliedFilters;
    let filtered = list;

    if (memYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(memYear, {
        academicYear: item._rawAcademicYear,
        createdAt: item._rawCreatedAt
      }));
    }
    if (memDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === memDept.toLowerCase());
    }
    if (memFaculty !== 'All Faculty') {
      filtered = filtered.filter(item => item.facultyName.toLowerCase() === memFaculty.toLowerCase());
    }
    if (memType !== 'All Types') {
      filtered = filtered.filter(item => item.membershipType.toLowerCase() === memType.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase().includes(term) ||
        item.societyBodyName.toLowerCase().includes(term) ||
        item.membershipId.toLowerCase().includes(term) ||
        item.grade.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // 9. Awards
  const awardsData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.awards || []).forEach((aw: any) => {
        const rawAy = aw.academicYear || (aw.year ? `${aw.year}-${Number(aw.year) + 1}` : formatAcademicYearFromDate(aw.createdAt));
        list.push({
          id: aw.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: aw.academicYear,
          _rawYear: aw.year,
          _rawCreatedAt: aw.createdAt,
          department: f.department || '-',
          facultyName: fName,
          awardTitle: aw.title || '-',
          awardingAgency: aw.agency || '-',
          awardYear: aw.year ? String(aw.year) : '-',
          description: aw.description || '-',
          proofLink: aw.proofUrl || '-'
        });
      });
    });

    const { awardYear, awardDept, awardFaculty, awardAgency, searchTerm } = appliedFilters;
    let filtered = list;

    if (awardYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(awardYear, {
        academicYear: item._rawAcademicYear,
        year: item._rawYear,
        createdAt: item._rawCreatedAt
      }));
    }
    if (awardDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === awardDept.toLowerCase());
    }
    if (awardFaculty !== 'All Faculty') {
      filtered = filtered.filter(item => item.facultyName.toLowerCase() === awardFaculty.toLowerCase());
    }
    if (awardAgency !== 'All Agencies') {
      filtered = filtered.filter(item => item.awardingAgency.toLowerCase().includes(awardAgency.toLowerCase()));
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase().includes(term) ||
        item.awardTitle.toLowerCase().includes(term) ||
        item.awardingAgency.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // 10. Industry Collaboration
  const industryData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.industryCollaborations || []).forEach((ind: any) => {
        const rawAy = ind.academicYear || formatAcademicYearFromDate(ind.createdAt);
        list.push({
          id: ind.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: ind.academicYear,
          _rawCreatedAt: ind.createdAt,
          department: f.department || '-',
          facultyName: fName,
          titleTopic: ind.title || '-',
          companyName: ind.companyName || '-',
          locationPlace: ind.place || '-',
          duration: ind.duration || '-',
          outcomes: ind.outcomes || '-',
          proofLink: ind.proofUrl || '-'
        });
      });
    });

    const { indYear, indDept, indFaculty, indCompany, searchTerm } = appliedFilters;
    let filtered = list;

    if (indYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(indYear, {
        academicYear: item._rawAcademicYear,
        createdAt: item._rawCreatedAt
      }));
    }
    if (indDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === indDept.toLowerCase());
    }
    if (indFaculty !== 'All Faculty') {
      filtered = filtered.filter(item => item.facultyName.toLowerCase() === indFaculty.toLowerCase());
    }
    if (indCompany !== 'All Companies') {
      filtered = filtered.filter(item => item.companyName.toLowerCase().includes(indCompany.toLowerCase()));
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.facultyName.toLowerCase().includes(term) ||
        item.titleTopic.toLowerCase().includes(term) ||
        item.companyName.toLowerCase().includes(term) ||
        item.locationPlace.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // 11. MoU
  const mouData = useMemo(() => {
    const list: any[] = [];
    facultyList.forEach(f => {
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      (f.mous || []).forEach((mou: any) => {
        const rawAy = mou.academicYear || formatAcademicYearFromDate(mou.signingDate || mou.createdAt);
        list.push({
          id: mou.id,
          academicYear: rawAy && rawAy !== '-' ? formatAcademicYearRelative(rawAy) : '-',
          _rawAcademicYear: mou.academicYear,
          _rawStartDate: mou.signingDate,
          _rawEndDate: mou.expiryDate,
          _rawCreatedAt: mou.createdAt,
          _facultyFullName: fName,
          department: f.department || '-',
          primaryCoordinator: mou.facultyCoordinator || fName,
          coCoordinator: mou.coFacultyCoordinator || '-',
          collaboratingOrg: mou.collaboratingOrg || '-',
          orgType: mou.organizationType || '-',
          mouSigningDate: formatDate(mou.signingDate),
          durationValidity: mou.validityDuration || '-',
          expiryDate: formatDate(mou.expiryDate),
          financialCommitment: mou.financialCommitment ? `₹ ${Number(mou.financialCommitment).toLocaleString('en-IN')}` : '-',
          actualFundsReceived: mou.actualFundsReceived ? `₹ ${Number(mou.actualFundsReceived).toLocaleString('en-IN')}` : '-',
          description: mou.description || '-',
          scope: mou.scope || '-',
          status: mou.status || 'Active',
          signedMouLink: mou.signedMouUrl || '-',
          activityReportLink: mou.activityReportUrls?.length ? mou.activityReportUrls[0] : '-'
        });
      });
    });

    const { mouYear, mouDept, mouCoordinator, mouOrgType, mouStatus, searchTerm } = appliedFilters;
    let filtered = list;

    if (mouYear !== 'All Years') {
      filtered = filtered.filter(item => matchesAcademicYear(mouYear, {
        academicYear: item._rawAcademicYear,
        startDate: item._rawStartDate,
        endDate: item._rawEndDate,
        createdAt: item._rawCreatedAt
      }));
    }
    if (mouDept !== 'All Departments') {
      filtered = filtered.filter(item => item.department.toLowerCase() === mouDept.toLowerCase());
    }
    if (mouCoordinator !== 'All Coordinators') {
      const targetFac = mouCoordinator.toLowerCase();
      filtered = filtered.filter(item =>
        item.primaryCoordinator.toLowerCase() === targetFac ||
        item._facultyFullName.toLowerCase() === targetFac
      );
    }
    if (mouOrgType !== 'All Types') {
      filtered = filtered.filter(item => item.orgType.toLowerCase() === mouOrgType.toLowerCase());
    }
    if (mouStatus !== 'All Statuses') {
      filtered = filtered.filter(item => item.status.toLowerCase() === mouStatus.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.primaryCoordinator.toLowerCase().includes(term) ||
        item.coCoordinator.toLowerCase().includes(term) ||
        item.collaboratingOrg.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
      );
    }
    return filtered;
  }, [facultyList, appliedFilters]);

  // Base data for current module (before Excel-style column filters & sort)
  const baseModuleData = useMemo(() => {
    if (!hasGenerated) return [];
    switch (reportType) {
      case 'faculty_info': return facultyInfoData;
      case 'publications': return publicationsData;
      case 'patents': return patentData;
      case 'projects': return researchProjectData;
      case 'consultancy': return consultancyData;
      case 'events': return eventData;
      case 'experience': return experienceData;
      case 'memberships': return membershipData;
      case 'awards': return awardsData;
      case 'industry': return industryData;
      case 'mou': return mouData;
      default: return [];
    }
  }, [
    hasGenerated,
    reportType, facultyInfoData, publicationsData, patentData, researchProjectData,
    consultancyData, eventData, experienceData, membershipData, awardsData, industryData, mouData
  ]);

  const getColCellText = (row: any, colId: string, idx: number) => {
    if (colId === 'srNo') return String(row.__origSrNo ?? idx + 1);
    const v = row?.[colId];
    if (v === null || v === undefined || v === '') return '—';
    return String(v);
  };

  // Apply Excel-style column filters and column sort
  const currentModuleData = useMemo(() => {
    let rows = baseModuleData.map((r: any, idx: number) => ({ ...r, __origSrNo: idx + 1 }));

    const activeFilterEntries = Object.entries(columnFilters).filter(([, vals]) => Array.isArray(vals) && vals.length > 0);
    if (activeFilterEntries.length > 0) {
      rows = rows.filter((row: any, idx: number) =>
        activeFilterEntries.every(([colId, allowedVals]) => {
          const cellVal = getColCellText(row, colId, idx);
          return allowedVals.includes(cellVal);
        })
      );
    }

    if (columnSort) {
      const { colId, dir } = columnSort;
      rows = [...rows].sort((a: any, b: any) => {
        const va = getColCellText(a, colId, 0);
        const vb = getColCellText(b, colId, 0);
        const na = Number(va);
        const nb = Number(vb);
        let cmp = 0;
        if (!isNaN(na) && !isNaN(nb) && va !== '—' && vb !== '—') {
          cmp = na - nb;
        } else {
          cmp = va.localeCompare(vb, undefined, { sensitivity: 'base' });
        }
        return dir === 'asc' ? cmp : -cmp;
      });
    }

    return rows;
  }, [baseModuleData, columnFilters, columnSort]);

  const activeColumnFilterCount = useMemo(
    () => Object.values(columnFilters).filter((v) => Array.isArray(v) && v.length > 0).length,
    [columnFilters]
  );

  const distinctValuesForActiveCol = useMemo(() => {
    if (!activeFilterCol) return [];
    const colId = activeFilterCol.id;
    const set = new Set<string>();
    baseModuleData.forEach((row: any, idx: number) => {
      const enriched = { ...row, __origSrNo: idx + 1 };
      set.add(getColCellText(enriched, colId, idx));
    });
    const arr = Array.from(set).sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      if (!isNaN(na) && !isNaN(nb) && a !== '—' && b !== '—') return na - nb;
      return a.localeCompare(b, undefined, { sensitivity: 'base' });
    });
    const q = colFilterSearch.trim().toLowerCase();
    return q ? arr.filter((v) => v.toLowerCase().includes(q)) : arr;
  }, [activeFilterCol, baseModuleData, colFilterSearch]);

  const handleOpenColFilter = (e: React.MouseEvent<HTMLElement>, col: ColumnDef) => {
    e.stopPropagation();
    setFilterAnchorEl(e.currentTarget);
    setActiveFilterCol(col);
    setColFilterSearch('');
  };

  const handleCloseColFilter = () => {
    setFilterAnchorEl(null);
    setActiveFilterCol(null);
    setColFilterSearch('');
  };

  const toggleColFilterValue = (colId: string, val: string) => {
    setColumnFilters((prev) => {
      const curr = prev[colId] || [];
      const exists = curr.includes(val);
      const next = exists ? curr.filter((x) => x !== val) : [...curr, val];
      if (next.length === 0) {
        const copy = { ...prev };
        delete copy[colId];
        return copy;
      }
      return { ...prev, [colId]: next };
    });
  };

  // Synchronize export data with parent component
  useEffect(() => {
    if (!onExportDataReady) return;

    if (!hasGenerated || currentModuleData.length === 0) {
      onExportDataReady({ headers: [], rows: [], filename: '' });
      return;
    }

    const headers = activeColumns.map(c => c.label);
    const rows = currentModuleData.map((row, idx) => {
      return activeColumns.map(col => {
        if (col.id === 'srNo') return idx + 1;
        const val = (row as any)[col.id];
        if (val === null || val === undefined) return '';
        return String(val);
      });
    });

    const reportName = reportType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    onExportDataReady({
      headers,
      rows,
      filename: `${reportName}_Report_${new Date().toISOString().split('T')[0]}.csv`
    });
  }, [hasGenerated, reportType, activeColumns, currentModuleData, onExportDataReady]);

  // Quick Excel (.xlsx) export directly from preview
  const handleQuickExportExcel = () => {
    if (currentModuleData.length === 0) {
      alert('No data available to export.');
      return;
    }

    const headers = activeColumns.map(c => c.label);
    const rows = currentModuleData.map((row, idx) => {
      return activeColumns.map(col => {
        if (col.id === 'srNo') return idx + 1;
        const val = (row as any)[col.id];
        if (val === null || val === undefined) return '';
        return String(val);
      });
    });

    const reportTitle = reportType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) + ' Report';
    const sheetData: any[][] = [
      ['COLLEGE OF ENGINEERING PUNE (COEP) TECHNOLOGICAL UNIVERSITY'],
      [`Report: ${reportTitle}`],
      [`Generated on: ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString('en-GB')}`],
      [],
      headers,
      ...rows
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetData);

    const totalCols = Math.max(headers.length, 3);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } }
    ];

    const colWidths = headers.map((h, i) => {
      let maxLen = h.length;
      rows.forEach(r => {
        if (r[i] && String(r[i]).length > maxLen) maxLen = String(r[i]).length;
      });
      return { wch: Math.min(Math.max(maxLen + 3, 14), 45) };
    });
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, reportType.slice(0, 31));
    const filename = `${reportType}_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, filename);
  };

  // Quick CSV (.csv) export directly from preview
  const handleQuickExportCsv = () => {
    if (currentModuleData.length === 0) {
      alert('No data available to export.');
      return;
    }

    const headers = activeColumns.map(c => `"${c.label.replace(/"/g, '""')}"`);
    const rows = currentModuleData.map((row, idx) => {
      return activeColumns.map(col => {
        if (col.id === 'srNo') return `"${idx + 1}"`;
        const val = (row as any)[col.id];
        return `"${String(val ?? '').replace(/"/g, '""')}"`;
      }).join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportType}_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // ---------------------------------------------------------------------------
  // GENERIC CELL RENDERER BASED ON COLUMN ID & ROW DATA
  // ---------------------------------------------------------------------------
  const renderCellContent = (colId: string, row: any, index: number) => {
    if (colId === 'srNo') {
      return <TableCell key={colId} align="center" sx={{ fontWeight: 600, width: 60 }}>{index + 1}</TableCell>;
    }

    const val = row[colId];

    switch (colId) {
      case 'facultyName':
      case 'facultyIncharge':
      case 'facultyConsultant':
      case 'primaryCoordinator':
        return (
          <TableCell key={colId} sx={{ fontWeight: 'bold', color: '#1a237e', minWidth: 160 }}>
            {val || '—'}
          </TableCell>
        );

      case 'misNo':
        return <TableCell key={colId} sx={{ fontWeight: 600 }}>{val || '—'}</TableCell>;

      case 'paperTitle':
      case 'titleOfInvention':
      case 'projectTitle':
      case 'titleWork':
      case 'eventName':
      case 'awardTitle':
      case 'titleTopic':
        return (
          <TableCell key={colId} sx={{ fontWeight: 600, minWidth: 200, maxWidth: 360 }}>
            {val || '—'}
          </TableCell>
        );

      case 'journalConferenceName':
      case 'organizationName':
      case 'societyBodyName':
      case 'collaboratingOrg':
        return (
          <TableCell key={colId} sx={{ minWidth: 180 }}>
            {val || '—'}
          </TableCell>
        );

      case 'designation':
      case 'type':
      case 'patentType':
      case 'membershipType':
      case 'orgType':
        return (
          <TableCell key={colId}>
            {val && val !== '-' ? <Chip label={val} size="small" variant="outlined" /> : '—'}
          </TableCell>
        );

      case 'indexing':
        return (
          <TableCell key={colId}>
            {val && val !== '-' ? <Chip label={val} size="small" color="primary" sx={{ height: 22, fontWeight: 600 }} /> : '—'}
          </TableCell>
        );

      case 'quartile':
        return (
          <TableCell key={colId}>
            {val && val !== '-' ? <Chip label={val} size="small" color="secondary" sx={{ height: 22, fontWeight: 600 }} /> : '—'}
          </TableCell>
        );

      case 'natureOfAssociation':
        return (
          <TableCell key={colId}>
            <Chip
              label={val || 'Regular'}
              size="small"
              color={val === 'Regular' ? 'success' : 'default'}
              sx={{ height: 22, fontWeight: 600 }}
            />
          </TableCell>
        );

      case 'currentlyAssociated':
        return (
          <TableCell key={colId} align="center">
            <Chip
              label={val || 'Yes'}
              size="small"
              color={val === 'Yes' ? 'primary' : 'error'}
              sx={{ height: 22, fontWeight: 600 }}
            />
          </TableCell>
        );

      case 'status':
        return (
          <TableCell key={colId}>
            <Chip
              label={val || '—'}
              size="small"
              color={
                val === 'Granted' || val === 'Completed' || val === 'Active' ? 'success' :
                val === 'Published' || val === 'Ongoing' ? 'info' :
                val === 'Filed' ? 'warning' : 'default'
              }
              sx={{ height: 22, fontWeight: 600 }}
            />
          </TableCell>
        );

      case 'role':
        return (
          <TableCell key={colId}>
            <Chip
              label={val || 'Participant'}
              size="small"
              color={val === 'Organizer' || val === 'Coordinator' ? 'primary' : 'default'}
              sx={{ height: 22 }}
            />
          </TableCell>
        );

      case 'experienceType':
        return (
          <TableCell key={colId}>
            <Chip
              label={val || 'Academic'}
              size="small"
              color={val === 'Industry' ? 'secondary' : 'default'}
              sx={{ height: 22 }}
            />
          </TableCell>
        );

      case 'sanctionedAmount':
        return (
          <TableCell key={colId} sx={{ fontWeight: 'bold', color: '#16a34a' }}>
            {val || '—'}
          </TableCell>
        );

      case 'consultancyAmount':
        return (
          <TableCell key={colId} sx={{ fontWeight: 'bold', color: '#d97706' }}>
            {val || '—'}
          </TableCell>
        );

      case 'financialCommitment':
        return (
          <TableCell key={colId} sx={{ fontWeight: 'bold', color: '#16a34a' }}>
            {val || '—'}
          </TableCell>
        );

      case 'actualFundsReceived':
        return (
          <TableCell key={colId} sx={{ fontWeight: 'bold', color: '#0288d1' }}>
            {val || '—'}
          </TableCell>
        );

      case 'totalExperience':
        return (
          <TableCell key={colId} sx={{ fontWeight: 'bold', color: '#0288d1' }}>
            {val || '—'}
          </TableCell>
        );

      case 'hyperlink':
      case 'proofLink':
      case 'proofDocumentLink':
      case 'viewAttachment':
      case 'attachmentLink':
        return (
          <TableCell key={colId} align="center">
            {renderProofLink(val, 'Proof')}
          </TableCell>
        );

      case 'signedMouLink':
        return (
          <TableCell key={colId} align="center">
            {renderProofLink(val, 'MoU')}
          </TableCell>
        );

      case 'activityReportLink':
        return (
          <TableCell key={colId} align="center">
            {renderProofLink(val, 'Report')}
          </TableCell>
        );

      case 'presentAddress':
      case 'deliverablesRemarks':
      case 'description':
      case 'outcomes':
      case 'scope':
        return (
          <TableCell key={colId} sx={{ fontSize: '0.8rem', minWidth: 160, maxWidth: 280 }}>
            {val || '—'}
          </TableCell>
        );

      default:
        return (
          <TableCell key={colId} sx={{ whiteSpace: 'nowrap' }}>
            {val != null && val !== '' ? String(val) : '—'}
          </TableCell>
        );
    }
  };

  // ---------------------------------------------------------------------------
  // MIDDLE FILTER DROPDOWNS PER MODULE (Academic Year -> Department -> Faculty -> Module Filter -> Status)
  // ---------------------------------------------------------------------------
  const renderMiddleDropdowns = () => {
    switch (reportType) {
      case 'faculty_info':
        return (
          <>
            <TextField
              select
              size="small"
              label="Academic Year"
              value={draftFilters.infoYear}
              onChange={(e) => updateDraft('infoYear', e.target.value)}
              SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }}
              sx={{ flex: '1 1 130px', minWidth: 120, maxWidth: 175, ...commonInputSx }}
            >
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.infoDept} onChange={(e) => updateDraft('infoDept', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Designation" value={draftFilters.infoDesignation} onChange={(e) => updateDraft('infoDesignation', e.target.value)} sx={{ flex: '1.1 1 130px', minWidth: 110, maxWidth: 180, ...commonInputSx }}>
              <MenuItem value="All Designations" sx={{ fontSize: '0.82rem' }}>All Designations</MenuItem>
              <MenuItem value="Professor" sx={{ fontSize: '0.82rem' }}>Professor</MenuItem>
              <MenuItem value="Associate Professor" sx={{ fontSize: '0.82rem' }}>Associate Professor</MenuItem>
              <MenuItem value="Assistant Professor" sx={{ fontSize: '0.82rem' }}>Assistant Professor</MenuItem>
              <MenuItem value="Adjunct Faculty" sx={{ fontSize: '0.82rem' }}>Adjunct Faculty</MenuItem>
              <MenuItem value="Visiting Faculty" sx={{ fontSize: '0.82rem' }}>Visiting Faculty</MenuItem>
            </TextField>
            <TextField select size="small" label="Qualification" value={draftFilters.infoQualification} onChange={(e) => updateDraft('infoQualification', e.target.value)} sx={{ flex: '1 1 120px', minWidth: 105, maxWidth: 170, ...commonInputSx }}>
              <MenuItem value="All Qualifications" sx={{ fontSize: '0.82rem' }}>All Qualifications</MenuItem>
              <MenuItem value="Ph.D" sx={{ fontSize: '0.82rem' }}>Ph.D. / Doctorate</MenuItem>
              <MenuItem value="M.Tech" sx={{ fontSize: '0.82rem' }}>M.Tech / ME</MenuItem>
              <MenuItem value="B.Tech" sx={{ fontSize: '0.82rem' }}>B.Tech / BE</MenuItem>
            </TextField>
            <TextField select size="small" label="Association" value={draftFilters.infoNature} onChange={(e) => updateDraft('infoNature', e.target.value)} sx={{ flex: '0.9 1 100px', minWidth: 90, maxWidth: 130, ...commonInputSx }}>
              <MenuItem value="All Natures" sx={{ fontSize: '0.82rem' }}>All</MenuItem>
              <MenuItem value="Regular" sx={{ fontSize: '0.82rem' }}>Regular</MenuItem>
              <MenuItem value="Contract" sx={{ fontSize: '0.82rem' }}>Contract</MenuItem>
              <MenuItem value="Ad-hoc" sx={{ fontSize: '0.82rem' }}>Ad-hoc</MenuItem>
            </TextField>
            <TextField select size="small" label="Active?" value={draftFilters.infoCurrentlyAssoc} onChange={(e) => updateDraft('infoCurrentlyAssoc', e.target.value)} sx={{ flex: '0.8 1 90px', minWidth: 80, maxWidth: 110, ...commonInputSx }}>
              <MenuItem value="All" sx={{ fontSize: '0.82rem' }}>All</MenuItem>
              <MenuItem value="Yes" sx={{ fontSize: '0.82rem' }}>Yes</MenuItem>
              <MenuItem value="No" sx={{ fontSize: '0.82rem' }}>No</MenuItem>
            </TextField>
          </>
        );

      case 'publications':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.pubYear} onChange={(e) => updateDraft('pubYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 140, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.pubDept} onChange={(e) => updateDraft('pubDept', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty" value={draftFilters.pubFaculty} onChange={(e) => updateDraft('pubFaculty', e.target.value)} sx={{ flex: '1.2 1 130px', minWidth: 115, maxWidth: 200, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Type" value={draftFilters.pubType} onChange={(e) => updateDraft('pubType', e.target.value)} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Types" sx={{ fontSize: '0.82rem' }}>All Types</MenuItem>
              <MenuItem value="Journal" sx={{ fontSize: '0.82rem' }}>Journal</MenuItem>
              <MenuItem value="Conference" sx={{ fontSize: '0.82rem' }}>Conference</MenuItem>
              <MenuItem value="Book Chapter" sx={{ fontSize: '0.82rem' }}>Book Chapter</MenuItem>
            </TextField>
            <TextField select size="small" label="Indexing" value={draftFilters.pubIndexing} onChange={(e) => updateDraft('pubIndexing', e.target.value)} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Indexing" sx={{ fontSize: '0.82rem' }}>All Indexing</MenuItem>
              <MenuItem value="SCI" sx={{ fontSize: '0.82rem' }}>SCI</MenuItem>
              <MenuItem value="ESCI" sx={{ fontSize: '0.82rem' }}>ESCI</MenuItem>
              <MenuItem value="SCOPUS" sx={{ fontSize: '0.82rem' }}>SCOPUS</MenuItem>
              <MenuItem value="Web of Science" sx={{ fontSize: '0.82rem' }}>Web of Science</MenuItem>
              <MenuItem value="UGC Care" sx={{ fontSize: '0.82rem' }}>UGC Care</MenuItem>
            </TextField>
            <TextField select size="small" label="Quartile" value={draftFilters.pubQuartile} onChange={(e) => updateDraft('pubQuartile', e.target.value)} sx={{ flex: '0.9 1 95px', minWidth: 85, maxWidth: 130, ...commonInputSx }}>
              <MenuItem value="All Quartiles" sx={{ fontSize: '0.82rem' }}>All Quartiles</MenuItem>
              <MenuItem value="Q1" sx={{ fontSize: '0.82rem' }}>Q1</MenuItem>
              <MenuItem value="Q2" sx={{ fontSize: '0.82rem' }}>Q2</MenuItem>
              <MenuItem value="Q3" sx={{ fontSize: '0.82rem' }}>Q3</MenuItem>
              <MenuItem value="Q4" sx={{ fontSize: '0.82rem' }}>Q4</MenuItem>
            </TextField>
          </>
        );

      case 'patents':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.patYear} onChange={(e) => updateDraft('patYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.patDept} onChange={(e) => updateDraft('patDept', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty" value={draftFilters.patFaculty} onChange={(e) => updateDraft('patFaculty', e.target.value)} sx={{ flex: '1.2 1 130px', minWidth: 115, maxWidth: 200, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Patent Type" value={draftFilters.patType} onChange={(e) => updateDraft('patType', e.target.value)} sx={{ flex: '1.1 1 120px', minWidth: 110, maxWidth: 170, ...commonInputSx }}>
              <MenuItem value="All Types" sx={{ fontSize: '0.82rem' }}>All Types</MenuItem>
              <MenuItem value="National" sx={{ fontSize: '0.82rem' }}>National</MenuItem>
              <MenuItem value="International" sx={{ fontSize: '0.82rem' }}>International</MenuItem>
              <MenuItem value="Utility" sx={{ fontSize: '0.82rem' }}>Utility</MenuItem>
              <MenuItem value="Design" sx={{ fontSize: '0.82rem' }}>Design</MenuItem>
            </TextField>
            <TextField select size="small" label="Status" value={draftFilters.patStatus} onChange={(e) => updateDraft('patStatus', e.target.value)} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Statuses" sx={{ fontSize: '0.82rem' }}>All Statuses</MenuItem>
              <MenuItem value="Filed" sx={{ fontSize: '0.82rem' }}>Filed</MenuItem>
              <MenuItem value="Published" sx={{ fontSize: '0.82rem' }}>Published</MenuItem>
              <MenuItem value="Granted" sx={{ fontSize: '0.82rem' }}>Granted</MenuItem>
            </TextField>
          </>
        );

      case 'projects':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.projYear} onChange={(e) => updateDraft('projYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.projDept} onChange={(e) => updateDraft('projDept', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty PI" value={draftFilters.projFaculty} onChange={(e) => updateDraft('projFaculty', e.target.value)} sx={{ flex: '1.2 1 130px', minWidth: 115, maxWidth: 200, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Category" value={draftFilters.projCategory} onChange={(e) => updateDraft('projCategory', e.target.value)} sx={{ flex: '1.2 1 130px', minWidth: 115, maxWidth: 180, ...commonInputSx }}>
              <MenuItem value="All Categories" sx={{ fontSize: '0.82rem' }}>All Categories</MenuItem>
              <MenuItem value="Sponsored Research" sx={{ fontSize: '0.82rem' }}>Sponsored Research</MenuItem>
              <MenuItem value="Seed Money" sx={{ fontSize: '0.82rem' }}>Seed Money</MenuItem>
            </TextField>
            <TextField select size="small" label="Status" value={draftFilters.projStatus} onChange={(e) => updateDraft('projStatus', e.target.value)} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Statuses" sx={{ fontSize: '0.82rem' }}>All Statuses</MenuItem>
              <MenuItem value="Ongoing" sx={{ fontSize: '0.82rem' }}>Ongoing</MenuItem>
              <MenuItem value="Completed" sx={{ fontSize: '0.82rem' }}>Completed</MenuItem>
              <MenuItem value="Cancelled" sx={{ fontSize: '0.82rem' }}>Cancelled</MenuItem>
            </TextField>
          </>
        );

      case 'consultancy':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.consYear} onChange={(e) => updateDraft('consYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.consDept} onChange={(e) => updateDraft('consDept', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty" value={draftFilters.consFaculty} onChange={(e) => updateDraft('consFaculty', e.target.value)} sx={{ flex: '1.2 1 130px', minWidth: 115, maxWidth: 200, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Status" value={draftFilters.consStatus} onChange={(e) => updateDraft('consStatus', e.target.value)} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Statuses" sx={{ fontSize: '0.82rem' }}>All Statuses</MenuItem>
              <MenuItem value="Ongoing" sx={{ fontSize: '0.82rem' }}>Ongoing</MenuItem>
              <MenuItem value="Completed" sx={{ fontSize: '0.82rem' }}>Completed</MenuItem>
            </TextField>
            <TextField select size="small" label="Sort By" value={draftFilters.consSortBy} onChange={(e) => updateDraft('consSortBy', e.target.value as any)} sx={{ flex: '1.2 1 130px', minWidth: 115, maxWidth: 180, ...commonInputSx }}>
              <MenuItem value="amount_desc" sx={{ fontSize: '0.82rem' }}>Amount (High → Low)</MenuItem>
              <MenuItem value="amount_asc" sx={{ fontSize: '0.82rem' }}>Amount (Low → High)</MenuItem>
              <MenuItem value="year_desc" sx={{ fontSize: '0.82rem' }}>Year (Latest)</MenuItem>
              <MenuItem value="year_asc" sx={{ fontSize: '0.82rem' }}>Year (Oldest)</MenuItem>
            </TextField>
          </>
        );

      case 'events':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.evYear} onChange={(e) => updateDraft('evYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.evDept} onChange={(e) => updateDraft('evDept', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty" value={draftFilters.evFaculty} onChange={(e) => updateDraft('evFaculty', e.target.value)} sx={{ flex: '1.2 1 130px', minWidth: 115, maxWidth: 200, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Program Type" value={draftFilters.evType} onChange={(e) => updateDraft('evType', e.target.value)} sx={{ flex: '1.1 1 120px', minWidth: 110, maxWidth: 170, ...commonInputSx }}>
              <MenuItem value="All Types" sx={{ fontSize: '0.82rem' }}>All Types</MenuItem>
              <MenuItem value="FDP" sx={{ fontSize: '0.82rem' }}>FDP</MenuItem>
              <MenuItem value="STTP" sx={{ fontSize: '0.82rem' }}>STTP</MenuItem>
              <MenuItem value="Workshop" sx={{ fontSize: '0.82rem' }}>Workshop</MenuItem>
              <MenuItem value="Conference" sx={{ fontSize: '0.82rem' }}>Conference</MenuItem>
              <MenuItem value="Seminar" sx={{ fontSize: '0.82rem' }}>Seminar</MenuItem>
            </TextField>
            <TextField select size="small" label="Role" value={draftFilters.evRole} onChange={(e) => updateDraft('evRole', e.target.value)} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Roles" sx={{ fontSize: '0.82rem' }}>All Roles</MenuItem>
              <MenuItem value="Organizer" sx={{ fontSize: '0.82rem' }}>Organizer</MenuItem>
              <MenuItem value="Participant" sx={{ fontSize: '0.82rem' }}>Participant</MenuItem>
            </TextField>
          </>
        );

      case 'experience':
        return (
          <>
            <TextField select size="small" label="Department" value={draftFilters.expDept} onChange={(e) => updateDraft('expDept', e.target.value)} sx={{ flex: '1.5 1 160px', minWidth: 140, maxWidth: 260, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty" value={draftFilters.expFaculty} onChange={(e) => updateDraft('expFaculty', e.target.value)} sx={{ flex: '1.5 1 160px', minWidth: 140, maxWidth: 260, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Experience Type" value={draftFilters.expType} onChange={(e) => updateDraft('expType', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }}>
              <MenuItem value="All Types" sx={{ fontSize: '0.82rem' }}>All Types</MenuItem>
              <MenuItem value="Academic" sx={{ fontSize: '0.82rem' }}>Academic</MenuItem>
              <MenuItem value="Industry" sx={{ fontSize: '0.82rem' }}>Industry</MenuItem>
              <MenuItem value="Research" sx={{ fontSize: '0.82rem' }}>Research</MenuItem>
            </TextField>
          </>
        );

      case 'memberships':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.memYear} onChange={(e) => updateDraft('memYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.memDept} onChange={(e) => updateDraft('memDept', e.target.value)} sx={{ flex: '1.3 1 150px', minWidth: 130, maxWidth: 240, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty" value={draftFilters.memFaculty} onChange={(e) => updateDraft('memFaculty', e.target.value)} sx={{ flex: '1.3 1 150px', minWidth: 130, maxWidth: 240, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Membership Type" value={draftFilters.memType} onChange={(e) => updateDraft('memType', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 200, ...commonInputSx }}>
              <MenuItem value="All Types" sx={{ fontSize: '0.82rem' }}>All Types</MenuItem>
              <MenuItem value="National" sx={{ fontSize: '0.82rem' }}>National</MenuItem>
              <MenuItem value="International" sx={{ fontSize: '0.82rem' }}>International</MenuItem>
              <MenuItem value="Life Member" sx={{ fontSize: '0.82rem' }}>Life Member</MenuItem>
            </TextField>
          </>
        );

      case 'awards':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.awardYear} onChange={(e) => updateDraft('awardYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.awardDept} onChange={(e) => updateDraft('awardDept', e.target.value)} sx={{ flex: '1.3 1 150px', minWidth: 130, maxWidth: 240, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty" value={draftFilters.awardFaculty} onChange={(e) => updateDraft('awardFaculty', e.target.value)} sx={{ flex: '1.3 1 150px', minWidth: 130, maxWidth: 240, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField size="small" label="Awarding Agency" placeholder="Filter agency..." value={draftFilters.awardAgency === 'All Agencies' ? '' : draftFilters.awardAgency} onChange={(e) => updateDraft('awardAgency', e.target.value || 'All Agencies')} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }} />
          </>
        );

      case 'industry':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.indYear} onChange={(e) => updateDraft('indYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.indDept} onChange={(e) => updateDraft('indDept', e.target.value)} sx={{ flex: '1.3 1 150px', minWidth: 130, maxWidth: 240, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Faculty" value={draftFilters.indFaculty} onChange={(e) => updateDraft('indFaculty', e.target.value)} sx={{ flex: '1.3 1 150px', minWidth: 130, maxWidth: 240, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField size="small" label="Company Name" placeholder="Filter company..." value={draftFilters.indCompany === 'All Companies' ? '' : draftFilters.indCompany} onChange={(e) => updateDraft('indCompany', e.target.value || 'All Companies')} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }} />
          </>
        );

      case 'mou':
        return (
          <>
            <TextField select size="small" label="Academic Year" value={draftFilters.mouYear} onChange={(e) => updateDraft('mouYear', e.target.value)} SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Years" sx={{ fontSize: '0.82rem' }}>All Years</MenuItem>
              {viewableAcademicYears.map(y => <MenuItem key={y} value={y} sx={{ fontSize: '0.82rem' }}>{formatAcademicYearRelative(y)}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Department" value={draftFilters.mouDept} onChange={(e) => updateDraft('mouDept', e.target.value)} sx={{ flex: '1.2 1 140px', minWidth: 120, maxWidth: 220, ...commonInputSx }}>
              {availableDepartments.map(d => <MenuItem key={d} value={d} sx={{ fontSize: '0.82rem' }}>{d}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Coordinator" value={draftFilters.mouCoordinator} onChange={(e) => updateDraft('mouCoordinator', e.target.value)} sx={{ flex: '1.2 1 130px', minWidth: 115, maxWidth: 200, ...commonInputSx }}>
              {facultyNamesList.map(n => <MenuItem key={n} value={n} sx={{ fontSize: '0.82rem' }}>{n}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Org Type" value={draftFilters.mouOrgType} onChange={(e) => updateDraft('mouOrgType', e.target.value)} sx={{ flex: '1.1 1 120px', minWidth: 110, maxWidth: 170, ...commonInputSx }}>
              <MenuItem value="All Types" sx={{ fontSize: '0.82rem' }}>All Types</MenuItem>
              <MenuItem value="Industry" sx={{ fontSize: '0.82rem' }}>Industry</MenuItem>
              <MenuItem value="University" sx={{ fontSize: '0.82rem' }}>University</MenuItem>
              <MenuItem value="Research Organization" sx={{ fontSize: '0.82rem' }}>Research Org</MenuItem>
              <MenuItem value="Academic Institute" sx={{ fontSize: '0.82rem' }}>Academic Institute</MenuItem>
              <MenuItem value="Trust/NGO" sx={{ fontSize: '0.82rem' }}>Trust/NGO</MenuItem>
            </TextField>
            <TextField select size="small" label="Status" value={draftFilters.mouStatus} onChange={(e) => updateDraft('mouStatus', e.target.value)} sx={{ flex: '1 1 110px', minWidth: 100, maxWidth: 150, ...commonInputSx }}>
              <MenuItem value="All Statuses" sx={{ fontSize: '0.82rem' }}>All Statuses</MenuItem>
              <MenuItem value="Active" sx={{ fontSize: '0.82rem' }}>Active</MenuItem>
              <MenuItem value="Under Process" sx={{ fontSize: '0.82rem' }}>Under Process</MenuItem>
              <MenuItem value="Under Renewal" sx={{ fontSize: '0.82rem' }}>Under Renewal</MenuItem>
              <MenuItem value="Expired" sx={{ fontSize: '0.82rem' }}>Expired</MenuItem>
            </TextField>
          </>
        );

      default:
        return null;
    }
  };

  const currentModuleTitle = useMemo(() => {
    switch (reportType) {
      case 'faculty_info': return '1. Faculty Info Report';
      case 'publications': return '2. Publications Report';
      case 'patents': return '3. Patent Report';
      case 'projects': return '4. Research Project Report';
      case 'consultancy': return '5. Consultancy Report';
      case 'events': return '6. Training & FDP Report';
      case 'experience': return '7. Experience Report';
      case 'memberships': return '8. Membership Report';
      case 'awards': return '9. Awards Report';
      case 'industry': return '10. Industry Collaboration Report';
      case 'mou': return '11. MoU Report';
      default: return 'Faculty Section Report';
    }
  }, [reportType]);

  return (
    <Box>
      {/* =====================================================================
          1. QUERY FILTERS & COLUMN PICKER PANEL (UNIVERSAL SINGLE-ROW BAR)
         ===================================================================== */}
      <Paper
        elevation={0}
        className="no-print search-filter-panel"
        sx={{
          p: { xs: 2, sm: 2.25 },
          mb: 3,
          borderRadius: 2.5,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          overflow: 'visible',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          '@media print': { display: 'none !important' }
        }}
      >
        {/* Header Title with Pending Modification Badge */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 1.75,
            flexWrap: 'wrap',
            gap: 1
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '6px',
                bgcolor: '#e0e7ff',
                color: '#1a237e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <FilterAltIcon sx={{ fontSize: 16 }} />
            </Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0f172a', fontSize: '0.88rem' }}>
              Report Query Filters & Configuration
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', md: 'inline' } }}>
              • Single-row controls • Click <strong>'Generate Report'</strong> to apply
            </Typography>
          </Box>

          {hasFilterChanges && (
            <Chip
              size="small"
              color="primary"
              variant="outlined"
              label="Filters modified — Click 'Generate Report' to update preview"
              sx={{
                fontSize: '0.74rem',
                fontWeight: 600,
                height: 24,
                bgcolor: '#eff6ff',
                borderColor: '#93c5fd',
                color: '#1d4ed8'
              }}
            />
          )}
        </Box>

        {/* =====================================================================
            UNIVERSAL SINGLE-ROW FILTER BAR
            Left: Search Input Box | Middle: Dropdowns | Right: Reset & Generate Actions
           ===================================================================== */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            width: '100%',
            overflow: 'visible',
            pt: '14px',
            pb: 0.5,
            flexWrap: { xs: 'wrap', xl: 'nowrap' }
          }}
        >
          {/* Left Side: Search Input Box */}
          <TextField
            size="small"
            placeholder="Search keyword across records..."
            value={draftFilters.searchTerm}
            onChange={(e) => updateDraft('searchTerm', e.target.value)}
            onKeyDown={handleKeyDown}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="primary" sx={{ fontSize: 18 }} />
                </InputAdornment>
              ),
              endAdornment: draftFilters.searchTerm ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => updateDraft('searchTerm', '')}>
                    <ClearIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ) : null
            }}
            sx={{
              flex: '1.4 1 180px',
              minWidth: 160,
              maxWidth: { xs: '100%', xl: 240 },
              ...commonInputSx
            }}
          />

          {/* Middle: Main Filter Dropdowns (Academic Year -> Department -> Faculty -> Module Specific -> Status) */}
          {renderMiddleDropdowns()}

          {/* Right Side: Action Buttons (Reset Filters & Generate Report) */}
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{
              flexShrink: 0,
              mt: 1,
              ml: { xs: 0, xl: 'auto' }
            }}
          >
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
              onClick={handleResetFilters}
              sx={{
                height: 38,
                borderRadius: 2,
                fontSize: '0.78rem',
                fontWeight: 600,
                textTransform: 'none',
                whiteSpace: 'nowrap',
                borderColor: '#cbd5e1',
                color: '#475569',
                bgcolor: '#f8fafc',
                px: 1.5,
                '&:hover': {
                  borderColor: '#94a3b8',
                  bgcolor: '#f1f5f9'
                }
              }}
            >
              Reset
            </Button>

            <Tooltip title="Query and generate updated report data matching active filters">
              <span>
                <Button
                  variant="contained"
                  onClick={handleGenerateReport}
                  disabled={isGenerating}
                  startIcon={isGenerating ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    height: 38,
                    borderRadius: 2,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    bgcolor: hasFilterChanges ? '#1e40af' : '#1a237e',
                    color: 'white',
                    px: 2,
                    boxShadow: hasFilterChanges
                      ? '0 4px 12px rgba(30, 64, 175, 0.35)'
                      : '0 2px 6px rgba(26, 35, 126, 0.2)',
                    transition: 'all 0.15s ease-in-out',
                    '&:hover': {
                      bgcolor: '#0d47a1',
                      boxShadow: '0 4px 14px rgba(26, 35, 126, 0.35)'
                    }
                  }}
                >
                  {isGenerating ? 'Generating...' : 'Generate Report'}
                </Button>
              </span>
            </Tooltip>
          </Stack>
        </Box>

        {/* =====================================================================
            2. CUSTOM FIELD & COLUMN PICKER SECTION
           ===================================================================== */}
        <Divider sx={{ my: 2 }} />

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ChecklistIcon sx={{ color: '#475569', fontSize: 18 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#334155', fontSize: '0.82rem' }}>
                Custom Field & Column Picker:
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Select columns to customize which columns appear in the live preview table and export files ({activeColumns.length} of {(COLUMN_DEFS[reportType] || []).length} visible)
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                onClick={() => handleSelectAllColumns(true)}
                sx={{ textTransform: 'none', py: 0.2, px: 1.2, fontSize: '0.74rem', borderRadius: 1.5, fontWeight: 600 }}
              >
                Select All
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="secondary"
                onClick={() => handleSelectAllColumns(false)}
                sx={{ textTransform: 'none', py: 0.2, px: 1.2, fontSize: '0.74rem', borderRadius: 1.5, fontWeight: 600 }}
              >
                Deselect All
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.25 }}>
            {(COLUMN_DEFS[reportType] || []).map((col) => {
              const isChecked = (selectedColumnOrder[reportType] || []).includes(col.id);

              return (
                <Chip
                  key={col.id}
                  label={col.label}
                  clickable
                  onClick={() => toggleColumn(col.id)}
                  color={isChecked ? 'primary' : 'default'}
                  variant={isChecked ? 'filled' : 'outlined'}
                  size="small"
                  icon={isChecked ? <CheckCircleIcon sx={{ fontSize: 15 }} /> : undefined}
                  sx={{
                    fontWeight: isChecked ? 600 : 400,
                    borderRadius: 1.5,
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    ...(isChecked ? {
                      bgcolor: '#1a237e',
                      color: 'white',
                      '&:hover': { bgcolor: '#0d47a1' }
                    } : {
                      bgcolor: '#f8fafc',
                      borderColor: '#cbd5e1',
                      color: '#475569',
                      '&:hover': { bgcolor: '#f1f5f9' }
                    })
                  }}
                />
              );
            })}
          </Box>
        </Box>
      </Paper>

      {/* =====================================================================
          3. LIVE DATA PREVIEW & TABLE ACTIONS BAR
         ===================================================================== */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 2.5,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
          '@media print': {
            border: 'none',
            boxShadow: 'none',
            borderRadius: 0
          }
        }}
      >
        {/* Preview Control Bar */}
        <Box
          sx={{
            p: 2,
            bgcolor: '#f8fafc',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 1.5,
            '@media print': {
              bgcolor: 'transparent',
              borderBottom: '2px solid #1a237e',
              px: 0,
              py: 1
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TableChartIcon sx={{ color: '#1a237e', fontSize: 20 }} />
              <Typography variant="subtitle1" fontWeight="bold" color="#1a237e">
                {currentModuleTitle}
              </Typography>
            </Box>

            <Chip
              label={
                !hasGenerated
                  ? 'Ready to Generate'
                  : `${currentModuleData.length} Record${currentModuleData.length === 1 ? '' : 's'}`
              }
              color={!hasGenerated ? 'default' : currentModuleData.length > 0 ? 'primary' : 'default'}
              size="small"
              sx={{ fontWeight: 'bold' }}
            />

            {appliedFilters.searchTerm && (
              <Chip
                label={`Query: "${appliedFilters.searchTerm}"`}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.75rem' }}
              />
            )}

            {(activeColumnFilterCount > 0 || columnSort) && (
              <Chip
                label={`Clear Column Filters${activeColumnFilterCount > 0 ? ` (${activeColumnFilterCount})` : ''}`}
                size="small"
                color="warning"
                variant="outlined"
                onDelete={() => {
                  setColumnFilters({});
                  setColumnSort(null);
                }}
                onClick={() => {
                  setColumnFilters({});
                  setColumnSort(null);
                }}
                sx={{ fontSize: '0.74rem', fontWeight: 600, cursor: 'pointer' }}
              />
            )}
          </Box>

          {/* Quick Module Export Actions */}
          <Stack direction="row" spacing={1} sx={{ '@media print': { display: 'none !important' } }}>
            <Button
              size="small"
              variant="outlined"
              color="success"
              startIcon={<FileDownloadIcon sx={{ fontSize: 16 }} />}
              onClick={handleQuickExportExcel}
              disabled={!hasGenerated || currentModuleData.length === 0}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5, fontSize: '0.78rem', py: 0.4 }}
            >
              Export Excel
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="primary"
              startIcon={<TableChartIcon sx={{ fontSize: 16 }} />}
              onClick={handleQuickExportCsv}
              disabled={!hasGenerated || currentModuleData.length === 0}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5, fontSize: '0.78rem', py: 0.4 }}
            >
              Export CSV
            </Button>
          </Stack>
        </Box>

        {/* Live Preview Table with Sticky Header */}
        <TableContainer sx={{ maxHeight: 680 }}>
          <Table size="small" stickyHeader>
            <TableHead sx={{ bgcolor: '#f1f5f9' }}>
              <TableRow>
                {activeColumns.map((col) => {
                  const isColFiltered = Boolean(columnFilters[col.id]?.length);
                  const isColSorted = columnSort?.colId === col.id;
                  return (
                    <TableCell
                      key={col.id}
                      align={col.align || 'left'}
                      sx={{
                        fontWeight: 'bold',
                        whiteSpace: 'nowrap',
                        minWidth: col.minWidth,
                        bgcolor: isColFiltered || isColSorted ? '#e0e7ff' : '#f1f5f9',
                        color: '#0f172a',
                        fontSize: '0.82rem',
                        borderBottom: '2px solid #94a3b8',
                        borderRight: '1px solid #cbd5e1',
                        '&:last-of-type': { borderRight: 'none' }
                      }}
                    >
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                        <span>{col.label}</span>
                        {isColSorted && (
                          columnSort?.dir === 'asc'
                            ? <ArrowUpwardIcon sx={{ fontSize: 13, color: '#1d4ed8' }} />
                            : <ArrowDownwardIcon sx={{ fontSize: 13, color: '#1d4ed8' }} />
                        )}
                        {hasGenerated && baseModuleData.length > 0 && (
                          <Tooltip title={`Filter / Sort ${col.label}`}>
                            <IconButton
                              size="small"
                              onClick={(e) => handleOpenColFilter(e, col)}
                              sx={{
                                p: 0.25,
                                ml: 0.25,
                                color: isColFiltered ? '#1d4ed8' : '#64748b',
                                bgcolor: isColFiltered ? '#dbeafe' : 'transparent',
                                borderRadius: 1,
                                '&:hover': { bgcolor: '#dbeafe', color: '#1d4ed8' },
                                '@media print': { display: 'none' }
                              }}
                            >
                              <FilterListIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingFaculty || isGenerating ? (
                <TableRow>
                  <TableCell colSpan={Math.max(activeColumns.length, 1)} align="center" sx={{ py: 8 }}>
                    <CircularProgress size={36} color="primary" sx={{ mb: 1.5 }} />
                    <Typography variant="body1" fontWeight={600} color="#1a237e">
                      Fetching and compiling report data...
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Please wait while records are processed matching your filter criteria.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : !hasGenerated ? (
                <TableRow>
                  <TableCell colSpan={Math.max(activeColumns.length, 1)} align="center" sx={{ py: 8 }}>
                    <Box sx={{ maxWidth: 480, mx: 'auto', textAlign: 'center' }}>
                      <TableChartIcon sx={{ fontSize: 48, color: '#1a237e', opacity: 0.65, mb: 1.5 }} />
                      <Typography variant="h6" fontWeight="bold" color="#0f172a" gutterBottom>
                        {currentModuleTitle} Ready
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.6 }}>
                        Configure the query filters above and click <strong>'Generate Report'</strong> to fetch and preview the latest records.
                      </Typography>
                      <Button
                        variant="contained"
                        onClick={handleGenerateReport}
                        disabled={isGenerating || loadingFaculty}
                        startIcon={isGenerating || loadingFaculty ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon />}
                        sx={{
                          height: 40,
                          borderRadius: 2,
                          px: 3,
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          textTransform: 'none',
                          bgcolor: '#1a237e',
                          color: 'white',
                          boxShadow: '0 4px 12px rgba(26, 35, 126, 0.25)',
                          '&:hover': { bgcolor: '#0d47a1' }
                        }}
                      >
                        {isGenerating || loadingFaculty ? 'Generating...' : 'Generate Report'}
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : currentModuleData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={Math.max(activeColumns.length, 1)} align="center" sx={{ py: 6 }}>
                    <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                      <Typography variant="body1" fontWeight={600} color="#475569">
                        No records match the current filter criteria
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                        Try adjusting your filters above and click <strong>'Generate Report'</strong> to refresh results.
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<RestartAltIcon />}
                        onClick={handleResetFilters}
                        sx={{ textTransform: 'none', borderRadius: 1.5 }}
                      >
                        Reset All Filters
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                currentModuleData.map((row, idx) => (
                  <TableRow key={(row as any).id || idx} hover sx={{ '&:nth-of-type(even)': { bgcolor: '#fafbfd' } }}>
                    {activeColumns.map((col) => renderCellContent(col.id, row, idx))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Excel-Style Column Filter & Sort Popover */}
      <Popover
        open={Boolean(filterAnchorEl && activeFilterCol)}
        anchorEl={filterAnchorEl}
        onClose={handleCloseColFilter}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{
          sx: { width: 270, maxHeight: 400, p: 1.5, borderRadius: 2, border: '1px solid #cbd5e1', boxShadow: '0 10px 30px rgba(15,23,42,0.16)' }
        }}
      >
        {activeFilterCol && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" fontWeight={800} color="#0f172a">
                {activeFilterCol.label}
              </Typography>
              {columnFilters[activeFilterCol.id]?.length ? (
                <Button
                  size="small"
                  onClick={() => {
                    setColumnFilters((prev) => {
                      const next = { ...prev };
                      delete next[activeFilterCol.id];
                      return next;
                    });
                  }}
                  sx={{ textTransform: 'none', fontSize: '0.72rem', p: 0, minWidth: 'auto' }}
                >
                  Clear Filter
                </Button>
              ) : null}
            </Box>

            <Stack direction="row" spacing={0.75}>
              <Button
                size="small"
                fullWidth
                variant={columnSort?.colId === activeFilterCol.id && columnSort.dir === 'asc' ? 'contained' : 'outlined'}
                startIcon={<ArrowUpwardIcon sx={{ fontSize: 13 }} />}
                onClick={() => setColumnSort({ colId: activeFilterCol.id, dir: 'asc' })}
                sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0.35 }}
              >
                Sort A–Z
              </Button>
              <Button
                size="small"
                fullWidth
                variant={columnSort?.colId === activeFilterCol.id && columnSort.dir === 'desc' ? 'contained' : 'outlined'}
                startIcon={<ArrowDownwardIcon sx={{ fontSize: 13 }} />}
                onClick={() => setColumnSort({ colId: activeFilterCol.id, dir: 'desc' })}
                sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0.35 }}
              >
                Sort Z–A
              </Button>
            </Stack>

            <TextField
              size="small"
              placeholder="Search values..."
              value={colFilterSearch}
              onChange={(e) => setColFilterSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 15, color: '#64748b' }} />
                  </InputAdornment>
                )
              }}
              sx={{ '& .MuiInputBase-input': { fontSize: '0.78rem', py: 0.65 } }}
            />

            <Box sx={{ maxHeight: 195, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 1.5, p: 0.75, bgcolor: '#f8fafc' }}>
              {distinctValuesForActiveCol.length === 0 ? (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', py: 2 }}>
                  No matching values
                </Typography>
              ) : (
                distinctValuesForActiveCol.map((val) => {
                  const selectedList = columnFilters[activeFilterCol.id] || [];
                  const isChecked = selectedList.includes(val);
                  return (
                    <FormControlLabel
                      key={val}
                      control={
                        <Checkbox
                          size="small"
                          checked={isChecked}
                          onChange={() => toggleColFilterValue(activeFilterCol.id, val)}
                          sx={{ p: 0.4 }}
                        />
                      }
                      label={
                        <Typography variant="caption" sx={{ fontSize: '0.76rem', color: '#1e293b', wordBreak: 'break-word' }}>
                          {val}
                        </Typography>
                      }
                      sx={{ display: 'flex', m: 0, width: '100%' }}
                    />
                  );
                })
              )}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button size="small" variant="contained" onClick={handleCloseColFilter} sx={{ textTransform: 'none', fontSize: '0.75rem', bgcolor: '#1a237e' }}>
                Done
              </Button>
            </Box>
          </Box>
        )}
      </Popover>
    </Box>
  );
};

export default FacultySectionReports;
