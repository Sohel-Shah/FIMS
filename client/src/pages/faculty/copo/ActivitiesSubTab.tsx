// client/src/pages/faculty/copo/ActivitiesSubTab.tsx
// Unifies Assignment/Tutorial/Quiz/Practical/Mini Project/PBL/Case Study.
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Chip, Link
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

const ACTIVITY_TYPES = ['Assignment', 'Tutorial', 'Quiz', 'Practical', 'Mini Project', 'PBL', 'Case Study'];

interface CourseActivity {
  id: string; activityType: string; title: string; description: string | null;
  dueDate: string | null; maxMarks: number | null; attachmentUrl: string | null;
}

const ActivitiesSubTab = ({ courseId }: { courseId: string }) => {
  const [activities, setActivities] = useState<CourseActivity[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ activityType: 'Assignment', title: '', description: '', dueDate: '', maxMarks: '', attachmentUrl: '' });
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get(`/api/teaching/courses/${courseId}/activities`, { headers });
    setActivities(res.data);
  };
  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAdd = () => {
    setEditingId(null);
    setForm({ activityType: 'Assignment', title: '', description: '', dueDate: '', maxMarks: '', attachmentUrl: '' });
    setOpen(true);
  };

  const openEdit = (a: CourseActivity) => {
    setEditingId(a.id);
    setForm({
      activityType: a.activityType, title: a.title, description: a.description || '',
      dueDate: a.dueDate ? a.dueDate.split('T')[0] : '', maxMarks: a.maxMarks !== null ? String(a.maxMarks) : '',
      attachmentUrl: a.attachmentUrl || ''
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.title) { alert('Title is required.'); return; }
    try {
      if (editingId) {
        await axios.put(`/api/teaching/activities/${editingId}`, form, { headers });
      } else {
        await axios.post(`/api/teaching/courses/${courseId}/activities`, form, { headers });
      }
      setOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving activity.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this activity?')) return;
    try {
      await axios.delete(`/api/teaching/activities/${id}`, { headers });
      load();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Add Activity</Button>
      </Box>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Due Date</strong></TableCell>
              <TableCell><strong>Max Marks</strong></TableCell>
              <TableCell><strong>Attachment</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {activities.map((a) => (
              <TableRow key={a.id} hover>
                <TableCell><Chip size="small" label={a.activityType} /></TableCell>
                <TableCell>{a.title}</TableCell>
                <TableCell>{a.dueDate ? a.dueDate.split('T')[0] : '-'}</TableCell>
                <TableCell>{a.maxMarks ?? '-'}</TableCell>
                <TableCell>{a.attachmentUrl ? <Link href={a.attachmentUrl} target="_blank" rel="noopener">Link</Link> : '-'}</TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => openEdit(a)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(a.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {activities.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No activities added yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? 'Edit Activity' : 'Add Activity'}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField select label="Type" fullWidth value={form.activityType} onChange={(e) => setForm({ ...form, activityType: e.target.value })}>
            {ACTIVITY_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
          <TextField label="Title" fullWidth required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <TextField label="Description" fullWidth multiline minRows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField label="Due Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <TextField label="Max Marks" type="number" fullWidth value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} />
          <TextField label="Attachment / Reference Link" fullWidth value={form.attachmentUrl} onChange={(e) => setForm({ ...form, attachmentUrl: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ActivitiesSubTab;
