// client/src/pages/profile/sections/Patents.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Typography, Divider, Tooltip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

import { useProfile } from '../ProfileContext';

const STATUS_OPTIONS = ["Filed", "Published", "Granted"];

const Patents = () => {
  const { facultyId, getApiUrl } = useProfile();
  const [patents, setPatents] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    title: '',
    applicationNo: '',
    status: 'Filed',
    inventors: '',
    assignee: '',
    fileDate: '',
    publishedDate: '',
    country: 'India' // Default
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      const url = getApiUrl('/api/patents');
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPatents(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.title || !formData.fileDate) {
      alert("Title and Filing Date are required.");
      return;
    }

    try {
      const payload = { ...formData, facultyId };
      if (editingId) {
        await axios.put(`/api/patents/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/patents', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error saving patent.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this patent?")) return;
    try {
      await axios.delete(`/api/patents/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { alert("Delete failed"); }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      title: row.title || '',
      applicationNo: row.applicationNo || '',
      status: row.status || 'Filed',
      inventors: row.inventors || '',
      assignee: row.assignee || '',
      fileDate: row.fileDate ? row.fileDate.split('T')[0] : '',
      publishedDate: row.publishedDate ? row.publishedDate.split('T')[0] : '',
      country: row.country || 'India'
    });
    setOpen(true);
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6" color="primary">Patents</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Patent
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Title & App No.</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Inventors</strong></TableCell>
              <TableCell><strong>Dates</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {patents.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell sx={{ maxWidth: 300 }}>
                  <Typography variant="body2" fontWeight="bold">
                    {row.title}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    App No: {row.applicationNo} | {row.country}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color={row.status === 'Granted' ? 'success.main' : 'textPrimary'}>
                    {row.status}
                  </Typography>
                </TableCell>
                <TableCell sx={{ maxWidth: 200 }}>
                  <Typography variant="caption">{row.inventors}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" display="block">Filed: {row.fileDate?.split('T')[0]}</Typography>
                  {row.publishedDate && <Typography variant="caption" display="block">Pub: {row.publishedDate?.split('T')[0]}</Typography>}
                </TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton color="primary" size="small" onClick={() => handleEdit(row)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton color="error" size="small" onClick={() => handleDelete(row.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {patents.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No patents found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? "Edit Patent Details" : "Add Patent Details"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            <Grid size={{ xs: 12 }}>
              <TextField label="Title of Invention" fullWidth required name="title" value={formData.title} onChange={handleChange} />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Application Number" fullWidth name="applicationNo" value={formData.applicationNo} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Status" fullWidth name="status" value={formData.status} onChange={handleChange}>
                {STATUS_OPTIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Inventors (Comma Separated)" fullWidth name="inventors" value={formData.inventors} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Assignee / Owner" fullWidth name="assignee" value={formData.assignee} onChange={handleChange} />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Filing Date" type="date" fullWidth required name="fileDate" value={formData.fileDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Publication Date" type="date" fullWidth name="publishedDate" value={formData.publishedDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Country" fullWidth name="country" value={formData.country} onChange={handleChange} />
            </Grid>

          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save Patent</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Patents;