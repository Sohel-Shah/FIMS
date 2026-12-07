// client/src/pages/faculty/FacultyReportGeneration.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box, Typography, Paper, TextField, MenuItem, Button,
  IconButton, Chip, Avatar, Tooltip, CircularProgress, Divider, Alert, Stack
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Description as DescriptionIcon,
  Bolt as BoltIcon,
  FileDownload as FileDownloadIcon,
  Print as PrintIcon,
  TableChart as TableChartIcon,
  RestartAlt as RestartAltIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  OpenInNew as OpenInNewIcon,
  CheckCircle as CheckCircleIcon,
  Checklist as ChecklistIcon,
  School as SchoolIcon,
  MenuBook as MenuBookIcon,
  Lightbulb as LightbulbIcon,
  AccountBalance as AccountBalanceIcon,
  BusinessCenter as BusinessCenterIcon,
  EventNote as EventNoteIcon,
  WorkHistory as WorkHistoryIcon,
  CardMembership as CardMembershipIcon,
  EmojiEvents as EmojiEventsIcon,
  Handshake as HandshakeIcon,
  Security as SecurityIcon,
  Computer as ComputerIcon,
  Engineering as EngineeringIcon,
  Person as PersonIcon,
  Layers as LayersIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import * as XLSX from 'xlsx';
import type { RootState } from '../../store/store';
import { useProfile } from '../profile/ProfileContext';
import DataTableEngine, { type ColumnEngineDef } from '../../components/DataTableEngine';
import ReportSummaryMetrics from './ReportSummaryMetrics';
import CustomReportBuilder from '../admin/CustomReportBuilder';
import { getAcademicYears } from '../../utils/academicYear';

// Report Types supported
export type FacultyReportType =
  | 'comprehensive'
  | 'personal_info'
  | 'publications'
  | 'patents'
  | 'projects'
  | 'consultancy'
  | 'events'
  | 'thesis'
  | 'experience'
  | 'memberships'
  | 'awards'
  | 'moocs'
  | 'industry_collab'
  | 'mous'
  | 'custom';

interface ReportTypeMeta {
  key: FacultyReportType;
  label: string;
  icon: React.ReactNode;
  description: string;
  badgeColor: 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'default';
}

const REPORT_TYPE_CONFIG: ReportTypeMeta[] = [
  {
    key: 'comprehensive',
    label: 'Comprehensive Faculty CV / Full Profile Report',
    icon: <DescriptionIcon />,
    description: 'Executive bio-sketch, academic profile summary, and full multi-dimensional record dossier.',
    badgeColor: 'primary'
  },
  {
    key: 'personal_info',
    label: 'Personal Info Report',
    icon: <PersonIcon />,
    description: 'Complete personal identity, contact details, official IDs, professional qualifications, and association details.',
    badgeColor: 'primary'
  },
  {
    key: 'publications',
    label: 'Publications Report',
    icon: <MenuBookIcon />,
    description: 'Journal articles, conference proceedings, book chapters, indexing, quartiles and citations.',
    badgeColor: 'info'
  },
  {
    key: 'patents',
    label: 'Patents & IPR Report',
    icon: <LightbulbIcon />,
    description: 'Filed, published, and granted patents, IPR types, grant dates and commercialization status.',
    badgeColor: 'warning'
  },
  {
    key: 'projects',
    label: 'Sponsored & Research Projects Report',
    icon: <AccountBalanceIcon />,
    description: 'Extramural research grants, government funding schemes, sanction orders and sanctioned amounts.',
    badgeColor: 'success'
  },
  {
    key: 'consultancy',
    label: 'Consultancy & Advisory Report',
    icon: <BusinessCenterIcon />,
    description: 'Industrial consultancy assignments, corporate technical advisory, and revenue generated.',
    badgeColor: 'primary'
  },
  {
    key: 'events',
    label: 'Training, FDPs & Workshops Report',
    icon: <EventNoteIcon />,
    description: 'Faculty Development Programs (FDPs), STTPs, workshops, and orientation sessions organized or attended.',
    badgeColor: 'info'
  },
  {
    key: 'thesis',
    label: 'Student Guidance Report',
    icon: <SchoolIcon />,
    description: 'Ph.D., M.Tech, and B.Tech student supervision, thesis dissertations, and completion years.',
    badgeColor: 'secondary'
  },
  {
    key: 'experience',
    label: 'Experience Report',
    icon: <WorkHistoryIcon />,
    description: 'Teaching, research, and industrial appointments timeline with computed service duration.',
    badgeColor: 'primary'
  },
  {
    key: 'memberships',
    label: 'Professional Memberships Report',
    icon: <CardMembershipIcon />,
    description: 'Memberships in IEEE, ACM, ASME, ISTE, and recognized professional technical bodies.',
    badgeColor: 'success'
  },
  {
    key: 'awards',
    label: 'Awards & Recognitions Report',
    icon: <EmojiEventsIcon />,
    description: 'State, national, and international honors, citations, best paper awards, and academic fellowships.',
    badgeColor: 'warning'
  },
  {
    key: 'moocs',
    label: 'MOOCs & Digital Courseware Report',
    icon: <ComputerIcon />,
    description: 'SWAYAM, NPTEL, Coursera course development and faculty professional certifications.',
    badgeColor: 'info'
  },
  {
    key: 'industry_collab',
    label: 'Industry Collaborations Report',
    icon: <EngineeringIcon />,
    description: 'Faculty internships, industrial training, collaborative labs, and industry projects (NBA 6.1.7).',
    badgeColor: 'primary'
  },
  {
    key: 'mous',
    label: 'Institutional MoUs Report',
    icon: <HandshakeIcon />,
    description: 'Corporate Memorandums of Understanding (MoUs), partner institutes, and financial linkages.',
    badgeColor: 'success'
  },
  {
    key: 'custom',
    label: 'Custom Report Builder',
    icon: <LayersIcon />,
    description: 'Build custom multi-section reports across your own profile sections with selectable columns and Excel-style filters.',
    badgeColor: 'warning'
  }
];

const ACADEMIC_YEAR_OPTIONS = [
  'All Years',
  '2026-2027',
  '2025-2026',
  '2024-2025',
  '2023-2024',
  '2022-2023',
  '2021-2022',
  '2020-2021',
  '2019-2020'
];

// Column configurations per report type
interface ColumnDef {
  id: string;
  label: string;
  defaultVisible: boolean;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
  disableFilter?: boolean;
}

const COLUMN_DEFS: Record<FacultyReportType, ColumnDef[]> = {
  comprehensive: [
    { id: 'section', label: 'Section / Activity Category', defaultVisible: true, minWidth: 220 },
    { id: 'count', label: 'Total Records Count', defaultVisible: true, minWidth: 140 },
    { id: 'recentYear', label: 'Most Recent Academic Year', defaultVisible: true, minWidth: 140 },
    { id: 'details', label: 'Summary Details / Highlights', defaultVisible: true, minWidth: 280 }
  ],
  personal_info: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'empId', label: 'Employee ID', defaultVisible: true, minWidth: 130 },
    { id: 'misNo', label: 'MIS No.', defaultVisible: true, minWidth: 130 },
    { id: 'facultyName', label: 'Faculty Name', defaultVisible: true, minWidth: 190 },
    { id: 'department', label: 'Department', defaultVisible: true, minWidth: 170 },
    { id: 'designation', label: 'Designation', defaultVisible: true, minWidth: 160 },
    { id: 'highestQualification', label: 'Highest Qualification', defaultVisible: true, minWidth: 150 },
    { id: 'university', label: 'University', defaultVisible: true, minWidth: 180 },
    { id: 'areaOfSpecialization', label: 'Area of Specialization', defaultVisible: true, minWidth: 180 },
    { id: 'gender', label: 'Gender', defaultVisible: true, minWidth: 100 },
    { id: 'caste', label: 'Caste', defaultVisible: true, minWidth: 100 },
    { id: 'dob', label: 'DOB', defaultVisible: true, minWidth: 120 },
    { id: 'contactNo', label: 'Contact Number', defaultVisible: true, minWidth: 130 },
    { id: 'universityEmail', label: 'University Email ID', defaultVisible: true, minWidth: 200 },
    { id: 'gmailAccount', label: 'Personal Email', defaultVisible: true, minWidth: 190 },
    { id: 'presentAddress', label: 'Present Address', defaultVisible: true, minWidth: 220 },
    { id: 'permanentAddress', label: 'Permanent Address', defaultVisible: true, minWidth: 220 },
    { id: 'panNo', label: 'PAN No.', defaultVisible: true, minWidth: 130 },
    { id: 'aadharNo', label: 'Aadhar No.', defaultVisible: true, minWidth: 140 },
    { id: 'apaarId', label: 'APAAR faculty ID*(if any)', defaultVisible: true, minWidth: 160 },
    { id: 'aicteId', label: 'AICTE ID', defaultVisible: true, minWidth: 130 },
    { id: 'dteId', label: 'DTE ID', defaultVisible: true, minWidth: 130 },
    { id: 'gpfNo', label: 'GPF / NPS No.', defaultVisible: true, minWidth: 130 },
    { id: 'passportNo', label: 'Passport No.', defaultVisible: true, minWidth: 130 },
    { id: 'natureOfAssociation', label: 'Nature of Association', defaultVisible: true, minWidth: 150 },
    { id: 'contractType', label: 'Contractual Type (Full time / Part time)', defaultVisible: true, minWidth: 170 },
    { id: 'dateOfJoining', label: 'Date of Joining', defaultVisible: true, minWidth: 130 },
    { id: 'dateOfJoiningDepartment', label: 'Date of Joining in Department (if transfer)', defaultVisible: true, minWidth: 170 },
    { id: 'designationAtJoining', label: 'Designation at Time Joining in this Institution', defaultVisible: true, minWidth: 180 },
    { id: 'dateDesignatedAsProfessor', label: 'Date Designated as Prof./Assoc. Prof.', defaultVisible: true, minWidth: 160 },
    { id: 'currentlyAssociated', label: 'Currently Associated', defaultVisible: true, minWidth: 140, align: 'center' },
    { id: 'dateOfLeaving', label: 'Date of Leaving (if Currently Associated = No)', defaultVisible: true, minWidth: 160 },
    { id: 'experienceInCurrentInstitute', label: 'Experience in Current Institute (Years)', defaultVisible: true, minWidth: 160 }
  ],
  custom: [],
  publications: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'title', label: 'Paper Title', defaultVisible: true, minWidth: 260 },
    { id: 'journal', label: 'Journal / Conference Name', defaultVisible: true, minWidth: 220 },
    { id: 'publisher', label: 'Publisher Name', defaultVisible: true, minWidth: 160 },
    { id: 'type', label: 'Type', defaultVisible: true, minWidth: 120 },
    { id: 'indexing', label: 'Indexing (SCI/Scopus)', defaultVisible: true, minWidth: 150 },
    { id: 'quartile', label: 'Quartile (Q1-Q4)', defaultVisible: true, minWidth: 120 },
    { id: 'impactFactor', label: 'Impact Factor', defaultVisible: true, minWidth: 120 },
    { id: 'issn', label: 'ISSN / ISBN', defaultVisible: true, minWidth: 130 },
    { id: 'volIssue', label: 'Vol & Issue', defaultVisible: false, minWidth: 120 },
    { id: 'pageNumbers', label: 'Page Nos.', defaultVisible: false, minWidth: 100 },
    { id: 'doi', label: 'DOI / Link', defaultVisible: true, minWidth: 140 },
    { id: 'year', label: 'Academic Year', defaultVisible: true, minWidth: 130 },
    { id: 'date', label: 'Publication Date', defaultVisible: true, minWidth: 120 },
    { id: 'proof', label: 'Proof Document', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  patents: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'title', label: 'Title of Invention / Patent', defaultVisible: true, minWidth: 260 },
    { id: 'office', label: 'Patent Office / Country', defaultVisible: true, minWidth: 170 },
    { id: 'patentType', label: 'Patent Type', defaultVisible: true, minWidth: 130 },
    { id: 'patentNumber', label: 'Patent / App No.', defaultVisible: true, minWidth: 160 },
    { id: 'fileDate', label: 'Filing Date', defaultVisible: true, minWidth: 120 },
    { id: 'grantedDate', label: 'Grant Date', defaultVisible: true, minWidth: 120 },
    { id: 'status', label: 'Current Status', defaultVisible: true, minWidth: 120 },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true, minWidth: 130 },
    { id: 'commercialized', label: 'Commercialized', defaultVisible: true, minWidth: 120 },
    { id: 'proof', label: 'Proof Document', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  projects: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'title', label: 'Project Title', defaultVisible: true, minWidth: 260 },
    { id: 'fundingAgency', label: 'Funding Agency / Scheme', defaultVisible: true, minWidth: 200 },
    { id: 'amount', label: 'Sanctioned Amount (₹)', defaultVisible: true, minWidth: 150 },
    { id: 'status', label: 'Status', defaultVisible: true, minWidth: 120 },
    { id: 'sanctionOrderNo', label: 'Sanction Order No.', defaultVisible: true, minWidth: 160 },
    { id: 'durationFrom', label: 'Start Date', defaultVisible: true, minWidth: 120 },
    { id: 'durationTo', label: 'End Date', defaultVisible: true, minWidth: 120 },
    { id: 'role', label: 'Role (PI / Co-PI)', defaultVisible: true, minWidth: 140 },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true, minWidth: 130 },
    { id: 'proof', label: 'Sanction Letter', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  consultancy: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'title', label: 'Consultancy Assignment Title', defaultVisible: true, minWidth: 260 },
    { id: 'client', label: 'Client / Sponsoring Organization', defaultVisible: true, minWidth: 220 },
    { id: 'amount', label: 'Revenue Received (₹)', defaultVisible: true, minWidth: 150 },
    { id: 'status', label: 'Status', defaultVisible: true, minWidth: 120 },
    { id: 'role', label: 'Role / In-Charge', defaultVisible: true, minWidth: 140 },
    { id: 'durationFrom', label: 'Start Date', defaultVisible: true, minWidth: 120 },
    { id: 'durationTo', label: 'End Date', defaultVisible: true, minWidth: 120 },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true, minWidth: 130 },
    { id: 'proof', label: 'Proof Document', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  events: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'title', label: 'Program Title', defaultVisible: true, minWidth: 260 },
    { id: 'type', label: 'Type (FDP/STTP/Workshop)', defaultVisible: true, minWidth: 140 },
    { id: 'role', label: 'Role (Attended/Coordinator)', defaultVisible: true, minWidth: 150 },
    { id: 'organizer', label: 'Organizing Institution', defaultVisible: true, minWidth: 200 },
    { id: 'startDate', label: 'Start Date', defaultVisible: true, minWidth: 120 },
    { id: 'endDate', label: 'End Date', defaultVisible: true, minWidth: 120 },
    { id: 'duration', label: 'Duration (Days)', defaultVisible: true, minWidth: 120 },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true, minWidth: 130 },
    { id: 'proof', label: 'Certificate / Proof', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  thesis: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'studentName', label: 'Student Name', defaultVisible: true, minWidth: 200 },
    { id: 'level', label: 'Degree Level (PhD/MTech/BTech)', defaultVisible: true, minWidth: 160 },
    { id: 'status', label: 'Status', defaultVisible: true, minWidth: 120 },
    { id: 'year', label: 'Year', defaultVisible: true, minWidth: 110 },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true, minWidth: 130 }
  ],
  experience: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'organization', label: 'Organization / Institution', defaultVisible: true, minWidth: 240 },
    { id: 'designation', label: 'Designation / Post Held', defaultVisible: true, minWidth: 180 },
    { id: 'roleType', label: 'Role Type (Academic/Industry)', defaultVisible: true, minWidth: 160 },
    { id: 'startDate', label: 'Start Date', defaultVisible: true, minWidth: 120 },
    { id: 'endDate', label: 'End Date', defaultVisible: true, minWidth: 120 },
    { id: 'duration', label: 'Total Duration', defaultVisible: true, minWidth: 130 },
    { id: 'nature', label: 'Nature of Association', defaultVisible: true, minWidth: 150 },
    { id: 'proof', label: 'Experience Letter', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  memberships: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'society', label: 'Professional Body / Society', defaultVisible: true, minWidth: 240 },
    { id: 'membershipNo', label: 'Membership ID / Number', defaultVisible: true, minWidth: 160 },
    { id: 'grade', label: 'Membership Grade / Level', defaultVisible: true, minWidth: 160 },
    { id: 'membershipType', label: 'Scope (National/Intl)', defaultVisible: true, minWidth: 150 },
    { id: 'membershipDate', label: 'Enrolment Date', defaultVisible: true, minWidth: 120 },
    { id: 'status', label: 'Status', defaultVisible: true, minWidth: 120 },
    { id: 'proof', label: 'Membership Certificate', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  awards: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'title', label: 'Award / Honor Name', defaultVisible: true, minWidth: 240 },
    { id: 'agency', label: 'Awarding Body / Organization', defaultVisible: true, minWidth: 220 },
    { id: 'category', label: 'Category / Nature', defaultVisible: true, minWidth: 150 },
    { id: 'level', label: 'Level (Intl/National/State)', defaultVisible: true, minWidth: 150 },
    { id: 'year', label: 'Year Received', defaultVisible: true, minWidth: 110 },
    { id: 'description', label: 'Citation / Description', defaultVisible: true, minWidth: 240 },
    { id: 'proof', label: 'Certificate / Proof', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  moocs: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'type', label: 'Type (Developed / Certified)', defaultVisible: true, minWidth: 150 },
    { id: 'courseName', label: 'Course Title', defaultVisible: true, minWidth: 260 },
    { id: 'platform', label: 'Platform / Portal', defaultVisible: true, minWidth: 160 },
    { id: 'offeredBy', label: 'Offering / Certifying Body', defaultVisible: true, minWidth: 180 },
    { id: 'gradeObtained', label: 'Grade / Achievement', defaultVisible: true, minWidth: 140 },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true, minWidth: 130 }
  ],
  industry_collab: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'title', label: 'Collaboration / Training Title', defaultVisible: true, minWidth: 260 },
    { id: 'companyName', label: 'Partner Company / Industry', defaultVisible: true, minWidth: 220 },
    { id: 'place', label: 'Location / Place', defaultVisible: true, minWidth: 150 },
    { id: 'duration', label: 'Duration', defaultVisible: true, minWidth: 130 },
    { id: 'outcomes', label: 'Outcomes / Deliverables', defaultVisible: true, minWidth: 240 },
    { id: 'proof', label: 'Report / Proof', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ],
  mous: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true, minWidth: 70, align: 'center', disableFilter: true },
    { id: 'collaboratingOrg', label: 'Partner Organization / Industry', defaultVisible: true, minWidth: 240 },
    { id: 'organizationType', label: 'Organization Type', defaultVisible: true, minWidth: 150 },
    { id: 'coordinator', label: 'Faculty Coordinator', defaultVisible: true, minWidth: 160 },
    { id: 'signingDate', label: 'Signing Date', defaultVisible: true, minWidth: 120 },
    { id: 'validTill', label: 'Validity / End Date', defaultVisible: true, minWidth: 130 },
    { id: 'financialCommitment', label: 'Financial Commitment (₹)', defaultVisible: true, minWidth: 150 },
    { id: 'status', label: 'Status', defaultVisible: true, minWidth: 120 },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true, minWidth: 130 },
    { id: 'proof', label: 'Signed Copy / Proof', defaultVisible: true, minWidth: 110, align: 'center', disableFilter: true }
  ]
};

const formatDate = (date: any) => {
  if (!date) return '—';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-GB'); // DD/MM/YYYY
  } catch {
    return '—';
  }
};

const formatDuration = (startDate: any, endDate?: any) => {
  if (!startDate) return '—';
  try {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return '—';
    let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    if (months < 0) months = 0;
    const years = Math.floor(months / 12);
    const remMonths = months % 12;
    const parts = [];
    if (years > 0) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
    if (remMonths > 0) parts.push(`${remMonths} mo${remMonths > 1 ? 's' : ''}`);
    return parts.length > 0 ? parts.join(' ') : '< 1 mo';
  } catch {
    return '—';
  }
};

const renderProof = (url?: string | null) => {
  if (!url || url === '-' || url.trim() === '') {
    return <Typography variant="caption" color="text.secondary">—</Typography>;
  }
  const cleanUrl = url.startsWith('http') ? url : (url.startsWith('/') ? url : `/${url}`);
  return (
    <>
      <Button
        className="no-print"
        size="small"
        variant="outlined"
        color="primary"
        href={cleanUrl}
        target="_blank"
        rel="noopener noreferrer"
        startIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
        sx={{
          textTransform: 'none',
          py: 0.2,
          px: 0.8,
          fontSize: '0.72rem',
          borderRadius: 1,
          '@media print': { display: 'none !important' }
        }}
      >
        Proof
      </Button>
      <Box
        component="span"
        sx={{
          display: 'none',
          '@media print': {
            display: 'inline !important',
            fontSize: '7.5pt',
            color: '#15803d !important',
            fontWeight: 700
          }
        }}
      >
        ✓ Verified
      </Box>
    </>
  );
};

export const FacultyReportGeneration: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const { facultyId } = useProfile();

  // Filter States
  const [reportType, setReportType] = useState<FacultyReportType>('patents');
  const [academicYear, setAcademicYear] = useState<string>('All Years');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Column Picker state: map of columnId -> boolean
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    Object.keys(COLUMN_DEFS).forEach(k => {
      COLUMN_DEFS[k as FacultyReportType]?.forEach(c => {
        initial[`${k}_${c.id}`] = c.defaultVisible;
      });
    });
    return initial;
  });

  // Table Engine Column Filters: map of colId -> string[]
  const [columnFilters, setColumnFilters] = useState<Record<string, string[]>>({});

  // Real-time filtered rows synced from DataTableEngine for metrics & exports
  const [currentFilteredRows, setCurrentFilteredRows] = useState<any[]>([]);
  const [customExportData, setCustomExportData] = useState<{
    headers: string[];
    rows: (string | number)[][];
    filename: string;
  }>({ headers: [], rows: [], filename: 'Custom_Faculty_Report.csv' });

  // Data fetching state
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);
  const [downloadingCv, setDownloadingCv] = useState<'detailed' | 'short' | null>(null);

  // Reset column filters whenever report type changes
  useEffect(() => {
    setColumnFilters({});
  }, [reportType]);

  // Fetch report data strictly for logged-in user (or admin-selected faculty)
  const fetchReportData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: Record<string, string> = {};
      if (academicYear && academicYear !== 'All Years') {
        params.academicYear = academicYear;
      }
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (reportType) params.reportType = reportType;
      if (facultyId) params.facultyId = facultyId;

      const response = await axios.get('/api/profile/report/faculty-self-data', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });

      setReportData(response.data);
    } catch (err: any) {
      console.error('Failed to load faculty self report data:', err);
      setError(err?.response?.data?.message || 'Failed to load report data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token, academicYear, startDate, endDate, reportType, facultyId]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  // CV Downloads
  const handleDownloadCv = async (type: 'detailed' | 'short') => {
    try {
      setDownloadingCv(type);
      const params: Record<string, string> = {};
      if (facultyId) params.facultyId = facultyId;

      const response = await axios.get(`/api/profile/report/cv/${type}`, {
        headers: { Authorization: `Bearer ${token}` },
        params,
        responseType: 'blob'
      });
      const faculty = reportData?.faculty;
      const facultyName = faculty ? `${faculty.firstName || ''}_${faculty.lastName || ''}`.trim() : 'Faculty';
      const filename = type === 'detailed' ? `${facultyName}_Detailed_CV.pdf` : `${facultyName}_Short_CV.pdf`;
      const urlBlob = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = urlBlob;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(urlBlob);
    } catch (err) {
      console.error('CV download error:', err);
      alert('Could not download CV. Please try again.');
    } finally {
      setDownloadingCv(null);
    }
  };

  // Toggle column visibility
  const toggleColumn = (colId: string) => {
    const key = `${reportType}_${colId}`;
    setVisibleColumns(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectAllColumns = (selectAll: boolean) => {
    setVisibleColumns(prev => {
      const updated = { ...prev };
      (COLUMN_DEFS[reportType] || []).forEach(c => {
        updated[`${reportType}_${c.id}`] = selectAll;
      });
      return updated;
    });
  };

  // Reset filters (global query filters + table column filters)
  const handleResetFilters = () => {
    setAcademicYear('All Years');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
    setColumnFilters({});
  };

  // Active columns for current report type
  const activeColumns = useMemo(() => {
    const defs = COLUMN_DEFS[reportType] || [];
    return defs.filter(c => {
      const isVis = visibleColumns[`${reportType}_${c.id}`];
      return isVis !== undefined ? isVis : c.defaultVisible;
    });
  }, [reportType, visibleColumns]);

  // Transform data into normalized rows for preview & export
  const normalizedRows = useMemo(() => {
    if (!reportData || !reportData.data) return [];
    const d = reportData.data;
    const term = searchQuery.trim().toLowerCase();

    let rows: any[] = [];

    switch (reportType) {
      case 'comprehensive': {
        const counts = reportData.counts || {};
        const sectionsSummary = [
          { section: '1. Personal Information & Academic Profile', count: '1 Profile Record', recentYear: 'Current', details: `MIS: ${reportData.faculty?.empId || '—'} | Dept: ${reportData.faculty?.department || '—'}` },
          { section: '2. Academic Qualifications', count: `${d.qualifications?.length || 0} Degrees`, recentYear: reportData.faculty?.highestQualYear || '—', details: reportData.faculty?.highestQualification || '—' },
          { section: '3. Research Publications', count: `${counts.publications || d.publications?.length || 0} Papers`, recentYear: d.publications?.[0]?.year || '—', details: `${d.publications?.filter((p: any) => /sci|scopus|wos/i.test(p.indexing || '')).length || 0} Indexed in SCI/Scopus` },
          { section: '4. Patents & Intellectual Property (IPR)', count: `${counts.patents || d.patents?.length || 0} Patents`, recentYear: d.patents?.[0]?.academicYear || '—', details: `${d.patents?.filter((p: any) => /grant/i.test(p.currentStatus || p.status || '')).length || 0} Granted` },
          { section: '5. Sponsored & Research Projects', count: `${d.sponsoredProjects?.length || 0} Projects`, recentYear: d.sponsoredProjects?.[0]?.academicYear || '—', details: `Total Sanctioned: ₹ ${d.sponsoredProjects?.reduce((acc: number, p: any) => acc + (Number(p.amount) || 0), 0).toLocaleString('en-IN')}` },
          { section: '6. Consultancy & Advisory Services', count: `${d.consultancyProjects?.length || 0} Assignments`, recentYear: d.consultancyProjects?.[0]?.academicYear || '—', details: `Revenue: ₹ ${d.consultancyProjects?.reduce((acc: number, c: any) => acc + (Number(c.amount) || 0), 0).toLocaleString('en-IN')}` },
          { section: '7. Training, FDPs & Workshops', count: `${counts.events || d.events?.length || 0} Programs`, recentYear: d.events?.[0]?.academicYear || '—', details: `${d.events?.filter((e: any) => /coord|organi/i.test(e.role || '')).length || 0} Coordinated / Organized` },
          { section: '8. Student Guidance (PhD/MTech/BTech)', count: `${counts.thesis || d.thesis?.length || 0} Candidates`, recentYear: d.thesis?.[0]?.year || '—', details: `${d.thesis?.filter((t: any) => /ph\.?d/i.test(t.program || t.degreeLevel || '')).length || 0} Ph.D. Supervised` },
          { section: '9. Professional Experience', count: `${counts.experiences || d.experiences?.length || 0} Appointments`, recentYear: 'Total Active', details: `${d.experiences?.length || 0} Distinct Institutions/Roles` },
          { section: '10. Professional Memberships', count: `${counts.memberships || d.memberships?.length || 0} Memberships`, recentYear: 'Life / Active', details: d.memberships?.map((m: any) => m.societyName || m.society).slice(0, 3).join(', ') || '—' },
          { section: '11. Awards & Honors', count: `${counts.awards || d.awards?.length || 0} Recognitions`, recentYear: d.awards?.[0]?.year || '—', details: d.awards?.[0]?.title || d.awards?.[0]?.awardName || '—' },
          { section: '12. MOOCs & Digital Courseware', count: `${counts.moocRecords || d.moocRecords?.length || 0} Courses`, recentYear: 'Active', details: `${d.moocRecords?.filter((m: any) => /develop/i.test(m.type || '')).length || 0} Developed, ${d.moocRecords?.filter((m: any) => /certif/i.test(m.type || '')).length || 0} Certified` },
          { section: '13. Industry Collaborations', count: `${counts.industryCollaborations || d.industryCollaborations?.length || 0} Linkages`, recentYear: 'Active', details: `${d.industryCollaborations?.length || 0} Corporate collaborations` },
          { section: '14. Memorandums of Understanding (MoUs)', count: `${counts.mous || d.mous?.length || 0} MoUs`, recentYear: d.mous?.[0]?.academicYear || '—', details: `${d.mous?.filter((m: any) => /active/i.test(m.status || '')).length || 0} Active MoUs` }
        ];
        rows = sectionsSummary;
        break;
      }

      case 'personal_info': {
        const f = reportData.faculty;
        if (!f) {
          rows = [];
          break;
        }
        const fName = `${f.firstName || ''} ${f.middleName ? f.middleName + ' ' : ''}${f.lastName || ''}`.trim();
        const highestDegree = f.highestQualification || (d.qualifications?.[0]?.degree) || '—';
        const quals = Array.isArray(d.qualifications) ? d.qualifications : [];
        const matchingQual = highestDegree && highestDegree !== '—'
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

        rows = [{
          srNo: 1,
          empId: f.empId || '—',
          misNo: f.misNo || f.empId || '—',
          facultyName: fName || '—',
          department: f.department || '—',
          designation: f.designation || '—',
          highestQualification: highestDegree,
          university,
          areaOfSpecialization: f.areaOfSpecialization || '—',
          gender: f.gender || '—',
          caste: f.caste || '—',
          dob: formatDate(f.dob),
          contactNo: f.contactNo || '—',
          universityEmail: f.universityEmail || '—',
          gmailAccount: f.gmailAccount || '—',
          presentAddress: f.presentAddress || '—',
          permanentAddress: f.permanentAddress || '—',
          panNo: f.panNo || '—',
          aadharNo: f.aadharNo || '—',
          apaarId: f.apaarId || '—',
          aicteId: f.aicteId || '—',
          dteId: f.dteId || '—',
          gpfNo: f.gpfNo || '—',
          passportNo: f.passportNo || '—',
          natureOfAssociation: f.natureOfAssociation || 'Regular',
          contractType,
          dateOfJoining: formatDate(f.dateOfJoining),
          dateOfJoiningDepartment: f.dateOfJoiningDepartment ? formatDate(f.dateOfJoiningDepartment) : '—',
          designationAtJoining: f.designationAtJoining || '—',
          dateDesignatedAsProfessor: f.dateDesignatedAsProfessor
            ? formatDate(f.dateDesignatedAsProfessor)
            : (f.promotionDate ? formatDate(f.promotionDate) : '—'),
          currentlyAssociated: currAssoc,
          dateOfLeaving,
          experienceInCurrentInstitute
        }];
        break;
      }

      case 'publications': {
        rows = (d.publications || []).map((p: any, idx: number) => ({
          srNo: idx + 1,
          title: p.title || '—',
          journal: p.publicationName || p.journalName || p.conferenceName || '—',
          publisher: p.publisherName || p.publisher || '—',
          type: p.publicationType || 'Journal',
          indexing: p.indexing || '—',
          quartile: p.quartile || '—',
          impactFactor: p.impactFactor !== undefined && p.impactFactor !== null && p.impactFactor !== 0 ? String(p.impactFactor) : '—',
          issn: p.issn || p.isbn || '—',
          volIssue: p.volume && p.issue ? `Vol ${p.volume}, Iss ${p.issue}` : (p.volume || p.issue || '—'),
          pageNumbers: p.pages || p.pageNumbers || '—',
          doi: p.doi || p.link || p.paperUrl || '—',
          year: p.academicYear || (p.year ? String(p.year) : '—'),
          date: formatDate(p.dateOfPublication),
          proof: p.proofUrl || p.paperUrl || p.link || null
        }));
        break;
      }

      case 'patents': {
        rows = (d.patents || []).map((pt: any, idx: number) => ({
          srNo: idx + 1,
          title: pt.patentTitle || pt.title || '—',
          office: pt.patentAgency || pt.patentOffice || pt.country || 'Indian Patent Office',
          patentType: pt.patentType || 'National',
          patentNumber: pt.patentNo || pt.applicationNo || pt.patentNumber || pt.applicationNumber || '—',
          fileDate: formatDate(pt.fileDate),
          grantedDate: formatDate(pt.grantedDate),
          status: pt.currentStatus || pt.status || 'Filed',
          academicYear: pt.academicYear || '—',
          commercialized: pt.commercialized ? 'Yes' : (/grant/i.test(pt.currentStatus || pt.status || '') ? 'Granted' : 'No'),
          proof: pt.proofUrl || pt.refLink || null
        }));
        break;
      }

      case 'projects': {
        rows = (d.sponsoredProjects || []).map((pr: any, idx: number) => ({
          srNo: idx + 1,
          title: pr.projectTitle || pr.title || '—',
          fundingAgency: pr.fundingAgency || '—',
          amount: pr.amount ? `₹ ${Number(pr.amount).toLocaleString('en-IN')}` : '—',
          amountRaw: Number(pr.amount) || 0,
          status: pr.status || 'Ongoing',
          sanctionOrderNo: pr.letterNo || pr.sanctionOrderNo || '—',
          durationFrom: formatDate(pr.durationFrom),
          durationTo: formatDate(pr.durationTo),
          role: pr.role || 'Principal Investigator (PI)',
          academicYear: pr.academicYear || '—',
          proof: pr.hyperlinkDoc || pr.proofUrl || (pr.photos && pr.photos[0]) || null
        }));
        break;
      }

      case 'consultancy': {
        rows = (d.consultancyProjects || []).map((cp: any, idx: number) => ({
          srNo: idx + 1,
          title: cp.projectTitle || cp.title || '—',
          client: cp.fundingAgency || cp.clientOrganization || cp.donorContactName || '—',
          amount: cp.amount ? `₹ ${Number(cp.amount).toLocaleString('en-IN')}` : '—',
          amountRaw: Number(cp.amount) || 0,
          status: cp.status || 'Ongoing',
          role: cp.role || 'Principal Consultant',
          durationFrom: formatDate(cp.durationFrom),
          durationTo: formatDate(cp.durationTo),
          academicYear: cp.academicYear || '—',
          proof: cp.hyperlinkDoc || cp.proofUrl || null
        }));
        break;
      }

      case 'events': {
        rows = (d.events || []).map((ev: any, idx: number) => ({
          srNo: idx + 1,
          title: ev.name || ev.title || '—',
          type: ev.type || ev.eventType || 'FDP',
          role: ev.role || 'Attended',
          organizer: ev.organizer || ev.sponsoredBy || '—',
          startDate: formatDate(ev.startDate),
          endDate: formatDate(ev.endDate),
          duration: ev.durationDays ? `${ev.durationDays} Days` : (ev.startDate && ev.endDate ? `${Math.max(1, Math.round((new Date(ev.endDate).getTime() - new Date(ev.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1)} Days` : '1 Day'),
          durationDaysRaw: ev.durationDays || (ev.startDate && ev.endDate ? Math.max(1, Math.round((new Date(ev.endDate).getTime() - new Date(ev.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1) : 1),
          academicYear: ev.academicYear || '—',
          proof: ev.proofUrl || ev.proof || null
        }));
        break;
      }

      case 'thesis': {
        rows = (d.thesis || []).map((th: any, idx: number) => ({
          srNo: idx + 1,
          studentName: th.studentName || '—',
          level: th.program || th.degreeLevel || 'Ph.D.',
          status: th.status || 'Ongoing',
          year: th.year ? String(th.year) : '—',
          academicYear: th.academicYear || (th.year ? `${th.year}-${Number(th.year) + 1}` : '—')
        }));
        break;
      }

      case 'experience': {
        rows = (d.experiences || []).map((exp: any, idx: number) => ({
          srNo: idx + 1,
          organization: exp.organization || '—',
          designation: exp.designation || '—',
          roleType: exp.type || exp.roleType || 'Academic',
          startDate: formatDate(exp.startDate),
          endDate: exp.endDate ? formatDate(exp.endDate) : 'Present',
          duration: formatDuration(exp.startDate, exp.endDate),
          nature: exp.natureOfAssociation || exp.nature || 'Regular',
          proof: exp.proofUrl || exp.proof || null
        }));
        break;
      }

      case 'memberships': {
        rows = (d.memberships || []).map((mem: any, idx: number) => ({
          srNo: idx + 1,
          society: mem.societyName || mem.society || '—',
          membershipNo: mem.membershipId || mem.membershipNo || '—',
          grade: mem.grade || 'Life Member',
          membershipType: mem.type || 'National',
          membershipDate: formatDate(mem.membershipDate || mem.createdAt),
          status: mem.status || 'Active',
          proof: mem.proofUrl || mem.proof || null
        }));
        break;
      }

      case 'awards': {
        rows = (d.awards || []).map((aw: any, idx: number) => ({
          srNo: idx + 1,
          title: aw.title || aw.awardName || '—',
          agency: aw.agency || aw.awardingBody || '—',
          category: aw.category || 'Academic / Research',
          level: aw.level || 'National',
          year: aw.year ? String(aw.year) : '—',
          description: aw.description || '—',
          proof: aw.proofUrl || aw.proof || null
        }));
        break;
      }

      case 'moocs': {
        rows = (d.moocRecords || []).map((m: any, idx: number) => ({
          srNo: idx + 1,
          type: m.type || 'Developed',
          courseName: m.courseName || '—',
          platform: m.platform || m.offeredBy || 'SWAYAM / NPTEL',
          offeredBy: m.offeredBy || m.platform || '—',
          gradeObtained: m.gradeObtained || 'Completed',
          academicYear: m.academicYear || '—'
        }));
        break;
      }

      case 'industry_collab': {
        rows = (d.industryCollaborations || []).map((ic: any, idx: number) => ({
          srNo: idx + 1,
          title: ic.title || '—',
          companyName: ic.companyName || '—',
          place: ic.place || '—',
          duration: ic.duration || '—',
          outcomes: ic.outcomes || '—',
          proof: ic.proofUrl || ic.proof || null
        }));
        break;
      }

      case 'mous': {
        rows = (d.mous || []).map((m: any, idx: number) => ({
          srNo: idx + 1,
          collaboratingOrg: m.collaboratingOrg || '—',
          organizationType: m.organizationType || 'Industry',
          coordinator: m.facultyCoordinator || 'Self',
          signingDate: formatDate(m.signingDate),
          validTill: m.expiryDate ? formatDate(m.expiryDate) : (m.validityDuration ? m.validityDuration : '—'),
          financialCommitment: m.financialCommitment ? `₹ ${Number(m.financialCommitment).toLocaleString('en-IN')}` : 'Nil',
          status: m.status || 'Active',
          academicYear: m.academicYear || '—',
          proof: m.signedMouUrl || (m.activityReportUrls && m.activityReportUrls[0]) || null
        }));
        break;
      }

      default:
        rows = [];
    }

    // Apply global text search query across all row cells
    if (term) {
      rows = rows.filter(r =>
        Object.values(r).some(val =>
          val !== null && val !== undefined && String(val).toLowerCase().includes(term)
        )
      );
    }

    return rows;
  }, [reportData, reportType, searchQuery]);

  // Synchronize initial filtered rows
  useEffect(() => {
    setCurrentFilteredRows(normalizedRows);
  }, [normalizedRows]);

  // Columns formatted for DataTableEngine
  const tableEngineColumns: ColumnEngineDef[] = useMemo(() => {
    return (COLUMN_DEFS[reportType] || []).map(c => ({
      id: c.id,
      label: c.label,
      minWidth: c.minWidth,
      align: c.align || 'left',
      disableFilter: c.disableFilter
    }));
  }, [reportType]);

  // Visible columns map for DataTableEngine
  const engineVisibleColumnsMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    (COLUMN_DEFS[reportType] || []).forEach(c => {
      const isVis = visibleColumns[`${reportType}_${c.id}`];
      map[c.id] = isVis !== undefined ? isVis : c.defaultVisible;
    });
    return map;
  }, [reportType, visibleColumns]);

  // Custom Cell Renderer for Proof, Links, and Status Chips
  const renderCustomCell = (columnId: string, cellValue: any) => {
    if (columnId === 'proof') {
      return renderProof(cellValue);
    }

    if (columnId === 'doi') {
      if (cellValue && cellValue !== '—') {
        const link = cellValue.startsWith('http') ? cellValue : `https://doi.org/${cellValue}`;
        return (
          <>
            <Button
              className="no-print"
              size="small"
              variant="text"
              color="primary"
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              endIcon={<OpenInNewIcon sx={{ fontSize: 12 }} />}
              sx={{
                textTransform: 'none',
                p: 0,
                fontSize: '0.75rem',
                minWidth: 0,
                '@media print': { display: 'none !important' }
              }}
            >
              {cellValue.length > 25 ? `${cellValue.substring(0, 22)}...` : cellValue}
            </Button>
            <Box
              component="span"
              sx={{
                display: 'none',
                '@media print': {
                  display: 'inline !important',
                  fontSize: '7.5pt',
                  color: '#1e293b !important',
                  wordBreak: 'break-all !important',
                  lineHeight: 1.2
                }
              }}
            >
              {cellValue}
            </Box>
          </>
        );
      }
      return <Typography variant="caption" color="text.secondary">—</Typography>;
    }

    if (columnId === 'status' || columnId === 'currentStatus') {
      const strVal = String(cellValue || '');
      let color: 'success' | 'warning' | 'info' | 'error' | 'default' = 'default';
      if (/grant|completed|award|active/i.test(strVal)) color = 'success';
      else if (/file|ongoing|pend|process/i.test(strVal)) color = 'warning';
      else if (/publish|renewal/i.test(strVal)) color = 'info';
      else if (/cancel|reject|expire|terminate/i.test(strVal)) color = 'error';

      return (
        <Chip
          label={strVal || '—'}
          size="small"
          color={color}
          variant="filled"
          sx={{ fontSize: '0.7rem', height: 20, fontWeight: 600 }}
        />
      );
    }

    if (cellValue === null || cellValue === undefined || String(cellValue).trim() === '') {
      return <Typography variant="caption" color="text.secondary">—</Typography>;
    }

    return String(cellValue);
  };

  // Export to Excel (.xlsx) using ONLY filteredRows & respecting active columns & summary metadata block
  const handleExportExcel = () => {
    const exportDataset = currentFilteredRows;
    if (!reportData || exportDataset.length === 0) {
      alert('No data available to export with current filters.');
      return;
    }

    const faculty = reportData.faculty || {};
    const facultyFullName = `${faculty.firstName || ''} ${faculty.lastName || ''}`.trim() || 'Faculty';
    const reportMeta = REPORT_TYPE_CONFIG.find(r => r.key === reportType);
    const reportTitle = reportMeta ? reportMeta.label : 'Faculty Report';

    // Prepare table headers and rows according to active columns
    const headers = activeColumns.map(c => c.label);
    const rows = exportDataset.map(row => {
      return activeColumns.map(col => {
        const val = row[col.id];
        if (val === null || val === undefined) return '';
        if (typeof val === 'object') return '';
        return String(val);
      });
    });

    const cleanReportTitle = reportTitle.replace(/\s+Report$/i, '').trim();

    // Summary Statistics string for metadata block
    const summaryInfo = `Total Filtered Records: ${exportDataset.length} | Academic Year Scope: ${academicYear} | Exported: ${new Date().toLocaleDateString('en-GB')}`;

    // Clean metadata banner rows
    const sheetData: any[][] = [
      ['COLLEGE OF ENGINEERING PUNE (COEP) TECHNOLOGICAL UNIVERSITY'],
      [`Faculty Performance Dossier: ${cleanReportTitle} Report`],
      [`Faculty Name: ${facultyFullName}`, `Designation: ${faculty.designation || '—'}`, `Department: ${faculty.department || '—'}`],
      [`MIS / Emp ID: ${faculty.empId || '—'}`, `Email: ${faculty.universityEmail || '—'}`, summaryInfo],
      [], // blank row
      headers,
      ...rows
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetData);

    // Merge Institution Header and Report Title across active data table columns
    const totalCols = Math.max(headers.length, 3);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } }
    ];

    // Auto-fit column widths
    const colWidths = headers.map((h, i) => {
      let maxLen = h.length;
      rows.forEach(r => {
        if (r[i] && String(r[i]).length > maxLen) maxLen = String(r[i]).length;
      });
      return { wch: Math.min(Math.max(maxLen + 3, 14), 45) };
    });
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, reportType.slice(0, 31));
    const filename = `${facultyFullName.replace(/\s+/g, '_')}_${reportType}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, filename);
  };

  // Export to CSV (.csv) using filtered dataset
  const handleExportCsv = () => {
    const exportDataset = currentFilteredRows;
    if (!reportData || exportDataset.length === 0) {
      alert('No data available to export.');
      return;
    }

    const headers = activeColumns.map(c => c.label);
    const escapeCsv = (str: string) => `"${str.replace(/"/g, '""')}"`;

    const csvRows = [
      headers.map(escapeCsv).join(','),
      ...exportDataset.map(row => {
        return activeColumns.map(col => {
          const val = row[col.id];
          if (val === null || val === undefined) return '""';
          return escapeCsv(String(val));
        }).join(',');
      })
    ];

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const faculty = reportData.faculty || {};
    const facultyFullName = `${faculty.firstName || ''}_${faculty.lastName || ''}`.trim() || 'Faculty';
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${facultyFullName}_${reportType}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Trigger Print / PDF
  const handlePrint = () => {
    window.print();
  };

  // Single-faculty dataset strictly scoped to the logged-in user for Custom Report Builder
  const selfFacultyList = useMemo(() => {
    if (!reportData?.faculty) return [];
    const d = reportData.data || {};
    return [{
      ...reportData.faculty,
      qualifications: d.qualifications || [],
      publications: d.publications || [],
      patents: d.patents || [],
      projects: [...(d.sponsoredProjects || []), ...(d.consultancyProjects || [])],
      events: d.events || [],
      experiences: d.experiences || [],
      memberships: d.memberships || [],
      awards: d.awards || [],
      industryCollaborations: d.industryCollaborations || [],
      mous: d.mous || [],
    }];
  }, [reportData]);

  const handleCustomExportExcel = () => {
    if (!customExportData.rows || customExportData.rows.length === 0) {
      alert('No data available to export.');
      return;
    }
    const facultyObj = reportData?.faculty || {};
    const facultyFullName = `${facultyObj.firstName || ''} ${facultyObj.lastName || ''}`.trim() || 'Faculty';
    const sheetData: any[][] = [
      ['COLLEGE OF ENGINEERING PUNE (COEP) TECHNOLOGICAL UNIVERSITY'],
      [`Custom Faculty Report: ${facultyFullName}`],
      [`Generated on: ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString('en-GB')}`],
      [],
      customExportData.headers,
      ...customExportData.rows
    ];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    const totalCols = Math.max(customExportData.headers.length, 3);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } }
    ];
    ws['!cols'] = customExportData.headers.map((h, i) => {
      let maxLen = h.length;
      customExportData.rows.forEach(r => {
        if (r[i] && String(r[i]).length > maxLen) maxLen = String(r[i]).length;
      });
      return { wch: Math.min(Math.max(maxLen + 3, 14), 45) };
    });
    XLSX.utils.book_append_sheet(wb, ws, 'Custom_Report');
    XLSX.writeFile(wb, `${facultyFullName.replace(/\s+/g, '_')}_Custom_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleCustomExportCsv = () => {
    if (!customExportData.rows || customExportData.rows.length === 0) {
      alert('No data available to export.');
      return;
    }
    const escapeCsv = (str: string) => `"${str.replace(/"/g, '""')}"`;
    const csvRows = [
      customExportData.headers.map(escapeCsv).join(','),
      ...customExportData.rows.map(r => r.map(cell => escapeCsv(String(cell ?? ''))).join(','))
    ];
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const facultyObj = reportData?.faculty || {};
    const facultyFullName = `${facultyObj.firstName || ''} ${facultyObj.lastName || ''}`.trim() || 'Faculty';
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${facultyFullName}_Custom_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const faculty = reportData?.faculty;
  const currentMeta = REPORT_TYPE_CONFIG.find(r => r.key === reportType) || REPORT_TYPE_CONFIG[0];
  const dynamicReportTitle = currentMeta.label.toUpperCase().includes('REPORT')
    ? currentMeta.label.toUpperCase()
    : `${currentMeta.label.toUpperCase()} REPORT`;

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      {/* Component Print Stylesheet: Landscape orientation, high-contrast, auto-fit */}
      <style>{`
        @media print {
          @page {
            size: landscape;
            margin: 8mm 10mm;
          }
          header, nav, aside, .MuiAppBar-root, .MuiDrawer-root, .MuiTabs-root, .no-print, button, .MuiButton-root, .MuiPagination-root, .MuiTablePagination-root {
            display: none !important;
          }
          body, main, [role="main"], .MuiContainer-root {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }

          /* Page 1: Strict Cover / Summary Page */
          .report-cover-page {
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            min-height: 94vh !important;
            height: 94vh !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            box-sizing: border-box !important;
            margin: 0 !important;
            padding: 0 0 8mm 0 !important;
          }

          /* Page 2+: Strict Data Table Section */
          .report-table-section {
            display: block !important;
            page-break-before: always !important;
            break-before: page !important;
            width: 100% !important;
            margin-top: 0 !important;
          }

          /* Running Institutional Header on Page 2+ */
          .print-running-header {
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            padding-bottom: 6px !important;
            margin-bottom: 8px !important;
            border-bottom: 1.5px solid #1a237e !important;
            font-size: 8pt !important;
            color: #1e293b !important;
            font-weight: 600 !important;
          }

          /* Table Container print resets */
          .MuiTableContainer-root, .report-table-container {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            overflow: visible !important;
            max-height: none !important;
            box-shadow: none !important;
            border: none !important;
          }

          /* Fixed Layout Table fits page horizontally */
          table, .MuiTable-root {
            width: 100% !important;
            min-width: 0 !important;
            max-width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
          }

          thead, .MuiTableHead-root {
            display: table-header-group !important;
          }

          tbody, .MuiTableBody-root {
            display: table-row-group !important;
          }

          tr, .MuiTableRow-root {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          th, td, .MuiTableCell-root {
            box-sizing: border-box !important;
            word-break: break-word !important;
            overflow-wrap: anywhere !important;
            white-space: normal !important;
          }
        }
      `}</style>

      {/* =========================================================================
          HEADER HERO BANNER (Screen View)
         ========================================================================= */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          mb: 3,
          borderRadius: 3,
          border: '1px solid #e2e8f0',
          background: 'linear-gradient(135deg, #f8faff 0%, #eef2ff 100%)',
          '@media print': { display: 'none !important' }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            gap: 2.5
          }}
        >
          {/* Left: Faculty Identity */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Avatar
              sx={{
                width: { xs: 60, sm: 72 },
                height: { xs: 60, sm: 72 },
                bgcolor: '#1e40af',
                boxShadow: '0 4px 14px rgba(30,64,175,0.25)',
                border: '3px solid white',
                fontSize: '1.75rem',
                fontWeight: 'bold'
              }}
            >
              {faculty?.firstName?.[0] || currentUser?.email?.[0]?.toUpperCase() || 'F'}
            </Avatar>

            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#1e293b' }}>
                  Faculty Report Generation
                </Typography>
                <Chip
                  icon={<SecurityIcon sx={{ fontSize: 16 }} />}
                  label="Self-Data Isolation Active"
                  size="small"
                  color="success"
                  sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                />
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {faculty ? (
                  <>
                    <strong>{faculty.firstName} {faculty.lastName}</strong> • {faculty.designation} • {faculty.department}
                    {faculty.empId ? ` • Emp ID: ${faculty.empId}` : ''}
                  </>
                ) : (
                  'Personal dossier, accredited performance metrics, and NAAC/NBA compliant reports'
                )}
              </Typography>

              <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.5 }}>
                🔒 Strict user-level isolation: You can only view and export your own personal records. Zero cross-faculty exposure.
              </Typography>
            </Box>
          </Box>

          {/* Right: Quick CV Actions */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: { xs: '100%', md: 'auto' } }}>
            <Tooltip title="Download complete comprehensive academic CV (PDF)">
              <span>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={downloadingCv === 'detailed' ? <CircularProgress size={16} color="inherit" /> : <DescriptionIcon />}
                  onClick={() => handleDownloadCv('detailed')}
                  disabled={downloadingCv !== null}
                  sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 2 }}
                >
                  {downloadingCv === 'detailed' ? 'Downloading...' : 'Detailed CV (PDF)'}
                </Button>
              </span>
            </Tooltip>

            <Tooltip title="Download 2-page executive summary bio-sketch (PDF)">
              <span>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={downloadingCv === 'short' ? <CircularProgress size={16} color="inherit" /> : <BoltIcon />}
                  onClick={() => handleDownloadCv('short')}
                  disabled={downloadingCv !== null}
                  sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 2 }}
                >
                  {downloadingCv === 'short' ? 'Downloading...' : 'Short CV (PDF)'}
                </Button>
              </span>
            </Tooltip>
          </Stack>
        </Box>
      </Paper>

      {/* =========================================================================
          FILTER & CONFIGURATION PANEL
         ========================================================================= */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: 3,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
          '@media print': { display: 'none !important' }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5, flexWrap: 'wrap', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TableChartIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f172a' }}>
              Report Configuration & Query Filters
            </Typography>
          </Box>

          <Button
            size="small"
            variant="text"
            color="secondary"
            startIcon={<RestartAltIcon />}
            onClick={handleResetFilters}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Reset All Filters
          </Button>
        </Box>

        <Grid container spacing={2.5}>
          {/* 1. Report Type Dropdown */}
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Select Report Type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value as FacultyReportType)}
              helperText={currentMeta.description}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  fontWeight: 600
                }
              }}
            >
              {REPORT_TYPE_CONFIG.map((option) => (
                <MenuItem key={option.key} value={option.key} sx={{ py: 1.2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ color: 'primary.main', display: 'flex', alignItems: 'center' }}>
                      {option.icon}
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {option.label}
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 2. Academic Year Filter (hidden in Custom Report Builder, which has its own controls) */}
          {reportType !== 'custom' ? (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Academic Year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                >
                  {ACADEMIC_YEAR_OPTIONS.map((year) => (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* 3. Date Range (From Date) */}
              <Grid size={{ xs: 12, sm: 3, md: 2.25 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="From Date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
              </Grid>

              {/* 4. Date Range (To Date) */}
              <Grid size={{ xs: 12, sm: 3, md: 2.25 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="To Date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
              </Grid>

              {/* 5. Live Search Input */}
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder={`Search within ${currentMeta.label}... (e.g. title, organization, index, journal, status)`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: <SearchIcon color="action" sx={{ mr: 1, fontSize: 20 }} />,
                      endAdornment: searchQuery ? (
                        <IconButton size="small" onClick={() => setSearchQuery('')}>
                          <ClearIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      ) : null
                    }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      bgcolor: '#f8fafc'
                    }
                  }}
                />
              </Grid>
            </>
          ) : (
            <Grid size={{ xs: 12, md: 7 }} sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', md: 'flex-end' }, gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                color="success"
                startIcon={<FileDownloadIcon />}
                onClick={handleCustomExportExcel}
                disabled={customExportData.rows.length === 0}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 2,
                  bgcolor: '#16a34a',
                  '&:hover': { bgcolor: '#15803d' }
                }}
              >
                Export Excel (.xlsx)
              </Button>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<FileDownloadIcon />}
                onClick={handleCustomExportCsv}
                disabled={customExportData.rows.length === 0}
                sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 2 }}
              >
                Export CSV (.csv)
              </Button>
              <Button
                variant="contained"
                color="inherit"
                startIcon={<PrintIcon />}
                onClick={handlePrint}
                disabled={customExportData.rows.length === 0}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 2,
                  bgcolor: '#334155',
                  color: '#ffffff',
                  '&:hover': { bgcolor: '#1e293b' }
                }}
              >
                Print / Download PDF
              </Button>
            </Grid>
          )}
        </Grid>

        {/* =========================================================================
            CUSTOM FIELD / COLUMN PICKER (For single-section reports)
           ========================================================================= */}
        {reportType !== 'custom' && (
          <>
            <Divider sx={{ my: 2.5 }} />

            <Box sx={{ mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ChecklistIcon sx={{ color: '#475569', fontSize: 20 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#334155' }}>
                Custom Field & Column Picker:
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Select columns to include in the live preview and exports
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                onClick={() => handleSelectAllColumns(true)}
                sx={{ textTransform: 'none', py: 0.25, px: 1, fontSize: '0.75rem', borderRadius: 1.5 }}
              >
                Select All
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="secondary"
                onClick={() => handleSelectAllColumns(false)}
                sx={{ textTransform: 'none', py: 0.25, px: 1, fontSize: '0.75rem', borderRadius: 1.5 }}
              >
                Deselect All
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
            {(COLUMN_DEFS[reportType] || []).map((col) => {
              const isChecked = visibleColumns[`${reportType}_${col.id}`] !== undefined
                ? visibleColumns[`${reportType}_${col.id}`]
                : col.defaultVisible;

              return (
                <Chip
                  key={col.id}
                  label={col.label}
                  clickable
                  onClick={() => toggleColumn(col.id)}
                  color={isChecked ? 'primary' : 'default'}
                  variant={isChecked ? 'filled' : 'outlined'}
                  size="small"
                  icon={isChecked ? <CheckCircleIcon sx={{ fontSize: 16 }} /> : undefined}
                  sx={{
                    fontWeight: isChecked ? 600 : 400,
                    borderRadius: 1.5,
                    fontSize: '0.78rem'
                  }}
                />
              );
            })}
          </Box>
        </Box>
          </>
        )}
      </Paper>

      {reportType === 'custom' ? (
        <CustomReportBuilder
          facultyList={selfFacultyList}
          loadingFaculty={loading}
          onFetchFacultyData={fetchReportData}
          availableDepartments={faculty?.department ? ['All Departments', faculty.department] : ['All Departments']}
          viewableAcademicYears={getAcademicYears()}
          onExportDataReady={setCustomExportData}
        />
      ) : (
        <>

      {/* =========================================================================
          PAGE 1: OFFICIAL COVER & SUMMARY PAGE (Letterhead, Metadata, KPIs & Signatures)
         ========================================================================= */}
      <Box className="report-cover-page" sx={{ mb: 3 }}>
        {/* Top: Institutional Letterhead & Faculty Metadata (Visible during print) */}
        <Box
          className="print-only-header"
          sx={{
            display: 'none',
            '@media print': {
              display: 'block !important',
              mb: '16px !important',
              pb: 2,
              borderBottom: '2px solid #1a237e'
            }
          }}
        >
          <Typography variant="h5" align="center" sx={{ fontWeight: 800, color: '#1a237e', letterSpacing: '0.5px' }}>
            COEP TECHNOLOGICAL UNIVERSITY
          </Typography>
          <Typography variant="subtitle2" align="center" sx={{ color: '#475569', fontSize: '8pt', mt: 0.3 }}>
            (A Unitary Public University of Government of Maharashtra) • Shivajinagar, Pune – 411005
          </Typography>
          <Typography variant="h6" align="center" sx={{ fontWeight: 800, mt: 1.5, color: '#283593', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
            {dynamicReportTitle}
          </Typography>

          {faculty && (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                bgcolor: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: 1.5,
                '@media print': { mb: '14px !important' }
              }}
            >
              <Grid container spacing={1}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="body2" sx={{ fontSize: '8.5pt' }}>
                    <strong>Faculty Name:</strong> {faculty.firstName} {faculty.middleName ? faculty.middleName + ' ' : ''}{faculty.lastName}
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '8.5pt' }}>
                    <strong>Designation:</strong> {faculty.designation}
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '8.5pt' }}>
                    <strong>Department:</strong> {faculty.department}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="body2" sx={{ fontSize: '8.5pt' }}>
                    <strong>MIS / Employee ID:</strong> {faculty.empId || '—'}
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '8.5pt' }}>
                    <strong>University Email:</strong> {faculty.universityEmail || '—'}
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '8.5pt' }}>
                    <strong>Academic Scope:</strong> {academicYear} {startDate ? `(${startDate} to ${endDate || 'Present'})` : ''}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </Box>

        {/* Center: Dynamic KPI Summary Metrics Bar */}
        <Box sx={{ my: { xs: 0, sm: 1 } }}>
          <ReportSummaryMetrics
            reportType={reportType}
            filteredRows={currentFilteredRows}
            academicYear={academicYear}
          />
        </Box>

        {/* Bottom: Institutional Accreditation & Three-Tier Sign-Off Block */}
        <Box
          className="print-only-signatures"
          sx={{
            display: 'none',
            '@media print': {
              display: 'block !important',
              mt: 'auto !important',
              pt: 2.5,
              borderTop: '1px dashed #cbd5e1'
            }
          }}
        >
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ color: '#64748b', fontStyle: 'italic', fontSize: '7.5pt' }}>
              * Official Institutional Faculty Performance Dossier • Generated via Faculty & Institute Management System (FIMS)
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', fontSize: '7.5pt', fontWeight: 600 }}>
              Generated on: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} at {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </Typography>
          </Box>

          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid size={{ xs: 4 }}>
              <Box sx={{ borderTop: '1.5px solid #1e293b', pt: 1, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '8.5pt', color: '#0f172a' }}>
                  {faculty ? `${faculty.firstName} ${faculty.lastName}` : 'Faculty Member'}
                </Typography>
                <Typography variant="caption" sx={{ color: '#475569', fontSize: '7.5pt', display: 'block' }}>
                  Signature of Faculty
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 4 }}>
              <Box sx={{ borderTop: '1.5px solid #1e293b', pt: 1, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '8.5pt', color: '#0f172a' }}>
                  Head of Department (HOD)
                </Typography>
                <Typography variant="caption" sx={{ color: '#475569', fontSize: '7.5pt', display: 'block' }}>
                  Department of {faculty?.department || 'Engineering'}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 4 }}>
              <Box sx={{ borderTop: '1.5px solid #1e293b', pt: 1, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '8.5pt', color: '#0f172a' }}>
                  Dean / Director
                </Typography>
                <Typography variant="caption" sx={{ color: '#475569', fontSize: '7.5pt', display: 'block' }}>
                  COEP Technological University
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* =========================================================================
          PAGE 2+: MAIN DATA TABLE SECTION (Starts Cleanly on Page 2)
         ========================================================================= */}
      <Box className="report-table-section">
        {/* Running Header on Print Page 2+ */}
        <Box
          className="print-running-header"
          sx={{
            display: 'none',
            '@media print': {
              display: 'flex !important',
              justifyContent: 'space-between',
              alignItems: 'center',
              pb: 0.8,
              mb: 1.2,
              borderBottom: '1.5px solid #1a237e'
            }
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#1a237e', fontSize: '8pt' }}>
            COEP TECHNOLOGICAL UNIVERSITY • {dynamicReportTitle}
          </Typography>
          <Typography variant="caption" sx={{ color: '#475569', fontSize: '7.5pt' }}>
            {faculty ? `${faculty.firstName} ${faculty.lastName} (${faculty.empId || 'Faculty'})` : 'Faculty Dossier'} • {academicYear}
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            border: '1px solid #e2e8f0',
            bgcolor: '#ffffff',
            overflow: 'hidden',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
            '@media print': {
              boxShadow: 'none',
              border: 'none',
              borderRadius: 0
            }
          }}
        >
          {error && !loading && (
            <Box sx={{ p: 3 }}>
              <Alert severity="error">{error}</Alert>
            </Box>
          )}

          <DataTableEngine
            columns={tableEngineColumns}
            rows={normalizedRows}
            visibleColumns={engineVisibleColumnsMap}
            columnFilters={columnFilters}
            onColumnFiltersChange={setColumnFilters}
            onResetAllFilters={() => {
              setColumnFilters({});
              setSearchQuery('');
            }}
            loading={loading}
            emptyMessage="No records found matching the active filters. Try adjusting the query or resetting filters."
            renderCustomCell={renderCustomCell}
            onFilteredRowsChange={setCurrentFilteredRows}
            headerSlot={
              <Box
                sx={{
                  p: 2,
                  bgcolor: '#f8fafc',
                  borderBottom: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  justifyContent: 'space-between',
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  gap: 2,
                  '@media print': { display: 'none !important' }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0f172a' }}>
                    Live Data Preview
                  </Typography>
                  <Chip
                    label={`${currentFilteredRows.length} Record${currentFilteredRows.length === 1 ? '' : 's'}`}
                    size="small"
                    color={currentFilteredRows.length > 0 ? 'primary' : 'default'}
                    sx={{ fontWeight: 700 }}
                  />
                  {academicYear !== 'All Years' && (
                    <Chip label={`Year: ${academicYear}`} size="small" variant="outlined" />
                  )}
                  {searchQuery && (
                    <Chip label={`Query: "${searchQuery}"`} size="small" variant="outlined" color="info" />
                  )}
                </Box>

                <Stack direction="row" spacing={1.5} flexWrap="wrap">
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<FileDownloadIcon />}
                    onClick={handleExportExcel}
                    disabled={currentFilteredRows.length === 0}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: 2,
                      px: 2,
                      bgcolor: '#16a34a',
                      '&:hover': { bgcolor: '#15803d' }
                    }}
                  >
                    Export Excel (.xlsx)
                  </Button>

                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<FileDownloadIcon />}
                    onClick={handleExportCsv}
                    disabled={currentFilteredRows.length === 0}
                    sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 2 }}
                  >
                    Export CSV (.csv)
                  </Button>

                  <Button
                    variant="contained"
                    color="inherit"
                    startIcon={<PrintIcon />}
                    onClick={handlePrint}
                    disabled={currentFilteredRows.length === 0}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: 2,
                      px: 2,
                      bgcolor: '#334155',
                      color: '#ffffff',
                      '&:hover': { bgcolor: '#1e293b' }
                    }}
                  >
                    Print / Download PDF
                  </Button>
                </Stack>
              </Box>
            }
          />
        </Paper>
      </Box>
        </>
      )}
    </Box>
  );
};

export default FacultyReportGeneration;
