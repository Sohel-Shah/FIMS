// client/src/pages/faculty/copo/OutcomesTab.tsx
import { useState } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

const BLOOM_LEVELS = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];

interface CourseOutcome {
  id: string;
  coNumber: string;
  description: string;
  bloomLevel: string | null;
}

const OutcomesTab = ({ courseId, outcomes, onChange }: { courseId: string; outcomes: CourseOutcome[]; onChange: () => void }) => {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ coNumber: '', description: '', bloomLevel: '' });
  const token = useSelector((state: RootState) => state.auth.token);

  const openAdd = () => {
    setEditingId(null);
    setForm({ coNumber: `CO${outcomes.length + 1}`, description: '', bloomLevel: '' });
    setOpen(true);
  };

  const openEdit = (co: CourseOutcome) => {
    setEditingId(co.id);
    setForm({ coNumber: co.coNumber, description: co.description, bloomLevel: co.bloomLevel || '' });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.coNumber || !form.description) { alert('CO number and description are required.'); return; }
    try {
      if (editingId) {
        await axios.put(`/api/copo/outcomes/${editingId}`, form, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post(`/api/copo/courses/${courseId}/outcomes`, form, { headers: { Authorization: `Bearer ${token}` } });
      }
      setOpen(false);
      onChange();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving course outcome.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course outcome? This also removes its CO-PO mapping and question tags.')) return;
    try {
      await axios.delete(`/api/copo/outcomes/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      onChange();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Add Course Outcome</Button>
      </Box>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>CO</strong></TableCell>
              <TableCell><strong>Description</strong></TableCell>
              <TableCell><strong>Bloom Level</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {outcomes.map((co) => (
              <TableRow key={co.id} hover>
                <TableCell>{co.coNumber}</TableCell>
                <TableCell>{co.description}</TableCell>
                <TableCell>{co.bloomLevel || '-'}</TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => openEdit(co)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(co.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {outcomes.length === 0 && (
              <TableRow><TableCell colSpan={4} align="center" sx={{ py: 3 }}>No course outcomes defined yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? 'Edit Course Outcome' : 'Add Course Outcome'}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="CO Number" fullWidth required value={form.coNumber} onChange={(e) => setForm({ ...form, coNumber: e.target.value })} />
          <TextField label="Description" fullWidth required multiline minRows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField select label="Bloom Level" fullWidth value={form.bloomLevel} onChange={(e) => setForm({ ...form, bloomLevel: e.target.value })}>
            <MenuItem value="">Not specified</MenuItem>
            {BLOOM_LEVELS.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OutcomesTab;
