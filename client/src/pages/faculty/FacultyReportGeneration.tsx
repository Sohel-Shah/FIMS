// client/src/pages/faculty/FacultyReportGeneration.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box, Typography, Paper, TextField, MenuItem, Button,
  IconButton, Chip, Avatar, Tooltip, CircularProgress, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Divider, Alert, Stack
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
  Security as SecurityIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import * as XLSX from 'xlsx';
import type { RootState } from '../../store/store';

// Report Types supported
export type FacultyReportType =
  | 'comprehensive'
  | 'publications'
  | 'patents'
  | 'projects'
  | 'consultancy'
  | 'events'
  | 'thesis'
  | 'experience'
  | 'memberships'
  | 'awards'
  | 'industry_mou';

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
    key: 'industry_mou',
    label: 'Industry Collaborations & MoUs Report',
    icon: <HandshakeIcon />,
    description: 'Corporate Memorandums of Understanding (MoUs), collaborative laboratories, and industry linkages.',
    badgeColor: 'info'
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
}

const COLUMN_DEFS: Record<FacultyReportType, ColumnDef[]> = {
  comprehensive: [
    { id: 'section', label: 'Section / Activity Category', defaultVisible: true },
    { id: 'count', label: 'Total Records Count', defaultVisible: true },
    { id: 'recentYear', label: 'Most Recent Academic Year', defaultVisible: true },
    { id: 'details', label: 'Summary Details / Highlights', defaultVisible: true }
  ],
  publications: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'title', label: 'Paper Title', defaultVisible: true },
    { id: 'journal', label: 'Journal / Conference Name', defaultVisible: true },
    { id: 'publisher', label: 'Publisher Name', defaultVisible: true },
    { id: 'type', label: 'Type', defaultVisible: true },
    { id: 'indexing', label: 'Indexing (SCI/Scopus)', defaultVisible: true },
    { id: 'quartile', label: 'Quartile (Q1-Q4)', defaultVisible: true },
    { id: 'impactFactor', label: 'Impact Factor', defaultVisible: true },
    { id: 'issn', label: 'ISSN / ISBN', defaultVisible: true },
    { id: 'volIssue', label: 'Vol & Issue', defaultVisible: false },
    { id: 'pageNumbers', label: 'Page Nos.', defaultVisible: false },
    { id: 'doi', label: 'DOI / Link', defaultVisible: true },
    { id: 'year', label: 'Academic Year', defaultVisible: true },
    { id: 'date', label: 'Publication Date', defaultVisible: true },
    { id: 'proof', label: 'Proof Document', defaultVisible: true }
  ],
  patents: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'title', label: 'Title of Invention / Patent', defaultVisible: true },
    { id: 'office', label: 'Patent Office / Country', defaultVisible: true },
    { id: 'patentType', label: 'Patent Type', defaultVisible: true },
    { id: 'patentNumber', label: 'Patent / App No.', defaultVisible: true },
    { id: 'fileDate', label: 'Filing Date', defaultVisible: true },
    { id: 'grantedDate', label: 'Grant Date', defaultVisible: true },
    { id: 'status', label: 'Current Status', defaultVisible: true },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'commercialized', label: 'Commercialized', defaultVisible: true },
    { id: 'proof', label: 'Proof Document', defaultVisible: true }
  ],
  projects: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'title', label: 'Project Title', defaultVisible: true },
    { id: 'fundingAgency', label: 'Funding Agency / Scheme', defaultVisible: true },
    { id: 'amount', label: 'Sanctioned Amount (₹ Lakhs)', defaultVisible: true },
    { id: 'status', label: 'Status (Ongoing/Completed)', defaultVisible: true },
    { id: 'sanctionOrderNo', label: 'Sanction Order No.', defaultVisible: true },
    { id: 'durationFrom', label: 'Start Date', defaultVisible: true },
    { id: 'durationTo', label: 'End Date', defaultVisible: true },
    { id: 'role', label: 'Role (PI / Co-PI)', defaultVisible: true },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'proof', label: 'Sanction Letter', defaultVisible: true }
  ],
  consultancy: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'title', label: 'Consultancy Assignment Title', defaultVisible: true },
    { id: 'client', label: 'Client / Sponsoring Organization', defaultVisible: true },
    { id: 'amount', label: 'Revenue Received (₹ Lakhs)', defaultVisible: true },
    { id: 'status', label: 'Status', defaultVisible: true },
    { id: 'role', label: 'Role / In-Charge', defaultVisible: true },
    { id: 'durationFrom', label: 'Start Date', defaultVisible: true },
    { id: 'durationTo', label: 'End Date', defaultVisible: true },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'proof', label: 'MoA / Proof Link', defaultVisible: true }
  ],
  events: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'title', label: 'Program Title', defaultVisible: true },
    { id: 'type', label: 'Type (FDP/STTP/Workshop)', defaultVisible: true },
    { id: 'role', label: 'Role (Attended/Coordinator)', defaultVisible: true },
    { id: 'organizer', label: 'Organizing Institution', defaultVisible: true },
    { id: 'startDate', label: 'Start Date', defaultVisible: true },
    { id: 'endDate', label: 'End Date', defaultVisible: true },
    { id: 'duration', label: 'Duration (Days)', defaultVisible: true },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true },
    { id: 'proof', label: 'Certificate / Proof', defaultVisible: true }
  ],
  thesis: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'studentName', label: 'Student Name', defaultVisible: true },
    { id: 'rollNo', label: 'Roll / Registration No.', defaultVisible: true },
    { id: 'level', label: 'Degree Level (PhD/MTech/BTech)', defaultVisible: true },
    { id: 'thesisTitle', label: 'Thesis / Project Title', defaultVisible: true },
    { id: 'status', label: 'Status', defaultVisible: true },
    { id: 'year', label: 'Completion / Award Year', defaultVisible: true },
    { id: 'coGuide', label: 'Co-Guide(s)', defaultVisible: true },
    { id: 'academicYear', label: 'Academic Year', defaultVisible: true }
  ],
  experience: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'organization', label: 'Organization / Institution', defaultVisible: true },
    { id: 'designation', label: 'Designation / Post Held', defaultVisible: true },
    { id: 'roleType', label: 'Role Type (Teaching/Industry)', defaultVisible: true },
    { id: 'startDate', label: 'Start Date', defaultVisible: true },
    { id: 'endDate', label: 'End Date', defaultVisible: true },
    { id: 'duration', label: 'Total Duration', defaultVisible: true },
    { id: 'nature', label: 'Nature of Association', defaultVisible: true },
    { id: 'proof', label: 'Experience Letter', defaultVisible: true }
  ],
  memberships: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'society', label: 'Professional Body / Society', defaultVisible: true },
    { id: 'membershipNo', label: 'Membership ID / Number', defaultVisible: true },
    { id: 'grade', label: 'Membership Grade / Level', defaultVisible: true },
    { id: 'membershipDate', label: 'Enrolment Date', defaultVisible: true },
    { id: 'status', label: 'Status', defaultVisible: true },
    { id: 'proof', label: 'Membership Certificate', defaultVisible: true }
  ],
  awards: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'title', label: 'Award / Honor Name', defaultVisible: true },
    { id: 'agency', label: 'Awarding Body / Organization', defaultVisible: true },
    { id: 'category', label: 'Category / Nature', defaultVisible: true },
    { id: 'level', label: 'Level (Intl/National/State)', defaultVisible: true },
    { id: 'year', label: 'Year Received', defaultVisible: true },
    { id: 'description', label: 'Citation / Description', defaultVisible: true },
    { id: 'proof', label: 'Certificate / Proof', defaultVisible: true }
  ],
  industry_mou: [
    { id: 'srNo', label: 'Sr. No.', defaultVisible: true },
    { id: 'recordType', label: 'Record Type (MoU / Collab)', defaultVisible: true },
    { id: 'organization', label: 'Partner Organization / Industry', defaultVisible: true },
    { id: 'orgType', label: 'Organization Type', defaultVisible: true },
    { id: 'purpose', label: 'Purpose / Scope of Work', defaultVisible: true },
    { id: 'signingDate', label: 'Signing Date', defaultVisible: true },
    { id: 'validTill', label: 'Validity / End Date', defaultVisible: true },
    { id: 'coordinator', label: 'Coordinator / Role', defaultVisible: true },
    { id: 'financialCommitment', label: 'Financial Commitment (₹)', defaultVisible: true },
    { id: 'status', label: 'Status', defaultVisible: true },
    { id: 'proof', label: 'Signed Copy / Proof', defaultVisible: true }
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
    <Button
      size="small"
      variant="outlined"
      color="primary"
      href={cleanUrl}
      target="_blank"
      rel="noopener noreferrer"
      startIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
      sx={{ textTransform: 'none', py: 0.2, px: 0.8, fontSize: '0.72rem', borderRadius: 1 }}
    >
      Proof
    </Button>
  );
};

export const FacultyReportGeneration: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const currentUser = useSelector((state: RootState) => state.auth.user);

  // Filter States
  const [reportType, setReportType] = useState<FacultyReportType>('comprehensive');
  const [academicYear, setAcademicYear] = useState<string>('All Years');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Column Picker state: map of columnId -> boolean
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    Object.keys(COLUMN_DEFS).forEach(k => {
      COLUMN_DEFS[k as FacultyReportType].forEach(c => {
        initial[`${k}_${c.id}`] = c.defaultVisible;
      });
    });
    return initial;
  });

  // Data fetching state
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);
  const [downloadingCv, setDownloadingCv] = useState<'detailed' | 'short' | null>(null);

  // Fetch report data strictly for logged-in user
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
  }, [token, academicYear, startDate, endDate, reportType]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  // CV Downloads
  const handleDownloadCv = async (type: 'detailed' | 'short') => {
    try {
      setDownloadingCv(type);
      const response = await axios.get(`/api/profile/report/cv/${type}`, {
        headers: { Authorization: `Bearer ${token}` },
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
      COLUMN_DEFS[reportType].forEach(c => {
        updated[`${reportType}_${c.id}`] = selectAll;
      });
      return updated;
    });
  };

  // Reset filters
  const handleResetFilters = () => {
    setAcademicYear('All Years');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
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
          { section: '3. Research Publications', count: `${counts.publications || d.publications?.length || 0} Papers`, recentYear: d.publications?.[0]?.year || '—', details: `${d.publications?.filter((p: any) => p.indexing?.includes('SCI') || p.indexing?.includes('Scopus')).length || 0} Indexed in SCI/Scopus` },
          { section: '4. Patents & Intellectual Property (IPR)', count: `${counts.patents || d.patents?.length || 0} Patents`, recentYear: d.patents?.[0]?.academicYear || '—', details: `${d.patents?.filter((p: any) => p.status === 'Granted').length || 0} Granted` },
          { section: '5. Sponsored & Research Projects', count: `${d.sponsoredProjects?.length || 0} Projects`, recentYear: d.sponsoredProjects?.[0]?.academicYear || '—', details: `Total Sanctioned: ₹ ${d.sponsoredProjects?.reduce((acc: number, p: any) => acc + (Number(p.amount) || 0), 0).toFixed(2)} Lakhs` },
          { section: '6. Consultancy & Advisory Services', count: `${d.consultancyProjects?.length || 0} Assignments`, recentYear: d.consultancyProjects?.[0]?.academicYear || '—', details: `Revenue: ₹ ${d.consultancyProjects?.reduce((acc: number, c: any) => acc + (Number(c.amount) || 0), 0).toFixed(2)} Lakhs` },
          { section: '7. Training, FDPs & Workshops', count: `${counts.events || d.events?.length || 0} Programs`, recentYear: d.events?.[0]?.academicYear || '—', details: `${d.events?.filter((e: any) => e.role === 'Coordinator').length || 0} Coordinated` },
          { section: '8. Student Guidance (PhD/MTech/BTech)', count: `${counts.thesis || d.thesis?.length || 0} Candidates`, recentYear: d.thesis?.[0]?.year || '—', details: `${d.thesis?.filter((t: any) => t.degreeLevel?.includes('PhD')).length || 0} Ph.D. Supervised` },
          { section: '9. Professional Experience', count: `${counts.experiences || d.experiences?.length || 0} Appointments`, recentYear: 'Total Active', details: `${d.experiences?.length || 0} Distinct Institutions/Roles` },
          { section: '10. Professional Memberships', count: `${counts.memberships || d.memberships?.length || 0} Memberships`, recentYear: 'Life / Active', details: d.memberships?.map((m: any) => m.societyName).slice(0, 3).join(', ') || '—' },
          { section: '11. Awards & Honors', count: `${counts.awards || d.awards?.length || 0} Recognitions`, recentYear: d.awards?.[0]?.year || '—', details: d.awards?.[0]?.awardName || '—' },
          { section: '12. Industry Collaborations & MoUs', count: `${(d.industryCollaborations?.length || 0) + (d.mous?.length || 0)} Linkages`, recentYear: d.mous?.[0]?.academicYear || '—', details: `${d.mous?.length || 0} Signed MoUs, ${d.industryCollaborations?.length || 0} Collaborations` }
        ];
        rows = sectionsSummary;
        break;
      }
      case 'publications': {
        rows = (d.publications || []).map((p: any, idx: number) => ({
          srNo: idx + 1,
          title: p.title || '—',
          journal: p.journalName || p.conferenceName || '—',
          publisher: p.publisher || '—',
          type: p.publicationType || 'Journal',
          indexing: p.indexing || '—',
          quartile: p.quartile || '—',
          impactFactor: p.impactFactor || '—',
          issn: p.issn || p.isbn || '—',
          volIssue: p.volume && p.issue ? `Vol ${p.volume}, Iss ${p.issue}` : (p.volume || p.issue || '—'),
          pageNumbers: p.pageNumbers || '—',
          doi: p.doi || p.paperUrl || '—',
          year: p.academicYear || p.year || '—',
          date: formatDate(p.dateOfPublication),
          proof: p.paperUrl || p.proofUrl || null
        }));
        break;
      }
      case 'patents': {
        rows = (d.patents || []).map((pt: any, idx: number) => ({
          srNo: idx + 1,
          title: pt.title || '—',
          office: pt.patentOffice || 'Indian Patent Office',
          patentType: pt.patentType || 'National',
          patentNumber: pt.patentNumber || pt.applicationNumber || '—',
          fileDate: formatDate(pt.fileDate),
          grantedDate: formatDate(pt.grantedDate),
          status: pt.status || 'Filed',
          academicYear: pt.academicYear || '—',
          commercialized: pt.commercialized ? 'Yes' : 'No',
          proof: pt.proofUrl || null
        }));
        break;
      }
      case 'projects': {
        rows = (d.sponsoredProjects || []).map((pr: any, idx: number) => ({
          srNo: idx + 1,
          title: pr.title || '—',
          fundingAgency: pr.fundingAgency || '—',
          amount: pr.amount ? `₹ ${Number(pr.amount).toFixed(2)}` : '—',
          status: pr.status || 'Ongoing',
          sanctionOrderNo: pr.sanctionOrderNo || '—',
          durationFrom: formatDate(pr.durationFrom),
          durationTo: formatDate(pr.durationTo),
          role: pr.role || 'Principal Investigator (PI)',
          academicYear: pr.academicYear || '—',
          proof: pr.proofUrl || null
        }));
        break;
      }
      case 'consultancy': {
        rows = (d.consultancyProjects || []).map((cp: any, idx: number) => ({
          srNo: idx + 1,
          title: cp.title || '—',
          client: cp.fundingAgency || cp.clientOrganization || '—',
          amount: cp.amount ? `₹ ${Number(cp.amount).toFixed(2)}` : '—',
          status: cp.status || 'Ongoing',
          role: cp.role || 'Consultant',
          durationFrom: formatDate(cp.durationFrom),
          durationTo: formatDate(cp.durationTo),
          academicYear: cp.academicYear || '—',
          proof: cp.proofUrl || null
        }));
        break;
      }
      case 'events': {
        rows = (d.events || []).map((ev: any, idx: number) => ({
          srNo: idx + 1,
          title: ev.title || '—',
          type: ev.eventType || 'FDP',
          role: ev.role || 'Attended',
          organizer: ev.organizer || '—',
          startDate: formatDate(ev.startDate),
          endDate: formatDate(ev.endDate),
          duration: ev.durationDays || (ev.startDate && ev.endDate ? `${Math.max(1, Math.round((new Date(ev.endDate).getTime() - new Date(ev.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1)} Days` : '1 Day'),
          academicYear: ev.academicYear || '—',
          proof: ev.proof || ev.proofUrl || null
        }));
        break;
      }
      case 'thesis': {
        rows = (d.thesis || []).map((th: any, idx: number) => ({
          srNo: idx + 1,
          studentName: th.studentName || '—',
          rollNo: th.rollNo || '—',
          level: th.degreeLevel || 'Ph.D.',
          thesisTitle: th.title || '—',
          status: th.status || 'Completed',
          year: th.year || '—',
          coGuide: th.coGuide || 'None',
          academicYear: th.academicYear || (th.year ? `${th.year}-${Number(th.year) + 1}` : '—')
        }));
        break;
      }
      case 'experience': {
        rows = (d.experiences || []).map((exp: any, idx: number) => ({
          srNo: idx + 1,
          organization: exp.organization || '—',
          designation: exp.designation || '—',
          roleType: exp.roleType || 'Teaching',
          startDate: formatDate(exp.startDate),
          endDate: exp.endDate ? formatDate(exp.endDate) : 'Present',
          duration: formatDuration(exp.startDate, exp.endDate),
          nature: exp.natureOfAssociation || 'Regular',
          proof: exp.proof || exp.proofUrl || null
        }));
        break;
      }
      case 'memberships': {
        rows = (d.memberships || []).map((mem: any, idx: number) => ({
          srNo: idx + 1,
          society: mem.societyName || '—',
          membershipNo: mem.membershipNo || '—',
          grade: mem.grade || 'Life Member',
          membershipDate: formatDate(mem.membershipDate),
          status: mem.status || 'Active',
          proof: mem.proof || mem.proofUrl || null
        }));
        break;
      }
      case 'awards': {
        rows = (d.awards || []).map((aw: any, idx: number) => ({
          srNo: idx + 1,
          title: aw.awardName || '—',
          agency: aw.awardingBody || '—',
          category: aw.category || 'Academic / Research',
          level: aw.level || 'National',
          year: aw.year || '—',
          description: aw.description || '—',
          proof: aw.proof || aw.proofUrl || null
        }));
        break;
      }
      case 'industry_mou': {
        const mouRows = (d.mous || []).map((m: any, idx: number) => ({
          srNo: idx + 1,
          recordType: 'MoU',
          organization: m.collaboratingOrg || '—',
          orgType: m.orgType || 'Industry',
          purpose: m.purpose || '—',
          signingDate: formatDate(m.signingDate),
          validTill: formatDate(m.validTill),
          coordinator: m.facultyCoordinator || 'Self',
          financialCommitment: m.financialCommitment ? `₹ ${Number(m.financialCommitment).toLocaleString('en-IN')}` : 'Nil',
          status: m.status || 'Active',
          proof: m.signedMouCopy || null
        }));

        const collabRows = (d.industryCollaborations || []).map((ic: any, idx: number) => ({
          srNo: mouRows.length + idx + 1,
          recordType: 'Collaboration',
          organization: ic.companyName || '—',
          orgType: 'Industry',
          purpose: ic.description || ic.collaborationArea || '—',
          signingDate: formatDate(ic.startDate),
          validTill: formatDate(ic.endDate),
          coordinator: 'Self',
          financialCommitment: ic.financialSupport ? `₹ ${Number(ic.financialSupport).toLocaleString('en-IN')}` : 'Nil',
          status: 'Active',
          proof: ic.proof || ic.proofUrl || null
        }));

        rows = [...mouRows, ...collabRows];
        break;
      }
      default:
        rows = [];
    }

    // Apply client text search query across all cells
    if (term) {
      rows = rows.filter(r =>
        Object.values(r).some(val =>
          val !== null && val !== undefined && String(val).toLowerCase().includes(term)
        )
      );
    }

    return rows;
  }, [reportData, reportType, searchQuery]);

  // Export to Excel (.xlsx)
  const handleExportExcel = () => {
    if (!reportData || normalizedRows.length === 0) {
      alert('No data available to export.');
      return;
    }

    const faculty = reportData.faculty || {};
    const facultyFullName = `${faculty.firstName || ''} ${faculty.lastName || ''}`.trim() || 'Faculty';
    const reportMeta = REPORT_TYPE_CONFIG.find(r => r.key === reportType);
    const reportTitle = reportMeta ? reportMeta.label : 'Faculty Report';

    // Prepare table headers and rows according to active columns
    const headers = activeColumns.map(c => c.label);
    const rows = normalizedRows.map(row => {
      return activeColumns.map(col => {
        const val = row[col.id];
        if (val === null || val === undefined) return '';
        if (typeof val === 'object') return '';
        return String(val);
      });
    });

    const cleanReportTitle = reportTitle.replace(/\s+Report$/i, '').trim();

    // Clean metadata banner rows
    const sheetData: any[][] = [
      ['COLLEGE OF ENGINEERING PUNE (COEP) TECHNOLOGICAL UNIVERSITY'],
      [`Report: ${cleanReportTitle}`],
      [`Faculty Name: ${facultyFullName}`, `Designation: ${faculty.designation || '—'}`, `Department: ${faculty.department || '—'}`],
      [`MIS / Emp ID: ${faculty.empId || '—'}`, `Email: ${faculty.universityEmail || '—'}`, `Academic Year Filter: ${academicYear}`],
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

    // Prominent 16pt bold styling for institution header and 13pt bold for report title
    if (ws['A1']) {
      ws['A1'].s = {
        font: { sz: 16, bold: true, color: { rgb: "1A237E" } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }
    if (ws['A2']) {
      ws['A2'].s = {
        font: { sz: 13, bold: true, color: { rgb: "283593" } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }
    ws['!rows'] = [{ hpt: 28 }, { hpt: 20 }];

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

  // Export to CSV (.csv)
  const handleExportCsv = () => {
    if (!reportData || normalizedRows.length === 0) {
      alert('No data available to export.');
      return;
    }

    const headers = activeColumns.map(c => c.label);
    const escapeCsv = (str: string) => `"${str.replace(/"/g, '""')}"`;

    const csvRows = [
      headers.map(escapeCsv).join(','),
      ...normalizedRows.map(row => {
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

  const faculty = reportData?.faculty;
  const currentMeta = REPORT_TYPE_CONFIG.find(r => r.key === reportType) || REPORT_TYPE_CONFIG[0];
  const dynamicReportTitle = currentMeta.label.toUpperCase().includes('REPORT')
    ? currentMeta.label.toUpperCase()
    : `${currentMeta.label.toUpperCase()} REPORT`;

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      {/* Component Print Stylesheet: Landscape orientation and auto-fit */}
      <style>{`
        @media print {
          @page {
            size: landscape;
            margin: 8mm 10mm;
          }
          header, nav, aside, .MuiAppBar-root, .MuiDrawer-root, .MuiTabs-root, .no-print, button, .MuiButton-root {
            display: none !important;
          }
          body, main, [role="main"], .MuiContainer-root, .MuiBox-root {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }
          .MuiTableContainer-root {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            overflow: visible !important;
            max-height: none !important;
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
          }
          table, .MuiTable-root {
            width: 100% !important;
            min-width: 0 !important;
            max-width: 100% !important;
            table-layout: auto !important;
          }
          th, td, .MuiTableCell-root {
            font-size: 10px !important;
            line-height: 1.3 !important;
            padding: 4px 6px !important;
            word-break: break-word !important;
            white-space: normal !important;
          }
        }
      `}</style>

      {/* =========================================================================
          PRINT-ONLY OFFICIAL LETTERHEAD & BANNER (Visible ONLY during print/PDF)
         ========================================================================= */}
      <Box
        className="print-only-header"
        sx={{
          display: 'none',
          '@media print': {
            display: 'block !important',
            mb: '20px !important',
            pb: 2,
            borderBottom: '2px solid #1a237e'
          }
        }}
      >
        <Typography variant="h5" align="center" sx={{ fontWeight: 800, color: '#1a237e' }}>
          COEP TECHNOLOGICAL UNIVERSITY
        </Typography>
        <Typography variant="subtitle2" align="center" color="text.secondary">
          (A Unitary Public University of Government of Maharashtra) • Pune – 411005
        </Typography>
        <Typography variant="h6" align="center" sx={{ fontWeight: 700, mt: 1.5, color: '#283593', letterSpacing: '0.5px' }}>
          {dynamicReportTitle}
        </Typography>

        {faculty && (
          <Box
            sx={{
              mt: 2,
              p: 1.5,
              bgcolor: '#f5f7fa',
              border: '1px solid #dcdfe6',
              borderRadius: 1,
              '@media print': {
                mb: '16px !important'
              }
            }}
          >
            <Grid container spacing={1}>
              <Grid size={{ xs: 6 }}>
                <Typography variant="body2"><strong>Faculty Name:</strong> {faculty.firstName} {faculty.middleName ? faculty.middleName + ' ' : ''}{faculty.lastName}</Typography>
                <Typography variant="body2"><strong>Designation:</strong> {faculty.designation}</Typography>
                <Typography variant="body2"><strong>Department:</strong> {faculty.department}</Typography>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <Typography variant="body2"><strong>MIS / Employee ID:</strong> {faculty.empId || '—'}</Typography>
                <Typography variant="body2"><strong>University Email:</strong> {faculty.universityEmail || '—'}</Typography>
                <Typography variant="body2"><strong>Academic Filter:</strong> {academicYear} {startDate ? `(${startDate} to ${endDate || 'Present'})` : ''}</Typography>
              </Grid>
            </Grid>
          </Box>
        )}
      </Box>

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

          {/* 2. Academic Year Filter */}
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
              placeholder={`Search within ${currentMeta.label}... (e.g. title, organization, index, journal)`}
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
        </Grid>

        {/* =========================================================================
            CUSTOM FIELD / COLUMN PICKER
           ========================================================================= */}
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
      </Paper>

      {/* =========================================================================
          LIVE PREVIEW & EXPORT ACTIONS BAR
         ========================================================================= */}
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
        {/* Actions Bar */}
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
              label={`${normalizedRows.length} Record${normalizedRows.length === 1 ? '' : 's'}`}
              size="small"
              color={normalizedRows.length > 0 ? 'primary' : 'default'}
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
              disabled={normalizedRows.length === 0}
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
              disabled={normalizedRows.length === 0}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 2 }}
            >
              Export CSV (.csv)
            </Button>

            <Button
              variant="contained"
              color="inherit"
              startIcon={<PrintIcon />}
              onClick={handlePrint}
              disabled={normalizedRows.length === 0}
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

        {/* Loading / Error States */}
        {loading && (
          <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <CircularProgress size={36} />
            <Typography variant="body2" color="text.secondary">
              Querying isolated faculty database records...
            </Typography>
          </Box>
        )}

        {error && !loading && (
          <Box sx={{ p: 3 }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        )}

        {/* Live Data Preview Table */}
        {!loading && !error && (
          <TableContainer
            sx={{
              maxHeight: 650,
              '@media print': {
                maxHeight: 'none',
                overflow: 'visible',
                width: '100% !important',
                maxWidth: '100% !important',
                boxShadow: 'none',
                border: '1px solid #cbd5e1',
                mt: '20px !important'
              }
            }}
          >
            <Table
              stickyHeader
              size="small"
              sx={{
                minWidth: 650,
                '@media print': {
                  minWidth: '100% !important',
                  width: '100% !important',
                  tableLayout: 'auto !important'
                }
              }}
            >
              <TableHead>
                <TableRow>
                  {activeColumns.map((col) => (
                    <TableCell
                      key={col.id}
                      sx={{
                        fontWeight: 700,
                        bgcolor: '#f1f5f9',
                        color: '#334155',
                        fontSize: '0.8rem',
                        py: 1.5,
                        borderBottom: '2px solid #cbd5e1',
                        whiteSpace: 'nowrap',
                        '@media print': {
                          whiteSpace: 'normal !important',
                          fontSize: '10px !important',
                          py: '4px !important',
                          px: '6px !important',
                          color: '#0f172a !important',
                          borderBottom: '1.5px solid #000 !important'
                        }
                      }}
                    >
                      {col.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {normalizedRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={activeColumns.length || 1} align="center" sx={{ py: 6 }}>
                      <Typography variant="subtitle1" color="text.secondary" sx={{ fontWeight: 600 }}>
                        No records found for the selected criteria.
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Try switching the Academic Year filter to "All Years" or clearing date range filters.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  normalizedRows.map((row, idx) => (
                    <TableRow
                      key={row.id || idx}
                      hover
                      sx={{
                        bgcolor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                        '&:hover': { bgcolor: '#f1f5f9' },
                        '@media print': { pageBreakInside: 'avoid' }
                      }}
                    >
                      {activeColumns.map((col) => {
                        const cellValue = row[col.id];

                        // Special formatting for Proof / Link
                        if (col.id === 'proof') {
                          return (
                            <TableCell key={col.id} sx={{ fontSize: '0.8rem', py: 1 }}>
                              {renderProof(cellValue)}
                            </TableCell>
                          );
                        }

                        // Special formatting for DOI
                        if (col.id === 'doi') {
                          if (cellValue && cellValue !== '—') {
                            const link = cellValue.startsWith('http') ? cellValue : `https://doi.org/${cellValue}`;
                            return (
                              <TableCell key={col.id} sx={{ fontSize: '0.8rem', py: 1 }}>
                                <Button
                                  size="small"
                                  href={link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  sx={{ textTransform: 'none', p: 0, fontSize: '0.75rem' }}
                                >
                                  {cellValue.length > 25 ? `${cellValue.substring(0, 25)}...` : cellValue}
                                </Button>
                              </TableCell>
                            );
                          }
                          return <TableCell key={col.id} sx={{ fontSize: '0.8rem', py: 1 }}>—</TableCell>;
                        }

                        // Status or Indexing Badge Chips
                        if (col.id === 'status' || col.id === 'indexing' || col.id === 'quartile') {
                          return (
                            <TableCell key={col.id} sx={{ fontSize: '0.8rem', py: 1 }}>
                              {cellValue && cellValue !== '—' ? (
                                <Chip
                                  label={cellValue}
                                  size="small"
                                  variant="outlined"
                                  color={
                                    cellValue === 'Granted' || cellValue === 'Completed' || cellValue === 'Active' || cellValue === 'Q1'
                                      ? 'success'
                                      : cellValue === 'Ongoing' || cellValue === 'Published' || cellValue === 'Q2'
                                      ? 'info'
                                      : 'default'
                                  }
                                  sx={{ fontWeight: 600, fontSize: '0.72rem', height: 22 }}
                                />
                              ) : (
                                '—'
                              )}
                            </TableCell>
                          );
                        }

                        return (
                          <TableCell
                            key={col.id}
                            sx={{
                              fontSize: '0.82rem',
                              py: 1.2,
                              color: '#1e293b',
                              '@media print': {
                                fontSize: '10px !important',
                                py: '4px !important',
                                px: '6px !important',
                                whiteSpace: 'normal !important',
                                wordBreak: 'break-word !important'
                              }
                            }}
                          >
                            {cellValue !== undefined && cellValue !== null && cellValue !== ''
                              ? String(cellValue)
                              : '—'}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Footer info in screen view */}
        <Box
          sx={{
            p: 2,
            bgcolor: '#f8fafc',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            '@media print': { display: 'none !important' }
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Showing {normalizedRows.length} records • Strict self-data isolation enforced by session user ID
          </Typography>
          <Typography variant="caption" color="text.secondary">
            FIMS Faculty Reporting Engine • Compliant with NAAC Criterion 3 & NBA Criterion 5
          </Typography>
        </Box>
      </Paper>

      {/* =========================================================================
          OFFICIAL SIGNATURE FOOTER (Visible ONLY during Print / PDF)
         ========================================================================= */}
      <Box
        className="print-only-footer"
        sx={{
          display: 'none',
          '@media print': {
            display: 'block !important',
            mt: 6,
            pt: 4,
            pageBreakInside: 'avoid'
          }
        }}
      >
        <Grid container justifyContent="space-between" alignItems="flex-start" sx={{ px: 2 }}>
          <Grid size={{ xs: 5 }} sx={{ textAlign: 'left' }}>
            <Box sx={{ borderBottom: '1px solid #000', mb: 1, width: 220, height: 40 }} />
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              Signature of Faculty Member
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {faculty ? `${faculty.firstName} ${faculty.lastName}` : 'Faculty Member'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 5 }} sx={{ textAlign: 'right' }}>
            <Box sx={{ borderBottom: '1px solid #000', mb: 1, width: 220, height: 40, ml: 'auto' }} />
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              Head of Department (HOD)
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Department of {faculty?.department || 'Engineering'}
            </Typography>
          </Grid>
        </Grid>

        <Typography variant="caption" align="center" sx={{ display: 'block', mt: 4, color: '#64748b' }}>
          Document verified and generated by FIMS Institutional Portal on {new Date().toLocaleDateString('en-GB')} at {new Date().toLocaleTimeString('en-GB')}.
        </Typography>
      </Box>
    </Box>
  );
};

export default FacultyReportGeneration;
