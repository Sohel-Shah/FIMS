// client/src/pages/admin/FeeStructure.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions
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

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -1; i < 6; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};
const getDefaultAcademicYear = getCurrentAcademicYear;

interface FeeRow {
  id: string; department: string; academicYear: string; program: string | null; semester: number;
  tuitionFee: number; examFee: number; developmentFee: number; otherFee: number;
}

const initialForm = { program: '', semester: '3', tuitionFee: '', examFee: '', developmentFee: '', otherFee: '' };

const FeeStructure = () => {
  const [department, setDepartment] = useState('Mechanical Engineering');
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [rows, setRows] = useState<FeeRow[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get('/api/fees/structure', { headers, params: { department, academicYear } });
    setRows(res.data);
  };
  useEffect(() => { load(); }, [department, academicYear]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async () => {
    if (!form.semester) { alert('Semester is required.'); return; }
    try {
      await axios.post('/api/fees/structure', { department, academicYear, ...form }, { headers });
      setOpen(false);
      setForm(initialForm);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving fee structure row.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this fee structure row?')) return;
    await axios.delete(`/api/fees/structure/${id}`, { headers });
    load();
  };

  const total = (r: FeeRow) => r.tuitionFee + r.examFee + r.developmentFee + r.otherFee;

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Fee Structure</Typography>
          <Typography variant="body2" color="text.secondary">Per-semester tuition, exam, development and other fee components.</Typography>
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

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Program</strong></TableCell>
              <TableCell><strong>Semester</strong></TableCell>
              <TableCell><strong>Tuition</strong></TableCell>
              <TableCell><strong>Exam</strong></TableCell>
              <TableCell><strong>Development</strong></TableCell>
              <TableCell><strong>Other</strong></TableCell>
              <TableCell><strong>Total</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.program || 'All Programs'}</TableCell>
                <TableCell>{r.semester}</TableCell>
                <TableCell>{r.tuitionFee}</TableCell>
                <TableCell>{r.examFee}</TableCell>
                <TableCell>{r.developmentFee}</TableCell>
                <TableCell>{r.otherFee}</TableCell>
                <TableCell><strong>{total(r)}</strong></TableCell>
                <TableCell><IconButton size="small" color="error" onClick={() => handleDelete(r.id)}><DeleteIcon fontSize="small" /></IconButton></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <TableRow><TableCell colSpan={8} align="center" sx={{ py: 3 }}>No fee structure rows for this selection.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Add Fee Structure Row</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Program (optional, blank = all programs)" fullWidth value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} />
          <TextField label="Semester" type="number" fullWidth required value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
          <TextField label="Tuition Fee" type="number" fullWidth value={form.tuitionFee} onChange={(e) => setForm({ ...form, tuitionFee: e.target.value })} />
          <TextField label="Exam Fee" type="number" fullWidth value={form.examFee} onChange={(e) => setForm({ ...form, examFee: e.target.value })} />
          <TextField label="Development Fee" type="number" fullWidth value={form.developmentFee} onChange={(e) => setForm({ ...form, developmentFee: e.target.value })} />
          <TextField label="Other Fee" type="number" fullWidth value={form.otherFee} onChange={(e) => setForm({ ...form, otherFee: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default FeeStructure;
