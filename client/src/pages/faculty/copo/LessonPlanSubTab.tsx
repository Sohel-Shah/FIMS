// client/src/pages/faculty/copo/LessonPlanSubTab.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

interface CourseOutcome { id: string; coNumber: string; }
interface LessonPlanEntry {
  id: string; unitTopic: string; courseOutcomeId: string | null;
  plannedDate: string; actualDate: string | null; remarks: string | null;
}

const toDateInput = (v: string | null) => (v ? v.split('T')[0] : '');

const LessonPlanSubTab = ({ courseId, outcomes }: { courseId: string; outcomes: CourseOutcome[] }) => {
  const [entries, setEntries] = useState<LessonPlanEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ unitTopic: '', courseOutcomeId: '', plannedDate: '', actualDate: '', remarks: '' });
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get(`/api/teaching/courses/${courseId}/lesson-plan`, { headers });
    setEntries(res.data);
  };
  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAdd = () => {
    setEditingId(null);
    setForm({ unitTopic: '', courseOutcomeId: '', plannedDate: '', actualDate: '', remarks: '' });
    setOpen(true);
  };

  const openEdit = (e: LessonPlanEntry) => {
    setEditingId(e.id);
    setForm({
      unitTopic: e.unitTopic, courseOutcomeId: e.courseOutcomeId || '',
      plannedDate: toDateInput(e.plannedDate), actualDate: toDateInput(e.actualDate), remarks: e.remarks || ''
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.unitTopic || !form.plannedDate) { alert('Unit/Topic and Planned Date are required.'); return; }
    try {
      if (editingId) {
        await axios.put(`/api/teaching/lesson-plan/${editingId}`, form, { headers });
      } else {
        await axios.post(`/api/teaching/courses/${courseId}/lesson-plan`, form, { headers });
      }
      setOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving lesson plan entry.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this lesson plan entry?')) return;
    try {
      await axios.delete(`/api/teaching/lesson-plan/${id}`, { headers });
      load();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  const coNumber = (id: string | null) => outcomes.find((o) => o.id === id)?.coNumber || '-';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Add Entry</Button>
      </Box>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Unit / Topic</strong></TableCell>
              <TableCell><strong>CO</strong></TableCell>
              <TableCell><strong>Planned Date</strong></TableCell>
              <TableCell><strong>Actual Date</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {entries.map((e) => (
              <TableRow key={e.id} hover>
                <TableCell>{e.unitTopic}</TableCell>
                <TableCell>{coNumber(e.courseOutcomeId)}</TableCell>
                <TableCell>{toDateInput(e.plannedDate)}</TableCell>
                <TableCell>{toDateInput(e.actualDate) || '-'}</TableCell>
                <TableCell>
                  <Chip size="small" label={e.actualDate ? 'Delivered' : 'Pending'} color={e.actualDate ? 'success' : 'default'} variant="outlined" />
                </TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => openEdit(e)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(e.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {entries.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No lesson plan entries yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? 'Edit Lesson Plan Entry' : 'Add Lesson Plan Entry'}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Unit / Topic" fullWidth required value={form.unitTopic} onChange={(e) => setForm({ ...form, unitTopic: e.target.value })} />
          <TextField select label="Course Outcome" fullWidth value={form.courseOutcomeId} onChange={(e) => setForm({ ...form, courseOutcomeId: e.target.value })}>
            <MenuItem value="">Not linked</MenuItem>
            {outcomes.map((o) => <MenuItem key={o.id} value={o.id}>{o.coNumber}</MenuItem>)}
          </TextField>
          <TextField label="Planned Date" type="date" fullWidth required InputLabelProps={{ shrink: true }} value={form.plannedDate} onChange={(e) => setForm({ ...form, plannedDate: e.target.value })} />
          <TextField label="Actual Date (delivered)" type="date" fullWidth InputLabelProps={{ shrink: true }} value={form.actualDate} onChange={(e) => setForm({ ...form, actualDate: e.target.value })} />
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

export default LessonPlanSubTab;
