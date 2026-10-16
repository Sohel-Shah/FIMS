// client/src/pages/admin/RolesAndAuthorities.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Tabs, Tab, Chip, Avatar,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, FormControl, InputLabel, Select, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress, Alert, Tooltip, Grid, Card, CardContent,
  FormControlLabel, Checkbox
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  History as HistoryIcon,
  PersonAdd as PersonAddIcon,
  PersonRemove as PersonRemoveIcon,
  Security as SecurityIcon,
  AccountBalance as GovernanceIcon,
  School as DeanIcon,
  CorporateFare as DeptIcon,
  ShoppingCart as PurchaseIcon,
  Bookmark as CustomRoleIcon,
  CheckCircle as ActiveIcon,
  HighlightOff as VacantIcon,
  Event as EventIcon,
  Star as StarIcon,
  Archive as ArchiveIcon,
  Unarchive as UnarchiveIcon,
  Edit as EditIcon,
  Refresh as RefreshIcon,
  Verified as VerifiedIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import {
  fetchCentralAcademicYears,
  getRelativeYearMeta,
  parseAcademicStartYear,
  type AcademicYearData
} from '../../utils/academicYear';

interface AuthorityItem {
  id: string;
  roleKey: string;
  title: string;
  category: string;
  department: string | null;
  facultyId: string | null;
  termStartDate: string | null;
  termEndDate: string | null;
  status: string;
  permissions: string[] | string | null;
  notes: string | null;
  assignedBy: string | null;
  assignedAt: string | null;
  facultyProfile?: {
    id: string;
    name: string;
    designation: string;
    department: string;
    email: string;
    photoUrl?: string;
  } | null;
}

interface FacultyOption {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  photoUrl?: string;
}

interface AuditLog {
  id: string;
  action: string;
  roleTitle: string;
  facultyName: string | null;
  department: string | null;
  performedBy: string;
  details: string | null;
  timestamp: string;
}

const DEPARTMENTS = [
  "Computer Engineering",
  "Civil Engineering",
  "Mechanical Engineering",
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

const AVAILABLE_PERMISSIONS = [
  { key: 'EXECUTIVE_APPROVAL', label: 'Executive Approvals' },
  { key: 'ACADEMIC_OVERSIGHT', label: 'Academic & Curriculum Oversight' },
  { key: 'FACULTY_APPRAISAL_REVIEW', label: 'FPMS Appraisal Review' },
  { key: 'RESEARCH_PROJECT_GRANT', label: 'Research & Grant Approval' },
  { key: 'PURCHASE_REQUISITION', label: 'Purchase & Tender Approvals' },
  { key: 'STUDENT_DISCIPLINE', label: 'Student Affairs & Welfare' },
  { key: 'HALL_TICKET_SIGN', label: 'Hall Ticket & Exam Sign-off' },
  { key: 'HOSTEL_ALLOTMENT', label: 'Hostel & Asset Allotment' }
];

const parsePermissions = (perms: any): string[] => {
  if (!perms) return [];
  if (Array.isArray(perms)) return perms;
  if (typeof perms === 'string') {
    try {
      const parsed = JSON.parse(perms);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return perms.split(',').map(s => s.trim()).filter(Boolean);
    }
    return [perms];
  }
  return [];
};

const RolesAndAuthorities: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const isSuperAdmin = user?.role === 'SUPERADMIN';
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  // Primary Section Tab
  const [activeModuleTab, setActiveModuleTab] = useState<'authorities' | 'academic_years'>('authorities');

  // Authorities State
  const [authorities, setAuthorities] = useState<AuthorityItem[]>([]);
  const [facultyList, setFacultyList] = useState<FacultyOption[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Authority Filters
  const [categoryTab, setCategoryTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');

  // Authority Modals
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedAuthority, setSelectedAuthority] = useState<AuthorityItem | null>(null);
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyOption | null>(null);
  const [termStart, setTermStart] = useState('');
  const [termEnd, setTermEnd] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [assignPermissions, setAssignPermissions] = useState<string[]>([]);

  // Custom Role Modal
  const [customRoleModalOpen, setCustomRoleModalOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<string>('Custom');
  const [customDept, setCustomDept] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [customPermissions, setCustomPermissions] = useState<string[]>([]);

  // Audit History Modal
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [loadingAudit, setLoadingAudit] = useState(false);

  // =========================================================================
  // ACADEMIC YEAR MANAGEMENT STATE
  // =========================================================================
  const [academicYearsList, setAcademicYearsList] = useState<AcademicYearData[]>([]);
  const [activeAcademicYear, setActiveAcademicYearState] = useState<string>('');
  const [loadingYears, setLoadingYears] = useState(false);
  const [showArchivedYears, setShowArchivedYears] = useState(false);
  const [yearSearchQuery, setYearSearchQuery] = useState('');

  // Add / Edit Academic Year Modal
  const [yearModalOpen, setYearModalOpen] = useState(false);
  const [editingYearItem, setEditingYearItem] = useState<AcademicYearData | null>(null);
  const [formYear, setFormYear] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formIsActive, setFormIsActive] = useState(false);
  const [yearSubmitting, setYearSubmitting] = useState(false);

  // Fetch Authorities
  const fetchAuthorities = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('/api/authorities', { headers });
      const list = res.data?.data || res.data?.authorities || (Array.isArray(res.data) ? res.data : []);
      setAuthorities(Array.isArray(list) ? list : []);
    } catch (err: any) {
      console.error('Failed to load authorities', err);
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to load authorities.');
      setAuthorities([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Faculty List
  const fetchFacultyList = async () => {
    try {
      const res = await axios.get('/api/profile/summary', {
        headers,
        params: { department: 'All Departments' }
      });
      const profs = res.data?.profiles || (Array.isArray(res.data) ? res.data : []);
      setFacultyList(Array.isArray(profs) ? profs : []);
    } catch (err) {
      console.error('Failed to fetch faculty registry', err);
      setFacultyList([]);
    }
  };

  // Fetch Audit Logs
  const fetchAuditLogs = async () => {
    setLoadingAudit(true);
    try {
      const res = await axios.get('/api/authorities/audit-logs', { headers });
      const list = res.data?.data || res.data?.logs || (Array.isArray(res.data) ? res.data : []);
      setAuditLogs(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load audit logs', err);
      setAuditLogs([]);
    } finally {
      setLoadingAudit(false);
    }
  };

  // Fetch Central Academic Years
  const fetchAcademicYears = async () => {
    setLoadingYears(true);
    try {
      const res = await axios.get('/api/academic-years', {
        headers,
        params: { includeArchived: true }
      });
      if (res.data?.success && Array.isArray(res.data?.data)) {
        setAcademicYearsList(res.data.data);
        setActiveAcademicYearState(res.data.activeYear);
      }
    } catch (err: any) {
      console.error('Failed to load academic years', err);
    } finally {
      setLoadingYears(false);
    }
  };

  useEffect(() => {
    fetchAuthorities();
    fetchFacultyList();
    fetchAcademicYears();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------------------------
  // AUTHORITY ACTIONS
  // ---------------------------------------------------------------------------
  const handleOpenAssign = (item: AuthorityItem) => {
    setSelectedAuthority(item);
    if (item.facultyProfile) {
      const match = facultyList.find(f => f.id === item.facultyProfile?.id);
      setSelectedFaculty(match || (item.facultyProfile as any));
    } else {
      setSelectedFaculty(null);
    }
    setTermStart(item.termStartDate ? item.termStartDate.split('T')[0] : '');
    setTermEnd(item.termEndDate ? item.termEndDate.split('T')[0] : '');
    setAssignNotes(item.notes || '');
    setAssignPermissions(parsePermissions(item.permissions));
    setAssignModalOpen(true);
  };

  const handleSaveAssignment = async () => {
    if (!selectedAuthority) return;
    try {
      await axios.put(`/api/authorities/${selectedAuthority.id}`, {
        facultyId: selectedFaculty ? selectedFaculty.id : null,
        termStartDate: termStart || null,
        termEndDate: termEnd || null,
        notes: assignNotes,
        permissions: assignPermissions,
        status: selectedFaculty ? 'Active' : 'Vacant'
      }, { headers });

      setSuccessMsg(`Successfully updated assignment for ${selectedAuthority.title}`);
      setAssignModalOpen(false);
      fetchAuthorities();
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to update assignment.');
    }
  };

  const handleVacateRole = async (item: AuthorityItem) => {
    if (!window.confirm(`Are you sure you want to vacate the position "${item.title}"?`)) return;
    try {
      await axios.put(`/api/authorities/${item.id}`, {
        facultyId: null,
        status: 'Vacant',
        termStartDate: null,
        termEndDate: null
      }, { headers });
      setSuccessMsg(`Position "${item.title}" has been set to Vacant.`);
      fetchAuthorities();
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to vacate position.');
    }
  };

  const handleCreateCustomRole = async () => {
    if (!customTitle.trim()) {
      setError('Please provide a title for the custom designation.');
      return;
    }
    try {
      await axios.post('/api/authorities', {
        title: customTitle.trim(),
        category: customCategory,
        department: customDept ? customDept : null,
        notes: customNotes,
        permissions: customPermissions
      }, { headers });

      setSuccessMsg(`Custom role "${customTitle}" created successfully.`);
      setCustomRoleModalOpen(false);
      setCustomTitle('');
      setCustomDept('');
      setCustomNotes('');
      setCustomPermissions([]);
      fetchAuthorities();
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to create role.');
    }
  };

  const handleDeleteRole = async (item: AuthorityItem) => {
    if (!window.confirm(`Are you sure you want to delete the role "${item.title}"?`)) return;
    try {
      await axios.delete(`/api/authorities/${item.id}`, { headers });
      setSuccessMsg(`Role "${item.title}" deleted.`);
      fetchAuthorities();
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to delete role.');
    }
  };

  // ---------------------------------------------------------------------------
  // ACADEMIC YEAR ACTIONS
  // ---------------------------------------------------------------------------
  const handleOpenAddYear = () => {
    // Find the highest registered start year across all academicYearsList to suggest next sequential cycle
    let maxStartYear = new Date().getFullYear();
    academicYearsList.forEach(y => {
      const match = y.year.match(/^(\d{4})/);
      if (match) {
        const start = parseInt(match[1], 10);
        if (start > maxStartYear) maxStartYear = start;
      }
    });

    const nextStart = maxStartYear + 1;
    const nextEnd = nextStart + 1;
    const nextProposed = `${nextStart}-${nextEnd}`;

    setEditingYearItem(null);
    setFormYear(nextProposed);
    setFormStartDate(`${nextStart}-06-01`);
    setFormEndDate(`${nextEnd}-06-01`);
    setFormDescription(`Institutional Academic Cycle ${nextProposed}`);
    setFormIsActive(false);
    setYearModalOpen(true);
  };

  const handleYearChange = (val: string) => {
    setFormYear(val);
    const match = val.trim().match(/^(\d{4})-(\d{4})$/);
    if (match) {
      const s = match[1];
      const e = match[2];
      setFormStartDate(`${s}-06-01`);
      setFormEndDate(`${e}-06-01`);
      if (!formDescription || formDescription.startsWith('Institutional Academic Cycle')) {
        setFormDescription(`Institutional Academic Cycle ${s}-${e}`);
      }
    }
  };

  const handleOpenEditYear = (yr: AcademicYearData) => {
    setEditingYearItem(yr);
    setFormYear(yr.year);
    setFormStartDate(yr.startDate ? String(yr.startDate).split('T')[0] : '');
    setFormEndDate(yr.endDate ? String(yr.endDate).split('T')[0] : '');
    setFormDescription(yr.description || '');
    setFormIsActive(yr.isActive);
    setYearModalOpen(true);
  };

  const handleSaveAcademicYear = async () => {
    if (!formYear.trim()) {
      setError('Academic year label (e.g. 2029-2030) is required.');
      return;
    }

    setYearSubmitting(true);
    try {
      if (editingYearItem) {
        // Update
        await axios.put(`/api/academic-years/${editingYearItem.id}`, {
          year: formYear.trim(),
          startDate: formStartDate || null,
          endDate: formEndDate || null,
          description: formDescription.trim() || null
        }, { headers });
        setSuccessMsg(`Academic year '${formYear.trim()}' updated successfully.`);
      } else {
        // Create
        await axios.post('/api/academic-years', {
          year: formYear.trim(),
          startDate: formStartDate || null,
          endDate: formEndDate || null,
          description: formDescription.trim() || null,
          isActive: formIsActive
        }, { headers });
        setSuccessMsg(`Academic year cycle '${formYear.trim()}' added to registry and database.`);
      }

      setYearModalOpen(false);
      await fetchAcademicYears();
      await fetchCentralAcademicYears(token || '');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to save academic year.');
    } finally {
      setYearSubmitting(false);
    }
  };

  const handleSetActiveAcademicYear = async (id: string, yearName: string) => {
    if (!isSuperAdmin) {
      setError('Only authorized Superadmin can switch the institutional active academic year.');
      return;
    }

    if (!window.confirm(`Activate Academic Year "${yearName}" as Current Active Year (CAY)?\n\nAll departments, reports, attendance, and faculty appraisals will reference this cycle as the primary active year.`)) {
      return;
    }

    try {
      await axios.put(`/api/academic-years/${id}/set-active`, {}, { headers });
      setSuccessMsg(`Academic Year '${yearName}' is now set as the Current Active Year (CAY) institutional-wide.`);
      setActiveAcademicYearState(yearName); // Instant UI sync for summary card and header badge!
      await fetchAcademicYears();
      await fetchCentralAcademicYears(token || '');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to activate academic year.');
    }
  };

  const handleToggleArchiveYear = async (yr: AcademicYearData) => {
    if (!isSuperAdmin) {
      setError('Only Superadmin can archive or restore academic years.');
      return;
    }

    if (yr.isActive && !yr.isArchived) {
      setError('Cannot archive the currently active academic year. Please activate another academic year first.');
      return;
    }

    const actionText = yr.isArchived ? 'restore' : 'archive';
    if (!window.confirm(`Are you sure you want to ${actionText} academic year "${yr.year}"?\n\nHistorical records associated with this year in faculty publications, patents, and student databases will remain completely intact.`)) {
      return;
    }

    try {
      await axios.put(`/api/academic-years/${yr.id}/archive`, {}, { headers });
      setSuccessMsg(`Academic year '${yr.year}' has been ${yr.isArchived ? 'restored' : 'archived'}.`);
      await fetchAcademicYears();
      await fetchCentralAcademicYears(token || '');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to update archive status.');
    }
  };

  const handleDeleteAcademicYear = async (yr: AcademicYearData) => {
    if (!isSuperAdmin) {
      setError('Only Superadmin can delete academic years.');
      return;
    }

    if (yr.isActive) {
      setError(`Cannot delete '${yr.year}' because it is currently set as the active academic year.`);
      return;
    }

    if (!window.confirm(`Delete Academic Year "${yr.year}" from central registry?\n\nNOTE: Historical data tagged with this year in reports and profile sections will NOT be erased or corrupted.`)) {
      return;
    }

    try {
      await axios.delete(`/api/academic-years/${yr.id}`, { headers });
      setSuccessMsg(`Academic year '${yr.year}' removed from registry. Historical records preserved.`);
      await fetchAcademicYears();
      await fetchCentralAcademicYears(token || '');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to delete academic year.');
    }
  };

  // Safe Filtered Authorities
  const safeAuthorities = Array.isArray(authorities) ? authorities : [];
  const filteredAuthorities = safeAuthorities.filter(item => {
    if (!item) return false;
    const catUpper = (item.category || '').toUpperCase();
    const matchesCategory = categoryTab === 'ALL' || catUpper === categoryTab.toUpperCase();
    const matchesDept = selectedDeptFilter === 'ALL' || item.department === selectedDeptFilter;
    const q = (searchQuery || '').toLowerCase();
    const titleMatch = (item.title || '').toLowerCase().includes(q);
    const deptMatch = (item.department || '').toLowerCase().includes(q);
    const facultyMatch = (item.facultyProfile?.name || '').toLowerCase().includes(q);
    return matchesCategory && matchesDept && (titleMatch || deptMatch || facultyMatch);
  });

  const activeCount = safeAuthorities.filter(a => (a.status || '').toUpperCase() === 'ACTIVE' && a.facultyId).length;
  const vacantCount = safeAuthorities.filter(a => (a.status || '').toUpperCase() === 'VACANT' || !a.facultyId).length;
  const customCount = safeAuthorities.filter(a => (a.category || '').toUpperCase() === 'CUSTOM' || (a.roleKey || '').toUpperCase() === 'CUSTOM').length;

  // Filtered Academic Years
  const filteredAcademicYears = academicYearsList.filter(yr => {
    if (!showArchivedYears && yr.isArchived) return false;
    if (!yearSearchQuery.trim()) return true;
    const q = yearSearchQuery.toLowerCase();
    return (
      yr.year.toLowerCase().includes(q) ||
      (yr.description || '').toLowerCase().includes(q) ||
      (yr.createdBy || '').toLowerCase().includes(q)
    );
  });

  const totalYearCycles = academicYearsList.filter(y => !y.isArchived).length;
  const archivedYearCycles = academicYearsList.filter(y => y.isArchived).length;

  const getCategoryBadge = (cat: string) => {
    const c = (cat || '').toUpperCase();
    switch (c) {
      case 'EXECUTIVE':
        return <Chip icon={<GovernanceIcon fontSize="small" />} label="Executive" size="small" sx={{ bgcolor: '#0d1b4c', color: 'white' }} />;
      case 'DEANERY':
        return <Chip icon={<DeanIcon fontSize="small" />} label="Deanery" size="small" color="primary" variant="outlined" />;
      case 'DEPARTMENTAL':
        return <Chip icon={<DeptIcon fontSize="small" />} label="Departmental" size="small" color="secondary" variant="outlined" />;
      case 'COORDINATION':
        return <Chip icon={<PurchaseIcon fontSize="small" />} label="Coordination" size="small" color="info" variant="outlined" />;
      default:
        return <Chip icon={<CustomRoleIcon fontSize="small" />} label="Custom" size="small" color="warning" variant="outlined" />;
    }
  };

  return (
    <Box sx={{ pb: 6 }}>
      {/* Header Banner */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5, flexWrap: 'wrap' }}>
            <Typography variant="h4" fontWeight="bold" color="primary">
              Roles & Institutional Authorities
            </Typography>
            <Chip
              label={isSuperAdmin ? "Superadmin Governance" : "Institutional Governance"}
              size="small"
              color="secondary"
              sx={{ fontWeight: 'bold' }}
            />
            {/* Active Academic Year Institutional Badge */}
            <Tooltip title="Currently active institutional academic year (CAY) across FIMS">
              <Chip
                icon={<StarIcon sx={{ color: '#f59e0b !important', fontSize: 18 }} />}
                label={`Active CAY: ${activeAcademicYear || 'Loading...'}`}
                sx={{
                  bgcolor: '#ecfdf5',
                  color: '#047857',
                  fontWeight: 800,
                  border: '1px solid #a7f3d0',
                  fontSize: '0.84rem',
                  py: 0.5
                }}
              />
            </Tooltip>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Manage statutory positions, Deans, HoDs, and configure system-wide central academic cycles.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {activeModuleTab === 'authorities' ? (
            <>
              <Button
                variant="outlined"
                startIcon={<HistoryIcon />}
                onClick={() => {
                  fetchAuditLogs();
                  setAuditModalOpen(true);
                }}
              >
                Audit History
              </Button>
              {isSuperAdmin && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setCustomRoleModalOpen(true)}
                  sx={{ bgcolor: '#0d1b4c', '&:hover': { bgcolor: '#1a2e73' } }}
                >
                  Add Custom Designation
                </Button>
              )}
            </>
          ) : (
            <>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={() => fetchAcademicYears()}
                disabled={loadingYears}
                sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
              >
                Refresh Cycles
              </Button>
              {isSuperAdmin && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleOpenAddYear}
                  sx={{
                    bgcolor: '#1a237e',
                    '&:hover': { bgcolor: '#0d1642' },
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 1.5,
                    boxShadow: '0 2px 6px rgba(26, 35, 126, 0.25)'
                  }}
                >
                  Add Academic Year
                </Button>
              )}
            </>
          )}
        </Box>
      </Box>

      {/* Alerts */}
      {successMsg && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* =========================================================================
          PRIMARY MODULE NAVIGATION TABS
          Tab 1: Roles & Institutional Authorities | Tab 2: Central Academic Year Management
         ========================================================================= */}
      <Paper elevation={0} sx={{ mb: 3, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
        <Tabs
          value={activeModuleTab}
          onChange={(_, val) => setActiveModuleTab(val)}
          indicatorColor="primary"
          textColor="primary"
          sx={{
            px: 1,
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.92rem',
              py: 1.5,
              minHeight: 48
            }
          }}
        >
          <Tab
            value="authorities"
            icon={<SecurityIcon sx={{ fontSize: 20 }} />}
            iconPosition="start"
            label={`1. Institutional Roles & Authorities (${safeAuthorities.length})`}
          />
          <Tab
            value="academic_years"
            icon={<EventIcon sx={{ fontSize: 20 }} />}
            iconPosition="start"
            label={`2. Central Academic Year Management (${totalYearCycles} Cycles)`}
          />
        </Tabs>
      </Paper>

      {/* =========================================================================
          TAB 1: INSTITUTIONAL ROLES & AUTHORITIES
         ========================================================================= */}
      {activeModuleTab === 'authorities' && (
        <>
          {/* Metric Cards */}
          <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card elevation={1} sx={{ borderLeft: '4px solid #0d1b4c', bgcolor: '#f8fafc' }}>
                <CardContent sx={{ py: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">TOTAL DESIGNATIONS</Typography>
                  <Typography variant="h4" fontWeight="bold" color="#0d1b4c" sx={{ mt: 0.5 }}>
                    {safeAuthorities.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Constitutional & Dynamic Positions</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card elevation={1} sx={{ borderLeft: '4px solid #2e7d32', bgcolor: '#f8fafc' }}>
                <CardContent sx={{ py: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">ACTIVE APPOINTEES</Typography>
                  <Typography variant="h4" fontWeight="bold" color="#2e7d32" sx={{ mt: 0.5 }}>
                    {activeCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Positions currently filled with faculty</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card elevation={1} sx={{ borderLeft: '4px solid #ed6c02', bgcolor: '#f8fafc' }}>
                <CardContent sx={{ py: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">VACANT POSITIONS</Typography>
                  <Typography variant="h4" fontWeight="bold" color="#ed6c02" sx={{ mt: 0.5 }}>
                    {vacantCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Awaiting official designation</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card elevation={1} sx={{ borderLeft: '4px solid #9c27b0', bgcolor: '#f8fafc' }}>
                <CardContent sx={{ py: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">CUSTOM ROLES</Typography>
                  <Typography variant="h4" fontWeight="bold" color="#9c27b0" sx={{ mt: 0.5 }}>
                    {customCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Superadmin defined portfolios</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Main Content Area */}
          <Paper sx={{ width: '100%', mb: 4, borderRadius: 2, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            {/* Category Tabs & Filter Toolbar */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fcfcfc', px: 2, pt: 1 }}>
              <Tabs
                value={categoryTab}
                onChange={(_, val) => setCategoryTab(val)}
                variant="scrollable"
                scrollButtons="auto"
                textColor="primary"
                indicatorColor="primary"
              >
                <Tab label={`All Positions (${safeAuthorities.length})`} value="ALL" sx={{ fontWeight: 'bold' }} />
                <Tab label="Executive (VC & Registrar)" value="EXECUTIVE" sx={{ fontWeight: 'bold' }} />
                <Tab label="Deanery & Associate Deans" value="DEANERY" sx={{ fontWeight: 'bold' }} />
                <Tab label="Heads of Department (HoD)" value="DEPARTMENTAL" sx={{ fontWeight: 'bold' }} />
                <Tab label="Purchase & Coordination" value="COORDINATION" sx={{ fontWeight: 'bold' }} />
                <Tab label="Custom Roles" value="CUSTOM" sx={{ fontWeight: 'bold' }} />
              </Tabs>
            </Box>

            {/* Search & Dept Controls */}
            <Box sx={{ p: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', bgcolor: '#fafafa' }}>
              <TextField
                size="small"
                placeholder="Search by role title, department, or faculty name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ flexGrow: 1, minWidth: 280 }}
              />
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel>Department Filter</InputLabel>
                <Select
                  value={selectedDeptFilter}
                  label="Department Filter"
                  onChange={(e) => setSelectedDeptFilter(e.target.value)}
                >
                  <MenuItem value="ALL">All Departments</MenuItem>
                  {DEPARTMENTS.map(dept => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Table of Positions */}
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', width: '22%' }}>Designation & Scope</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', width: '14%' }}>Category</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', width: '24%' }}>Current Appointee</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', width: '12%' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', width: '16%' }}>Term Period</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', width: '12%' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredAuthorities.length > 0 ? (
                      filteredAuthorities.map((item) => {
                        const isVacant = (item.status || '').toUpperCase() === 'VACANT' || !item.facultyId;
                        return (
                          <TableRow key={item.id} hover sx={{ bgcolor: isVacant ? '#fffcf8' : 'inherit' }}>
                            <TableCell>
                              <Typography variant="subtitle2" fontWeight="bold" color="#0f172a">
                                {item.title}
                              </Typography>
                              {item.department ? (
                                <Typography variant="caption" color="text.secondary">
                                  Dept: {item.department}
                                </Typography>
                              ) : (
                                <Typography variant="caption" color="primary">
                                  Institute-wide
                                </Typography>
                              )}
                              {item.notes && (
                                <Typography variant="caption" display="block" color="text.secondary" sx={{ fontStyle: 'italic', fontSize: '0.72rem' }}>
                                  {item.notes}
                                </Typography>
                              )}
                            </TableCell>

                            <TableCell>
                              {getCategoryBadge(item.category)}
                            </TableCell>

                            <TableCell>
                              {item.facultyProfile ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                  <Avatar
                                    src={item.facultyProfile.photoUrl || undefined}
                                    sx={{ width: 34, height: 34, bgcolor: '#0d1b4c', fontSize: '0.85rem' }}
                                  >
                                    {item.facultyProfile.name?.charAt(0) || 'F'}
                                  </Avatar>
                                  <Box>
                                    <Typography variant="body2" fontWeight="bold">
                                      {item.facultyProfile.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" display="block">
                                      {item.facultyProfile.designation} • {item.facultyProfile.department}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                      {item.facultyProfile.email}
                                    </Typography>
                                  </Box>
                                </Box>
                              ) : (
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                  — Position Currently Vacant —
                                </Typography>
                              )}
                            </TableCell>

                            <TableCell>
                              {isVacant ? (
                                <Chip icon={<VacantIcon />} label="Vacant" size="small" color="warning" variant="outlined" />
                              ) : (
                                <Chip icon={<ActiveIcon />} label="Active" size="small" color="success" />
                              )}
                            </TableCell>

                            <TableCell>
                              {item.termStartDate ? (
                                <Typography variant="caption" display="block" color="text.primary">
                                  {new Date(item.termStartDate).toLocaleDateString()} to {item.termEndDate ? new Date(item.termEndDate).toLocaleDateString() : 'Present'}
                                </Typography>
                              ) : (
                                <Typography variant="caption" color="text.secondary">
                                  Term unassigned
                                </Typography>
                              )}
                            </TableCell>

                            <TableCell align="right">
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                <Tooltip title={isVacant ? "Assign Faculty" : "Change Appointee"}>
                                  <IconButton size="small" color="primary" onClick={() => handleOpenAssign(item)}>
                                    <PersonAddIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>

                                {!isVacant && (
                                  <Tooltip title="Vacate Position">
                                    <IconButton size="small" color="warning" onClick={() => handleVacateRole(item)}>
                                      <PersonRemoveIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}

                                {((item.category || '').toUpperCase() === 'CUSTOM' || (item.roleKey || '').toUpperCase() === 'CUSTOM') && (
                                  <Tooltip title="Delete Custom Role">
                                    <IconButton size="small" color="error" onClick={() => handleDeleteRole(item)}>
                                      <DeleteIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </Box>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                          <Typography color="text.secondary">
                            No institutional authority positions match the selected filters.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </>
      )}

      {/* =========================================================================
          TAB 2: CENTRAL ACADEMIC YEAR MANAGEMENT
         ========================================================================= */}
      {activeModuleTab === 'academic_years' && (
        <>
          {/* Academic Year Metric Cards */}
          <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card elevation={1} sx={{ borderLeft: '4px solid #16a34a', bgcolor: '#f0fdf4' }}>
                <CardContent sx={{ py: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="#166534" fontWeight="bold">CURRENT ACTIVE CYCLE</Typography>
                    <StarIcon sx={{ color: '#eab308', fontSize: 20 }} />
                  </Box>
                  <Typography variant="h4" fontWeight="bold" color="#15803d" sx={{ mt: 0.5 }}>
                    {activeAcademicYear || 'None'}
                  </Typography>
                  <Typography variant="caption" color="#166534" sx={{ fontWeight: 600 }}>
                    Active institutional-wide default
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card elevation={1} sx={{ borderLeft: '4px solid #1a237e', bgcolor: '#f8fafc' }}>
                <CardContent sx={{ py: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">CONFIGURED CYCLES</Typography>
                  <Typography variant="h4" fontWeight="bold" color="#1a237e" sx={{ mt: 0.5 }}>
                    {totalYearCycles}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Active & upcoming academic years</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card elevation={1} sx={{ borderLeft: '4px solid #64748b', bgcolor: '#f8fafc' }}>
                <CardContent sx={{ py: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight="bold">ARCHIVED / HISTORICAL</Typography>
                  <Typography variant="h4" fontWeight="bold" color="#475569" sx={{ mt: 0.5 }}>
                    {archivedYearCycles}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Preserved past academic records</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card elevation={1} sx={{ borderLeft: '4px solid #0284c7', bgcolor: '#f0f9ff' }}>
                <CardContent sx={{ py: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="#0369a1" fontWeight="bold">DATA INTEGRITY</Typography>
                    <VerifiedIcon sx={{ color: '#0284c7', fontSize: 20 }} />
                  </Box>
                  <Typography variant="h5" fontWeight="bold" color="#0369a1" sx={{ mt: 0.8 }}>
                    Protected
                  </Typography>
                  <Typography variant="caption" color="#0369a1">Historical records tagged & safe</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Academic Years Management Card */}
          <Paper sx={{ width: '100%', mb: 4, borderRadius: 2, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            {/* Header Description & Clean Action Header */}
            <Box sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
              <Box>
                <Typography variant="subtitle1" fontWeight={700} color="#0f172a">
                  Central Academic Year Registry
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  The Current Active Year (CAY) governs default query windows across Faculty Publications, Student Registry, Question Paper Approvals, and FPMS Reviews.
                </Typography>
              </Box>

              {/* Clean Top Action Header: Refresh Cycles & Add Academic Year aligned side-by-side */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<RefreshIcon />}
                  onClick={() => fetchAcademicYears()}
                  disabled={loadingYears}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 1.5,
                    height: 36,
                    bgcolor: '#ffffff',
                    borderColor: '#cbd5e1',
                    color: '#334155',
                    '&:hover': { bgcolor: '#f1f5f9', borderColor: '#94a3b8' }
                  }}
                >
                  Refresh Cycles
                </Button>

                {isSuperAdmin && (
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleOpenAddYear}
                    sx={{
                      bgcolor: '#1a237e',
                      '&:hover': { bgcolor: '#0d1642' },
                      textTransform: 'none',
                      fontWeight: 700,
                      height: 36,
                      borderRadius: 1.5,
                      whiteSpace: 'nowrap',
                      boxShadow: '0 2px 6px rgba(26, 35, 126, 0.25)'
                    }}
                  >
                    Add Academic Year
                  </Button>
                )}
              </Box>
            </Box>

            {/* Filter Toolbar (Preserved Archive Toggle & Search) */}
            <Box sx={{ p: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', bgcolor: '#ffffff' }}>
              <TextField
                size="small"
                placeholder="Search academic cycles, notes, or creator..."
                value={yearSearchQuery}
                onChange={(e) => setYearSearchQuery(e.target.value)}
                sx={{ flexGrow: 1, minWidth: 260 }}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={showArchivedYears}
                    onChange={(e) => setShowArchivedYears(e.target.checked)}
                  />
                }
                label={
                  <Typography variant="caption" fontWeight={600} color="text.secondary">
                    Show Archived Historical Cycles ({archivedYearCycles})
                  </Typography>
                }
              />
            </Box>

            {/* Academic Year Data Table */}
            {loadingYears ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', width: '18%' }}>Academic Year</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', width: '15%' }}>Institutional Status</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', width: '17%' }}>Cycle Term Duration</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', width: '18%' }}>Description & Purview</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', width: '12%' }}>Created By</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold', width: '20%' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredAcademicYears.length > 0 ? (
                      filteredAcademicYears.map((yr) => {
                        const isCurrentActive = yr.isActive;
                        const relMeta = getRelativeYearMeta(yr.year, activeAcademicYear);
                        const cayStartYear = parseAcademicStartYear(activeAcademicYear);
                        const yrStartYear = parseAcademicStartYear(yr.year);
                        const isFutureYear = yrStartYear > cayStartYear;

                        return (
                          <TableRow
                            key={yr.id}
                            hover
                            sx={{
                              bgcolor: isCurrentActive ? '#f0fdf4' : yr.isArchived ? '#f8fafc' : 'inherit',
                              borderLeft: isCurrentActive ? '4px solid #16a34a' : 'inherit'
                            }}
                          >
                            {/* Academic Year Label with Dynamic Relative Badge */}
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="subtitle2" fontWeight={800} color={isCurrentActive ? '#15803d' : '#0f172a'}>
                                  {yr.year}
                                </Typography>
                                <Chip
                                  size="small"
                                  label={relMeta.badge}
                                  sx={{
                                    height: 20,
                                    fontSize: '0.68rem',
                                    fontWeight: 800,
                                    bgcolor: relMeta.badgeBg,
                                    color: relMeta.badgeColor,
                                    border: `1px solid ${relMeta.badgeBorder}`
                                  }}
                                />
                              </Box>
                            </TableCell>

                            {/* Status */}
                            <TableCell>
                              {isCurrentActive ? (
                                <Chip
                                  icon={<StarIcon sx={{ fontSize: '15px !important' }} />}
                                  label="ACTIVE (CAY)"
                                  size="small"
                                  color="success"
                                  sx={{ fontWeight: 800, fontSize: '0.74rem' }}
                                />
                              ) : yr.isArchived ? (
                                <Chip
                                  icon={<ArchiveIcon sx={{ fontSize: '14px !important' }} />}
                                  label="Archived Cycle"
                                  size="small"
                                  variant="outlined"
                                  sx={{ color: '#64748b', borderColor: '#cbd5e1', fontSize: '0.72rem' }}
                                />
                              ) : (
                                <Chip
                                  label="Configured Cycle"
                                  size="small"
                                  variant="outlined"
                                  color="primary"
                                  sx={{ fontSize: '0.72rem' }}
                                />
                              )}
                            </TableCell>

                            {/* Term Dates */}
                            <TableCell>
                              {yr.startDate || yr.endDate ? (
                                <Typography variant="caption" display="block">
                                  {yr.startDate ? new Date(yr.startDate).toLocaleDateString() : 'Start'} → {yr.endDate ? new Date(yr.endDate).toLocaleDateString() : 'End'}
                                </Typography>
                              ) : (
                                <Typography variant="caption" color="text.secondary">
                                  Standard June → May window
                                </Typography>
                              )}
                            </TableCell>

                            {/* Description */}
                            <TableCell>
                              <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 260, display: 'block' }}>
                                {yr.description || '—'}
                              </Typography>
                            </TableCell>

                            {/* Created By */}
                            <TableCell>
                              <Typography variant="caption" display="block" color="text.secondary">
                                {yr.createdBy || 'SYSTEM'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                {yr.createdAt ? new Date(yr.createdAt).toLocaleDateString() : '—'}
                              </Typography>
                            </TableCell>

                            {/* Row Action Controls */}
                            <TableCell align="right">
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.75 }}>
                                {!isCurrentActive && !yr.isArchived && isSuperAdmin && (
                                  <Tooltip title={`Set '${yr.year}' as Current Active Year (CAY) institutional-wide`}>
                                    <Button
                                      size="small"
                                      variant="contained"
                                      color="success"
                                      startIcon={<StarIcon sx={{ fontSize: 13 }} />}
                                      onClick={() => handleSetActiveAcademicYear(yr.id, yr.year)}
                                      sx={{
                                        fontSize: '0.72rem',
                                        py: 0.35,
                                        px: 1.2,
                                        textTransform: 'none',
                                        fontWeight: 700,
                                        borderRadius: 1.5,
                                        whiteSpace: 'nowrap',
                                        bgcolor: '#16a34a',
                                        '&:hover': { bgcolor: '#15803d' },
                                        boxShadow: '0 1px 3px rgba(22, 163, 74, 0.25)'
                                      }}
                                    >
                                      Set Active (CAY)
                                    </Button>
                                  </Tooltip>
                                )}

                                {isCurrentActive && (
                                  <Chip
                                    icon={<StarIcon sx={{ color: '#f59e0b !important', fontSize: 13 }} />}
                                    label="Current CAY"
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                    sx={{ fontWeight: 700, fontSize: '0.7rem', height: 26, borderColor: '#86efac', bgcolor: '#f0fdf4' }}
                                  />
                                )}

                                {isSuperAdmin && (
                                  <>
                                    <Tooltip title="Edit Cycle Info">
                                      <IconButton size="small" color="primary" onClick={() => handleOpenEditYear(yr)}>
                                        <EditIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>

                                    {/* Preserved Archive Action Button */}
                                    <Tooltip title={yr.isArchived ? "Restore Cycle" : "Archive Cycle (Preserves historical records)"}>
                                      <IconButton
                                        size="small"
                                        color={yr.isArchived ? "info" : "default"}
                                        disabled={isCurrentActive}
                                        onClick={() => handleToggleArchiveYear(yr)}
                                      >
                                        {yr.isArchived ? <UnarchiveIcon fontSize="small" /> : <ArchiveIcon fontSize="small" />}
                                      </IconButton>
                                    </Tooltip>

                                    {/* Delete Action Restriction: ONLY allowed for unused future years. Past years & CAY are completely protected */}
                                    {isFutureYear && !isCurrentActive && (
                                      <Tooltip title="Delete Unused Future Cycle">
                                        <IconButton size="small" color="error" onClick={() => handleDeleteAcademicYear(yr)}>
                                          <DeleteIcon fontSize="small" />
                                        </IconButton>
                                      </Tooltip>
                                    )}
                                  </>
                                )}
                              </Box>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                          <Typography color="text.secondary">
                            No academic years found matching the criteria.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </>
      )}

      {/* =========================================================================
          MODAL: ADD / EDIT ACADEMIC YEAR
         ========================================================================= */}
      <Dialog
        open={yearModalOpen}
        onClose={() => setYearModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#1a237e', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <EventIcon />
          {editingYearItem ? `Edit Academic Year (${editingYearItem.year})` : 'Add New Academic Year'}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            <Alert severity="info" sx={{ fontSize: '0.8rem' }}>
              <strong>Central Availability & Data Protection:</strong> Creating or modifying academic years centralizes report querying across all modules. Deleting or archiving never corrupts historical records tagged with this year.
            </Alert>

            <TextField
              label="Academic Year Label"
              required
              fullWidth
              value={formYear}
              onChange={(e) => handleYearChange(e.target.value)}
              placeholder="e.g. 2029-2030"
              helperText="Format: YYYY-YYYY (e.g., 2029-2030) automatically suggesting the next sequential cycle."
            />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Cycle Start Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={formStartDate}
                  onChange={(e) => setFormStartDate(e.target.value)}
                  helperText="Default: 06/01/YYYY (e.g. 06/01/2029)"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Cycle End Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={formEndDate}
                  onChange={(e) => setFormEndDate(e.target.value)}
                  helperText="Default: 06/01/YYYY (e.g. 06/01/2030)"
                />
              </Grid>
            </Grid>

            <TextField
              label="Description / Purpose Notes"
              fullWidth
              multiline
              rows={2}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="e.g. Institutional Academic Cycle 2026-2027, Curriculum Revision R26"
            />

            {!editingYearItem && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formIsActive}
                    onChange={(e) => setFormIsActive(e.target.checked)}
                    color="success"
                  />
                }
                label={
                  <Typography variant="body2" fontWeight={700} color={formIsActive ? 'success.main' : 'text.primary'}>
                    Mark as Active / Current Academic Year Institutional-Wide Immediately
                  </Typography>
                }
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#f8fafc' }}>
          <Button onClick={() => setYearModalOpen(false)} disabled={yearSubmitting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveAcademicYear}
            disabled={yearSubmitting}
            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#0d1642' } }}
          >
            {yearSubmitting ? 'Saving...' : editingYearItem ? 'Update Year' : 'Create Academic Year'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* =========================================================================
          MODAL: ASSIGN / REASSIGN FACULTY TO POSITION
         ========================================================================= */}
      <Dialog
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#0d1b4c', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <PersonAddIcon />
          Appoint Official: {selectedAuthority?.title}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            {selectedAuthority?.department && (
              <Alert severity="info" sx={{ py: 0.5 }}>
                Departmental Scope: <strong>{selectedAuthority.department}</strong>
              </Alert>
            )}

            <FormControl fullWidth>
              <InputLabel>Select Faculty Appointee</InputLabel>
              <Select
                value={selectedFaculty?.id || ''}
                label="Select Faculty Appointee"
                onChange={(e) => {
                  const match = facultyList.find(f => f.id === e.target.value);
                  setSelectedFaculty(match || null);
                }}
              >
                <MenuItem value="">
                  <em>— Vacant / No Appointee —</em>
                </MenuItem>
                {facultyList.map(f => (
                  <MenuItem key={f.id} value={f.id}>
                    {f.name} ({f.designation} • {f.department})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Term Start Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={termStart}
                  onChange={(e) => setTermStart(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Term End Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={termEnd}
                  onChange={(e) => setTermEnd(e.target.value)}
                />
              </Grid>
            </Grid>

            <FormControl fullWidth>
              <InputLabel>Delegated Powers & Responsibilities</InputLabel>
              <Select
                multiple
                value={assignPermissions}
                onChange={(e) => setAssignPermissions(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                label="Delegated Powers & Responsibilities"
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((val) => (
                      <Chip key={val} label={String(val).replace(/_/g, ' ')} size="small" />
                    ))}
                  </Box>
                )}
              >
                {AVAILABLE_PERMISSIONS.map(p => (
                  <MenuItem key={p.key} value={p.key}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Appointment Order / Notes"
              fullWidth
              multiline
              rows={2}
              value={assignNotes}
              onChange={(e) => setAssignNotes(e.target.value)}
              placeholder="e.g. Order Ref No: COEP/EST/2026/894, 3-year statutory term..."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#f8fafc' }}>
          <Button onClick={() => setAssignModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveAssignment}
            sx={{ bgcolor: '#0d1b4c', '&:hover': { bgcolor: '#1a2e73' } }}
          >
            Confirm Designation
          </Button>
        </DialogActions>
      </Dialog>

      {/* =========================================================================
          MODAL: ADD CUSTOM DESIGNATION
         ========================================================================= */}
      <Dialog
        open={customRoleModalOpen}
        onClose={() => setCustomRoleModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#0d1b4c', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <AddIcon />
          Define Custom Institutional Designation
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            <TextField
              label="Designation Title"
              required
              fullWidth
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g. NBA Accreditation Coordinator, Alumni Affairs Officer..."
            />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={customCategory}
                    label="Category"
                    onChange={(e) => setCustomCategory(e.target.value)}
                  >
                    <MenuItem value="Deanery">Deanery / Associate Dean</MenuItem>
                    <MenuItem value="Departmental">Departmental Head</MenuItem>
                    <MenuItem value="Coordination">Coordination & Committee</MenuItem>
                    <MenuItem value="Custom">Custom Portfolio</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Department Scope</InputLabel>
                  <Select
                    value={customDept}
                    label="Department Scope"
                    onChange={(e) => setCustomDept(e.target.value)}
                  >
                    <MenuItem value="">Institute-wide (All Departments)</MenuItem>
                    {DEPARTMENTS.map(d => (
                      <MenuItem key={d} value={d}>{d}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <FormControl fullWidth>
              <InputLabel>Administrative Permissions</InputLabel>
              <Select
                multiple
                value={customPermissions}
                onChange={(e) => setCustomPermissions(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                label="Administrative Permissions"
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((val) => (
                      <Chip key={val} label={String(val).replace(/_/g, ' ')} size="small" />
                    ))}
                  </Box>
                )}
              >
                {AVAILABLE_PERMISSIONS.map(p => (
                  <MenuItem key={p.key} value={p.key}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Role Purpose / Description"
              fullWidth
              multiline
              rows={2}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="Describe the mandate and institutional purview of this position..."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#f8fafc' }}>
          <Button onClick={() => setCustomRoleModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateCustomRole}
            sx={{ bgcolor: '#0d1b4c', '&:hover': { bgcolor: '#1a2e73' } }}
          >
            Create Designation
          </Button>
        </DialogActions>
      </Dialog>

      {/* =========================================================================
          MODAL: AUDIT LOGS
         ========================================================================= */}
      <Dialog
        open={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#0d1b4c', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <HistoryIcon />
          Roles & Designations Audit History
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          {loadingAudit ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer sx={{ maxHeight: 450 }}>
              <Table stickyHeader size="small">
                <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Timestamp</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Designation</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Appointee</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Performed By</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Details</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {auditLogs.length > 0 ? (
                    auditLogs.map((log) => (
                      <TableRow key={log.id} hover>
                        <TableCell sx={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                          {new Date(log.timestamp).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={log.action}
                            size="small"
                            color={log.action.includes('ASSIGN') ? 'success' : log.action.includes('VACATE') ? 'warning' : 'primary'}
                            sx={{ fontSize: '0.65rem' }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', fontSize: '0.8rem' }}>
                          {log.roleTitle}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.8rem' }}>
                          {log.facultyName || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                          {log.performedBy}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', color: 'text.secondary', maxWidth: 220 }}>
                          {log.details || '-'}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                        No audit history recorded yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAuditModalOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RolesAndAuthorities;
