// client/src/pages/admin/AdmissionApplications.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, MenuItem, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions, Grid, InputAdornment
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear } from '../../utils/academicYear';

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];
const QUOTAS = ["CAP", "Institute Level", "NRI", "Management"];
const CATEGORIES = ["Open", "OBC", "SC", "ST", "EWS", "TFWS", "PWD"];
const ADMISSION_TYPES = ["Regular", "Lateral Entry", "Supernumerary", "Multiple Entry"];
const STATUSES = ["Submitted", "Verified", "MeritListed", "SeatAllocated", "Confirmed", "Cancelled", "Migrated"];

const STATUS_COLORS: Record<string, 'default' | 'info' | 'secondary' | 'warning' | 'success' | 'error'> = {
  Submitted: 'default', Verified: 'info', MeritListed: 'secondary', SeatAllocated: 'warning',
  Confirmed: 'success', Cancelled: 'error', Migrated: 'default'
};

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -1; i < 6; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};
const getDefaultAcademicYear = getCurrentAcademicYear;

const initialForm = {
  firstName: '', middleName: '', lastName: '', gender: '', dob: '',
  contactNo: '', personalEmail: '', address: '', guardianName: '', guardianContact: '',
  department: 'Mechanical Engineering', program: '', admissionYear: getDefaultAcademicYear(),
  admissionType: 'Regular', quota: 'CAP', category: '', income: '',
  previousInstitute: '', previousPercentage: '', entranceExamName: '', entranceExamScore: ''
};

const AdmissionApplications = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [department, setDepartment] = useState('Mechanical Engineering');
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [status, setStatus] = useState('');
  const [quota, setQuota] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const token = useSelector((state: RootState) => state.auth.token);
  const navigate = useNavigate();
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const params: any = { department, academicYear };
    if (status) params.status = status;
    if (quota) params.quota = quota;
    const res = await axios.get('/api/admissions/applications', { headers, params });
    setApplications(res.data);
  };
  useEffect(() => { load(); }, [department, academicYear, status, quota]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e: any) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async () => {
    if (!form.firstName || !form.lastName || !form.department || !form.admissionYear || !form.quota) {
      alert('First name, last name, department, admission year and quota are required.');
      return;
    }
    try {
      const res = await axios.post('/api/admissions/applications', form, { headers });
      setOpen(false);
      setForm(initialForm);
      load();
      navigate(`/admin/admissions/${res.data.id}`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error creating application.');
    }
  };

  const filtered = applications.filter((a) =>
    !search || `${a.firstName} ${a.lastName} ${a.applicationNo}`.toLowerCase().includes(search.toLowerCase())
  );
  const statusCounts = applications.reduce((acc: Record<string, number>, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Admissions</Typography>
          <Typography variant="body2" color="text.secondary">Applicant intake, verification, merit, seat allocation, and confirmation.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Add Application</Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small" sx={{ flexGrow: 1, minWidth: 200, bgcolor: 'white' }} placeholder="Search by name or application no."
          value={search} onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }}
        />
        <TextField select size="small" label="Department" sx={{ width: 220, bgcolor: 'white' }} value={department} onChange={(e) => setDepartment(e.target.value)}>
          {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Academic Year" sx={{ width: 160, bgcolor: 'white' }} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
          {getAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Status" sx={{ width: 160, bgcolor: 'white' }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <MenuItem value="">All Statuses</MenuItem>
          {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Quota" sx={{ width: 160, bgcolor: 'white' }} value={quota} onChange={(e) => setQuota(e.target.value)}>
          <MenuItem value="">All Quotas</MenuItem>
          {QUOTAS.map((q) => <MenuItem key={q} value={q}>{q}</MenuItem>)}
        </TextField>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        {STATUSES.map((s) => statusCounts[s] ? (
          <Chip key={s} label={`${s}: ${statusCounts[s]}`} color={STATUS_COLORS[s]} size="small" variant="outlined" />
        ) : null)}
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Application No.</strong></TableCell>
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Quota</strong></TableCell>
              <TableCell><strong>Category</strong></TableCell>
              <TableCell><strong>Merit Rank</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((a) => (
              <TableRow key={a.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/admissions/${a.id}`)}>
                <TableCell>{a.applicationNo}</TableCell>
                <TableCell>{a.firstName} {a.lastName}</TableCell>
                <TableCell>{a.quota}</TableCell>
                <TableCell>{a.category || '-'}</TableCell>
                <TableCell>{a.meritRank ?? '-'}</TableCell>
                <TableCell><Chip size="small" label={a.status} color={STATUS_COLORS[a.status]} /></TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No applications found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Add Application</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 4 }}><TextField label="First Name" fullWidth required name="firstName" value={form.firstName} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Middle Name" fullWidth name="middleName" value={form.middleName} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Last Name" fullWidth required name="lastName" value={form.lastName} onChange={handleChange} /></Grid>

            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Gender" fullWidth name="gender" value={form.gender} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Date of Birth" type="date" fullWidth name="dob" InputLabelProps={{ shrink: true }} value={form.dob} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Contact No." fullWidth name="contactNo" value={form.contactNo} onChange={handleChange} /></Grid>

            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Personal Email (will become login email)" fullWidth name="personalEmail" value={form.personalEmail} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Address" fullWidth name="address" value={form.address} onChange={handleChange} /></Grid>

            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Guardian Name" fullWidth name="guardianName" value={form.guardianName} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Guardian Contact" fullWidth name="guardianContact" value={form.guardianContact} onChange={handleChange} /></Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Department" fullWidth name="department" value={form.department} onChange={handleChange}>
                {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Program" fullWidth name="program" placeholder="e.g. BE Mechanical Engineering" value={form.program} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Admission Year (Batch)" fullWidth name="admissionYear" value={form.admissionYear} onChange={handleChange}>
                {getAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Admission Type" fullWidth name="admissionType" value={form.admissionType} onChange={handleChange}>
                {ADMISSION_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Quota" fullWidth required name="quota" value={form.quota} onChange={handleChange}>
                {QUOTAS.map((q) => <MenuItem key={q} value={q}>{q}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Category" fullWidth name="category" value={form.category} onChange={handleChange}>
                <MenuItem value="">Not specified</MenuItem>
                {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Annual Family Income" type="number" fullWidth name="income" value={form.income} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Previous Institute" fullWidth name="previousInstitute" value={form.previousInstitute} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField label="Previous %" type="number" fullWidth name="previousPercentage" value={form.previousPercentage} onChange={handleChange} /></Grid>

            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Entrance Exam Name" fullWidth name="entranceExamName" placeholder="e.g. MHT-CET" value={form.entranceExamName} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Entrance Exam Score / Percentile" type="number" fullWidth name="entranceExamScore" value={form.entranceExamScore} onChange={handleChange} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Create Application</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdmissionApplications;
