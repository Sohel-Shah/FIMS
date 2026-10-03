// client/src/pages/profile/sections/Moocs.tsx
// NBA Criterion 6.1.3 (MOOC/SWAYAM Development) & 6.1.4 (MOOC Certification)
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Typography, Tooltip, Chip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

import { useProfile } from '../ProfileContext';

const TYPES = ["Developed", "Certified"];

const Moocs = () => {
  const { facultyId } = useProfile();
  const [records, setRecords] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    type: 'Developed',
    courseName: '',
    platform: '',
    offeredBy: '',
    gradeObtained: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.moocRecords) setRecords(res.data.moocRecords);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.courseName) return alert("Course Name is required");
    try {
      const payload = { ...formData, facultyId };
      if (editingId) {
        await axios.put(`/api/profile/mooc/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/profile/mooc', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) { alert("Error saving record"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    try {
      await axios.delete(`/api/profile/mooc/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { alert("Delete failed"); }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      type: row.type || 'Developed',
      courseName: row.courseName || '',
      platform: row.platform || '',
      offeredBy: row.offeredBy || '',
      gradeObtained: row.gradeObtained || ''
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="h6" color="primary">MOOCs / SWAYAM</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Record
        </Button>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        "Developed" = a MOOC/SWAYAM course you built (NBA 6.1.3). "Certified" = a MOOC certification you earned (NBA 6.1.4).
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Course Name</strong></TableCell>
              <TableCell><strong>Platform / Offered By</strong></TableCell>
              <TableCell><strong>Grade</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell><Chip size="small" label={row.type} color={row.type === 'Developed' ? 'primary' : 'success'} variant="outlined" /></TableCell>
                <TableCell>{row.courseName}</TableCell>
                <TableCell>{row.type === 'Developed' ? (row.platform || '-') : (row.offeredBy || '-')}</TableCell>
                <TableCell>{row.gradeObtained || '-'}</TableCell>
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
            {records.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No MOOC records found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Edit MOOC Record" : "Add MOOC Record"}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Type" fullWidth name="type" value={formData.type} onChange={handleChange}>
                {TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Course Name" fullWidth required name="courseName" value={formData.courseName} onChange={handleChange} />
            </Grid>
            {formData.type === 'Developed' ? (
              <Grid size={{ xs: 12 }}>
                <TextField label="Platform (e.g. SWAYAM, NPTEL)" fullWidth name="platform" value={formData.platform} onChange={handleChange} />
              </Grid>
            ) : (
              <>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField label="Offered By (Agency)" fullWidth name="offeredBy" value={formData.offeredBy} onChange={handleChange} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField label="Grade Obtained" fullWidth name="gradeObtained" value={formData.gradeObtained} onChange={handleChange} />
                </Grid>
              </>
            )}

          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Moocs;
