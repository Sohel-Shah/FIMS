// client/src/pages/admin/SeatMatrix.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear } from '../../utils/academicYear';

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];
const QUOTAS = ["CAP", "Institute Level", "NRI", "Management"];
const CATEGORIES = ["Open", "OBC", "SC", "ST", "EWS", "TFWS", "PWD"];

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -1; i < 6; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};
const getDefaultAcademicYear = getCurrentAcademicYear;

interface SeatRow { id: string; department: string; academicYear: string; program: string | null; category: string; quota: string; totalSeats: number; filled: number; vacant: number; }

const SeatMatrix = () => {
  const [department, setDepartment] = useState('Mechanical Engineering');
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [rows, setRows] = useState<SeatRow[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ program: '', category: 'Open', quota: 'CAP', totalSeats: '' });
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get('/api/admissions/seat-matrix', { headers, params: { department, academicYear } });
    setRows(res.data);
  };
  useEffect(() => { load(); }, [department, academicYear]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async () => {
    if (!form.totalSeats) { alert('Total seats is required.'); return; }
    try {
      await axios.post('/api/admissions/seat-matrix', { department, academicYear, ...form }, { headers });
      setOpen(false);
      setForm({ program: '', category: 'Open', quota: 'CAP', totalSeats: '' });
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving seat matrix row.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this seat matrix row?')) return;
    await axios.delete(`/api/admissions/seat-matrix/${id}`, { headers });
    load();
  };

  const totals = rows.reduce((acc, r) => ({ total: acc.total + r.totalSeats, filled: acc.filled + r.filled, vacant: acc.vacant + r.vacant }), { total: 0, filled: 0, vacant: 0 });

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Seat Matrix</Typography>
          <Typography variant="body2" color="text.secondary">Category and quota-wise seat allocation and vacancy tracking.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Add Row</Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField select size="small" label="Department" sx={{ width: 240, bgcolor: 'white' }} value={department} onChange={(e) => setDepartment(e.target.value)}>
          {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Academic Year" sx={{ width: 160, bgcolor: 'white' }} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
          {getAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Chip label={`Total: ${totals.total}`} variant="outlined" />
        <Chip label={`Filled: ${totals.filled}`} color="success" variant="outlined" />
        <Chip label={`Vacant: ${totals.vacant}`} color={totals.vacant > 0 ? 'warning' : 'default'} variant="outlined" />
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Program</strong></TableCell>
              <TableCell><strong>Category</strong></TableCell>
              <TableCell><strong>Quota</strong></TableCell>
              <TableCell><strong>Total Seats</strong></TableCell>
              <TableCell><strong>Filled</strong></TableCell>
              <TableCell><strong>Vacant</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.program || 'All Programs'}</TableCell>
                <TableCell>{r.category}</TableCell>
                <TableCell>{r.quota}</TableCell>
                <TableCell>{r.totalSeats}</TableCell>
                <TableCell>{r.filled}</TableCell>
                <TableCell>
                  <Chip size="small" label={r.vacant} color={r.vacant > 0 ? 'success' : 'default'} variant="outlined" />
                </TableCell>
                <TableCell><IconButton size="small" color="error" onClick={() => handleDelete(r.id)}><DeleteIcon fontSize="small" /></IconButton></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No seat matrix rows for this selection.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Add Seat Matrix Row</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Program (optional, blank = all programs)" fullWidth value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} />
          <TextField select label="Category" fullWidth value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <TextField select label="Quota" fullWidth value={form.quota} onChange={(e) => setForm({ ...form, quota: e.target.value })}>
            {QUOTAS.map((q) => <MenuItem key={q} value={q}>{q}</MenuItem>)}
          </TextField>
          <TextField label="Total Seats" type="number" fullWidth required value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default SeatMatrix;
