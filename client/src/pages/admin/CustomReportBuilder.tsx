// client/src/pages/admin/CustomReportBuilder.tsx
import React, { useState, useMemo, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, MenuItem, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  InputAdornment, IconButton, Checkbox, Divider
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  ViewColumn as ViewColumnIcon,
  Layers as LayersIcon,
  RestartAlt as RestartAltIcon
} from '@mui/icons-material';
import { formatDate, formatExperienceDuration, renderProofLink } from './FacultySectionReports';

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
  availableDepartments: string[];
  viewableAcademicYears: string[];
  onExportDataReady?: (data: { headers: string[]; rows: (string | number)[][]; filename: string }) => void;
}

export const CustomReportBuilder: React.FC<CustomReportBuilderProps> = ({
  facultyList,
  availableDepartments,
  viewableAcademicYears,
  onExportDataReady
}) => {
  // Multi-Section Selection state
  const [selectedSections, setSelectedSections] = useState<string[]>(['faculty_info', 'publications', 'projects']);

  // Selected Columns state (Record of sectionId -> string[] of columnIds)
  const [selectedColumns, setSelectedColumns] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    CUSTOM_SECTIONS.forEach((sec) => {
      const cols = SECTION_COLUMNS[sec.id] || [];
      initial[sec.id] = cols.filter(c => c.defaultSelected).map(c => c.id);
    });
    return initial;
  });

  // Filter state
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedYear, setSelectedYear] = useState('All Years');
  const [searchTerm, setSearchTerm] = useState('');
  const [columnPickerOpen, setColumnPickerOpen] = useState(false);

  // Toggle Section Handler
  const handleToggleSection = (sectionId: string) => {
    setSelectedSections((prev) => {
      if (prev.includes(sectionId)) {
        if (prev.length === 1) return prev; // Keep at least one section
        return prev.filter(s => s !== sectionId);
      } else {
        return [...prev, sectionId];
      }
    });
  };

  // Toggle Column Handler
  const handleToggleColumn = (sectionId: string, colId: string) => {
    setSelectedColumns((prev) => {
      const current = prev[sectionId] || [];
      const updated = current.includes(colId)
        ? current.filter(c => c !== colId)
        : [...current, colId];
      return { ...prev, [sectionId]: updated };
    });
  };

  // Select all columns in a section
  const handleSelectAllColumnsInSection = (sectionId: string) => {
    const all = (SECTION_COLUMNS[sectionId] || []).map(c => c.id);
    setSelectedColumns(prev => ({ ...prev, [sectionId]: all }));
  };

  // Clear all columns in a section
  const handleClearAllColumnsInSection = (sectionId: string) => {
    setSelectedColumns(prev => ({ ...prev, [sectionId]: [] }));
  };

  // Reset to default builder settings
  const handleResetBuilder = () => {
    setSelectedSections(['faculty_info', 'publications', 'projects']);
    const def: Record<string, string[]> = {};
    CUSTOM_SECTIONS.forEach((sec) => {
      const cols = SECTION_COLUMNS[sec.id] || [];
      def[sec.id] = cols.filter(c => c.defaultSelected).map(c => c.id);
    });
    setSelectedColumns(def);
    setSelectedDept('All Departments');
    setSelectedYear('All Years');
    setSearchTerm('');
  };

  // Compute active columns across selected sections
  const activeColumnDefinitions = useMemo(() => {
    const list: (ColumnDefinition & { sectionLabel: string; sectionColor: string })[] = [];
    selectedSections.forEach((secId) => {
      const secMeta = CUSTOM_SECTIONS.find(s => s.id === secId);
      const chosenColIds = selectedColumns[secId] || [];
      const allSecCols = SECTION_COLUMNS[secId] || [];
      allSecCols.forEach((col) => {
        if (chosenColIds.includes(col.id)) {
          list.push({
            ...col,
            sectionLabel: secMeta?.label || secId,
            sectionColor: secMeta?.color || '#1a237e'
          });
        }
      });
    });
    return list;
  }, [selectedSections, selectedColumns]);

  // Compute custom multi-section rows
  const customReportRows = useMemo(() => {
    let list = facultyList;

    if (selectedDept !== 'All Departments') {
      list = list.filter(f => (f.department || '').toLowerCase() === selectedDept.toLowerCase());
    }

    if (selectedYear !== 'All Years') {
      list = list.filter(f => (f.academicYear || '').toLowerCase() === selectedYear.toLowerCase());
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
      const fName = `${f.firstName || ''} ${f.lastName || ''}`.trim();
      const highestDegree = f.highestQualification || (f.qualifications?.[0]?.degree) || '-';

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
        currentlyAssociated: f.currentlyAssociated || 'Yes',
      };

      // Determine items from sub-sections to cross-tabulate or summarize
      const pubs = f.publications || [];
      const pats = f.patents || [];
      const projs = (f.projects || []).filter((p: any) => p.category !== 'Consultancy');
      const cons = (f.projects || []).filter((p: any) => p.category === 'Consultancy');
      const evs = f.events || [];
      const exps = f.experiences || [];
      const mems = f.memberships || [];
      const aws = f.awards || [];
      const inds = f.industryCollaborations || [];
      const mous = f.mous || [];

      // Determine the maximum length of array among chosen non-info sections
      const activeLengths: number[] = [1];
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

      const maxRows = Math.max(...activeLengths, 1);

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
          pub_year: pub?.academicYear || (pub?.year ? String(pub?.year) : '-'),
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
  }, [facultyList, selectedDept, searchTerm, selectedSections]);

  // Keep parent export synchronised
  useEffect(() => {
    if (!onExportDataReady) return;
    const headers = activeColumnDefinitions.map(c => `${c.sectionLabel}: ${c.label}`);
    const rows = customReportRows.map(row => activeColumnDefinitions.map(col => row[col.id] ?? '-'));
    onExportDataReady({
      headers,
      rows,
      filename: `Custom_Report_${new Date().toISOString().split('T')[0]}.csv`
    });
  }, [activeColumnDefinitions, customReportRows, onExportDataReady]);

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
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="subtitle2" fontWeight="bold" color="#1a237e">
                Column Picker & Field Inclusions:
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Toggle individual columns on/off for each selected category.
              </Typography>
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
              sx={{ bgcolor: '#f8fafc' }}
            >
              <MenuItem value="All Years">All Years</MenuItem>
              {viewableAcademicYears.map((yr) => (
                <MenuItem key={yr} value={yr}>{yr}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
              <Chip
                label={`${customReportRows.length} Rows Generated`}
                color="primary"
                sx={{ fontWeight: 'bold' }}
              />
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* 3. Output Table */}
      {activeColumnDefinitions.length === 0 ? (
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
            border: '1px solid #e2e8f0',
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
                <TableCell sx={{ fontWeight: 'bold', width: 40, bgcolor: '#f8fafc' }}>#</TableCell>
                {activeColumnDefinitions.map((col) => (
                  <TableCell
                    key={col.id}
                    sx={{
                      fontWeight: 'bold',
                      whiteSpace: 'nowrap',
                      borderBottom: `2px solid ${col.sectionColor}`
                    }}
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="caption" sx={{ color: col.sectionColor, fontWeight: 700, fontSize: '0.65rem' }}>
                        {col.sectionLabel}
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {col.label}
                      </Typography>
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {customReportRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={activeColumnDefinitions.length + 1} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    No matching records found for the custom report configuration.
                  </TableCell>
                </TableRow>
              ) : (
                customReportRows.map((row, index) => (
                  <TableRow key={row._rowKey || index} hover>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                      {index + 1}
                    </TableCell>
                    {activeColumnDefinitions.map((col) => {
                      const val = row[col.id];
                      const isLink = col.id.endsWith('_link') || col.id.endsWith('_proof') || col.id === 'hyperlink';

                      return (
                        <TableCell key={col.id} sx={{ fontSize: '0.82rem' }}>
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
    </Box>
  );
};

export default CustomReportBuilder;
