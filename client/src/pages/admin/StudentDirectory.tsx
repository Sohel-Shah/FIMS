// client/src/pages/admin/StudentDirectory.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, TextField, Typography, Container, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Tooltip,
  InputAdornment, Alert, Card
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
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import StudentAcademicsDialog from './StudentAcademicsDialog';
import ChangePasswordDialog from '../../components/ChangePasswordDialog';
import { getBranchLabel, groupStudents } from '../../utils/studentGrouping';
import { getCurrentAcademicYear } from '../../utils/academicYear';

const DEPARTMENTS = [
  "All Departments",
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

const YEARS = ["All Years", "First Year", "Second Year", "Third Year", "Final Year", "Graduated"];
const FORM_YEARS = ["First Year", "Second Year", "Third Year", "Final Year"];

const DIVISIONS = ["All Divisions", "A", "B", "C", "D", "E"];

const ADMISSION_TYPES = ["All Types", "Regular", "Lateral Entry", "Supernumerary", "Multiple Entry"];
const FORM_ADMISSION_TYPES = ["Regular", "Lateral Entry", "Supernumerary", "Multiple Entry"];

const STATUS_OPTIONS = ["All Statuses", "Active", "Graduated", "Dropped", "Migrated"];
const FORM_STATUS_OPTIONS = ["Active", "Graduated", "Dropped", "Migrated"];

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = 0; i < 8; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const getViewableAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -2; i < 8; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const getDefaultAcademicYear = getCurrentAcademicYear;

const StudentDirectory = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [advisors, setAdvisors] = useState<any[]>([]);
  const [allAdvisorsList, setAllAdvisorsList] = useState<any[]>([]);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState(getDefaultAcademicYear());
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

  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    email: '', prn: '', firstName: '', middleName: '', lastName: '',
    gender: '', contactNo: '', personalEmail: '',
    department: 'Computer Engineering', program: '', admissionYear: getAcademicYears()[0],
    currentYear: 'First Year', division: 'A', semester: '1',
    admissionType: 'Regular', status: 'Active', dateOfAdmission: '',
    facultyAdvisorId: ''
  };
  const [formData, setFormData] = useState(initialForm);

  const fetchStudents = async () => {
    try {
      const params: any = {
        query: searchTerm,
        academicYear: selectedAcademicYear
      };

      if (selectedDept !== 'All Departments') params.department = selectedDept;
      if (selectedYear !== 'All Years') params.currentYear = selectedYear;
      if (selectedDivision !== 'All Divisions') params.division = selectedDivision;
      if (selectedAdmissionType !== 'All Types') params.admissionType = selectedAdmissionType;
      if (selectedStatus !== 'All Statuses') params.status = selectedStatus;
      if (selectedAdvisor !== 'All Advisors') params.facultyAdvisorId = selectedAdvisor;

      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setStudents(res.data);
    } catch (err) {
      console.error(err);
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
  }, [token]);

  useEffect(() => {
    const timeoutId = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timeoutId);
  }, [
    searchTerm,
    selectedDept,
    selectedAcademicYear,
    selectedYear,
    selectedDivision,
    selectedAdmissionType,
    selectedStatus,
    selectedAdvisor
  ]);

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
      gender: row.gender || '', contactNo: row.contactNo || '', personalEmail: row.personalEmail || '',
      department: row.department || 'Computer Engineering', program: row.program || '',
      admissionYear: row.admissionYear || getAcademicYears()[0], currentYear: row.currentYear || 'First Year',
      division: row.division || 'A', semester: row.semester ? String(row.semester) : '1',
      admissionType: row.admissionType || 'Regular', status: row.status || 'Active',
      dateOfAdmission: row.dateOfAdmission ? row.dateOfAdmission.split('T')[0] : '',
      facultyAdvisorId: row.facultyAdvisorId || ''
    });
    setOpen(true);
  };

  const handleOpenPasswordReset = (student: any) => {
    setPasswordTargetStudent({
      id: student.id,
      userId: student.userId || student.user?.id,
      name: `${student.firstName} ${student.lastName}`,
      email: student.user?.email || student.personalEmail,
      department: student.department,
      empId: student.prn
    });
    setPasswordDialogOpen(true);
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

  const branchOptions = [...new Set(students.map((s) => getBranchLabel(s.department, s.program)))].sort();
  const filteredStudents = selectedBranch === 'All Branches'
    ? students
    : students.filter((s) => getBranchLabel(s.department, s.program) === selectedBranch);
  const groups = groupStudents(filteredStudents);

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

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Chip
            label={`${filteredStudents.length} Students Found`}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 'bold', height: 36, px: 1 }}
          />
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => { resetForm(); setOpen(true); }}
            sx={{ height: 40, textTransform: 'none', fontWeight: 600 }}
          >
            Add Student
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
        </Box>

        {/* Filter Rows */}
        <Grid container spacing={1.5} alignItems="center">
          {/* 1. Search Bar */}
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              placeholder="Search by name, PRN, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" fontSize="small" />
                  </InputAdornment>
                )
              }}
            />
          </Grid>

          {/* 2. Department */}
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Department"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              {DEPARTMENTS.map((d) => (
                <MenuItem key={d} value={d}>{d}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 3. Academic Year */}
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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
                <MenuItem key={y} value={y}>{y}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 4. Year Filter (First Year, Second Year, etc.) */}
          <Grid size={{ xs: 6, sm: 3, md: 1.75 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Year Level"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {YEARS.map((y) => (
                <MenuItem key={y} value={y}>{y}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* 5. Division Filter */}
          <Grid size={{ xs: 6, sm: 3, md: 1.75 }}>
            <TextField
              select
              size="small"
              fullWidth
              sx={{ bgcolor: 'white' }}
              label="Division"
              value={selectedDivision}
              onChange={(e) => setSelectedDivision(e.target.value)}
            >
              {DIVISIONS.map((div) => (
                <MenuItem key={div} value={div}>{div}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Row 2 Filters */}
          {/* 6. Admission Type Filter */}
          <Grid size={{ xs: 12, sm: 4, md: 3 }}>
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

          {/* 7. Status Filter */}
          <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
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

          {/* 8. Faculty Advisor Filter */}
          <Grid size={{ xs: 12, sm: 4, md: 3.5 }}>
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

          {/* 9. Branch filter if available */}
          {branchOptions.length > 1 && (
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                size="small"
                fullWidth
                sx={{ bgcolor: 'white' }}
                label="Branch"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
              >
                <MenuItem value="All Branches">All Branches</MenuItem>
                {branchOptions.map((b) => (
                  <MenuItem key={b} value={b}>{b}</MenuItem>
                ))}
              </TextField>
            </Grid>
          )}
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
              <TableCell><strong>Year & Div</strong></TableCell>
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
                  <TableCell colSpan={9} sx={{ bgcolor: 'primary.light', py: 0.75 }}>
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
                        label={`${row.currentYear}${row.division ? ' • Div ' + row.division : ''}`}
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

            {filteredStudents.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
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
            )}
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
              <TextField
                label="Program"
                fullWidth
                name="program"
                value={formData.program}
                onChange={handleChange}
                placeholder="e.g. B.Tech Computer Engineering"
              />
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
                  <MenuItem key={y} value={y}>{y}</MenuItem>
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
              <TextField
                label="Division"
                fullWidth
                name="division"
                value={formData.division}
                onChange={handleChange}
                placeholder="e.g. A, B, C"
              />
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
    </Container>
  );
};

export default StudentDirectory;
