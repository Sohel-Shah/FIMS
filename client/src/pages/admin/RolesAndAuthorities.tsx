// client/src/pages/admin/RolesAndAuthorities.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Tabs, Tab, Chip, Avatar,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, FormControl, InputLabel, Select, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress, Alert, Tooltip, Autocomplete, Grid, Card, CardContent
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
  Event as EventIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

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
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const [authorities, setAuthorities] = useState<AuthorityItem[]>([]);
  const [facultyList, setFacultyList] = useState<FacultyOption[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [categoryTab, setCategoryTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');

  // Modals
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

  useEffect(() => {
    fetchAuthorities();
    fetchFacultyList();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" fontWeight="bold" color="primary">
              Roles & Institutional Authorities
            </Typography>
            <Chip label="Superadmin Exclusive" size="small" color="secondary" sx={{ fontWeight: 'bold' }} />
          </Box>
          <Typography variant="body2" color="text.secondary">
            Assign and monitor statutory positions, Deans, HoDs, Coordinators, and dynamic institutional portfolios.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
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
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCustomRoleModalOpen(true)}
            sx={{ bgcolor: '#0d1b4c', '&:hover': { bgcolor: '#1a2e73' } }}
          >
            Add Custom Designation
          </Button>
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
      <Paper sx={{ width: '100%', mb: 4, borderRadius: 2, overflow: 'hidden' }}>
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
            <Table>
              <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Designation / Role</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Category & Scope</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Appointed Faculty</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Tenure / Term Dates</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAuthorities.length > 0 ? (
                  filteredAuthorities.map((auth) => {
                    const isFilled = (auth.status || '').toUpperCase() === 'ACTIVE' && auth.facultyProfile;
                    const permsList = parsePermissions(auth.permissions);
                    return (
                      <TableRow key={auth.id} hover sx={{ '&:hover': { bgcolor: '#f8fafc' } }}>
                        {/* Designation */}
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight="bold" color="primary">
                            {auth.title}
                          </Typography>
                          {auth.notes && (
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ maxWidth: 280 }}>
                              {auth.notes}
                            </Typography>
                          )}
                          {permsList.length > 0 && (
                            <Box sx={{ mt: 0.5, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                              {permsList.map(p => (
                                <Chip key={p} label={String(p).replace(/_/g, ' ').toLowerCase()} size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 18 }} />
                              ))}
                            </Box>
                          )}
                        </TableCell>

                        {/* Category & Scope */}
                        <TableCell>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-start' }}>
                            {getCategoryBadge(auth.category)}
                            {auth.department && (
                              <Chip label={auth.department} size="small" variant="filled" sx={{ bgcolor: '#e2e8f0', color: '#1e293b', fontSize: '0.7rem' }} />
                            )}
                          </Box>
                        </TableCell>

                        {/* Appointee */}
                        <TableCell>
                          {isFilled ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar
                                src={auth.facultyProfile?.photoUrl ? (auth.facultyProfile.photoUrl.startsWith('http') ? auth.facultyProfile.photoUrl : `/${auth.facultyProfile.photoUrl.replace(/^\/+/, '')}`) : undefined}
                                sx={{ width: 38, height: 38, bgcolor: 'primary.main', fontSize: '0.9rem' }}
                              >
                                {(auth.facultyProfile?.name || 'F')[0]?.toUpperCase()}
                              </Avatar>
                              <Box>
                                <Typography variant="body2" fontWeight="bold">
                                  {auth.facultyProfile?.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" display="block">
                                  {auth.facultyProfile?.designation} • {auth.facultyProfile?.department}
                                </Typography>
                                <Typography variant="caption" color="primary" sx={{ fontSize: '0.7rem' }}>
                                  {auth.facultyProfile?.email}
                                </Typography>
                              </Box>
                            </Box>
                          ) : (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                              <VacantIcon color="warning" fontSize="small" />
                              <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                                Currently Vacant
                              </Typography>
                            </Box>
                          )}
                        </TableCell>

                        {/* Tenure */}
                        <TableCell>
                          {auth.termStartDate ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.2 }}>
                              <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <EventIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                                {new Date(auth.termStartDate).toLocaleDateString()} &rarr; {auth.termEndDate ? new Date(auth.termEndDate).toLocaleDateString() : 'Present'}
                              </Typography>
                              {auth.assignedAt && (
                                <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.65rem' }}>
                                  Assigned {new Date(auth.assignedAt).toLocaleDateString()}
                                </Typography>
                              )}
                            </Box>
                          ) : (
                            <Typography variant="caption" color="text.disabled">No term specified</Typography>
                          )}
                        </TableCell>

                        {/* Status */}
                        <TableCell>
                          {(auth.status || '').toUpperCase() === 'ACTIVE' && auth.facultyId ? (
                            <Chip icon={<ActiveIcon fontSize="small" />} label="Active" color="success" size="small" />
                          ) : (auth.status || '').toUpperCase() === 'EXPIRED' ? (
                            <Chip label="Term Expired" color="error" size="small" />
                          ) : (
                            <Chip label="Vacant" color="warning" size="small" />
                          )}
                        </TableCell>

                        {/* Actions */}
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                            <Tooltip title={isFilled ? "Reassign / Edit Tenure" : "Assign Faculty"}>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenAssign(auth)}
                                sx={{ bgcolor: '#eff6ff' }}
                              >
                                <PersonAddIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            {isFilled && (
                              <Tooltip title="Vacate Position">
                                <IconButton
                                  size="small"
                                  color="warning"
                                  onClick={() => handleVacateRole(auth)}
                                  sx={{ bgcolor: '#fffbeb' }}
                                >
                                  <PersonRemoveIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            {(auth.category || '').toUpperCase() === 'CUSTOM' && (
                              <Tooltip title="Delete Custom Role">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleDeleteRole(auth)}
                                  sx={{ bgcolor: '#fef2f2' }}
                                >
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
                      <Typography variant="body1" color="text.secondary">
                        No designations found matching the filter criteria.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* ================= MODAL: ASSIGN / REASSIGN APPOINTEE ================= */}
      <Dialog
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#0d1b4c', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <SecurityIcon />
          Assign Position: {selectedAuthority?.title}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            Select a faculty member from the institute registry to assign to this administrative designation.
            Term dates and responsibilities will be recorded in the audit registry.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            {/* Faculty Search & Autocomplete */}
            <Autocomplete
              options={facultyList}
              value={selectedFaculty}
              onChange={(_, val) => setSelectedFaculty(val)}
              getOptionLabel={(option) => option?.name ? `${option.name} (${option.designation || ''}, ${option.department || ''})` : ''}
              isOptionEqualToValue={(option, val) => option.id === val?.id}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.5 }}>
                    <Avatar sx={{ width: 28, height: 28, fontSize: '0.8rem' }}>
                      {(option?.name || 'F')[0]?.toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">{option?.name || 'Unknown'}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {option?.designation || ''} • {option?.department || ''} ({option?.email || ''})
                      </Typography>
                    </Box>
                  </Box>
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Appointee (Faculty Member)"
                  placeholder="Search by name, department, or email..."
                  required
                />
              )}
            />

            {/* Term Start / End Date */}
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Term Start Date"
                  type="date"
                  fullWidth
                  value={termStart}
                  onChange={(e) => setTermStart(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Term End Date"
                  type="date"
                  fullWidth
                  value={termEnd}
                  onChange={(e) => setTermEnd(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  helperText="Leave empty for indefinite / ongoing"
                />
              </Grid>
            </Grid>

            {/* Permissions / Delegated Authorities */}
            <FormControl fullWidth>
              <InputLabel>Delegated Permissions & Authorities</InputLabel>
              <Select
                multiple
                value={assignPermissions}
                onChange={(e) => setAssignPermissions(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                label="Delegated Permissions & Authorities"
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

            {/* Role Notes & Terms */}
            <TextField
              label="Responsibilities / Appointment Notes"
              fullWidth
              multiline
              rows={3}
              value={assignNotes}
              onChange={(e) => setAssignNotes(e.target.value)}
              placeholder="e.g. Appointed as Dean Student Affairs for the 2026-2028 academic cycle..."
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
            Save Assignment
          </Button>
        </DialogActions>
      </Dialog>

      {/* ================= MODAL: CREATE CUSTOM DESIGNATION ================= */}
      <Dialog
        open={customRoleModalOpen}
        onClose={() => setCustomRoleModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#0d1b4c', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <AddIcon />
          Create Custom Administrative Designation
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            Add new dynamic administrative portfolios or committee coordinator roles with tailored permissions.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            <TextField
              label="Role Title / Designation Name"
              required
              fullWidth
              placeholder="e.g. Chief Innovation Officer, NBA Accreditation Lead, Alumni Relations Officer"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
            />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={customCategory}
                    label="Category"
                    onChange={(e) => setCustomCategory(e.target.value)}
                  >
                    <MenuItem value="Executive">Executive Position</MenuItem>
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

      {/* ================= MODAL: AUDIT LOGS ================= */}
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
