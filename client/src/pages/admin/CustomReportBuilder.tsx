// client/src/pages/admin/CustomReportBuilder.tsx
import React, { useState, useMemo, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, MenuItem, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  InputAdornment, IconButton, Checkbox, Divider, Tooltip, CircularProgress,
  Popover, FormControlLabel
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  ViewColumn as ViewColumnIcon,
  Layers as LayersIcon,
  RestartAlt as RestartAltIcon,
  FilterList as FilterListIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  PlayArrow as PlayArrowIcon,
  CheckCircle as CheckCircleIcon,
  Checklist as ChecklistIcon
} from '@mui/icons-material';
import {
  formatDate,
  formatExperienceDuration,
  renderProofLink,
  matchesAcademicYear,
  formatAcademicYearFromDate
} from './FacultySectionReports';
import { formatAcademicYearRelative } from '../../utils/academicYear';

export interface ColumnDefinition {
  id: string;
  label: string;
  section: string;
  defaultSelected?: boolean;
}

export const CUSTOM_SECTIONS = [
  { id: 'faculty_info', label: 'Faculty Info', icon: '👤', color: '#1a237e' },
  { id: 'publications', label: 'Publications', icon: '📚', color: '#0288d1' },
  { id: 'patents', label: 'Patents', icon: '💡', color: '#ed6c02' },
  { id: 'projects', label: 'Research Projects', icon: '🔬', color: '#2e7d32' },
  { id: 'consultancy', label: 'Consultancy', icon: '💼', color: '#6a1b9a' },
  { id: 'events', label: 'Training & FDP', icon: '🎓', color: '#00838f' },
  { id: 'experience', label: 'Experience', icon: '🏢', color: '#455a64' },
  { id: 'memberships', label: 'Memberships', icon: '🤝', color: '#c2185b' },
  { id: 'awards', label: 'Awards', icon: '🏆', color: '#f57c00' },
  { id: 'industry', label: 'Industry Collaboration', icon: '🏭', color: '#512da8' },
  { id: 'mou', label: 'MoU', icon: '📜', color: '#00796b' },
];

export const SECTION_COLUMNS: Record<string, ColumnDefinition[]> = {
  faculty_info: [
    { id: 'facultyName', label: 'Faculty Name', section: 'faculty_info', defaultSelected: true },
    { id: 'department', label: 'Department', section: 'faculty_info', defaultSelected: true },
    { id: 'misNo', label: 'MIS No.', section: 'faculty_info', defaultSelected: true },
    { id: 'designation', label: 'Designation', section: 'faculty_info', defaultSelected: true },
    { id: 'highestQualification', label: 'Highest Qualification', section: 'faculty_info', defaultSelected: true },
    { id: 'gender', label: 'Gender', section: 'faculty_info' },
    { id: 'caste', label: 'Caste', section: 'faculty_info' },
    { id: 'dob', label: 'Date of Birth', section: 'faculty_info' },
    { id: 'contactNo', label: 'Contact Number', section: 'faculty_info' },
    { id: 'universityEmail', label: 'University Email', section: 'faculty_info', defaultSelected: true },
    { id: 'presentAddress', label: 'Present Address', section: 'faculty_info' },
    { id: 'natureOfAssociation', label: 'Nature of Association', section: 'faculty_info' },
    { id: 'dateOfJoining', label: 'Date of Joining', section: 'faculty_info' },
    { id: 'currentlyAssociated', label: 'Currently Associated', section: 'faculty_info' },
    { id: 'panNo', label: 'PAN No.', section: 'faculty_info' },
    { id: 'apaarId', label: 'APAAR faculty ID*(if any)', section: 'faculty_info' },
    { id: 'university', label: 'University', section: 'faculty_info' },
    { id: 'areaOfSpecialization', label: 'Area of Specialization', section: 'faculty_info' },
    { id: 'dateOfJoiningDepartment', label: 'Date of Joining in Department (if transfer)', section: 'faculty_info' },
    { id: 'designationAtJoining', label: 'Designation at Time Joining in this Institution', section: 'faculty_info' },
    { id: 'dateDesignatedAsProfessor', label: 'Date Designated as Prof./Assoc. Prof.', section: 'faculty_info' },
    { id: 'contractType', label: 'Contractual Type (Full time / Part time)', section: 'faculty_info' },
    { id: 'dateOfLeaving', label: 'Date of Leaving (if Currently Associated = No)', section: 'faculty_info' },
    { id: 'experienceInCurrentInstitute', label: 'Experience in Current Institute (Years)', section: 'faculty_info' },
  ],
  publications: [
    { id: 'pub_title', label: 'Paper Title', section: 'publications', defaultSelected: true },
    { id: 'pub_journal', label: 'Journal/Conference', section: 'publications', defaultSelected: true },
    { id: 'pub_publisher', label: 'Publisher Name', section: 'publications' },
    { id: 'pub_type', label: 'Publication Type', section: 'publications' },
    { id: 'pub_indexing', label: 'Indexing', section: 'publications', defaultSelected: true },
    { id: 'pub_quartile', label: 'Quartile', section: 'publications' },
    { id: 'pub_year', label: 'Academic Year', section: 'publications' },
    { id: 'pub_date', label: 'Publication Date', section: 'publications' },
    { id: 'pub_doi', label: 'DOI', section: 'publications' },
    { id: 'pub_link', label: 'Hyperlink / Proof', section: 'publications' },
  ],
  patents: [
    { id: 'pat_title', label: 'Patent Title', section: 'patents', defaultSelected: true },
    { id: 'pat_type', label: 'Patent Type', section: 'patents' },
    { id: 'pat_appNo', label: 'Application Number', section: 'patents' },
    { id: 'pat_patentNo', label: 'Patent Number', section: 'patents' },
    { id: 'pat_status', label: 'Status', section: 'patents', defaultSelected: true },
    { id: 'pat_filingDate', label: 'Filing Date', section: 'patents' },
    { id: 'pat_grantedDate', label: 'Granted Date', section: 'patents' },
    { id: 'pat_proof', label: 'Proof Link', section: 'patents' },
  ],
  projects: [
    { id: 'proj_title', label: 'Project Title', section: 'projects', defaultSelected: true },
    { id: 'proj_pi', label: 'Faculty In-charge (PI)', section: 'projects', defaultSelected: true },
    { id: 'proj_coPi', label: 'Co-PI', section: 'projects' },
    { id: 'proj_agency', label: 'Funding Agency', section: 'projects', defaultSelected: true },
    { id: 'proj_category', label: 'Category', section: 'projects' },
    { id: 'proj_amount', label: 'Sanctioned Amount (₹)', section: 'projects', defaultSelected: true },
    { id: 'proj_status', label: 'Status', section: 'projects' },
    { id: 'proj_dates', label: 'Duration Dates', section: 'projects' },
    { id: 'proj_proof', label: 'View Attachment', section: 'projects' },
  ],
  consultancy: [
    { id: 'cons_title', label: 'Consultancy Title', section: 'consultancy', defaultSelected: true },
    { id: 'cons_client', label: 'Client / Sponsoring Agency', section: 'consultancy', defaultSelected: true },
    { id: 'cons_amount', label: 'Amount (₹)', section: 'consultancy', defaultSelected: true },
    { id: 'cons_status', label: 'Status', section: 'consultancy' },
    { id: 'cons_duration', label: 'Duration', section: 'consultancy' },
    { id: 'cons_deliverables', label: 'Deliverables/Remarks', section: 'consultancy' },
    { id: 'cons_proof', label: 'Attachment Link', section: 'consultancy' },
  ],
  events: [
    { id: 'ev_name', label: 'Event Name', section: 'events', defaultSelected: true },
    { id: 'ev_type', label: 'Type', section: 'events' },
    { id: 'ev_role', label: 'Role', section: 'events', defaultSelected: true },
    { id: 'ev_duration', label: 'Duration (Days)', section: 'events' },
    { id: 'ev_dates', label: 'Dates', section: 'events' },
    { id: 'ev_participants', label: 'Participants', section: 'events' },
    { id: 'ev_expert', label: 'Expert Details', section: 'events' },
    { id: 'ev_proof', label: 'Proof Document', section: 'events' },
  ],
  experience: [
    { id: 'exp_org', label: 'Organization', section: 'experience', defaultSelected: true },
    { id: 'exp_desig', label: 'Designation', section: 'experience', defaultSelected: true },
    { id: 'exp_type', label: 'Experience Type', section: 'experience' },
    { id: 'exp_duration', label: 'Total Experience', section: 'experience', defaultSelected: true },
    { id: 'exp_proof', label: 'Experience Proof', section: 'experience' },
  ],
  memberships: [
    { id: 'mem_society', label: 'Society/Body Name', section: 'memberships', defaultSelected: true },
    { id: 'mem_type', label: 'Membership Type', section: 'memberships' },
    { id: 'mem_grade', label: 'Grade', section: 'memberships' },
    { id: 'mem_proof', label: 'Membership Certificate', section: 'memberships' },
  ],
  awards: [
    { id: 'aw_title', label: 'Award Title', section: 'awards', defaultSelected: true },
    { id: 'aw_agency', label: 'Awarding Agency', section: 'awards', defaultSelected: true },
    { id: 'aw_year', label: 'Award Year', section: 'awards' },
    { id: 'aw_proof', label: 'Award Proof', section: 'awards' },
  ],
  industry: [
    { id: 'ind_title', label: 'Title / Topic', section: 'industry', defaultSelected: true },
    { id: 'ind_company', label: 'Company Name', section: 'industry', defaultSelected: true },
    { id: 'ind_duration', label: 'Duration', section: 'industry' },
    { id: 'ind_outcomes', label: 'Outcomes', section: 'industry' },
    { id: 'ind_proof', label: 'Collaboration Proof', section: 'industry' },
  ],
  mou: [
    { id: 'mou_org', label: 'Collaborating Org', section: 'mou', defaultSelected: true },
    { id: 'mou_coordinator', label: 'Primary Coordinator', section: 'mou', defaultSelected: true },
    { id: 'mou_orgType', label: 'Organization Type', section: 'mou' },
    { id: 'mou_signingDate', label: 'Signing Date', section: 'mou' },
    { id: 'mou_validity', label: 'Validity / Duration', section: 'mou' },
    { id: 'mou_financial', label: 'Financial Commitment (₹)', section: 'mou' },
    { id: 'mou_status', label: 'MoU Status', section: 'mou', defaultSelected: true },
    { id: 'mou_proof', label: 'Signed MoU Copy', section: 'mou' },
  ],
};

interface CustomReportBuilderProps {
  facultyList: any[];
  loadingFaculty?: boolean;
  onFetchFacultyData?: () => Promise<void> | void;
  availableDepartments: string[];
  viewableAcademicYears: string[];
  onExportDataReady?: (data: { headers: string[]; rows: (string | number)[][]; filename: string }) => void;
}

const ALL_CUSTOM_COLUMN_IDS: string[] = CUSTOM_SECTIONS.flatMap(sec =>
  (SECTION_COLUMNS[sec.id] || []).map(c => c.id)
);

const COLUMN_META_MAP: Record<string, ColumnDefinition & { sectionLabel: string; sectionColor: string }> = {};
CUSTOM_SECTIONS.forEach((sec) => {
  (SECTION_COLUMNS[sec.id] || []).forEach((col) => {
    COLUMN_META_MAP[col.id] = {
      ...col,
      sectionLabel: sec.label,
      sectionColor: sec.color
    };
  });
});

export const CustomReportBuilder: React.FC<CustomReportBuilderProps> = ({
  facultyList,
  loadingFaculty = false,
  onFetchFacultyData,
  availableDepartments,
  viewableAcademicYears,
  onExportDataReady
}) => {
  // Multi-Section Selection state
  const [selectedSections, setSelectedSections] = useState<string[]>(['faculty_info', 'publications', 'projects']);

  // Ordered list of selected column IDs (all columns selected by default; newly picked columns append to end)
  const [columnOrder, setColumnOrder] = useState<string[]>(() => [...ALL_CUSTOM_COLUMN_IDS]);

  // Filter state
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedYear, setSelectedYear] = useState('All Years');
  const [searchTerm, setSearchTerm] = useState('');
  const [columnPickerOpen, setColumnPickerOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Excel-style Column Header Filter & Sort State
  const [columnFilters, setColumnFilters] = useState<Record<string, string[]>>({});
  const [columnSort, setColumnSort] = useState<{ colId: string; dir: 'asc' | 'desc' } | null>(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState<HTMLElement | null>(null);
  const [activeFilterCol, setActiveFilterCol] = useState<(ColumnDefinition & { sectionLabel: string; sectionColor: string }) | null>(null);
  const [colFilterSearch, setColFilterSearch] = useState('');

  // Auto-fetch comprehensive faculty data on mount if not yet loaded (or missing nested relations)
  useEffect(() => {
    const needsFullData =
      facultyList.length === 0 ||
      !facultyList.some(f => Array.isArray(f?.publications));
    if (onFetchFacultyData && needsFullData && !loadingFaculty) {
      onFetchFacultyData();
    }
  }, [facultyList, loadingFaculty, onFetchFacultyData]);

  const handleManualGenerate = async () => {
    if (!onFetchFacultyData) return;
    setIsRefreshing(true);
    try {
      await onFetchFacultyData();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Toggle Section Handler (auto-selects all fields when checking a data source that currently has 0 selected fields)
  const handleToggleSection = (sectionId: string) => {
    const isCurrentlySelected = selectedSections.includes(sectionId);
    if (isCurrentlySelected) {
      if (selectedSections.length === 1) return; // Keep at least one section
      setSelectedSections(prev => prev.filter(s => s !== sectionId));
    } else {
      setSelectedSections(prev => [...prev, sectionId]);
      const secIds = (SECTION_COLUMNS[sectionId] || []).map(c => c.id);
      setColumnOrder(prev => {
        const hasAny = secIds.some(id => prev.includes(id));
        if (hasAny) return prev;
        return [...prev, ...secIds];
      });
    }
  };

  // Toggle Column Handler: remove if selected, append to end in selection order if unselected
  const handleToggleColumn = (_sectionId: string, colId: string) => {
    setColumnOrder((prev) =>
      prev.includes(colId) ? prev.filter(id => id !== colId) : [...prev, colId]
    );
  };

  // Select all columns in a section (appending any missing ones in definition order)
  const handleSelectAllColumnsInSection = (sectionId: string) => {
    const secIds = (SECTION_COLUMNS[sectionId] || []).map(c => c.id);
    setColumnOrder(prev => [...prev, ...secIds.filter(id => !prev.includes(id))]);
  };

  // Clear all columns in a section
  const handleClearAllColumnsInSection = (sectionId: string) => {
    const secIdSet = new Set((SECTION_COLUMNS[sectionId] || []).map(c => c.id));
    setColumnOrder(prev => prev.filter(id => !secIdSet.has(id)));
  };

  // Select / Deselect all columns across all selected sections
  const handleGlobalSelectAll = (selectAll: boolean) => {
    const activeSecSet = new Set(selectedSections);
    if (selectAll) {
      const toAdd = selectedSections.flatMap(secId => (SECTION_COLUMNS[secId] || []).map(c => c.id));
      setColumnOrder(prev => [...prev, ...toAdd.filter(id => !prev.includes(id))]);
    } else {
      setColumnOrder(prev => prev.filter(id => {
        const meta = COLUMN_META_MAP[id];
        return meta ? !activeSecSet.has(meta.section) : false;
      }));
    }
  };

  // Reset to default builder settings
  const handleResetBuilder = () => {
    setSelectedSections(['faculty_info', 'publications', 'projects']);
    setColumnOrder([...ALL_CUSTOM_COLUMN_IDS]);
    setSelectedDept('All Departments');
    setSelectedYear('All Years');
    setSearchTerm('');
    setColumnFilters({});
    setColumnSort(null);
  };

  // Compute active columns across selected sections in exact selection order
  const activeColumnDefinitions = useMemo(() => {
    const activeSecSet = new Set(selectedSections);
    return columnOrder
      .map(id => COLUMN_META_MAP[id])
      .filter((col): col is ColumnDefinition & { sectionLabel: string; sectionColor: string } =>
        Boolean(col && activeSecSet.has(col.section))
      );
  }, [selectedSections, columnOrder]);

  // Helper map of sectionId -> selected colIds for section card counts
  const selectedColumns = useMemo(() => {
    const map: Record<string, string[]> = {};
    CUSTOM_SECTIONS.forEach(s => { map[s.id] = []; });
    columnOrder.forEach(id => {
      const meta = COLUMN_META_MAP[id];
      if (meta) map[meta.section].push(id);
    });
    return map;
  }, [columnOrder]);

  // Compute custom multi-section rows
  const customReportRows = useMemo(() => {
    let list = facultyList;

    if (selectedDept !== 'All Departments') {
      list = list.filter(f => (f.department || '').toLowerCase() === selectedDept.toLowerCase());
    }

    const hasActivitySections = selectedSections.some(s => s !== 'faculty_info');

    if (selectedYear !== 'All Years' && !hasActivitySections) {
      list = list.filter(f => matchesAcademicYear(selectedYear, {
        academicYear: f.academicYear,
        startDate: f.dateOfJoining,
        endDate: f.dateOfLeaving
      }));
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter(f => {
        const fullName = `${f.firstName || ''} ${f.lastName || ''}`.toLowerCase();
        const dept = (f.department || '').toLowerCase();
        const desig = (f.designation || '').toLowerCase();
        const email = (f.universityEmail || f.user?.email || '').toLowerCase();
        return fullName.includes(term) || dept.includes(term) || desig.includes(term) || email.includes(term);
      });
    }

    // Build flattened custom records per faculty
    const rows: any[] = [];

    list.forEach((f) => {
      const fName = `${f.firstName || ''} ${f.middleName ? f.middleName + ' ' : ''}${f.lastName || ''}`.trim();
      const highestDegree = f.highestQualification || (f.qualifications?.[0]?.degree) || '-';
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

      // Base faculty info map
      const facultyData: Record<string, any> = {
        facultyName: fName,
        department: f.department || '-',
        misNo: f.misNo || f.empId || '-',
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
        experienceInCurrentInstitute,
      };

      // Filter sub-section items strictly against selectedYear when set
      const pubs = (f.publications || []).filter((pub: any) =>
        matchesAcademicYear(selectedYear, {
          academicYear: pub.academicYear,
          year: pub.year,
          dates: [pub.dateOfPublication],
          createdAt: pub.createdAt
        })
      );
      const pats = (f.patents || []).filter((pat: any) =>
        matchesAcademicYear(selectedYear, {
          academicYear: pat.academicYear,
          dates: [pat.fileDate, pat.publishedDate, pat.grantedDate],
          createdAt: pat.createdAt
        })
      );
      const projs = (f.projects || []).filter((p: any) =>
        p.category !== 'Consultancy' &&
        matchesAcademicYear(selectedYear, {
          academicYear: p.academicYear,
          startDate: p.durationFrom,
          endDate: p.durationTo,
          createdAt: p.createdAt
        })
      );
      const cons = (f.projects || []).filter((p: any) =>
        p.category === 'Consultancy' &&
        matchesAcademicYear(selectedYear, {
          academicYear: p.academicYear,
          startDate: p.durationFrom,
          endDate: p.durationTo,
          createdAt: p.createdAt
        })
      );
      const evs = (f.events || []).filter((ev: any) =>
        matchesAcademicYear(selectedYear, {
          academicYear: ev.academicYear,
          startDate: ev.startDate,
          endDate: ev.endDate,
          createdAt: ev.createdAt
        })
      );
      const exps = f.experiences || [];
      const mems = (f.memberships || []).filter((mem: any) =>
        matchesAcademicYear(selectedYear, {
          academicYear: mem.academicYear,
          createdAt: mem.createdAt
        })
      );
      const aws = (f.awards || []).filter((aw: any) =>
        matchesAcademicYear(selectedYear, {
          academicYear: aw.academicYear,
          year: aw.year,
          createdAt: aw.createdAt
        })
      );
      const inds = (f.industryCollaborations || []).filter((ind: any) =>
        matchesAcademicYear(selectedYear, {
          academicYear: ind.academicYear,
          createdAt: ind.createdAt
        })
      );
      const mous = (f.mous || []).filter((mou: any) =>
        matchesAcademicYear(selectedYear, {
          academicYear: mou.academicYear,
          startDate: mou.signingDate,
          endDate: mou.expiryDate,
          createdAt: mou.createdAt
        })
      );

      // Determine the maximum length of array among chosen non-info sections
      const activeLengths: number[] = [];
      if (selectedSections.includes('publications')) activeLengths.push(pubs.length);
      if (selectedSections.includes('patents')) activeLengths.push(pats.length);
      if (selectedSections.includes('projects')) activeLengths.push(projs.length);
      if (selectedSections.includes('consultancy')) activeLengths.push(cons.length);
      if (selectedSections.includes('events')) activeLengths.push(evs.length);
      if (selectedSections.includes('experience')) activeLengths.push(exps.length);
      if (selectedSections.includes('memberships')) activeLengths.push(mems.length);
      if (selectedSections.includes('awards')) activeLengths.push(aws.length);
      if (selectedSections.includes('industry')) activeLengths.push(inds.length);
      if (selectedSections.includes('mou')) activeLengths.push(mous.length);

      const maxActivityRows = Math.max(...activeLengths, 0);
      if (selectedYear !== 'All Years' && hasActivitySections && maxActivityRows === 0) {
        return;
      }
      const maxRows = Math.max(maxActivityRows, 1);

      for (let i = 0; i < maxRows; i++) {
        const pub = pubs[i];
        const pat = pats[i];
        const proj = projs[i];
        const con = cons[i];
        const ev = evs[i];
        const exp = exps[i];
        const mem = mems[i];
        const aw = aws[i];
        const ind = inds[i];
        const mou = mous[i];
        const pubRawAy = pub ? (pub.academicYear || formatAcademicYearFromDate(pub.dateOfPublication) || (pub.year ? String(pub.year) : '-')) : '-';

        const row: Record<string, any> = {
          ...facultyData,
          _rowKey: `${f.id}_${i}`,
          _isFirstRowForFaculty: i === 0,
          _facultyRowCount: maxRows,

          // Publications fields
          pub_title: pub?.title || '-',
          pub_journal: pub?.publicationName || '-',
          pub_publisher: pub?.publisherName || '-',
          pub_type: pub?.publicationType || '-',
          pub_indexing: pub?.indexing || '-',
          pub_quartile: pub?.quartile || '-',
          pub_year: pubRawAy && pubRawAy !== '-' ? formatAcademicYearRelative(pubRawAy) : '-',
          pub_date: pub?.dateOfPublication ? formatDate(pub.dateOfPublication) : '-',
          pub_doi: pub?.doi || '-',
          pub_link: pub?.link || pub?.proofUrl || '-',

          // Patents fields
          pat_title: pat?.patentTitle || '-',
          pat_type: pat?.patentType || '-',
          pat_appNo: pat?.applicationNo || '-',
          pat_patentNo: pat?.patentNo || '-',
          pat_status: pat?.currentStatus || '-',
          pat_filingDate: formatDate(pat?.fileDate),
          pat_grantedDate: formatDate(pat?.grantedDate),
          pat_proof: pat?.proofUrl || pat?.refLink || '-',

          // Projects fields
          proj_title: proj?.projectTitle || '-',
          proj_pi: proj?.facultyIncharge || fName,
          proj_coPi: proj?.coPiFaculty || '-',
          proj_agency: proj?.fundingAgency || '-',
          proj_category: proj?.category || '-',
          proj_amount: proj?.amount ? `₹ ${Number(proj.amount).toLocaleString('en-IN')}` : '-',
          proj_status: proj?.status || '-',
          proj_dates: proj?.durationFrom ? `${formatDate(proj.durationFrom)} to ${formatDate(proj.durationTo)}` : '-',
          proj_proof: proj?.hyperlinkDoc || '-',

          // Consultancy fields
          cons_title: con?.projectTitle || '-',
          cons_client: con?.fundingAgency || '-',
          cons_amount: con?.amount ? `₹ ${Number(con.amount).toLocaleString('en-IN')}` : '-',
          cons_status: con?.status || '-',
          cons_duration: con?.durationFrom ? `${formatDate(con.durationFrom)} to ${formatDate(con.durationTo)}` : '-',
          cons_deliverables: con?.outcomes || '-',
          cons_proof: con?.hyperlinkDoc || '-',

          // Events fields
          ev_name: ev?.name || '-',
          ev_type: ev?.type || '-',
          ev_role: ev?.role || '-',
          ev_duration: ev?.durationDays ? `${ev.durationDays} Days` : '-',
          ev_dates: ev?.startDate ? `${formatDate(ev.startDate)} to ${formatDate(ev.endDate)}` : '-',
          ev_participants: ev?.noOfParticipants != null ? ev.noOfParticipants : '-',
          ev_expert: ev?.expertName || '-',
          ev_proof: ev?.proofUrl || '-',

          // Experience fields
          exp_org: exp?.organization || '-',
          exp_desig: exp?.designation || '-',
          exp_type: exp?.type || '-',
          exp_duration: exp?.startDate ? formatExperienceDuration(exp.startDate, exp.endDate) : '-',
          exp_proof: exp?.proofUrl || '-',

          // Membership fields
          mem_society: mem?.societyName || '-',
          mem_type: mem?.type || '-',
          mem_grade: mem?.grade || '-',
          mem_proof: mem?.proofUrl || '-',

          // Awards fields
          aw_title: aw?.title || '-',
          aw_agency: aw?.agency || '-',
          aw_year: aw?.year ? String(aw.year) : '-',
          aw_proof: aw?.proofUrl || '-',

          // Industry fields
          ind_title: ind?.title || '-',
          ind_company: ind?.companyName || '-',
          ind_duration: ind?.duration || '-',
          ind_outcomes: ind?.outcomes || '-',
          ind_proof: ind?.proofUrl || '-',

          // MoU fields
          mou_org: mou?.collaboratingOrg || '-',
          mou_coordinator: mou?.facultyCoordinator || fName,
          mou_orgType: mou?.organizationType || '-',
          mou_signingDate: formatDate(mou?.signingDate),
          mou_validity: mou?.validityDuration || '-',
          mou_financial: mou?.financialCommitment ? `₹ ${Number(mou.financialCommitment).toLocaleString('en-IN')}` : '-',
          mou_status: mou?.status || '-',
          mou_proof: mou?.signedMouUrl || '-',
        };

        rows.push(row);
      }
    });

    return rows;
  }, [facultyList, selectedDept, selectedYear, searchTerm, selectedSections]);

  const getCustomColCellText = (row: any, colId: string, idx: number) => {
    if (colId === '__srNo') return String(row.__origSrNo ?? idx + 1);
    const v = row?.[colId];
    if (v === null || v === undefined || v === '') return '—';
    return String(v);
  };

  // Apply Excel-style column filters and sort
  const filteredCustomRows = useMemo(() => {
    let rows = customReportRows.map((r: any, idx: number) => ({ ...r, __origSrNo: idx + 1 }));

    const activeFilterEntries = Object.entries(columnFilters).filter(([, vals]) => Array.isArray(vals) && vals.length > 0);
    if (activeFilterEntries.length > 0) {
      rows = rows.filter((row: any, idx: number) =>
        activeFilterEntries.every(([colId, allowedVals]) => {
          const cellVal = getCustomColCellText(row, colId, idx);
          return allowedVals.includes(cellVal);
        })
      );
    }

    if (columnSort) {
      const { colId, dir } = columnSort;
      rows = [...rows].sort((a: any, b: any) => {
        const va = getCustomColCellText(a, colId, 0);
        const vb = getCustomColCellText(b, colId, 0);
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
  }, [customReportRows, columnFilters, columnSort]);

  const activeColumnFilterCount = useMemo(
    () => Object.values(columnFilters).filter((v) => Array.isArray(v) && v.length > 0).length,
    [columnFilters]
  );

  const distinctValuesForActiveCol = useMemo(() => {
    if (!activeFilterCol) return [];
    const colId = activeFilterCol.id;
    const set = new Set<string>();
    customReportRows.forEach((row: any, idx: number) => {
      const enriched = { ...row, __origSrNo: idx + 1 };
      set.add(getCustomColCellText(enriched, colId, idx));
    });
    const arr = Array.from(set).sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      if (!isNaN(na) && !isNaN(nb) && a !== '—' && b !== '—') return na - nb;
      return a.localeCompare(b, undefined, { sensitivity: 'base' });
    });
    const q = colFilterSearch.trim().toLowerCase();
    return q ? arr.filter((v) => v.toLowerCase().includes(q)) : arr;
  }, [activeFilterCol, customReportRows, colFilterSearch]);

  const handleOpenColFilter = (e: React.MouseEvent<HTMLElement>, col: ColumnDefinition & { sectionLabel: string; sectionColor: string }) => {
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

  // Keep parent export synchronised with filtered & sorted rows
  useEffect(() => {
    if (!onExportDataReady) return;
    const headers = activeColumnDefinitions.map(c => `${c.sectionLabel}: ${c.label}`);
    const rows = filteredCustomRows.map(row => activeColumnDefinitions.map(col => row[col.id] ?? '-'));
    onExportDataReady({
      headers,
      rows,
      filename: `Custom_Report_${new Date().toISOString().split('T')[0]}.csv`
    });
  }, [activeColumnDefinitions, filteredCustomRows, onExportDataReady]);

  return (
    <Box>
      {/* 1. Multi-Section Selector Banner */}
      <Paper
        elevation={0}
        className="no-print"
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 2.5,
          border: '1px solid #e2e8f0',
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          '@media print': { display: 'none !important' }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <LayersIcon sx={{ color: '#1a237e', fontSize: 28 }} />
            <Box>
              <Typography variant="h6" fontWeight="bold" color="#1a237e">
                Multi-Section Data Source Selection
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Select one or more categories below to merge and build your custom report output.
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ViewColumnIcon />}
              onClick={() => setColumnPickerOpen(!columnPickerOpen)}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
            >
              {columnPickerOpen ? 'Hide Column Picker' : 'Configure Columns'} ({activeColumnDefinitions.length} Columns)
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="secondary"
              startIcon={<RestartAltIcon />}
              onClick={handleResetBuilder}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
            >
              Reset Builder
            </Button>
          </Box>
        </Box>

        {/* Section Cards */}
        <Grid container spacing={1.5}>
          {CUSTOM_SECTIONS.map((sec) => {
            const isSelected = selectedSections.includes(sec.id);
            const colCount = (selectedColumns[sec.id] || []).length;
            const totalCols = (SECTION_COLUMNS[sec.id] || []).length;

            return (
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2.4 }} key={sec.id}>
                <Paper
                  elevation={0}
                  onClick={() => handleToggleSection(sec.id)}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    cursor: 'pointer',
                    border: `2px solid ${isSelected ? sec.color : '#e2e8f0'}`,
                    bgcolor: isSelected ? 'white' : '#f8fafc',
                    boxShadow: isSelected ? '0 4px 12px rgba(0,0,0,0.06)' : 'none',
                    transition: 'all 0.15s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      borderColor: sec.color
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography sx={{ fontSize: '1.25rem' }}>{sec.icon}</Typography>
                    <Checkbox
                      size="small"
                      checked={isSelected}
                      sx={{ p: 0, color: sec.color, '&.Mui-checked': { color: sec.color } }}
                    />
                  </Box>
                  <Typography variant="body2" fontWeight={700} noWrap sx={{ color: isSelected ? sec.color : '#334155' }}>
                    {sec.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {colCount} of {totalCols} fields
                  </Typography>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        {/* Expandable Column Picker Drawer / Section */}
        {columnPickerOpen && (
          <Paper elevation={0} sx={{ mt: 3, p: 2.5, borderRadius: 2, border: '1px solid #cbd5e1', bgcolor: '#ffffff' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
              <Box>
                <Typography variant="subtitle2" fontWeight="bold" color="#1a237e">
                  Column Picker & Field Inclusions:
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  All columns are selected by default. Deselect and pick columns one by one to append them in your chosen order.
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" variant="outlined" onClick={() => handleGlobalSelectAll(true)} sx={{ fontSize: '0.72rem', textTransform: 'none' }}>
                  Select All
                </Button>
                <Button size="small" variant="outlined" color="inherit" onClick={() => handleGlobalSelectAll(false)} sx={{ fontSize: '0.72rem', textTransform: 'none' }}>
                  Deselect All
                </Button>
              </Box>
            </Box>

            <Grid container spacing={2}>
              {selectedSections.map((secId) => {
                const secMeta = CUSTOM_SECTIONS.find(s => s.id === secId);
                const cols = SECTION_COLUMNS[secId] || [];
                const activeCols = selectedColumns[secId] || [];

                return (
                  <Grid size={{ xs: 12, md: 6 }} key={secId}>
                    <Paper elevation={0} sx={{ p: 1.5, borderRadius: 1.5, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" fontWeight="bold" sx={{ color: secMeta?.color }}>
                          {secMeta?.icon} {secMeta?.label}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button size="small" onClick={() => handleSelectAllColumnsInSection(secId)} sx={{ fontSize: '0.7rem', py: 0, textTransform: 'none' }}>
                            Select All
                          </Button>
                          <Button size="small" color="inherit" onClick={() => handleClearAllColumnsInSection(secId)} sx={{ fontSize: '0.7rem', py: 0, textTransform: 'none' }}>
                            Clear
                          </Button>
                        </Box>
                      </Box>
                      <Divider sx={{ mb: 1 }} />
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {cols.map((col) => {
                          const isChecked = activeCols.includes(col.id);
                          return (
                            <Chip
                              key={col.id}
                              label={col.label}
                              size="small"
                              clickable
                              color={isChecked ? 'primary' : 'default'}
                              variant={isChecked ? 'filled' : 'outlined'}
                              onClick={() => handleToggleColumn(secId, col.id)}
                              sx={{ fontSize: '0.72rem', height: 24, borderRadius: 1 }}
                            />
                          );
                        })}
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Paper>
        )}
      </Paper>

      {/* 2. Custom Filter Controls */}
      <Paper
        elevation={0}
        className="no-print"
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          '@media print': { display: 'none !important' }
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search faculty name, department, designation, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><SearchIcon color="primary" fontSize="small" /></InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm('')}><ClearIcon fontSize="small" /></IconButton>
                  </InputAdornment>
                ) : null
              }}
              sx={{ bgcolor: '#f8fafc' }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Department Filter"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              sx={{ bgcolor: '#f8fafc' }}
            >
              {availableDepartments.map((dept) => (
                <MenuItem key={dept} value={dept}>{dept}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Academic Year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              SelectProps={{ MenuProps: { PaperProps: { sx: { maxHeight: 320, zIndex: 1600 } } } }}
              sx={{ bgcolor: '#f8fafc' }}
            >
              <MenuItem value="All Years">All Years</MenuItem>
              {viewableAcademicYears.map((yr) => (
                <MenuItem key={yr} value={yr}>{formatAcademicYearRelative(yr)}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1, flexWrap: 'wrap' }}>
              {onFetchFacultyData && (
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleManualGenerate}
                  disabled={loadingFaculty || isRefreshing}
                  startIcon={loadingFaculty || isRefreshing ? <CircularProgress size={14} color="inherit" /> : <PlayArrowIcon />}
                  sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 1.5, bgcolor: '#1a237e' }}
                >
                  {loadingFaculty || isRefreshing ? 'Loading...' : 'Generate'}
                </Button>
              )}
              <Chip
                label={`${filteredCustomRows.length} Rows`}
                color="primary"
                sx={{ fontWeight: 'bold' }}
              />
            </Box>
          </Grid>
        </Grid>

        {/* Inline Custom Field & Column Picker (Synced with Configure Columns drawer) */}
        <Divider sx={{ my: 2 }} />
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ChecklistIcon sx={{ color: '#475569', fontSize: 18 }} />
              <Typography variant="caption" fontWeight="bold" color="#334155">
                Custom Field &amp; Column Picker:
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Select columns to customize which columns appear in the live preview table and export files ({activeColumnDefinitions.length} of{' '}
                {selectedSections.reduce((sum, secId) => sum + (SECTION_COLUMNS[secId]?.length || 0), 0)} visible)
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                onClick={() => handleGlobalSelectAll(true)}
                sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0.25, px: 1.25, borderRadius: 1.5 }}
              >
                Select All
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                onClick={() => handleGlobalSelectAll(false)}
                sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0.25, px: 1.25, borderRadius: 1.5, color: '#64748b' }}
              >
                Deselect All
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1.25 }}>
            {selectedSections.map((secId) => {
              const secMeta = CUSTOM_SECTIONS.find(s => s.id === secId);
              const cols = SECTION_COLUMNS[secId] || [];
              const activeCols = selectedColumns[secId] || [];
              return (
                <Box key={secId} sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 0.75 }}>
                  <Chip
                    label={`${secMeta?.icon || ''} ${secMeta?.label || secId}`}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      height: 24,
                      bgcolor: `${secMeta?.color || '#1a237e'}14`,
                      color: secMeta?.color || '#1a237e',
                      border: `1px solid ${secMeta?.color || '#1a237e'}40`,
                      borderRadius: 1.25
                    }}
                  />
                  {cols.map((col) => {
                    const isChecked = activeCols.includes(col.id);
                    return (
                      <Chip
                        key={col.id}
                        label={col.label}
                        clickable
                        onClick={() => handleToggleColumn(secId, col.id)}
                        color={isChecked ? 'primary' : 'default'}
                        variant={isChecked ? 'filled' : 'outlined'}
                        size="small"
                        icon={isChecked ? <CheckCircleIcon sx={{ fontSize: 15 }} /> : undefined}
                        sx={{
                          fontWeight: isChecked ? 600 : 400,
                          fontSize: '0.75rem',
                          height: 24,
                          borderRadius: 1.5,
                          bgcolor: isChecked ? (secMeta?.color || '#1e3a8a') : '#f8fafc',
                          color: isChecked ? '#ffffff' : '#64748b',
                          borderColor: isChecked ? (secMeta?.color || '#1e3a8a') : '#cbd5e1',
                          '&:hover': {
                            bgcolor: isChecked ? (secMeta?.color || '#1e3a8a') : '#e2e8f0',
                            opacity: isChecked ? 0.92 : 1
                          },
                          '& .MuiChip-icon': { color: '#ffffff' }
                        }}
                      />
                    );
                  })}
                </Box>
              );
            })}
          </Box>
        </Box>

        {(activeColumnFilterCount > 0 || columnSort) && (
          <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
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
          </Box>
        )}
      </Paper>

      {/* 3. Output Table */}
      {loadingFaculty || isRefreshing ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 2 }}>
          <CircularProgress size={32} sx={{ mb: 1.5 }} />
          <Typography variant="body1" fontWeight={600} color="#1a237e">
            Fetching comprehensive faculty records...
          </Typography>
        </Paper>
      ) : activeColumnDefinitions.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 2 }}>
          <Typography variant="h6" color="text.secondary">
            No columns selected. Please configure columns using the Column Picker above.
          </Typography>
        </Paper>
      ) : (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: 2,
            border: '1px solid #94a3b8',
            maxHeight: 680,
            '@media print': {
              mt: '24px !important',
              boxShadow: 'none !important'
            }
          }}
        >
          <Table size="small" stickyHeader>
            <TableHead sx={{ bgcolor: '#f1f5f9' }}>
              <TableRow>
                <TableCell
                  sx={{
                    fontWeight: 'bold',
                    width: 56,
                    bgcolor: columnFilters['__srNo']?.length || columnSort?.colId === '__srNo' ? '#e0e7ff' : '#f1f5f9',
                    borderBottom: '2px solid #94a3b8',
                    borderRight: '1px solid #cbd5e1'
                  }}
                >
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25 }}>
                    <span>#</span>
                    {columnSort?.colId === '__srNo' && (
                      columnSort.dir === 'asc'
                        ? <ArrowUpwardIcon sx={{ fontSize: 13, color: '#1d4ed8' }} />
                        : <ArrowDownwardIcon sx={{ fontSize: 13, color: '#1d4ed8' }} />
                    )}
                    {customReportRows.length > 0 && (
                      <Tooltip title="Filter / Sort #">
                        <IconButton
                          size="small"
                          onClick={(e) => handleOpenColFilter(e, { id: '__srNo', label: '#', section: 'faculty_info', sectionLabel: 'Row', sectionColor: '#1a237e' })}
                          sx={{ p: 0.2, color: columnFilters['__srNo']?.length ? '#1d4ed8' : '#64748b', '@media print': { display: 'none' } }}
                        >
                          <FilterListIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </TableCell>
                {activeColumnDefinitions.map((col) => {
                  const isColFiltered = Boolean(columnFilters[col.id]?.length);
                  const isColSorted = columnSort?.colId === col.id;
                  return (
                    <TableCell
                      key={col.id}
                      sx={{
                        fontWeight: 'bold',
                        whiteSpace: 'nowrap',
                        bgcolor: isColFiltered || isColSorted ? '#e0e7ff' : '#f1f5f9',
                        borderBottom: `2px solid ${col.sectionColor}`,
                        borderRight: '1px solid #cbd5e1',
                        '&:last-of-type': { borderRight: 'none' }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.5 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="caption" sx={{ color: col.sectionColor, fontWeight: 700, fontSize: '0.65rem' }}>
                            {col.sectionLabel}
                          </Typography>
                          <Typography variant="body2" fontWeight="bold" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
                            <span>{col.label}</span>
                            {isColSorted && (
                              columnSort?.dir === 'asc'
                                ? <ArrowUpwardIcon sx={{ fontSize: 13, color: '#1d4ed8' }} />
                                : <ArrowDownwardIcon sx={{ fontSize: 13, color: '#1d4ed8' }} />
                            )}
                          </Typography>
                        </Box>
                        {customReportRows.length > 0 && (
                          <Tooltip title={`Filter / Sort ${col.label}`}>
                            <IconButton
                              size="small"
                              onClick={(e) => handleOpenColFilter(e, col)}
                              sx={{
                                p: 0.25,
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
              {filteredCustomRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={activeColumnDefinitions.length + 1} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    No matching records found for the custom report configuration.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomRows.map((row, index) => (
                  <TableRow key={row._rowKey || index} hover>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.75rem', borderBottom: '1px solid #cbd5e1', borderRight: '1px solid #cbd5e1' }}>
                      {row.__origSrNo ?? index + 1}
                    </TableCell>
                    {activeColumnDefinitions.map((col) => {
                      const val = row[col.id];
                      const isLink = col.id.endsWith('_link') || col.id.endsWith('_proof') || col.id === 'hyperlink';

                      return (
                        <TableCell key={col.id} sx={{ fontSize: '0.82rem', borderBottom: '1px solid #cbd5e1', borderRight: '1px solid #cbd5e1', '&:last-of-type': { borderRight: 'none' } }}>
                          {isLink ? (
                            renderProofLink(val, 'View')
                          ) : (
                            val || '—'
                          )}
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

            <Box sx={{ display: 'flex', gap: 0.75 }}>
              <Button
                size="small"
                fullWidth
                variant={columnSort?.colId === activeFilterCol.id && columnSort.dir === 'asc' ? 'contained' : 'outlined'}
                startIcon={<ArrowUpwardIcon sx={{ fontSize: 14 }} />}
                onClick={() => setColumnSort({ colId: activeFilterCol.id, dir: 'asc' })}
                sx={{ textTransform: 'none', fontSize: '0.74rem', py: 0.35 }}
              >
                Sort A–Z
              </Button>
              <Button
                size="small"
                fullWidth
                variant={columnSort?.colId === activeFilterCol.id && columnSort.dir === 'desc' ? 'contained' : 'outlined'}
                startIcon={<ArrowDownwardIcon sx={{ fontSize: 14 }} />}
                onClick={() => setColumnSort({ colId: activeFilterCol.id, dir: 'desc' })}
                sx={{ textTransform: 'none', fontSize: '0.74rem', py: 0.35 }}
              >
                Sort Z–A
              </Button>
            </Box>

            <TextField
              size="small"
              placeholder="Search values..."
              value={colFilterSearch}
              onChange={(e) => setColFilterSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                sx: { fontSize: '0.78rem', height: 32 }
              }}
            />

            <Box sx={{ maxHeight: 190, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 1, px: 0.75, py: 0.25 }}>
              {distinctValuesForActiveCol.length === 0 ? (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 1, textAlign: 'center' }}>
                  No matching values
                </Typography>
              ) : (
                distinctValuesForActiveCol.map((val) => {
                  const checked = columnFilters[activeFilterCol.id]?.includes(val) ?? false;
                  return (
                    <FormControlLabel
                      key={val}
                      control={
                        <Checkbox
                          size="small"
                          checked={checked}
                          onChange={() => toggleColFilterValue(activeFilterCol.id, val)}
                          sx={{ py: 0.25 }}
                        />
                      }
                      label={<Typography variant="caption" noWrap sx={{ maxWidth: 190 }}>{val}</Typography>}
                      sx={{ display: 'flex', m: 0, width: '100%' }}
                    />
                  );
                })
              )}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button size="small" variant="contained" onClick={handleCloseColFilter} sx={{ textTransform: 'none', fontSize: '0.75rem', py: 0.35 }}>
                Done
              </Button>
            </Box>
          </Box>
        )}
      </Popover>
    </Box>
  );
};

export default CustomReportBuilder;
