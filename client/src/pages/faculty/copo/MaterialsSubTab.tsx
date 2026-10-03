// client/src/pages/faculty/copo/MaterialsSubTab.tsx
// Video/NPTEL/Virtual Lab/MOOC/Document link repository.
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

const MATERIAL_TYPES = ['Video', 'NPTEL', 'Virtual Lab', 'MOOC', 'Document', 'Other'];

interface CourseMaterial { id: string; materialType: string; title: string; url: string; description: string | null; }

const MaterialsSubTab = ({ courseId }: { courseId: string }) => {
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ materialType: 'Video', title: '', url: '', description: '' });
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get(`/api/teaching/courses/${courseId}/materials`, { headers });
    setMaterials(res.data);
  };
  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAdd = () => {
    setEditingId(null);
    setForm({ materialType: 'Video', title: '', url: '', description: '' });
    setOpen(true);
  };

  const openEdit = (m: CourseMaterial) => {
    setEditingId(m.id);
    setForm({ materialType: m.materialType, title: m.title, url: m.url, description: m.description || '' });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.url) { alert('Title and URL are required.'); return; }
    try {
      if (editingId) {
        await axios.put(`/api/teaching/materials/${editingId}`, form, { headers });
      } else {
        await axios.post(`/api/teaching/courses/${courseId}/materials`, form, { headers });
      }
      setOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving material.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this material link?')) return;
    try {
      await axios.delete(`/api/teaching/materials/${id}`, { headers });
      load();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Add Material</Button>
      </Box>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Link</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {materials.map((m) => (
              <TableRow key={m.id} hover>
                <TableCell><Chip size="small" label={m.materialType} /></TableCell>
                <TableCell>{m.title}</TableCell>
                <TableCell><Link href={m.url} target="_blank" rel="noopener">Open</Link></TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => openEdit(m)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(m.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {materials.length === 0 && (
              <TableRow><TableCell colSpan={4} align="center" sx={{ py: 3 }}>No course material added yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? 'Edit Material' : 'Add Material'}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField select label="Type" fullWidth value={form.materialType} onChange={(e) => setForm({ ...form, materialType: e.target.value })}>
            {MATERIAL_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
          <TextField label="Title" fullWidth required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <TextField label="URL" fullWidth required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          <TextField label="Description" fullWidth multiline minRows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MaterialsSubTab;
