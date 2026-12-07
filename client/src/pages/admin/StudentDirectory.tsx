// client/src/pages/admin/StudentDirectory.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, TextField, Typography, Container, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Tooltip,
  InputAdornment, Alert, Card, CircularProgress
} from '@mui/material';
import Grid from '@mui/material/Grid';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SchoolIcon from '@mui/icons-material/School';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import LockResetIcon from '@mui/icons-material/LockReset';
import PersonIcon from '@mui/icons-material/Person';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ClearIcon from '@mui/icons-material/Clear';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import RateReviewIcon from '@mui/icons-material/RateReview';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../../store/store';
import StudentAcademicsDialog from './StudentAcademicsDialog';
import StudentDetailDrawer from '../../components/StudentDetailDrawer';
import StudentAdmissionOptionsModal from '../../components/StudentAdmissionOptionsModal';
import ChangePasswordDialog from '../../components/ChangePasswordDialog';
import StudentBulkUploadModal from '../../components/StudentBulkUploadModal';
import StudentChangeRequestsDialog from '../../components/StudentChangeRequestsDialog';
import {
  getBranchLabel,
  groupStudents,
  matchAcademicLevel,
  getLevelCategory,
  getAvailableYearLevels,
  matchBranch
} from '../../utils/studentGrouping';
import { getCurrentAcademicYear, getAcademicYears, formatAcademicYearRelative } from '../../utils/academicYear';

const DEPARTMENTS = [
  "All Departments",
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control",
  "Metallurgy & Materials Science", "Manufacturing Engineering", "Applied Science",
  "Hostel Administration", "Library Services", "Estate Office", "Administration"
];

const FORM_YEARS = ["First Year", "Second Year", "Third Year", "Final Year"];

const ADMISSION_TYPES = ["All Types", "Regular", "Lateral Entry", "Transfer", "Supernumerary", "Multiple Entry", "Other"];
const FORM_ADMISSION_TYPES = ["Regular", "Lateral Entry", "Supernumerary", "Multiple Entry"];

const STATUS_OPTIONS = ["All Statuses", "Active", "Inactive", "Graduated", "Terminated", "Suspended"];
const FORM_STATUS_OPTIONS = ["Active", "Graduated", "Dropped", "Migrated"];

const formatDivisionBadge = (division?: string | null) => {
  if (!division) return '—';
  const d = division.trim();
  if (!d || d === '-' || d === '—') return '—';
  if (d.toUpperCase().startsWith('DIV')) return d.replace(/^div/i, 'Div');
  return `Div ${d}`;
};

const getViewableAcademicYears = () => getAcademicYears(12);

const getDefaultAcademicYear = getCurrentAcademicYear;

const StudentDirectory = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [advisors, setAdvisors] = useState<any[]>([]);
  const [allAdvisorsList, setAllAdvisorsList] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState(getDefaultAcademicYear());
  const [selectedAcademicLevel, setSelectedAcademicLevel] = useState('All Levels');
  const [selectedYear, setSelectedYear] = useState('All Years');
  const [selectedDivision, setSelectedDivision] = useState('All Divisions');
  const [selectedAdmissionType, setSelectedAdmissionType] = useState('All Types');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [selectedAdvisor, setSelectedAdvisor] = useState('All Advisors');
  const [selectedBranch, setSelectedBranch] = useState('All Branches');

  // Dialog States
  const [open, setOpen] = useState(false);
  const [academicsStudent, setAcademicsStudent] = useState<any>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [credentialsAlert, setCredentialsAlert] = useState<{ email: string; password: string } | null>(null);

  // Password reset modal state
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordTargetStudent, setPasswordTargetStudent] = useState<any>(null);

  // Admission Options modal state
  const [admissionOptionsOpen, setAdmissionOptionsOpen] = useState(false);

  // Bulk Upload & Change Requests modal states
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [changeRequestsOpen, setChangeRequestsOpen] = useState(false);

  // Full Profile Drawer state
  const [selectedProfileStudentId, setSelectedProfileStudentId] = useState<string | null>(null);

  const token = useSelector((state: RootState) => state.auth.token);
  const navigate = useNavigate();

  const handleNavigateToReports = () => {
    const params = new URLSearchParams();
    if (selectedDept !== 'All Departments') params.set('department', selectedDept);
    if (selectedAcademicYear) params.set('academicYear', selectedAcademicYear);
    if (selectedAcademicLevel !== 'All Levels') params.set('academicLevel', selectedAcademicLevel);
    if (selectedBranch !== 'All Branches') params.set('branch', selectedBranch);
    if (selectedYear !== 'All Years') params.set('currentYear', selectedYear);
    if (selectedDivision !== 'All Divisions') params.set('division', selectedDivision);
    if (selectedAdmissionType !== 'All Types') params.set('admissionType', selectedAdmissionType);
    if (selectedStatus !== 'All Statuses') params.set('status', selectedStatus);
    if (selectedAdvisor !== 'All Advisors') params.set('advisor', selectedAdvisor);
    if (searchTerm.trim()) params.set('query', searchTerm.trim());

    const queryString = params.toString();
    navigate(`/admin/reports/student${queryString ? `?${queryString}` : ''}`);
  };

  const initialForm = {
    email: '', prn: '', firstName: '', middleName: '', lastName: '',
    gender: '', dob: '', contactNo: '', personalEmail: '',
    department: 'Mechanical Engineering', program: '', admissionYear: getAcademicYears()[0],
    currentYear: 'First Year', division: 'Div I', semester: '1',
    admissionType: 'Regular', status: 'Active', dateOfAdmission: '',
    facultyAdvisorId: '',
    nameDevnagari: '', motherName: '', bloodGroup: '', abcId: '', antiRaggingRefNo: '',
    category: 'Open', caste: '', religion: 'Hindu', seatType: 'GOPEN', quota: 'CAP', annualIncome: '',
    nationality: 'Indian', region: 'Urban', maritalStatus: 'Unmarried',
    address: '', addressTaluka: '', addressDistrict: '', addressState: 'Maharashtra', addressPin: '',
    guardianName: '', guardianContact: '',
    entranceExamName: 'MHT-CET', entranceExamScore: '', entranceRank: '',
    birthPlaceCity: '', birthPlaceState: 'Maharashtra', motherTongue: 'Marathi', identificationMark: '',
    dateOfLeaving: ''
  };
  const [formData, setFormData] = useState(initialForm);

  const [hasFetched, setHasFetched] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params: any = {
        query: searchTerm,
        academicYear: selectedAcademicYear
      };

      if (selectedDept !== 'All Departments') params.department = selectedDept;
      if (selectedAcademicLevel !== 'All Levels') params.academicLevel = selectedAcademicLevel;
      if (selectedYear !== 'All Years') params.currentYear = selectedYear;
      if (selectedDivision !== 'All Divisions') params.division = selectedDivision;
      if (selectedAdmissionType !== 'All Types') params.admissionType = selectedAdmissionType;
      if (selectedStatus !== 'All Statuses') params.status = selectedStatus;
      if (selectedAdvisor !== 'All Advisors') params.facultyAdvisorId = selectedAdvisor;

      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setStudents(res.data || []);
      setHasFetched(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPrograms = async () => {
    try {
      const res = await axios.get('/api/programs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = res.data?.data || res.data?.programs || (Array.isArray(res.data) ? res.data : []);
      setPrograms(list);
    } catch (err) {
      console.error('Failed to load programs for dynamic divisions:', err);
    }
  };

  const fetchAdvisors = async (dept?: string) => {
    try {
      const res = await axios.get('/api/profile/search', {
        headers: { Authorization: `Bearer ${token}` },
        params: { query: '', academicYear: getAcademicYears()[0] }
      });
      setAllAdvisorsList(res.data);
      if (dept && dept !== 'All Departments') {
        setAdvisors(res.data.filter((f: any) => f.department === dept));
      } else {
        setAdvisors(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdvisors();
    fetchPrograms();
  }, [token]);

  useEffect(() => {
    if (formData.department) {
      fetchAdvisors(formData.department);
    }
  }, [formData.department, open]);

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedDept('All Departments');
    setSelectedAcademicYear(getDefaultAcademicYear());
    setSelectedAcademicLevel('All Levels');
    setSelectedYear('All Years');
    setSelectedDivision('All Divisions');
    setSelectedAdmissionType('All Types');
    setSelectedStatus('All Statuses');
    setSelectedAdvisor('All Advisors');
    setSelectedBranch('All Branches');
  };

  const hasActiveFilters =
    searchTerm !== '' ||
    selectedDept !== 'All Departments' ||
    selectedAcademicLevel !== 'All Levels' ||
    selectedYear !== 'All Years' ||
    selectedDivision !== 'All Divisions' ||
    selectedAdmissionType !== 'All Types' ||
    selectedStatus !== 'All Statuses' ||
    selectedAdvisor !== 'All Advisors' ||
    selectedBranch !== 'All Branches';

  const handleSave = async () => {
    if (!formData.email || !formData.prn || !formData.firstName || !formData.lastName) {
      alert("Email, PRN, First Name and Last Name are required.");
      return;
    }
    try {
      if (editingId) {
        await axios.put(`/api/students/${editingId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        const res = await axios.post('/api/students', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCredentialsAlert(res.data.credentials);
      }
      setOpen(false);
      resetForm();
      fetchStudents();
    } catch (err: any) {
      alert(err.response?.data?.message || "Error saving student.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this student record? This also removes their login account.")) return;
    try {
      await axios.delete(`/api/students/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchStudents();
    } catch (err) {
      alert("Delete failed");
    }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      email: row.user?.email || '',
      prn: row.prn || '', firstName: row.firstName || '', middleName: row.middleName || '', lastName: row.lastName || '',
      gender: row.gender || '', dob: row.dob ? row.dob.split('T')[0] : '', contactNo: row.contactNo || '', personalEmail: row.personalEmail || '',
      department: row.department || 'Mechanical Engineering', program: row.program || '',
      admissionYear: row.admissionYear || getAcademicYears()[0], currentYear: row.currentYear || 'First Year',
      division: row.division || 'Div I', semester: row.semester ? String(row.semester) : '1',
      admissionType: row.admissionType || 'Regular', status: row.status || 'Active',
      dateOfAdmission: row.dateOfAdmission ? row.dateOfAdmission.split('T')[0] : '',
      facultyAdvisorId: row.facultyAdvisorId || '',
      nameDevnagari: row.nameDevnagari || '',
      motherName: row.motherName || '',
      bloodGroup: row.bloodGroup || '',
      abcId: row.abcId || '',
      antiRaggingRefNo: row.antiRaggingRefNo || '',
      category: row.category || 'Open',
      caste: row.caste || '',
      religion: row.religion || 'Hindu',
      seatType: row.seatType || 'GOPEN',
      quota: row.quota || 'CAP',
      annualIncome: row.annualIncome ? String(row.annualIncome) : '',
      nationality: row.nationality || 'Indian',
      region: row.region || 'Urban',
      maritalStatus: row.maritalStatus || 'Unmarried',
      address: row.address || '',
      addressTaluka: row.addressTaluka || '',
      addressDistrict: row.addressDistrict || '',
      addressState: row.addressState || 'Maharashtra',
      addressPin: row.addressPin || '',
      guardianName: row.guardianName || '',
      guardianContact: row.guardianContact || '',
      entranceExamName: row.entranceExamName || 'MHT-CET',
      entranceExamScore: row.entranceExamScore != null ? String(row.entranceExamScore) : '',
      entranceRank: row.entranceRank != null ? String(row.entranceRank) : '',
      birthPlaceCity: row.birthPlaceCity || '',
      birthPlaceState: row.birthPlaceState || 'Maharashtra',
      motherTongue: row.motherTongue || 'Marathi',
      identificationMark: row.identificationMark || '',
      dateOfLeaving: row.dateOfLeaving ? row.dateOfLeaving.split('T')[0] : ''
    });
    setOpen(true);
  };

  const handleOpenPasswordReset = (student: any) => {
    setPasswordTargetStudent({
      id: student.id,
      studentId: student.id,
      prn: student.prn,
      userId: student.userId || student.user?.id,
      name: `${student.firstName} ${student.lastName}`,
      email: student.user?.email || student.personalEmail,
      department: student.department,
      empId: student.prn,
      role: 'STUDENT'
    });
    setPasswordDialogOpen(true);
  };

  const handleExportToExcel = () => {
    if (!filteredStudents || filteredStudents.length === 0) {
      alert('No students to export.');
      return;
    }
    const exportRows = filteredStudents.map((s) => ({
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
      "Status": s.status || "Active",
      "Faculty Advisor": s.facultyAdvisor ? `${s.facultyAdvisor.firstName} ${s.facultyAdvisor.lastName}` : "Unassigned"
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportRows);
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, `COEP_Students_${selectedDept.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const resetForm = () => {
    setFormData({
      ...initialForm,
      department: selectedDept !== 'All Departments' ? selectedDept : 'Computer Engineering'
    });
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  // 1. Department -> Academic Level: dynamically populate Academic Level options based on selected department
  const availableAcademicLevels = React.useMemo(() => {
    const levels = new Set<string>();
    programs.forEach((p) => {
      if (selectedDept === 'All Departments' || p.department?.toLowerCase() === selectedDept.toLowerCase()) {
        const cat = getLevelCategory(p.level || p.name);
        if (cat) levels.add(cat);
      }
    });
    students.forEach((s) => {
      if (selectedDept === 'All Departments' || s.department?.toLowerCase() === selectedDept.toLowerCase()) {
        const cat = getLevelCategory(s.program);
        if (cat) levels.add(cat);
      }
    });
    const ordered = ["Undergraduate (UG)", "Postgraduate (PG)", "Doctoral (PhD)", "Diploma"];
    const found = ordered.filter((lvl) => levels.has(lvl));
    return ["All Levels", ...(found.length > 0 ? found : ordered)];
  }, [programs, students, selectedDept]);

  useEffect(() => {
    if (selectedAcademicLevel !== 'All Levels' && !availableAcademicLevels.includes(selectedAcademicLevel)) {
      setSelectedAcademicLevel('All Levels');
    }
  }, [availableAcademicLevels, selectedAcademicLevel]);

  // 2. Academic Level -> Branch / Program: dynamically filter Branch options
  const branchOptions = React.useMemo(() => {
    const branches = new Set<string>();
    programs.forEach((p) => {
      const matchDept = selectedDept === 'All Departments' || p.department?.toLowerCase() === selectedDept.toLowerCase();
      const matchLevel = matchAcademicLevel(selectedAcademicLevel, p.name, p.level);
      if (matchDept && matchLevel) {
        if (p.name) branches.add(p.name);
        const label = getBranchLabel(p.department, p.name);
        if (label) branches.add(label);
      }
    });
    students.forEach((s) => {
      const matchDept = selectedDept === 'All Departments' || s.department?.toLowerCase() === selectedDept.toLowerCase();
      const matchLevel = matchAcademicLevel(selectedAcademicLevel, s.program);
      if (matchDept && matchLevel) {
        if (s.program) branches.add(s.program);
        const label = getBranchLabel(s.department, s.program);
        if (label) branches.add(label);
      }
    });
    return ["All Branches", ...Array.from(branches).sort()];
  }, [programs, students, selectedDept, selectedAcademicLevel]);

  useEffect(() => {
    if (selectedBranch !== 'All Branches' && !branchOptions.includes(selectedBranch)) {
      setSelectedBranch('All Branches');
    }
  }, [branchOptions, selectedBranch]);

  // 3. Branch / Program -> Year Level options based on program duration
  const availableYearLevels = React.useMemo(() => {
    return getAvailableYearLevels(selectedAcademicLevel, selectedBranch, programs);
  }, [selectedAcademicLevel, selectedBranch, programs]);

  useEffect(() => {
    if (selectedYear !== 'All Years' && !availableYearLevels.includes(selectedYear)) {
      setSelectedYear('All Years');
    }
  }, [availableYearLevels, selectedYear]);

  // 4. Filtered students matching current scope
  const filteredStudents = React.useMemo(() => {
    return students.filter((s) => {
      const matchLevel = matchAcademicLevel(selectedAcademicLevel, s.program);
      const matchBr = matchBranch(selectedBranch, s.department, s.program);
      return matchLevel && matchBr;
    });
  }, [students, selectedBranch, selectedAcademicLevel]);
  const groups = groupStudents(filteredStudents);

  // 5. Branch / Program / Level -> Division options
  const divisionOptions = React.useMemo(() => {
    const configuredDivs = new Set<string>();

    let relevantPrograms = programs;
    if (selectedDept !== 'All Departments') {
      relevantPrograms = relevantPrograms.filter(
        (p) => p.department?.toLowerCase() === selectedDept.toLowerCase()
      );
    }
    if (selectedAcademicLevel !== 'All Levels') {
      relevantPrograms = relevantPrograms.filter(
        (p) => matchAcademicLevel(selectedAcademicLevel, p.name, p.level)
      );
    }
    if (selectedBranch !== 'All Branches') {
      relevantPrograms = relevantPrograms.filter(
        (p) =>
          p.name === selectedBranch ||
          getBranchLabel(p.department, p.name) === selectedBranch ||
          p.code === selectedBranch ||
          p.specialization === selectedBranch
      );
    }

    relevantPrograms.forEach((p) => {
      if (Array.isArray(p.divisions) && p.divisions.length > 0) {
        p.divisions.forEach((d: string) => {
          if (d && d.trim()) {
            configuredDivs.add(formatDivisionBadge(d));
          }
        });
      }
    });

    filteredStudents.forEach((s) => {
      if (s.division && s.division.trim()) {
        configuredDivs.add(formatDivisionBadge(s.division));
      }
    });

    if (configuredDivs.size === 0) {
      if (selectedAcademicLevel === 'Postgraduate (PG)' || selectedAcademicLevel === 'Doctoral (PhD)') {
        configuredDivs.add('Div I');
      } else {
        configuredDivs.add('Div I');
        configuredDivs.add('Div II');
      }
    }

    return ["All Divisions", ...Array.from(configuredDivs)];
  }, [programs, selectedBranch, selectedDept, selectedAcademicLevel, filteredStudents]);

  useEffect(() => {
    if (selectedDivision !== 'All Divisions' && !divisionOptions.includes(selectedDivision)) {
      setSelectedDivision('All Divisions');
    }
  }, [divisionOptions, selectedDivision]);

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      {/* HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
            Student Directory
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Viewing student records and computed year levels for Academic Year: <strong>{selectedAcademicYear}</strong>
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
          <Chip
            label={`Academic Year: ${selectedAcademicYear}`}
            variant="outlined"
            sx={{
              fontWeight: 700,
              height: 36,
              px: 1,
              bgcolor: '#fff7ed',
              borderColor: '#fed7aa',
              color: '#9a3412'
            }}
          />
          <Chip
            label={`${filteredStudents.length} Students Found`}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 'bold', height: 36, px: 1 }}
          />

          <Button
            variant="outlined"
            color="secondary"
            startIcon={<RateReviewIcon />}
            onClick={() => setChangeRequestsOpen(true)}
            sx={{
              height: 40,
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 1.5
            }}
          >
            Change Requests
          </Button>

          <Button
            variant="outlined"
            color="success"
            startIcon={<FileDownloadIcon />}
            onClick={handleExportToExcel}
            sx={{
              height: 40,
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 1.5
            }}
          >
            Export to Excel
          </Button>

          <Button
            variant="contained"
            color="secondary"
            startIcon={<CloudUploadIcon />}
            onClick={() => setBulkUploadOpen(true)}
            sx={{
              height: 40,
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 1.5,
              bgcolor: '#088395',
              '&:hover': { bgcolor: '#0a4d68' }
            }}
          >
            Bulk Excel Upload
          </Button>

          <Button
            variant="outlined"
            color="primary"
            startIcon={<AssessmentIcon />}
            onClick={handleNavigateToReports}
            sx={{
              height: 40,
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 1.5,
              borderWidth: 1.5,
              '&:hover': { borderWidth: 1.5 }
            }}
          >
            View Student Reports
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setAdmissionOptionsOpen(true)}
            sx={{
              height: 40,
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 1.5,
              bgcolor: '#0a4d68',
              '&:hover': { bgcolor: '#088395' }
            }}
          >
            + Add Student
          </Button>
        </Box>
      </Box>

      {credentialsAlert && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setCredentialsAlert(null)}>
          Student account created — Login: <strong>{credentialsAlert.email}</strong> / Password: <strong>{credentialsAlert.password}</strong> (share this with the student; it won't be shown again)
        </Alert>
      )}

      {/* FILTER CONTROLS PANEL */}
      <Card elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterAltIcon color="primary" fontSize="small" />
            <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
              Filters & Search
            </Typography>
            {hasActiveFilters && (
              <Chip label="Filters Active" size="small" color="secondary" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 'bold' }} />
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {hasActiveFilters && (
              <Button
                size="small"
                startIcon={<FilterAltOffIcon />}
                onClick={handleResetFilters}
                color="inherit"
                sx={{ textTransform: 'none', fontSize: '0.8rem' }}
              >
                Reset Filters
              </Button>
            )}
            <Button
              variant="contained"
              color="primary"
              size="small"
              onClick={fetchStudents}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon />}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5, px: 2, height: 32 }}
            >
              {loading ? 'Loading...' : 'Generate List'}
            </Button>
          </Box>
        </Box>

        {/* Filter Rows: Exact Sequential Order (1..10) */}
        <Grid container spacing={1.5} alignItems="center">
          {/* 1. Search Bar */}
          <Grid size={{ xs: 12, md: 3.5 }}>
            <TextField
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              placeholder="Search by Name, PRN / MIS, Email, or Contact..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  fetchStudents();
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }}
            />
          </Grid>

          {/* 2. Academic Year */}
          <Grid size={{ xs: 6, sm: 3, md: 1.75 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Academic Year"
              value={selectedAcademicYear}
              onChange={(e) => setSelectedAcademicYear(e.target.value)}
            >
              {getViewableAcademicYears().map((y) => (
                <MenuItem key={y} value={y}>{formatAcademicYearRelative(y)}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 3. Department */}
          <Grid size={{ xs: 12, sm: 6, md: 2.25 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Department"
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setSelectedAcademicLevel('All Levels');
                setSelectedBranch('All Branches');
                setSelectedYear('All Years');
                setSelectedDivision('All Divisions');
              }}
            >
              {DEPARTMENTS.map((d) => (
                <MenuItem key={d} value={d}>{d}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 4. Academic Level */}
          <Grid size={{ xs: 6, sm: 3, md: 2.25 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Academic Level"
              value={selectedAcademicLevel}
              onChange={(e) => {
                setSelectedAcademicLevel(e.target.value);
                setSelectedBranch('All Branches');
                setSelectedYear('All Years');
                setSelectedDivision('All Divisions');
              }}
            >
              {availableAcademicLevels.map((lvl) => (
                <MenuItem key={lvl} value={lvl}>{lvl}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 5. Branch */}
          <Grid size={{ xs: 12, sm: 6, md: 2.25 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Branch"
              value={selectedBranch}
              onChange={(e) => {
                setSelectedBranch(e.target.value);
                setSelectedYear('All Years');
                setSelectedDivision('All Divisions');
              }}
            >
              {branchOptions.map((b) => (
                <MenuItem key={b} value={b}>{b}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 6. Year Level */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Year Level"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {availableYearLevels.map((y) => (
                <MenuItem key={y} value={y}>{y}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 7. Division */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Division"
              value={selectedDivision}
              onChange={(e) => setSelectedDivision(e.target.value)}
            >
              {divisionOptions.map((div) => (
                <MenuItem key={div} value={div}>{div}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 8. Admission Type */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Admission Type"
              value={selectedAdmissionType}
              onChange={(e) => setSelectedAdmissionType(e.target.value)}
            >
              {ADMISSION_TYPES.map((t) => (
                <MenuItem key={t} value={t}>{t}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 9. Status */}
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 10. Faculty Advisor */}
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Faculty Advisor"
              value={selectedAdvisor}
              onChange={(e) => setSelectedAdvisor(e.target.value)}
            >
              <MenuItem value="All Advisors">All Advisors</MenuItem>
              <MenuItem value="Unassigned">Unassigned (No Advisor)</MenuItem>
              {allAdvisorsList.map((a: any) => (
                <MenuItem key={a.id} value={a.id}>
                  {a.firstName} {a.lastName} ({a.department?.split(' ')[0] || ''})
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Card>

      {/* STUDENTS TABLE */}
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: '#f1f5f9' }}>
            <TableRow>
              <TableCell><strong>PRN / Roll</strong></TableCell>
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Department / Program</strong></TableCell>
              <TableCell><strong>Year</strong></TableCell>
              <TableCell><strong>DIV</strong></TableCell>
              <TableCell><strong>Admission</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Faculty Advisor</strong></TableCell>
              <TableCell><strong>Email / Contact</strong></TableCell>
              <TableCell align="center"><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {groups.map((group) => (
              <React.Fragment key={`${group.branch}::${group.year}`}>
                <TableRow>
                  <TableCell colSpan={10} sx={{ bgcolor: 'primary.light', py: 0.75 }}>
                    <Typography variant="subtitle2" sx={{ color: 'primary.contrastText', fontWeight: 'bold' }}>
                      {group.branch} — {group.year} ({group.students.length} students)
                    </Typography>
                  </TableCell>
                </TableRow>

                {group.students.map((row: any) => (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{row.prn}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="600">
                        {row.firstName} {row.middleName ? row.middleName + ' ' : ''}{row.lastName}
                      </Typography>
                      {row.gender && (
                        <Typography variant="caption" color="text.secondary">
                          {row.gender}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{row.department}</Typography>
                      {row.program && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          {row.program}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={row.currentYear || '-'}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{ fontSize: '0.75rem', height: 24, fontWeight: 500 }}
                      />
                      {row.semester && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Sem {row.semester}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      {row.division ? (
                        <Chip
                          label={formatDivisionBadge(row.division)}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.75rem', height: 24, fontWeight: 500, borderColor: '#94a3b8', color: '#1e293b' }}
                        />
                      ) : (
                        <Typography variant="caption" color="text.secondary">—</Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={row.admissionType}
                        size="small"
                        sx={{ fontSize: '0.75rem', height: 22 }}
                      />
                      <Typography variant="caption" display="block" color="text.secondary">
                        Batch {row.admissionYear}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={row.status}
                        size="small"
                        color={
                          row.status === 'Active'
                            ? 'success'
                            : row.status === 'Graduated'
                              ? 'info'
                              : 'default'
                        }
                        variant="outlined"
                        sx={{ fontSize: '0.75rem', height: 22, fontWeight: 600 }}
                      />
                    </TableCell>

                    <TableCell>
                      {row.facultyAdvisor ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <PersonIcon fontSize="inherit" color="action" />
                          <Typography variant="body2">
                            {row.facultyAdvisor.firstName} {row.facultyAdvisor.lastName}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="caption" color="text.secondary" fontStyle="italic">
                          Unassigned
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" display="block" noWrap>
                        {row.user?.email || '-'}
                      </Typography>
                      {row.contactNo && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          {row.contactNo}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell align="center">
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>


                        <Tooltip title="View Details (Admissions, Academics, Documents, Fees)">
                          <IconButton
                            color="info"
                            size="small"
                            onClick={() => setSelectedProfileStudentId(row.id)}
                            sx={{ color: '#088395' }}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Manage Academics (Courses, CGPA, Attendance, Fees)">
                          <IconButton
                            color="secondary"
                            size="small"
                            onClick={() => setAcademicsStudent(row)}
                          >
                            <SchoolIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Reset Student Password">
                          <IconButton
                            color="warning"
                            size="small"
                            onClick={() => handleOpenPasswordReset(row)}
                          >
                            <LockResetIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Edit Student Profile">
                          <IconButton
                            color="primary"
                            size="small"
                            onClick={() => handleEdit(row)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete Student">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => handleDelete(row.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </React.Fragment>
            ))}

            {!hasFetched ? (
              <TableRow>
                <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                  <Box sx={{ maxWidth: 460, mx: 'auto', textAlign: 'center' }}>
                    <SchoolIcon sx={{ fontSize: 48, color: 'primary.main', opacity: 0.7, mb: 1.5 }} />
                    <Typography variant="h6" fontWeight="bold" color="text.primary" gutterBottom>
                      Student Directory Ready
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                      Select filters and click 'Generate List' to view records.
                    </Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={fetchStudents}
                      disabled={loading}
                      startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
                      sx={{ textTransform: 'none', fontWeight: 600, px: 3, borderRadius: 1.5 }}
                    >
                      {loading ? 'Fetching Students...' : 'Generate List'}
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            ) : filteredStudents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} align="center" sx={{ py: 5 }}>
                  <Typography variant="body1" color="text.secondary" fontWeight="medium">
                    No students match the selected filters.
                  </Typography>
                  <Button
                    size="small"
                    onClick={handleResetFilters}
                    sx={{ mt: 1, textTransform: 'none' }}
                  >
                    Clear All Filters
                  </Button>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ADD / EDIT STUDENT DIALOG */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>
          {editingId ? "Edit Student Details" : "Add New Student"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Email Address (Login Username)"
                fullWidth
                required
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!!editingId}
                helperText={!editingId ? "A secure password will be auto-generated for this email." : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="PRN / Roll Number"
                fullWidth
                required
                name="prn"
                value={formData.prn}
                onChange={handleChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="First Name"
                fullWidth
                required
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Middle Name"
                fullWidth
                name="middleName"
                value={formData.middleName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Last Name"
                fullWidth
                required
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Gender"
                fullWidth
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Contact Number"
                fullWidth
                name="contactNo"
                value={formData.contactNo}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Personal Email"
                fullWidth
                name="personalEmail"
                value={formData.personalEmail}
                onChange={handleChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Department"
                fullWidth
                required
                name="department"
                value={formData.department}
                onChange={handleChange}
              >
                {DEPARTMENTS.filter(d => d !== 'All Departments').map(d => (
                  <MenuItem key={d} value={d}>{d}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              {programs.filter(p => p.department === formData.department).length > 0 ? (
                <TextField
                  select
                  label="Academic Program / Sub-Branch"
                  fullWidth
                  name="program"
                  value={formData.program}
                  onChange={handleChange}
                >
                  <MenuItem value="">Select Program</MenuItem>
                  {programs.filter(p => p.department === formData.department).map(p => (
                    <MenuItem key={p.id} value={p.name}>
                      {p.name}
                    </MenuItem>
                  ))}
                  {formData.program && !programs.some(p => p.name === formData.program && p.department === formData.department) && (
                    <MenuItem value={formData.program}>{formData.program}</MenuItem>
                  )}
                </TextField>
              ) : (
                <TextField
                  label="Program"
                  fullWidth
                  name="program"
                  value={formData.program}
                  onChange={handleChange}
                  placeholder="e.g. BTech Computer Engineering"
                />
              )}
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Admission Year (Batch)"
                fullWidth
                required
                name="admissionYear"
                value={formData.admissionYear}
                onChange={handleChange}
              >
                {getAcademicYears().map(y => (
                  <MenuItem key={y} value={y}>{formatAcademicYearRelative(y)}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                select
                label="Current Year"
                fullWidth
                required
                name="currentYear"
                value={formData.currentYear}
                onChange={handleChange}
              >
                {FORM_YEARS.map(y => (
                  <MenuItem key={y} value={y}>{y}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              {(() => {
                const prog = programs.find(p => p.name === formData.program || p.code === formData.program);
                const configuredDivs = prog?.divisions && prog.divisions.length > 0 ? prog.divisions.map(formatDivisionBadge) : [];
                if (configuredDivs.length > 0) {
                  return (
                    <TextField
                      select
                      label="Division"
                      fullWidth
                      name="division"
                      value={formData.division ? formatDivisionBadge(formData.division) : configuredDivs[0]}
                      onChange={handleChange}
                    >
                      {configuredDivs.map((div: string) => (
                        <MenuItem key={div} value={div}>{div}</MenuItem>
                      ))}
                    </TextField>
                  );
                }
                return (
                  <TextField
                    label="Division"
                    fullWidth
                    name="division"
                    value={formData.division}
                    onChange={handleChange}
                    placeholder="e.g. Div I, Div II"
                  />
                );
              })()}
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Semester"
                type="number"
                fullWidth
                name="semester"
                value={formData.semester}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                select
                label="Admission Type"
                fullWidth
                name="admissionType"
                value={formData.admissionType}
                onChange={handleChange}
              >
                {FORM_ADMISSION_TYPES.map(t => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Status"
                fullWidth
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                {FORM_STATUS_OPTIONS.map(s => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Date of Admission"
                type="date"
                fullWidth
                name="dateOfAdmission"
                value={formData.dateOfAdmission}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Faculty Advisor"
                fullWidth
                name="facultyAdvisorId"
                value={formData.facultyAdvisorId}
                onChange={handleChange}
              >
                <MenuItem value="">None (Unassigned)</MenuItem>
                {advisors.map((a: any) => (
                  <MenuItem key={a.id} value={a.id}>
                    {a.firstName} {a.lastName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Official Admission & Demographic Details */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mt: 1, borderTop: '1px solid #e2e8f0', pt: 1.5 }}>
                Official Admission, Identity & Demographic Details
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Full Name in Devnagari (Marathi)"
                fullWidth
                name="nameDevnagari"
                value={formData.nameDevnagari}
                onChange={handleChange}
                placeholder="उदा. राहुल प्रकाश पाटील"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Mother's Name"
                fullWidth
                name="motherName"
                value={formData.motherName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Date of Birth"
                type="date"
                fullWidth
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                select
                label="Blood Group"
                fullWidth
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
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
                value={formData.motherTongue}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Birthplace City"
                fullWidth
                name="birthPlaceCity"
                value={formData.birthPlaceCity}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Birthplace State"
                fullWidth
                name="birthPlaceState"
                value={formData.birthPlaceState}
                onChange={handleChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                select
                label="Category"
                fullWidth
                name="category"
                value={formData.category}
                onChange={handleChange}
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
                value={formData.caste}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Religion"
                fullWidth
                name="religion"
                value={formData.religion}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="Seat Type"
                fullWidth
                name="seatType"
                value={formData.seatType}
                onChange={handleChange}
                placeholder="e.g. GOPEN, GOBC, TFWS"
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Quota"
                fullWidth
                name="quota"
                value={formData.quota}
                onChange={handleChange}
                placeholder="CAP, Management, Supernumerary"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Annual Family Income (₹)"
                fullWidth
                name="annualIncome"
                value={formData.annualIncome}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Identification Mark"
                fullWidth
                name="identificationMark"
                value={formData.identificationMark}
                onChange={handleChange}
              />
            </Grid>

            {/* Address & Guardian Contact */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mt: 1, borderTop: '1px solid #e2e8f0', pt: 1.5 }}>
                Permanent Address & Guardian Information
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Permanent Address"
                fullWidth
                name="address"
                value={formData.address}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <TextField
                label="Taluka"
                fullWidth
                name="addressTaluka"
                value={formData.addressTaluka}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <TextField
                label="District"
                fullWidth
                name="addressDistrict"
                value={formData.addressDistrict}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }}>
              <TextField
                label="PIN Code"
                fullWidth
                name="addressPin"
                value={formData.addressPin}
                onChange={handleChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Guardian / Parent Name"
                fullWidth
                name="guardianName"
                value={formData.guardianName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Guardian / Parent Contact"
                fullWidth
                name="guardianContact"
                value={formData.guardianContact}
                onChange={handleChange}
              />
            </Grid>

            {/* Entrance Exam & Regulatory Identifiers */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mt: 1, borderTop: '1px solid #e2e8f0', pt: 1.5 }}>
                Entrance Exam & Regulatory Identifiers
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Entrance Exam Name"
                fullWidth
                name="entranceExamName"
                value={formData.entranceExamName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Entrance Exam Score"
                fullWidth
                name="entranceExamScore"
                value={formData.entranceExamScore}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="State / All India Rank"
                fullWidth
                name="entranceRank"
                value={formData.entranceRank}
                onChange={handleChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Academic Bank of Credits (ABC ID)"
                fullWidth
                name="abcId"
                value={formData.abcId}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Anti-Ragging Reference Number"
                fullWidth
                name="antiRaggingRefNo"
                value={formData.antiRaggingRefNo}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained" color="primary">
            {editingId ? "Save Changes" : "Create Student Account"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ACADEMICS DIALOG */}
      <StudentAcademicsDialog
        open={!!academicsStudent}
        onClose={() => setAcademicsStudent(null)}
        student={academicsStudent}
      />

      {/* PASSWORD RESET DIALOG */}
      <ChangePasswordDialog
        open={passwordDialogOpen}
        onClose={() => {
          setPasswordDialogOpen(false);
          setPasswordTargetStudent(null);
        }}
        targetUser={passwordTargetStudent}
        onSuccess={() => {
          fetchStudents();
        }}
      />

      {/* ADMISSION INTAKE & ADD STUDENT OPTIONS MODAL */}
      <StudentAdmissionOptionsModal
        open={admissionOptionsOpen}
        onClose={() => setAdmissionOptionsOpen(false)}
        onQuickAdd={() => {
          resetForm();
          setOpen(true);
        }}
      />

      {/* STUDENT FULL PROFILE DRAWER */}
      <StudentDetailDrawer
        open={Boolean(selectedProfileStudentId)}
        studentId={selectedProfileStudentId}
        onClose={() => setSelectedProfileStudentId(null)}
      />

      {/* BULK EXCEL UPLOAD MODAL */}
      <StudentBulkUploadModal
        open={bulkUploadOpen}
        onClose={() => setBulkUploadOpen(false)}
        onSuccess={fetchStudents}
      />

      {/* STUDENT PROFILE CORRECTION & CHANGE REQUESTS DIALOG */}
      <StudentChangeRequestsDialog
        open={changeRequestsOpen}
        onClose={() => setChangeRequestsOpen(false)}
        onUpdate={fetchStudents}
      />


    </Container>
  );
};

export default StudentDirectory;
