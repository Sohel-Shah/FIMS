import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, TextField, Typography, Card, CardContent, Avatar,
  InputAdornment, Chip, Container, MenuItem, Button,
  Tooltip, CardActions, Divider, CircularProgress, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert
} from '@mui/material';
import Grid from '@mui/material/Grid';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EmailIcon from '@mui/icons-material/Email';
import DownloadIcon from '@mui/icons-material/Download';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EditIcon from '@mui/icons-material/Edit';
import LockResetIcon from '@mui/icons-material/LockReset';
import DescriptionIcon from '@mui/icons-material/Description';
import AssessmentIcon from '@mui/icons-material/Assessment';
import BoltIcon from '@mui/icons-material/Bolt';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PeopleIcon from '@mui/icons-material/People';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear, getAcademicYears, formatAcademicYearRelative, getRelativeYearMeta } from '../../utils/academicYear';
import ChangePasswordDialog from '../../components/ChangePasswordDialog';

// --- CONSTANTS & HELPERS ---
const DEPARTMENTS = [
  "All Departments",
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

type StaffCategoryFilter = 'ALL' | 'TEACHING' | 'NON_TEACHING';

const NON_TEACHING_KEYWORDS = [
  'lab assistant', 'laboratory assistant', 'technical assistant', 'tech assistant',
  'teaching assistant', 'attendant', 'lab attendant', 'store keeper', 'storekeeper',
  'clerk', 'cleark', 'peon', 'non-teaching', 'non teaching', 'nonteaching',
  'administrative', 'admin staff', 'office assistant', 'helper', 'sweeper',
  'watchman', 'security', 'driver', 'librarian', 'library assistant',
  'accountant', 'cashier', 'typist', 'stenographer', 'computer operator',
  'technician', 'mechanic', 'workshop instructor', 'foreman', 'draughtsman',
  'draftsman', 'multi tasking', 'multitasking', 'mts'
];

const TEACHING_KEYWORDS = [
  'professor', 'associate professor', 'assistant professor', 'adjunct',
  'professor of practice', 'lecturer', 'visiting faculty', 'visiting teaching',
  'hod', 'head of department', 'dean', 'director', 'principal', 'faculty'
];

function classifyStaffCategory(prof: Partial<FacultySummary>): 'TEACHING' | 'NON_TEACHING' {
  const catHint = String((prof as any)?.staffCategory || (prof as any)?.cadre || '').trim().toLowerCase();
  if (catHint.includes('non-teaching') || catHint.includes('non teaching') || catHint === 'nonteaching') {
    return 'NON_TEACHING';
  }
  if (catHint === 'teaching' || catHint.includes('teaching staff')) {
    return 'TEACHING';
  }

  const desig = String(prof?.designation || '').trim().toLowerCase();
  if (NON_TEACHING_KEYWORDS.some((kw) => desig.includes(kw))) {
    return 'NON_TEACHING';
  }
  if (prof?.isHOD || TEACHING_KEYWORDS.some((kw) => desig.includes(kw))) {
    return 'TEACHING';
  }
  if (desig.includes('assistant')) {
    return 'NON_TEACHING';
  }
  return 'TEACHING';
}

interface FacultySummary {
  id: string;
  userId?: string;
  empId?: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  designation: string;
  department: string;
  isHOD?: boolean;
  photoUrl?: string;
  user: { id?: string; email: string };
  _count?: Record<string, number>;
}

const FILTER_STORAGE_KEY = 'faculty_directory_filters_v1';

const isGeneratedEmail = (email?: string) => {
  const e = String(email || '').trim().toLowerCase();
  return !e || /^emp-\d+/i.test(e) || e.endsWith('@fims.local');
};

const isGeneratedEmpId = (empId?: string) => {
  const id = String(empId || '').trim();
  return !id || /^EMP-\d+/i.test(id);
};

const scoreProfile = (p: FacultySummary) => {
  let score = 0;
  if (!isGeneratedEmail(p.user?.email)) score += 10;
  if (!isGeneratedEmpId(p.empId)) score += 5;
  if (p.photoUrl) score += 3;
  if (p.isHOD) score += 2;
  if (p._count) {
    score += Object.values(p._count).reduce((sum, v) => sum + (Number(v) || 0), 0);
  }
  return score;
};

function deduplicateProfiles(list: FacultySummary[]): FacultySummary[] {
  const kept: FacultySummary[] = [];
  const byNameDept = new Map<string, number[]>();
  const byEmail = new Map<string, number>();
  const byEmpId = new Map<string, number>();

  for (const prof of list) {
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
        const existing = kept[idx];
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
      if (scoreProfile(prof) > scoreProfile(kept[dupIdx])) {
        kept[dupIdx] = prof;
      }
      continue;
    }

    const newIdx = kept.length;
    kept.push(prof);
    if (normEmail) byEmail.set(normEmail, newIdx);
    if (normEmpId && !isGeneratedEmpId(normEmpId)) byEmpId.set(normEmpId, newIdx);
    if (normName) {
      const nameDeptKey = `${normName}::${normDept}`;
      byNameDept.set(nameDeptKey, [...(byNameDept.get(nameDeptKey) || []), newIdx]);
    }
  }

  return kept;
}

const FacultySearch = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialFilters = () => {
    let saved: any = {};
    try {
      const raw = sessionStorage.getItem(FILTER_STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch { }
    const urlYear = searchParams.get('year');
    const urlQuery = searchParams.get('q');
    const urlDept = searchParams.get('dept');
    const urlCat = searchParams.get('cat');
    const urlGen = searchParams.get('generated');

    const catVal = (urlCat || saved.cat || 'ALL') as StaffCategoryFilter;
    return {
      year: urlYear || saved.year || getCurrentAcademicYear(),
      query: urlQuery !== null ? urlQuery : (saved.query || ''),
      dept: urlDept || saved.dept || 'All Departments',
      cat: ['ALL', 'TEACHING', 'NON_TEACHING'].includes(catVal) ? catVal : 'ALL',
      generated: urlGen === '1' || saved.generated === true
    };
  };

  const initialFilters = React.useMemo(getInitialFilters, []);

  // --- STATE ---
  const [profiles, setProfiles] = useState<FacultySummary[]>([]);
  const [searchTerm, setSearchTerm] = useState(initialFilters.query);
  const [selectedDept, setSelectedDept] = useState(initialFilters.dept);
  const [selectedYear, setSelectedYear] = useState(initialFilters.year);
  const [selectedStaffCategory, setSelectedStaffCategory] = useState<StaffCategoryFilter>(initialFilters.cat);
  const [hasFetched, setHasFetched] = useState(false);
  const [loading, setLoading] = useState(false);

  // Password Dialog State
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [selectedFacultyForPassword, setSelectedFacultyForPassword] = useState<any | null>(null);

  // Admin-Only Add Staff Modal State
  const [addStaffOpen, setAddStaffOpen] = useState(false);
  const [creatingStaff, setCreatingStaff] = useState(false);
  const [staffCredentialsAlert, setStaffCredentialsAlert] = useState<{ email: string; password: string } | null>(null);
  const [staffFormErrors, setStaffFormErrors] = useState<Record<string, string>>({});
  const [staffSubmitError, setStaffSubmitError] = useState('');
  const [staffForm, setStaffForm] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    contactNo: '',
    empId: '',
    gender: '',
    staffCategory: 'TEACHING' as 'TEACHING' | 'NON_TEACHING',
    designation: 'Assistant Professor',
    department: 'Mechanical Engineering',
    academicYear: getCurrentAcademicYear(),
    dateOfJoining: new Date().toISOString().split('T')[0]
  });

  const token = useSelector((state: RootState) => state.auth.token);
  const authUser = useSelector((state: RootState) => state.auth.user);
  const isAdminUser = ['ADMIN', 'SUPERADMIN'].includes(String(authUser?.role || '').toUpperCase());

  const availableAcademicYears = React.useMemo(
    () => getAcademicYears().filter((year) => !getRelativeYearMeta(year).isUpcoming),
    []
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify({
        year: selectedYear,
        query: searchTerm,
        dept: selectedDept,
        cat: selectedStaffCategory,
        generated: hasFetched
      }));
    } catch { }

    const nextParams = new URLSearchParams();
    if (selectedYear) nextParams.set('year', selectedYear);
    if (searchTerm.trim()) nextParams.set('q', searchTerm);
    if (selectedDept && selectedDept !== 'All Departments') nextParams.set('dept', selectedDept);
    if (selectedStaffCategory && selectedStaffCategory !== 'ALL') nextParams.set('cat', selectedStaffCategory);
    if (hasFetched) nextParams.set('generated', '1');
    setSearchParams(nextParams, { replace: true });
  }, [selectedYear, searchTerm, selectedDept, selectedStaffCategory, hasFetched, setSearchParams]);

  // --- ON-DEMAND API FETCH (RESTORES ON BACK NAVIGATION IF PREVIOUSLY GENERATED) ---
  const handleGenerateList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('query', searchTerm);
      if (selectedYear && selectedYear !== 'ALL') {
        params.set('academicYear', selectedYear);
      }
      const res = await axios.get(`/api/profile/search?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfiles(res.data || []);
      setHasFetched(true);
    } catch (error) {
      console.error("Failed to search faculty", error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedYear, token]);

  useEffect(() => {
    if (initialFilters.generated && token) {
      handleGenerateList();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- HANDLERS ---
  const downloadPdf = async (endpoint: string, filename: string) => {
    if (selectedDept === 'All Departments') {
      alert("Please select a specific department to download the report.");
      return;
    }
    try {
      const response = await axios.get(`${endpoint}?department=${selectedDept}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      alert("Error downloading report");
    }
  };

  const handleDownloadReport = () =>
    downloadPdf('/api/profile/report/department', `${selectedDept}_Table5A.pdf`);

  const handleDownloadFullNbaReport = () =>
    downloadPdf('/api/profile/report/nba-5-8', `${selectedDept}_NBA_Criteria5-8.pdf`);

  const handleDownloadFacultyCv = async (e: React.MouseEvent, prof: FacultySummary, type: 'detailed' | 'short') => {
    e.stopPropagation();
    try {
      const response = await axios.get(`/api/profile/report/cv/${type}?facultyId=${prof.id}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const filename = `${prof.firstName}_${prof.lastName}_${type === 'detailed' ? 'Detailed_CV' : 'Short_CV'}.pdf`;
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert(`Error downloading ${type} CV`);
    }
  };

  const getImageUrl = (path?: string) => {
    if (!path) return undefined;
    const cleanPath = path.replace(/\\/g, '/');
    if (cleanPath.startsWith('http')) return cleanPath;
    return cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  };

  const handleCardClick = (profId: string) => {
    navigate(`/admin/faculty-directory/edit/${profId}`);
  };

  const handleOpenPasswordDialog = (e: React.MouseEvent, prof: FacultySummary) => {
    e.stopPropagation(); // prevent card click
    setSelectedFacultyForPassword({
      id: prof.id,
      facultyId: prof.id,
      userId: prof.userId || prof.user?.id,
      name: `${prof.firstName} ${prof.lastName}`,
      email: prof.user?.email,
      department: prof.department,
      empId: prof.empId,
      photoUrl: getImageUrl(prof.photoUrl)
    });
    setPasswordDialogOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, profId: string) => {
    e.stopPropagation(); // prevent card click
    navigate(`/admin/faculty-directory/edit/${profId}`);
  };

  const handleOpenAddStaff = () => {
    setStaffFormErrors({});
    setStaffSubmitError('');
    setStaffForm({
      firstName: '',
      middleName: '',
      lastName: '',
      email: '',
      contactNo: '',
      empId: '',
      gender: '',
      staffCategory: selectedStaffCategory === 'NON_TEACHING' ? 'NON_TEACHING' : 'TEACHING',
      designation: selectedStaffCategory === 'NON_TEACHING' ? 'Lab Assistant' : 'Assistant Professor',
      department: selectedDept !== 'All Departments' ? selectedDept : 'Mechanical Engineering',
      academicYear: selectedYear !== 'ALL' ? selectedYear : getCurrentAcademicYear(),
      dateOfJoining: new Date().toISOString().split('T')[0]
    });
    setAddStaffOpen(true);
  };

  const validateStaffForm = () => {
    const errs: Record<string, string> = {};
    if (!staffForm.firstName.trim() || /[0-9]/.test(staffForm.firstName.trim())) {
      errs.firstName = 'Valid First Name is required (letters only).';
    }
    if (!staffForm.lastName.trim() || /[0-9]/.test(staffForm.lastName.trim())) {
      errs.lastName = 'Valid Last Name is required (letters only).';
    }
    if (!staffForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(staffForm.email.trim())) {
      errs.email = 'Valid Official Email is required.';
    }
    const digits = staffForm.contactNo.replace(/\D/g, '');
    if (!staffForm.contactNo.trim() || digits.length < 10 || digits.length > 15) {
      errs.contactNo = 'Valid 10-digit Mobile / Contact Number is required.';
    }
    if (!staffForm.empId.trim() || staffForm.empId.trim().length < 2) {
      errs.empId = 'Employee / MIS ID is required.';
    }
    if (!staffForm.gender) {
      errs.gender = 'Gender is required.';
    }
    if (!staffForm.designation.trim()) {
      errs.designation = 'Designation is required.';
    }
    if (!staffForm.department) {
      errs.department = 'Department is required.';
    }
    if (!staffForm.academicYear) {
      errs.academicYear = 'Joining Academic Year is required.';
    }
    if (!staffForm.dateOfJoining) {
      errs.dateOfJoining = 'Date of Joining is required.';
    }
    setStaffFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreateStaff = async () => {
    setStaffSubmitError('');
    if (!validateStaffForm()) return;
    setCreatingStaff(true);
    try {
      const res = await axios.post('/api/profile/staff', staffForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.credentials) {
        setStaffCredentialsAlert(res.data.credentials);
      }
      setAddStaffOpen(false);
      await handleGenerateList();
    } catch (err: any) {
      const apiErrs = err?.response?.data?.errors;
      if (apiErrs && typeof apiErrs === 'object') {
        setStaffFormErrors((prev) => ({ ...prev, ...apiErrs }));
      }
      setStaffSubmitError(err?.response?.data?.message || 'Failed to create staff profile. Please verify all required fields.');
    } finally {
      setCreatingStaff(false);
    }
  };

  // --- CLIENT-SIDE DEDUPLICATION & FILTERING ---
  const dedupedProfiles = React.useMemo(() => deduplicateProfiles(profiles), [profiles]);

  const deptAndSearchProfiles = dedupedProfiles.filter((p: FacultySummary) => {
    const matchesDept = selectedDept === "All Departments" || p.department === selectedDept;
    if (!matchesDept) return false;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    const fullName = `${p.firstName || ''} ${p.middleName || ''} ${p.lastName || ''}`.toLowerCase();
    const dept = String(p.department || '').toLowerCase();
    const desig = String(p.designation || '').toLowerCase();
    const email = String(p.user?.email || '').toLowerCase();
    return fullName.includes(q) || dept.includes(q) || desig.includes(q) || email.includes(q);
  });

  const teachingCount = deptAndSearchProfiles.filter((p) => classifyStaffCategory(p) === 'TEACHING').length;
  const nonTeachingCount = deptAndSearchProfiles.filter((p) => classifyStaffCategory(p) === 'NON_TEACHING').length;
  const totalStaffCount = deptAndSearchProfiles.length;

  const filteredProfiles = deptAndSearchProfiles.filter((p: FacultySummary) => {
    if (selectedStaffCategory === 'ALL') return true;
    return classifyStaffCategory(p) === selectedStaffCategory;
  });

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      {/* HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
            Faculty Directory
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Click on any professor card to view and <strong>edit their complete profile</strong>, or change their password.
          </Typography>
        </Box>
        {isAdminUser && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenAddStaff}
            sx={{
              height: 40,
              bgcolor: '#0a4d68',
              '&:hover': { bgcolor: '#088395' },
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 1.5,
              px: 2.2,
              whiteSpace: 'nowrap'
            }}
          >
            + Add Faculty / Staff Profile
          </Button>
        )}
      </Box>

      {staffCredentialsAlert && (
        <Alert severity="success" sx={{ mb: 2.5 }} onClose={() => setStaffCredentialsAlert(null)}>
          Staff profile created — Login: <strong>{staffCredentialsAlert.email}</strong> / Temporary Password: <strong>{staffCredentialsAlert.password}</strong>
        </Alert>
      )}

      {/* CONTROLS AREA — Single Row on Desktop */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3.5, flexWrap: { xs: 'wrap', lg: 'nowrap' }, alignItems: 'center' }}>
        {/* 1. Academic Year Selector */}
        <TextField
          select
          label="Academic Year"
          size="small"
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          sx={{ width: { xs: '100%', sm: 170 }, flexShrink: 0, bgcolor: 'white' }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><CalendarMonthIcon fontSize="small" /></InputAdornment>,
          }}
        >
          <MenuItem value="ALL">All Years</MenuItem>
          {availableAcademicYears.map((year) => (
            <MenuItem key={year} value={year}>{formatAcademicYearRelative(year)}</MenuItem>
          ))}
        </TextField>

        {/* 2. Search Bar */}
        <TextField
          size="small"
          sx={{ flex: '1 1 150px', minWidth: 140, bgcolor: 'white' }}
          variant="outlined"
          placeholder="Search name, role, dept..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleGenerateList();
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        {/* 3. Department Dropdown */}
        <TextField
          select
          size="small"
          sx={{ width: { xs: '100%', sm: 175 }, flexShrink: 0, bgcolor: 'white' }}
          label="Department"
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          {DEPARTMENTS.map((dept) => (
            <MenuItem key={dept} value={dept}>{dept}</MenuItem>
          ))}
        </TextField>

        {/* 4. Staff Category Filter */}
        <TextField
          select
          size="small"
          sx={{ width: { xs: '100%', sm: 155 }, flexShrink: 0, bgcolor: 'white' }}
          label="Staff Category"
          value={selectedStaffCategory}
          onChange={(e) => setSelectedStaffCategory(e.target.value as StaffCategoryFilter)}
        >
          <MenuItem value="ALL">Total Staff</MenuItem>
          <MenuItem value="TEACHING">Teaching Staff</MenuItem>
          <MenuItem value="NON_TEACHING">Non-Teaching Staff</MenuItem>
        </TextField>

        {/* 5. Primary On-Demand Trigger: Generate List */}
        <Button
          variant="contained"
          size="small"
          startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <PlayArrowIcon fontSize="small" />}
          onClick={handleGenerateList}
          disabled={loading}
          sx={{
            height: 40,
            flexShrink: 0,
            bgcolor: '#1a237e',
            '&:hover': { bgcolor: '#0d1642' },
            fontWeight: 700,
            fontSize: '0.8rem',
            textTransform: 'none',
            borderRadius: 1.5,
            px: 1.5,
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 8px rgba(26, 35, 126, 0.25)'
          }}
        >
          {loading ? 'Fetching...' : 'Generate List'}
        </Button>

        {/* 6. Navigation & Download Buttons */}
        <Button
          variant="outlined"
          size="small"
          color="primary"
          startIcon={<AssessmentIcon fontSize="small" />}
          onClick={() => navigate('/admin/reports/faculty')}
          sx={{ height: 40, flexShrink: 0, textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', px: 1.25, whiteSpace: 'nowrap' }}
        >
          Faculty Reports
        </Button>
        <Button
          variant="outlined"
          size="small"
          startIcon={<DownloadIcon fontSize="small" />}
          onClick={handleDownloadFullNbaReport}
          disabled={selectedDept === 'All Departments'}
          sx={{ height: 40, flexShrink: 0, textTransform: 'none', fontSize: '0.78rem', px: 1.25, whiteSpace: 'nowrap' }}
        >
          NBA Report
        </Button>
        <Button
          variant="outlined"
          size="small"
          color="secondary"
          startIcon={<DownloadIcon fontSize="small" />}
          onClick={handleDownloadReport}
          disabled={selectedDept === 'All Departments'}
          sx={{ height: 40, flexShrink: 0, textTransform: 'none', fontSize: '0.78rem', px: 1.25, whiteSpace: 'nowrap' }}
        >
          Table 5A
        </Button>
      </Box>

      {/* RESULTS AREA */}
      {loading ? (
        <Box sx={{ p: 8, textAlign: 'center' }}>
          <CircularProgress size={44} />
          <Typography sx={{ mt: 2 }} variant="body1" fontWeight={600} color="text.secondary">
            Querying faculty directory records...
          </Typography>
        </Box>
      ) : !hasFetched ? (
        <Paper sx={{ p: 8, textAlign: 'center', borderRadius: 3, border: '1px dashed #cbd5e1', bgcolor: '#f8fafc' }}>
          <PeopleIcon sx={{ fontSize: 56, color: '#94a3b8', mb: 1.5 }} />
          <Typography variant="h6" fontWeight={700} color="#334155">
            Faculty Directory Ready
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460, mx: 'auto', mt: 0.5, mb: 2.5 }}>
            Select filters and click <strong>'Generate List'</strong> to view records.
          </Typography>
          <Button
            variant="contained"
            startIcon={<PlayArrowIcon />}
            onClick={handleGenerateList}
            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#0d1642' }, fontWeight: 700, textTransform: 'none', borderRadius: 1.5, px: 3 }}
          >
            Generate List
          </Button>
        </Paper>
      ) : filteredProfiles.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
          <Typography variant="h6" color="text.secondary" fontWeight={600}>
            No faculty profiles found matching the selected criteria.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
            Try adjusting your search query, department, or academic year.
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setSearchTerm('');
              setSelectedDept('All Departments');
              setSelectedStaffCategory('ALL');
            }}
            sx={{ textTransform: 'none' }}
          >
            Reset Filters
          </Button>
        </Paper>
      ) : (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2.5 }}>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              Showing <strong>{filteredProfiles.length}</strong> of <strong>{totalStaffCount}</strong> staff member{totalStaffCount !== 1 ? 's' : ''}
              {selectedYear === 'ALL' ? ' (All Academic Years)' : ` (${formatAcademicYearRelative(selectedYear)})`}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                label={`Total Staff: ${totalStaffCount}`}
                size="small"
                color={selectedStaffCategory === 'ALL' ? 'primary' : 'default'}
                variant={selectedStaffCategory === 'ALL' ? 'filled' : 'outlined'}
                onClick={() => setSelectedStaffCategory('ALL')}
                sx={{ fontWeight: 600, cursor: 'pointer' }}
              />
              <Chip
                label={`Teaching Staff: ${teachingCount}`}
                size="small"
                color={selectedStaffCategory === 'TEACHING' ? 'success' : 'default'}
                variant={selectedStaffCategory === 'TEACHING' ? 'filled' : 'outlined'}
                onClick={() => setSelectedStaffCategory('TEACHING')}
                sx={{ fontWeight: 600, cursor: 'pointer' }}
              />
              <Chip
                label={`Non-Teaching Staff: ${nonTeachingCount}`}
                size="small"
                color={selectedStaffCategory === 'NON_TEACHING' ? 'warning' : 'default'}
                variant={selectedStaffCategory === 'NON_TEACHING' ? 'filled' : 'outlined'}
                onClick={() => setSelectedStaffCategory('NON_TEACHING')}
                sx={{ fontWeight: 600, cursor: 'pointer' }}
              />
            </Box>
          </Box>
          <Grid container spacing={3}>
        {filteredProfiles.map((prof: FacultySummary) => (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={prof.id}>
            <Card
              onClick={() => handleCardClick(prof.id)}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                borderRadius: 2.5,
                border: '1px solid #e2e8f0',
                transition: 'all 0.25s ease-in-out',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  transform: 'translateY(-6px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                  borderColor: 'primary.main',
                  '& .edit-hint': {
                    opacity: 1,
                    transform: 'translateY(0)'
                  }
                }
              }}
            >
              {/* Quick Hover Top Bar */}
              <Box
                className="edit-hint"
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bgcolor: 'primary.main',
                  color: 'white',
                  py: 0.5,
                  textAlign: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  opacity: 0,
                  transform: 'translateY(-100%)',
                  transition: 'all 0.2s ease-in-out',
                  zIndex: 2
                }}
              >
                Click to Edit Full Profile
              </Box>

              <CardContent sx={{ flexGrow: 1, textAlign: 'center', pt: 3.5, pb: 1 }}>
                {/* Photo */}
                <Avatar
                  src={getImageUrl(prof.photoUrl)}
                  sx={{
                    width: 88,
                    height: 88,
                    mx: 'auto',
                    mb: 1.5,
                    border: '3px solid #f0f4f8',
                    boxShadow: 2,
                    fontSize: '1.75rem',
                    fontWeight: 'bold',
                    bgcolor: 'primary.main'
                  }}
                >
                  {!prof.photoUrl && prof.firstName && `${prof.firstName[0]}`}
                </Avatar>

                {/* Name & Designation */}
                <Typography variant="h6" fontWeight="bold" noWrap title={`${prof.firstName} ${prof.lastName}`}>
                  {prof.firstName} {prof.lastName}
                </Typography>

                <Typography variant="body2" color="text.secondary" gutterBottom noWrap>
                  {prof.designation}
                </Typography>

                {/* Department & HOD Chips */}
                <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'center', flexWrap: 'wrap', mt: 1, mb: 1.5 }}>
                  <Chip
                    label={prof.department}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontSize: '0.75rem', height: 24 }}
                  />
                  {prof.isHOD && (
                    <Chip label="HOD" size="small" color="success" sx={{ fontSize: '0.75rem', height: 24, fontWeight: 'bold' }} />
                  )}
                </Box>

                {/* Contact Info */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75, color: 'text.secondary', fontSize: '0.8rem', mt: 1 }}>
                  <EmailIcon sx={{ fontSize: 16 }} />
                  <Typography variant="caption" noWrap>{prof.user?.email || 'N/A'}</Typography>
                </Box>
              </CardContent>

              <Divider sx={{ my: 0.5 }} />

              {/* Card Actions for Superadmin / Admin */}
              <CardActions sx={{ px: 2, pb: 2, pt: 1, display: 'flex', justifyContent: 'space-between', gap: 0.75, flexWrap: 'wrap' }}>


                <Button
                  size="small"
                  variant="outlined"
                  color="primary"
                  startIcon={<EditIcon fontSize="small" />}
                  onClick={(e) => handleOpenEdit(e, prof.id)}
                  sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem' }}
                >
                  Edit
                </Button>

                <Tooltip title="Download Detailed CV (Full Multi-Page Academic CV)">
                  <Button
                    size="small"
                    variant="outlined"
                    color="primary"
                    startIcon={<DescriptionIcon fontSize="small" />}
                    onClick={(e) => handleDownloadFacultyCv(e, prof, 'detailed')}
                    sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', px: 1 }}
                  >
                    CV
                  </Button>
                </Tooltip>

                <Tooltip title="Download Short CV (2-Page Executive Resume)">
                  <Button
                    size="small"
                    variant="outlined"
                    color="success"
                    startIcon={<BoltIcon fontSize="small" />}
                    onClick={(e) => handleDownloadFacultyCv(e, prof, 'short')}
                    sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', px: 1 }}
                  >
                    Short
                  </Button>
                </Tooltip>

                <Tooltip title="Change account password">
                  <Button
                    size="small"
                    variant="outlined"
                    color="secondary"
                    startIcon={<LockResetIcon fontSize="small" />}
                    onClick={(e) => handleOpenPasswordDialog(e, prof)}
                    sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', px: 1 }}
                  >
                    Key
                  </Button>
                </Tooltip>
              </CardActions>
            </Card>
          </Grid>
        ))}
        </Grid>
        </>
      )}

      {/* Change Password Dialog */}
      <ChangePasswordDialog
        open={passwordDialogOpen}
        onClose={() => {
          setPasswordDialogOpen(false);
          setSelectedFacultyForPassword(null);
        }}
        targetUser={selectedFacultyForPassword}
        onSuccess={() => {
          handleGenerateList();
        }}
      />

      {/* Admin-Only Add Faculty / Staff Profile Dialog */}
      <Dialog open={addStaffOpen} onClose={() => !creatingStaff && setAddStaffOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, color: '#1a237e', borderBottom: '1px solid #e2e8f0' }}>
          Add Faculty / Staff Profile
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            All required personal and academic fields (*) must be completed before the staff record can be created.
          </Typography>
          {staffSubmitError && (
            <Alert severity="error" sx={{ mb: 2 }}>{staffSubmitError}</Alert>
          )}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="First Name *"
                size="small"
                fullWidth
                value={staffForm.firstName}
                onChange={(e) => setStaffForm({ ...staffForm, firstName: e.target.value })}
                error={Boolean(staffFormErrors.firstName)}
                helperText={staffFormErrors.firstName}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Middle Name"
                size="small"
                fullWidth
                value={staffForm.middleName}
                onChange={(e) => setStaffForm({ ...staffForm, middleName: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Last Name *"
                size="small"
                fullWidth
                value={staffForm.lastName}
                onChange={(e) => setStaffForm({ ...staffForm, lastName: e.target.value })}
                error={Boolean(staffFormErrors.lastName)}
                helperText={staffFormErrors.lastName}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Official Email *"
                type="email"
                size="small"
                fullWidth
                value={staffForm.email}
                onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                error={Boolean(staffFormErrors.email)}
                helperText={staffFormErrors.email}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Mobile / Contact Number *"
                size="small"
                fullWidth
                value={staffForm.contactNo}
                onChange={(e) => setStaffForm({ ...staffForm, contactNo: e.target.value })}
                error={Boolean(staffFormErrors.contactNo)}
                helperText={staffFormErrors.contactNo}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Employee / MIS ID *"
                size="small"
                fullWidth
                value={staffForm.empId}
                onChange={(e) => setStaffForm({ ...staffForm, empId: e.target.value })}
                error={Boolean(staffFormErrors.empId)}
                helperText={staffFormErrors.empId}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label="Gender *"
                size="small"
                fullWidth
                value={staffForm.gender}
                onChange={(e) => setStaffForm({ ...staffForm, gender: e.target.value })}
                error={Boolean(staffFormErrors.gender)}
                helperText={staffFormErrors.gender}
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label="Staff Category *"
                size="small"
                fullWidth
                value={staffForm.staffCategory}
                onChange={(e) => {
                  const nextCat = e.target.value as 'TEACHING' | 'NON_TEACHING';
                  setStaffForm({
                    ...staffForm,
                    staffCategory: nextCat,
                    designation: nextCat === 'NON_TEACHING' ? 'Lab Assistant' : 'Assistant Professor'
                  });
                }}
              >
                <MenuItem value="TEACHING">Teaching Staff</MenuItem>
                <MenuItem value="NON_TEACHING">Non-Teaching Staff</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Designation *"
                size="small"
                fullWidth
                value={staffForm.designation}
                onChange={(e) => setStaffForm({ ...staffForm, designation: e.target.value })}
                error={Boolean(staffFormErrors.designation)}
                helperText={staffFormErrors.designation || (staffForm.staffCategory === 'TEACHING' ? 'e.g. Professor, Associate Professor, Assistant Professor, Adjunct Faculty' : 'e.g. Lab Assistant, Technical Assistant, Clerk, Storekeeper, Peon')}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Department *"
                size="small"
                fullWidth
                value={staffForm.department}
                onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
                error={Boolean(staffFormErrors.department)}
                helperText={staffFormErrors.department}
              >
                {[
                  ...DEPARTMENTS.filter((d) => d !== 'All Departments'),
                  'Metallurgy & Material Science',
                  'Production Engineering',
                  'Applied Science',
                  'Library Services',
                  'Administration'
                ].map((dept) => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Joining Academic Year *"
                size="small"
                fullWidth
                value={staffForm.academicYear}
                onChange={(e) => setStaffForm({ ...staffForm, academicYear: e.target.value })}
                error={Boolean(staffFormErrors.academicYear)}
                helperText={staffFormErrors.academicYear}
              >
                {availableAcademicYears.map((year) => (
                  <MenuItem key={year} value={year}>{formatAcademicYearRelative(year)}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Date of Joining *"
                type="date"
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={staffForm.dateOfJoining}
                onChange={(e) => setStaffForm({ ...staffForm, dateOfJoining: e.target.value })}
                error={Boolean(staffFormErrors.dateOfJoining)}
                helperText={staffFormErrors.dateOfJoining}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #e2e8f0' }}>
          <Button onClick={() => setAddStaffOpen(false)} disabled={creatingStaff} sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateStaff}
            disabled={creatingStaff}
            sx={{ bgcolor: '#0a4d68', '&:hover': { bgcolor: '#088395' }, textTransform: 'none', fontWeight: 700 }}
          >
            {creatingStaff ? 'Creating...' : 'Create Staff Profile'}
          </Button>
        </DialogActions>
      </Dialog>

    </Container>
  );
};

export default FacultySearch;