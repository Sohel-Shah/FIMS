// client/src/pages/faculty/MyAdvisees.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box, Container, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, Avatar, TextField, MenuItem, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, Checkbox, IconButton,
  Tooltip, CircularProgress, Alert, Snackbar, InputAdornment, Card, CardContent,
  TableSortLabel, Stack
} from '@mui/material';
import Grid from '@mui/material/Grid';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SearchIcon from '@mui/icons-material/Search';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import CloseIcon from '@mui/icons-material/Close';
import SchoolIcon from '@mui/icons-material/School';
import GroupIcon from '@mui/icons-material/Group';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RateReviewIcon from '@mui/icons-material/RateReview';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { groupStudents } from '../../utils/studentGrouping';
import { getCurrentAcademicYear } from '../../utils/academicYear';
import StudentChangeRequestsDialog from '../../components/StudentChangeRequestsDialog';
import StudentDetailDrawer from '../../components/StudentDetailDrawer';

const MODAL_DEPARTMENTS = [
  "All Departments",
  "Computer Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "E&TC Engineering",
  "Instrumentation & Control"
];

const YEAR_OPTIONS = [
  { value: "All Years", label: "All Years" },
  { value: "First Year", label: "FY (First Year)" },
  { value: "Second Year", label: "SY (Second Year)" },
  { value: "Third Year", label: "TY (Third Year)" },
  { value: "Final Year", label: "Final Year (B.Tech Final Year)" },
  { value: "M.Tech", label: "M.Tech" },
  { value: "Ph.D.", label: "Ph.D." }
];

const DIVISION_OPTIONS = [
  { value: "All Divisions", label: "All Divisions" },
  { value: "A", label: "Div A" },
  { value: "B", label: "Div B" },
  { value: "C", label: "Div C" },
  { value: "D", label: "Div D" },
  { value: "E", label: "Div E" }
];

// Academic Year list helper
const getViewableAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -2; i < 8; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const getDefaultAcademicYear = getCurrentAcademicYear;

// Helpers to format Year and Division labels
const formatYearBadge = (year?: string | null) => {
  if (!year) return '-';
  const y = year.trim();
  if (y === 'First Year' || y === 'FY') return 'FY (First Year)';
  if (y === 'Second Year' || y === 'SY') return 'SY (Second Year)';
  if (y === 'Third Year' || y === 'TY') return 'TY (Third Year)';
  if (y === 'Final Year' || y === 'B.Tech Final Year') return 'Final Year';
  return y;
};

const formatDivisionBadge = (division?: string | null) => {
  if (!division) return '-';
  const d = division.trim();
  if (d.toUpperCase().startsWith('DIV')) return d;
  return `Div ${d}`;
};

type Order = 'asc' | 'desc';
type OrderBy = 'prn' | 'name' | 'department' | 'currentYear' | 'division' | 'status';

const MyAdvisees = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const token = useSelector((state: RootState) => state.auth.token);

  // Faculty info
  const [facultyProfile, setFacultyProfile] = useState<any>(null);

  // Main table filter states
  const [searchFilter, setSearchFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('All Years');
  const [divisionFilter, setDivisionFilter] = useState('All Divisions');
  const [orderBy, setOrderBy] = useState<OrderBy>('name');
  const [order, setOrder] = useState<Order>('asc');

  // Add Advisee Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalDepartment, setModalDepartment] = useState('');
  const [modalYear, setModalYear] = useState('All Years');
  const [modalDivision, setModalDivision] = useState('All Divisions');
  const [modalSearch, setModalSearch] = useState('');
  const [modalStudents, setModalStudents] = useState<any[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);

  // Remove advisee dialog
  const [studentToRemove, setStudentToRemove] = useState<any>(null);
  const [removing, setRemoving] = useState(false);

  // Change requests dialog state
  const [changeRequestsOpen, setChangeRequestsOpen] = useState(false);

  // Full Profile Drawer state
  const [selectedProfileStudentId, setSelectedProfileStudentId] = useState<string | null>(null);

  // Edit Advisee dialog state
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [savingEdit, setSavingEdit] = useState(false);

  // Notification state
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // Fetch logged in faculty profile to default department
  const fetchFacultyProfile = useCallback(async () => {
    try {
      const res = await axios.get('/api/profile/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFacultyProfile(res.data);
      if (res.data?.department) {
        setModalDepartment(res.data.department);
      }
    } catch (err) {
      console.error('Error fetching faculty profile:', err);
    }
  }, [token]);

  useEffect(() => {
    fetchFacultyProfile();
  }, [fetchFacultyProfile]);

  // Fetch advisees
  const fetchAdvisees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/students/my-advisees', {
        headers: { Authorization: `Bearer ${token}` },
        params: { academicYear }
      });
      setStudents(res.data || []);
    } catch (err) {
      console.error('Error fetching advisees:', err);
      setSnackbar({
        open: true,
        message: 'Failed to load advisees',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  }, [token, academicYear]);

  useEffect(() => {
    fetchAdvisees();
  }, [fetchAdvisees]);

  // Search & Filter students in Database for the Add Advisee Modal
  const fetchModalStudents = useCallback(async () => {
    if (!isAddModalOpen) return;
    setModalLoading(true);
    try {
      const params: any = {
        academicYear,
        query: modalSearch.trim()
      };
      if (modalDepartment && modalDepartment !== 'All Departments') {
        params.department = modalDepartment;
      }
      if (modalYear && modalYear !== 'All Years') {
        params.currentYear = modalYear;
      }
      if (modalDivision && modalDivision !== 'All Divisions') {
        params.division = modalDivision;
      }

      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setModalStudents(res.data || []);
    } catch (err) {
      console.error('Error fetching students for modal:', err);
      setSnackbar({
        open: true,
        message: 'Error querying student database',
        severity: 'error'
      });
    } finally {
      setModalLoading(false);
    }
  }, [isAddModalOpen, academicYear, modalSearch, modalDepartment, modalYear, modalDivision, token]);

  // Debounced search for modal
  useEffect(() => {
    if (!isAddModalOpen) return;
    const timer = setTimeout(() => {
      fetchModalStudents();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchModalStudents, isAddModalOpen]);

  // Handle open Add Advisee modal
  const handleOpenAddModal = () => {
    if (facultyProfile?.department) {
      setModalDepartment(facultyProfile.department);
    } else {
      setModalDepartment('All Departments');
    }
    setModalYear('All Years');
    setModalDivision('All Divisions');
    setModalSearch('');
    setSelectedStudentIds([]);
    setIsAddModalOpen(true);
  };

  // Handle assign students
  const handleAssignStudents = async () => {
    if (selectedStudentIds.length === 0) return;
    setAssigning(true);
    try {
      const res = await axios.post('/api/students/assign-advisees', {
        studentIds: selectedStudentIds
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSnackbar({
        open: true,
        message: res.data?.message || `Successfully assigned ${selectedStudentIds.length} advisee(s)!`,
        severity: 'success'
      });
      setIsAddModalOpen(false);
      setSelectedStudentIds([]);
      fetchAdvisees();
    } catch (err: any) {
      console.error('Error assigning advisees:', err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || 'Failed to assign advisees',
        severity: 'error'
      });
    } finally {
      setAssigning(false);
    }
  };

  // Handle remove advisee
  const handleRemoveAdvisee = async () => {
    if (!studentToRemove) return;
    setRemoving(true);
    try {
      await axios.post('/api/students/unassign-advisees', {
        studentIds: [studentToRemove.id]
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSnackbar({
        open: true,
        message: `Removed ${studentToRemove.firstName} ${studentToRemove.lastName} from your advisees.`,
        severity: 'info'
      });
      setStudentToRemove(null);
      fetchAdvisees();
    } catch (err: any) {
      console.error('Error unassigning advisee:', err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || 'Failed to remove advisee',
        severity: 'error'
      });
    } finally {
      setRemoving(false);
    }
  };

  // Checkbox handlers for modal
  const handleToggleSelectStudent = (id: string) => {
    setSelectedStudentIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Check which eligible students can be selected (not already assigned to this faculty)
  const eligibleModalStudents = useMemo(() => {
    return modalStudents.filter(s => s.facultyAdvisorId !== facultyProfile?.id);
  }, [modalStudents, facultyProfile?.id]);

  const handleSelectAllModalStudents = () => {
    const eligibleIds = eligibleModalStudents.map(s => s.id);
    const allSelected = eligibleIds.length > 0 && eligibleIds.every(id => selectedStudentIds.includes(id));
    if (allSelected) {
      setSelectedStudentIds(prev => prev.filter(id => !eligibleIds.includes(id)));
    } else {
      setSelectedStudentIds(prev => Array.from(new Set([...prev, ...eligibleIds])));
    }
  };

  const isAllEligibleSelected = useMemo(() => {
    if (eligibleModalStudents.length === 0) return false;
    return eligibleModalStudents.every(s => selectedStudentIds.includes(s.id));
  }, [eligibleModalStudents, selectedStudentIds]);

  const isSomeEligibleSelected = useMemo(() => {
    if (eligibleModalStudents.length === 0) return false;
    const selectedCount = eligibleModalStudents.filter(s => selectedStudentIds.includes(s.id)).length;
    return selectedCount > 0 && selectedCount < eligibleModalStudents.length;
  }, [eligibleModalStudents, selectedStudentIds]);

  // Main table filtered & sorted students
  const filteredStudents = useMemo(() => {
    return students.filter((s: any) => {
      if (searchFilter) {
        const q = searchFilter.toLowerCase();
        const fullName = `${s.firstName || ''} ${s.middleName || ''} ${s.lastName || ''}`.toLowerCase();
        const prn = (s.prn || '').toLowerCase();
        const email = (s.user?.email || s.personalEmail || '').toLowerCase();
        if (!fullName.includes(q) && !prn.includes(q) && !email.includes(q)) {
          return false;
        }
      }
      if (yearFilter !== 'All Years') {
        const y = (s.currentYear || '').toLowerCase();
        const target = yearFilter.toLowerCase();
        if (!y.includes(target) && s.currentYear !== yearFilter) {
          if (target === 'first year' && !y.includes('first') && !y.includes('fy')) return false;
          if (target === 'second year' && !y.includes('second') && !y.includes('sy')) return false;
          if (target === 'third year' && !y.includes('third') && !y.includes('ty')) return false;
          if (target === 'final year' && !y.includes('final')) return false;
          if (target === 'm.tech' && !s.program?.toLowerCase().includes('m.tech')) return false;
          if (target === 'ph.d.' && !s.program?.toLowerCase().includes('ph.d')) return false;
        }
      }
      if (divisionFilter !== 'All Divisions') {
        const d = (s.division || '').replace(/^Div\s*/i, '').trim().toUpperCase();
        const targetD = divisionFilter.replace(/^Div\s*/i, '').trim().toUpperCase();
        if (d !== targetD) return false;
      }
      return true;
    });
  }, [students, searchFilter, yearFilter, divisionFilter]);

  // Sorting
  const sortedStudents = useMemo(() => {
    const list = [...filteredStudents];
    list.sort((a, b) => {
      let aVal = '';
      let bVal = '';

      if (orderBy === 'name') {
        aVal = `${a.firstName} ${a.lastName}`.toLowerCase();
        bVal = `${b.firstName} ${b.lastName}`.toLowerCase();
      } else if (orderBy === 'prn') {
        aVal = (a.prn || '').toLowerCase();
        bVal = (b.prn || '').toLowerCase();
      } else if (orderBy === 'department') {
        aVal = (a.department || '').toLowerCase();
        bVal = (b.department || '').toLowerCase();
      } else if (orderBy === 'currentYear') {
        aVal = (a.currentYear || '').toLowerCase();
        bVal = (b.currentYear || '').toLowerCase();
      } else if (orderBy === 'division') {
        aVal = (a.division || '').toLowerCase();
        bVal = (b.division || '').toLowerCase();
      } else if (orderBy === 'status') {
        aVal = (a.status || '').toLowerCase();
        bVal = (b.status || '').toLowerCase();
      }

      if (aVal < bVal) return order === 'asc' ? -1 : 1;
      if (aVal > bVal) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [filteredStudents, order, orderBy]);

  const handleRequestSort = (property: OrderBy) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const groups = useMemo(() => groupStudents(sortedStudents), [sortedStudents]);

  const resetFilters = () => {
    setSearchFilter('');
    setYearFilter('All Years');
    setDivisionFilter('All Divisions');
  };

  const hasActiveFilters = searchFilter || yearFilter !== 'All Years' || divisionFilter !== 'All Divisions';

  const handleExportToExcel = () => {
    if (!students || students.length === 0) {
      setSnackbar({ open: true, message: 'No advisees to export.', severity: 'info' });
      return;
    }
    const exportRows = students.map((s) => ({
      "PRN": s.prn,
      "First Name": s.firstName,
      "Middle Name": s.middleName || "",
      "Last Name": s.lastName,
      "Name in Devnagari": s.nameDevnagari || "",
      "Mother Name": s.motherName || "",
      "Gender": s.gender || "",
      "Date of Birth": s.dob ? new Date(s.dob).toLocaleDateString() : "",
      "Blood Group": s.bloodGroup || "",
      "Contact Number": s.contactNo || "",
      "Personal Email": s.personalEmail || "",
      "Login Email": s.user?.email || "",
      "Department": s.department || "",
      "Program": s.program || "",
      "Admission Year": s.admissionYear || "",
      "Current Year": s.currentYear || "",
      "Division": s.division || "",
      "Semester": s.semester || "",
      "Admission Type": s.admissionType || "",
      "Quota": s.quota || "",
      "Category": s.category || "",
      "Caste": s.caste || "",
      "Religion": s.religion || "",
      "Seat Type": s.seatType || "",
      "Annual Income": s.annualIncome || "",
      "Permanent Address": s.address || "",
      "Taluka": s.addressTaluka || "",
      "District": s.addressDistrict || "",
      "State": s.addressState || "",
      "PIN": s.addressPin || "",
      "Guardian Name": s.guardianName || "",
      "Guardian Contact": s.guardianContact || "",
      "Entrance Exam": s.entranceExamName || "",
      "Entrance Score": s.entranceExamScore != null ? s.entranceExamScore : "",
      "Entrance Rank": s.entranceRank != null ? s.entranceRank : "",
      "ABC ID": s.abcId || "",
      "Anti Ragging Ref": s.antiRaggingRefNo || "",
      "Identification Mark": s.identificationMark || "",
      "Status": s.status || "Active"
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportRows);
    XLSX.utils.book_append_sheet(wb, ws, "Advisees");
    XLSX.writeFile(wb, `COEP_My_Advisees_${academicYear}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleOpenEdit = (student: any) => {
    setEditingStudent(student);
    setEditFormData({
      prn: student.prn || '',
      firstName: student.firstName || '',
      middleName: student.middleName || '',
      lastName: student.lastName || '',
      nameDevnagari: student.nameDevnagari || '',
      motherName: student.motherName || '',
      gender: student.gender || '',
      dob: student.dob ? student.dob.split('T')[0] : '',
      bloodGroup: student.bloodGroup || '',
      motherTongue: student.motherTongue || 'Marathi',
      birthPlaceCity: student.birthPlaceCity || '',
      birthPlaceState: student.birthPlaceState || 'Maharashtra',
      identificationMark: student.identificationMark || '',
      contactNo: student.contactNo || '',
      personalEmail: student.personalEmail || '',
      address: student.address || '',
      addressTaluka: student.addressTaluka || '',
      addressDistrict: student.addressDistrict || '',
      addressState: student.addressState || 'Maharashtra',
      addressPin: student.addressPin || '',
      guardianName: student.guardianName || '',
      guardianContact: student.guardianContact || '',
      department: student.department || '',
      program: student.program || '',
      currentYear: student.currentYear || 'First Year',
      division: student.division || 'Div I',
      semester: student.semester ? String(student.semester) : '1',
      status: student.status || 'Active',
      category: student.category || 'Open',
      caste: student.caste || '',
      religion: student.religion || 'Hindu',
      seatType: student.seatType || 'GOPEN',
      quota: student.quota || 'CAP',
      annualIncome: student.annualIncome ? String(student.annualIncome) : '',
      entranceExamName: student.entranceExamName || 'MHT-CET',
      entranceExamScore: student.entranceExamScore != null ? String(student.entranceExamScore) : '',
      entranceRank: student.entranceRank != null ? String(student.entranceRank) : '',
      abcId: student.abcId || '',
      antiRaggingRefNo: student.antiRaggingRefNo || ''
    });
  };

  const handleEditFormChange = (e: any) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const handleSaveEdit = async () => {
    if (!editingStudent) return;
    setSavingEdit(true);
    try {
      await axios.put(`/api/students/${editingStudent.id}`, editFormData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSnackbar({ open: true, message: 'Advisee details updated successfully.', severity: 'success' });
      setEditingStudent(null);
      fetchAdvisees();
    } catch (err: any) {
      setSnackbar({ open: true, message: err.response?.data?.message || 'Error updating student record.', severity: 'error' });
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      {/* Top Header Section */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <SchoolIcon sx={{ fontSize: 36, color: '#1a237e' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
              My Advisees
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, ml: 0.5 }}>
            Manage and monitor students assigned to your mentorship cohort for academic guidance.
          </Typography>
        </Box>

        {/* Action Controls Header */}
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
          <Button
            variant="contained"
            color="primary"
            startIcon={<PersonAddIcon />}
            onClick={handleOpenAddModal}
            sx={{
              fontWeight: 600,
              textTransform: 'none',
              px: 2,
              py: 0.9,
              boxShadow: 2,
              borderRadius: 2,
              bgcolor: '#1a237e',
              '&:hover': { bgcolor: '#0d47a1' }
            }}
          >
            Add Advisee
          </Button>

          <Button
            variant="outlined"
            color="primary"
            startIcon={<RateReviewIcon />}
            onClick={() => setChangeRequestsOpen(true)}
            sx={{
              fontWeight: 600,
              textTransform: 'none',
              px: 2,
              py: 0.9,
              borderRadius: 2,
              borderColor: '#1a237e',
              color: '#1a237e',
              bgcolor: 'white',
              '&:hover': { bgcolor: '#f0f4ff', borderColor: '#0d47a1' }
            }}
          >
            Change Requests
          </Button>

          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExportToExcel}
            sx={{
              fontWeight: 600,
              textTransform: 'none',
              px: 2,
              py: 0.9,
              borderRadius: 2,
              borderColor: '#2e7d32',
              color: '#2e7d32',
              bgcolor: 'white',
              '&:hover': { bgcolor: '#f0fdf4', borderColor: '#1b5e20' }
            }}
          >
            Export to Excel
          </Button>

          <TextField
            select
            size="small"
            sx={{ width: 170, bgcolor: 'white', '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            label="Academic Year"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          >
            {getViewableAcademicYears().map((y) => (
              <MenuItem key={y} value={y}>{y}</MenuItem>
            ))}
          </TextField>

          <Tooltip title="Refresh advisee list">
            <IconButton onClick={fetchAdvisees} sx={{ bgcolor: 'white', border: '1px solid #e0e0e0', borderRadius: 2 }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {/* Summary KPI Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card variant="outlined" sx={{ borderRadius: 2, bgcolor: '#f8fafd' }}>
            <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                Total Advisees
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mt: 0.5 }}>
                {students.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card variant="outlined" sx={{ borderRadius: 2, bgcolor: '#f8fafd' }}>
            <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                Active Students
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#2e7d32', mt: 0.5 }}>
                {students.filter(s => s.status === 'Active').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card variant="outlined" sx={{ borderRadius: 2, bgcolor: '#f8fafd' }}>
            <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                Assigned Cohorts (Batches)
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0288d1', mt: 0.5 }}>
                {groups.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card variant="outlined" sx={{ borderRadius: 2, bgcolor: '#f8fafd' }}>
            <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                Department
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#37474f', mt: 0.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {facultyProfile?.department || 'Faculty Mentor'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Filter & Search Bar */}
      <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: 2, bgcolor: '#ffffff' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by Name, PRN, or Email..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: searchFilter ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchFilter('')}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 3, md: 3 }}>
            <TextField
              fullWidth
              select
              size="small"
              label="Filter by Year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              {YEAR_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 6, sm: 3, md: 3 }}>
            <TextField
              fullWidth
              select
              size="small"
              label="Filter by Division"
              value={divisionFilter}
              onChange={(e) => setDivisionFilter(e.target.value)}
            >
              {DIVISION_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 2 }} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
            {hasActiveFilters && (
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                startIcon={<FilterAltOffIcon />}
                onClick={resetFilters}
                sx={{ textTransform: 'none', borderRadius: 2 }}
              >
                Clear Filters
              </Button>
            )}
          </Grid>
        </Grid>
      </Paper>

      {/* Advisees Data Table */}
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: '#f4f6f8' }}>
            <TableRow>
              <TableCell width={50}></TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'prn'}
                  direction={orderBy === 'prn' ? order : 'asc'}
                  onClick={() => handleRequestSort('prn')}
                >
                  <strong>PRN</strong>
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'name'}
                  direction={orderBy === 'name' ? order : 'asc'}
                  onClick={() => handleRequestSort('name')}
                >
                  <strong>Student Name</strong>
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'department'}
                  direction={orderBy === 'department' ? order : 'asc'}
                  onClick={() => handleRequestSort('department')}
                >
                  <strong>Department</strong>
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'currentYear'}
                  direction={orderBy === 'currentYear' ? order : 'asc'}
                  onClick={() => handleRequestSort('currentYear')}
                >
                  <strong>Year</strong>
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'division'}
                  direction={orderBy === 'division' ? order : 'asc'}
                  onClick={() => handleRequestSort('division')}
                >
                  <strong>Division</strong>
                </TableSortLabel>
              </TableCell>
              <TableCell><strong>Contact</strong></TableCell>
              <TableCell><strong>Email</strong></TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'status'}
                  direction={orderBy === 'status' ? order : 'asc'}
                  onClick={() => handleRequestSort('status')}
                >
                  <strong>Status</strong>
                </TableSortLabel>
              </TableCell>
              <TableCell align="center"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={36} />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Loading advisees...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : groups.length > 0 ? (
              groups.map((group) => (
                <React.Fragment key={`${group.branch}::${group.year}`}>
                  <TableRow sx={{ bgcolor: '#e8eaf6' }}>
                    <TableCell colSpan={10} sx={{ py: 0.8, px: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="subtitle2" sx={{ color: '#1a237e', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <GroupIcon fontSize="small" />
                          {group.branch} — {group.year}
                        </Typography>
                        <Chip
                          label={`${group.students.length} ${group.students.length === 1 ? 'student' : 'students'}`}
                          size="small"
                          sx={{ bgcolor: '#c5cae9', color: '#1a237e', fontWeight: 600, height: 22 }}
                        />
                      </Box>
                    </TableCell>
                  </TableRow>
                  {group.students.map((row: any) => (
                    <TableRow key={row.id} hover sx={{ '&:hover': { bgcolor: '#fbfbfb' } }}>
                      <TableCell>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            bgcolor: '#3f51b5',
                            fontSize: '0.875rem',
                            fontWeight: 600
                          }}
                        >
                          {row.firstName?.[0] || 'S'}
                        </Avatar>
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {row.prn}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 500 }}>
                        {row.firstName} {row.middleName ? `${row.middleName} ` : ''}{row.lastName}
                      </TableCell>
                      <TableCell>{row.department}</TableCell>
                      <TableCell>
                        <Chip
                          label={formatYearBadge(row.currentYear)}
                          size="small"
                          sx={{
                            bgcolor: '#e3f2fd',
                            color: '#0d47a1',
                            fontWeight: 600,
                            borderRadius: 1
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={formatDivisionBadge(row.division)}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: '#90caf9',
                            color: '#1565c0',
                            fontWeight: 600,
                            borderRadius: 1
                          }}
                        />
                      </TableCell>
                      <TableCell>{row.contactNo || '-'}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{row.user?.email || row.personalEmail || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={row.status || 'Active'}
                          size="small"
                          color={row.status === 'Active' ? 'success' : 'default'}
                          variant={row.status === 'Active' ? 'filled' : 'outlined'}
                          sx={{ height: 24, fontSize: '0.75rem' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.5} justifyContent="center">
                          <Tooltip title="View Student Profile">
                            <IconButton
                              size="small"
                              sx={{ color: '#088395', '&:hover': { bgcolor: '#e0f2fe' } }}
                              onClick={() => setSelectedProfileStudentId(row.id)}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Edit Advisee Record">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleOpenEdit(row)}
                              sx={{ '&:hover': { bgcolor: '#e8eaf6' } }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Remove student from advisees">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setStudentToRemove(row)}
                              sx={{ '&:hover': { bgcolor: '#ffebee' } }}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </React.Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                    <SchoolIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
                    <Typography variant="h6" color="text.secondary">
                      {hasActiveFilters ? 'No advisees match your filter criteria' : 'No advisees assigned to you yet'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 450 }}>
                      {hasActiveFilters
                        ? 'Try clearing or modifying the search keywords, year, or division filters above.'
                        : 'Click "Add Advisee" to search the student database and assign students to your mentorship cohort.'}
                    </Typography>
                    {!hasActiveFilters && (
                      <Button
                        variant="contained"
                        startIcon={<PersonAddIcon />}
                        onClick={handleOpenAddModal}
                        sx={{ mt: 1, textTransform: 'none', bgcolor: '#1a237e' }}
                      >
                        Add Advisees
                      </Button>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dynamic "Add Advisee" Search & Assignment Modal */}
      <Dialog
        open={isAddModalOpen}
        onClose={() => !assigning && setIsAddModalOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2.5, minHeight: '75vh' } }}
      >
        <DialogTitle sx={{ m: 0, p: 2.5, bgcolor: '#1a237e', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PersonAddIcon />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                Add Students to My Advisees
              </Typography>
              <Typography variant="caption" sx={{ color: '#e0e7ff' }}>
                Search student database by department, year, division, or name/PRN and select students to assign.
              </Typography>
            </Box>
          </Box>
          <IconButton
            aria-label="close"
            onClick={() => !assigning && setIsAddModalOpen(false)}
            sx={{ color: 'white' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 2.5 }}>
          {/* Filters Bar Inside Modal */}
          <Paper variant="outlined" sx={{ p: 2, mb: 2.5, borderRadius: 2, bgcolor: '#f8fafd' }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Department"
                  value={modalDepartment}
                  onChange={(e) => setModalDepartment(e.target.value)}
                  sx={{ bgcolor: 'white' }}
                >
                  {MODAL_DEPARTMENTS.map((dept) => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 6, sm: 3, md: 3 }}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Year"
                  value={modalYear}
                  onChange={(e) => setModalYear(e.target.value)}
                  sx={{ bgcolor: 'white' }}
                >
                  {YEAR_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Division"
                  value={modalDivision}
                  onChange={(e) => setModalDivision(e.target.value)}
                  sx={{ bgcolor: 'white' }}
                >
                  {DIVISION_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 12, md: 4 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Live search by Name or PRN / Roll No..."
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  sx={{ bgcolor: 'white' }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                    endAdornment: modalSearch ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setModalSearch('')}>
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null
                  }}
                />
              </Grid>
            </Grid>
          </Paper>

          {/* Table Header Action & Status */}
          <Box sx={{ mb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
              Found <strong>{modalStudents.length}</strong> matching students in database
            </Typography>
            {selectedStudentIds.length > 0 && (
              <Chip
                label={`${selectedStudentIds.length} student(s) selected for assignment`}
                color="primary"
                size="small"
                sx={{ fontWeight: 600 }}
              />
            )}
          </Box>

          {/* Student Selection List Table */}
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400, borderRadius: 2 }}>
            <Table size="small" stickyHeader>
              <TableHead sx={{ bgcolor: '#f4f6f8' }}>
                <TableRow>
                  <TableCell padding="checkbox" sx={{ bgcolor: '#f4f6f8', zIndex: 3 }}>
                    <Checkbox
                      color="primary"
                      indeterminate={isSomeEligibleSelected}
                      checked={isAllEligibleSelected}
                      onChange={handleSelectAllModalStudents}
                      disabled={eligibleModalStudents.length === 0}
                    />
                  </TableCell>
                  <TableCell sx={{ bgcolor: '#f4f6f8', zIndex: 3 }}><strong>PRN</strong></TableCell>
                  <TableCell sx={{ bgcolor: '#f4f6f8', zIndex: 3 }}><strong>Student Name</strong></TableCell>
                  <TableCell sx={{ bgcolor: '#f4f6f8', zIndex: 3 }}><strong>Department</strong></TableCell>
                  <TableCell sx={{ bgcolor: '#f4f6f8', zIndex: 3 }}><strong>Year</strong></TableCell>
                  <TableCell sx={{ bgcolor: '#f4f6f8', zIndex: 3 }}><strong>Division</strong></TableCell>
                  <TableCell sx={{ bgcolor: '#f4f6f8', zIndex: 3 }}><strong>Current Advisor Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {modalLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <CircularProgress size={32} />
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Searching students...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : modalStudents.length > 0 ? (
                  modalStudents.map((row: any) => {
                    const isAlreadyAssignedToMe = row.facultyAdvisorId === facultyProfile?.id;
                    const isSelected = selectedStudentIds.includes(row.id);

                    return (
                      <TableRow
                        key={row.id}
                        hover
                        onClick={() => !isAlreadyAssignedToMe && handleToggleSelectStudent(row.id)}
                        sx={{
                          cursor: isAlreadyAssignedToMe ? 'default' : 'pointer',
                          bgcolor: isSelected ? '#e8f0fe' : isAlreadyAssignedToMe ? '#f9f9f9' : 'inherit'
                        }}
                      >
                        <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            color="primary"
                            checked={isSelected || isAlreadyAssignedToMe}
                            disabled={isAlreadyAssignedToMe}
                            onChange={() => handleToggleSelectStudent(row.id)}
                          />
                        </TableCell>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                          {row.prn}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 28, height: 28, fontSize: '0.75rem', bgcolor: '#5c6bc0' }}>
                              {row.firstName?.[0] || 'S'}
                            </Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {row.firstName} {row.middleName ? `${row.middleName} ` : ''}{row.lastName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{row.department}</TableCell>
                        <TableCell>
                          <Chip
                            label={formatYearBadge(row.currentYear)}
                            size="small"
                            sx={{ bgcolor: '#e3f2fd', color: '#0d47a1', fontWeight: 600, height: 22 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={formatDivisionBadge(row.division)}
                            size="small"
                            variant="outlined"
                            sx={{ borderColor: '#90caf9', color: '#1565c0', fontWeight: 600, height: 22 }}
                          />
                        </TableCell>
                        <TableCell>
                          {isAlreadyAssignedToMe ? (
                            <Chip
                              icon={<CheckCircleIcon fontSize="small" />}
                              label="Already in your advisees"
                              size="small"
                              color="success"
                              variant="outlined"
                              sx={{ fontWeight: 600, height: 24 }}
                            />
                          ) : row.facultyAdvisor ? (
                            <Chip
                              label={`Assigned: Prof. ${row.facultyAdvisor.firstName} ${row.facultyAdvisor.lastName}`}
                              size="small"
                              variant="outlined"
                              sx={{ borderColor: '#ffb74d', color: '#e65100', fontWeight: 500, height: 24 }}
                            />
                          ) : (
                            <Chip
                              label="Unassigned"
                              size="small"
                              color="primary"
                              variant="outlined"
                              sx={{ fontWeight: 600, height: 24 }}
                            />
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
                        No students found matching the selected filters.
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Try selecting "All Departments", "All Years", or adjusting your search keyword.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, bgcolor: '#f8fafd', justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            {selectedStudentIds.length} student(s) selected
          </Typography>
          <Stack direction="row" spacing={2}>
            <Button
              onClick={() => setIsAddModalOpen(false)}
              disabled={assigning}
              sx={{ textTransform: 'none', color: 'text.secondary' }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleAssignStudents}
              disabled={selectedStudentIds.length === 0 || assigning}
              startIcon={assigning ? <CircularProgress size={18} color="inherit" /> : <PersonAddIcon />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                bgcolor: '#1a237e',
                '&:hover': { bgcolor: '#0d47a1' }
              }}
            >
              {assigning ? 'Assigning...' : `Assign Selected Students (${selectedStudentIds.length})`}
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>

      {/* Remove Confirmation Dialog */}
      <Dialog
        open={Boolean(studentToRemove)}
        onClose={() => !removing && setStudentToRemove(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: '#c62828' }}>
          Remove Advisee
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            Are you sure you want to remove <strong>{studentToRemove?.firstName} {studentToRemove?.lastName}</strong> (PRN: {studentToRemove?.prn}) from your advisees list?
          </Typography>
          <Typography variant="caption" color="text.secondary">
            This will unassign you as their Faculty Advisor. The student record will remain in the database.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setStudentToRemove(null)} disabled={removing} sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleRemoveAdvisee}
            disabled={removing}
            startIcon={removing ? <CircularProgress size={16} color="inherit" /> : <DeleteOutlineIcon />}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {removing ? 'Removing...' : 'Remove'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* EDIT ADVISEE RECORD DIALOG */}
      <Dialog
        open={Boolean(editingStudent)}
        onClose={() => setEditingStudent(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Edit Advisee Record
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Update official academic, demographic, and contact information for your advisee
            </Typography>
          </Box>
          <IconButton onClick={() => setEditingStudent(null)} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="PRN / Roll Number"
                fullWidth
                name="prn"
                value={editFormData.prn || ''}
                disabled
                helperText="PRN cannot be changed"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label="Status"
                fullWidth
                name="status"
                value={editFormData.status || 'Active'}
                onChange={handleEditFormChange}
              >
                {['Active', 'Graduated', 'Dropped', 'Migrated'].map(s => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Name Fields */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="First Name"
                fullWidth
                required
                name="firstName"
                value={editFormData.firstName || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Middle Name"
                fullWidth
                name="middleName"
                value={editFormData.middleName || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Last Name"
                fullWidth
                required
                name="lastName"
                value={editFormData.lastName || ''}
                onChange={handleEditFormChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Full Name in Devnagari (Marathi)"
                fullWidth
                name="nameDevnagari"
                value={editFormData.nameDevnagari || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Mother's Name"
                fullWidth
                name="motherName"
                value={editFormData.motherName || ''}
                onChange={handleEditFormChange}
              />
            </Grid>

            {/* Academic Details */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e', mt: 1, borderTop: '1px solid #e2e8f0', pt: 1.5 }}>
                Academic & Cohort Placement
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Department"
                fullWidth
                name="department"
                value={editFormData.department || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Program / Branch"
                fullWidth
                name="program"
                value={editFormData.program || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Current Year"
                fullWidth
                name="currentYear"
                value={editFormData.currentYear || 'First Year'}
                onChange={handleEditFormChange}
              >
                {['First Year', 'Second Year', 'Third Year', 'Final Year'].map(y => (
                  <MenuItem key={y} value={y}>{y}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Division"
                fullWidth
                name="division"
                value={editFormData.division || ''}
                onChange={handleEditFormChange}
                placeholder="e.g. Div I, Div A"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Semester"
                type="number"
                fullWidth
                name="semester"
                value={editFormData.semester || '1'}
                onChange={handleEditFormChange}
              />
            </Grid>

            {/* Personal & Demographic Details */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e', mt: 1, borderTop: '1px solid #e2e8f0', pt: 1.5 }}>
                Personal & Demographic Details
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                select
                label="Gender"
                fullWidth
                name="gender"
                value={editFormData.gender || ''}
                onChange={handleEditFormChange}
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Date of Birth"
                type="date"
                fullWidth
                name="dob"
                value={editFormData.dob || ''}
                onChange={handleEditFormChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                select
                label="Blood Group"
                fullWidth
                name="bloodGroup"
                value={editFormData.bloodGroup || ''}
                onChange={handleEditFormChange}
              >
                <MenuItem value="">Select</MenuItem>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <MenuItem key={bg} value={bg}>{bg}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Mother Tongue"
                fullWidth
                name="motherTongue"
                value={editFormData.motherTongue || ''}
                onChange={handleEditFormChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Contact Number"
                fullWidth
                name="contactNo"
                value={editFormData.contactNo || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Personal Email"
                fullWidth
                name="personalEmail"
                value={editFormData.personalEmail || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Identification Mark"
                fullWidth
                name="identificationMark"
                value={editFormData.identificationMark || ''}
                onChange={handleEditFormChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Permanent Address"
                fullWidth
                name="address"
                value={editFormData.address || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <TextField
                label="Taluka"
                fullWidth
                name="addressTaluka"
                value={editFormData.addressTaluka || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <TextField
                label="District"
                fullWidth
                name="addressDistrict"
                value={editFormData.addressDistrict || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <TextField
                label="PIN Code"
                fullWidth
                name="addressPin"
                value={editFormData.addressPin || ''}
                onChange={handleEditFormChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Guardian / Parent Name"
                fullWidth
                name="guardianName"
                value={editFormData.guardianName || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Guardian / Parent Contact"
                fullWidth
                name="guardianContact"
                value={editFormData.guardianContact || ''}
                onChange={handleEditFormChange}
              />
            </Grid>

            {/* Identifiers & Social Category */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e', mt: 1, borderTop: '1px solid #e2e8f0', pt: 1.5 }}>
                Social Category & Regulatory Identifiers
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                select
                label="Category"
                fullWidth
                name="category"
                value={editFormData.category || 'Open'}
                onChange={handleEditFormChange}
              >
                {["Open", "OBC", "SC", "ST", "EWS", "VJNT", "NT-A", "NT-B", "NT-C", "NT-D", "SBC", "SEBC"].map((c) => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Caste / Sub-caste"
                fullWidth
                name="caste"
                value={editFormData.caste || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Seat Type"
                fullWidth
                name="seatType"
                value={editFormData.seatType || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Family Annual Income (₹)"
                fullWidth
                name="annualIncome"
                value={editFormData.annualIncome || ''}
                onChange={handleEditFormChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Academic Bank of Credits (ABC ID)"
                fullWidth
                name="abcId"
                value={editFormData.abcId || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Anti-Ragging Reference Number"
                fullWidth
                name="antiRaggingRefNo"
                value={editFormData.antiRaggingRefNo || ''}
                onChange={handleEditFormChange}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setEditingStudent(null)} color="inherit" disabled={savingEdit}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveEdit}
            variant="contained"
            disabled={savingEdit}
            startIcon={savingEdit ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon />}
            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#0d47a1' } }}
          >
            {savingEdit ? 'Saving...' : 'Save Advisee Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* STUDENT PROFILE CORRECTION & CHANGE REQUESTS DIALOG */}
      <StudentChangeRequestsDialog
        open={changeRequestsOpen}
        onClose={() => setChangeRequestsOpen(false)}
        onUpdate={fetchAdvisees}
      />

      {/* STUDENT FULL PROFILE DRAWER */}
      <StudentDetailDrawer
        open={Boolean(selectedProfileStudentId)}
        studentId={selectedProfileStudentId}
        onClose={() => setSelectedProfileStudentId(null)}
      />

      {/* Snackbar Feedback Notification */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: 2, fontWeight: 500 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default MyAdvisees;
