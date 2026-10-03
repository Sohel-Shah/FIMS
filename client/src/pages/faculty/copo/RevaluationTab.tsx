// client/src/pages/faculty/copo/RevaluationTab.tsx
// Faculty-side view of revaluation requests raised by students for this course.
import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Button
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

const STATUS_OPTIONS = ['Pending', 'Approved', 'Rejected', 'Completed'];
const STATUS_COLORS: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
  Pending: 'warning', Approved: 'success', Rejected: 'error', Completed: 'default'
};

interface RevaluationRequest {
  id: string; academicYear: string; semester: number; reason: string; status: string;
  requestedAt: string; revisedMarks: number | null; remarks: string | null;
  student: { firstName: string; lastName: string; prn: string };
}

const RevaluationTab = ({ courseId }: { courseId: string }) => {
  const [requests, setRequests] = useState<RevaluationRequest[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<RevaluationRequest | null>(null);
  const [form, setForm] = useState({ status: 'Pending', revisedMarks: '', remarks: '' });
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get(`/api/exams/courses/${courseId}/revaluation`, { headers });
    setRequests(res.data);
  };
  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const openResolve = (r: RevaluationRequest) => {
    setSelected(r);
    setForm({ status: r.status, revisedMarks: r.revisedMarks !== null ? String(r.revisedMarks) : '', remarks: r.remarks || '' });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!selected) return;
    try {
      await axios.put(`/api/exams/revaluation/${selected.id}`, form, { headers });
      setOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error updating revaluation request.');
    }
  };

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Revaluation requests students have raised for this course.
      </Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Student</strong></TableCell>
              <TableCell><strong>PRN</strong></TableCell>
              <TableCell><strong>Reason</strong></TableCell>
              <TableCell><strong>Requested</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Revised Marks</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.student.firstName} {r.student.lastName}</TableCell>
                <TableCell>{r.student.prn}</TableCell>
                <TableCell>{r.reason}</TableCell>
                <TableCell>{new Date(r.requestedAt).toLocaleDateString()}</TableCell>
                <TableCell><Chip size="small" label={r.status} color={STATUS_COLORS[r.status]} /></TableCell>
                <TableCell>{r.revisedMarks ?? '-'}</TableCell>
                <TableCell><Button size="small" onClick={() => openResolve(r)}>Resolve</Button></TableCell>
              </TableRow>
            ))}
            {requests.length === 0 && (
              <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No revaluation requests for this course.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Resolve Revaluation Request</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField select label="Status" fullWidth value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {STATUS_OPTIONS.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField label="Revised Marks (if applicable)" type="number" fullWidth value={form.revisedMarks} onChange={(e) => setForm({ ...form, revisedMarks: e.target.value })} />
          <TextField label="Remarks" fullWidth multiline minRows={2} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RevaluationTab;
