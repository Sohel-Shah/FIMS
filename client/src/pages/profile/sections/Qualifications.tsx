// client/src/pages/profile/sections/Qualifications.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Tooltip
} from '@mui/material';
import Grid from '@mui/material/Grid'; // Standard Import
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

import { useProfile } from '../ProfileContext';

interface Qualification {
  id: string;
  degree: string;
  specialization: string;
  university: string;
  yearOfPassing: number;
}

const Qualifications = () => {
  const { facultyId } = useProfile();
  const [quals, setQuals] = useState<Qualification[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    degree: '', specialization: '', university: '', yearOfPassing: ''
  });

  const token = useSelector((state: RootState) => state.auth.token);

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.qualifications) {
        setQuals(res.data.qualifications);
      }
    } catch (error) {
      console.error("Error fetching qualifications");
    }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleSave = async () => {
    try {
      const payload = { ...formData, facultyId };
      if (editingId) {
        await axios.put(`/api/profile/qualification/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/profile/qualification', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      alert("Error saving qualification");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this?")) return;
    try {
      await axios.delete(`/api/profile/qualification/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (error) {
      alert("Error deleting");
    }
  };

  const handleEdit = (row: Qualification) => {
    setEditingId(row.id);
    setFormData({
      degree: row.degree,
      specialization: row.specialization,
      university: row.university,
      yearOfPassing: row.yearOfPassing.toString()
    });
    setOpen(true);
  };

  const resetForm = () => {
    setFormData({ degree: '', specialization: '', university: '', yearOfPassing: '' });
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Degree
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Degree</strong></TableCell>
              <TableCell><strong>Specialization</strong></TableCell>
              <TableCell><strong>University</strong></TableCell>
              <TableCell><strong>Year</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {quals.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.degree}</TableCell>
                <TableCell>{row.specialization}</TableCell>
                <TableCell>{row.university}</TableCell>
                <TableCell>{row.yearOfPassing}</TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton color="primary" onClick={() => handleEdit(row)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton color="error" onClick={() => handleDelete(row.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {quals.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">No qualifications added yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Edit Qualification" : "Add Qualification"}</DialogTitle>
        <DialogContent>
          {/* UPDATED GRID SYNTAX */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Degree (e.g. B.Tech)" fullWidth value={formData.degree} onChange={(e) => setFormData({ ...formData, degree: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Specialization (e.g. CS)" fullWidth value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="University / Institute" fullWidth value={formData.university} onChange={(e) => setFormData({ ...formData, university: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Year of Passing" type="number" fullWidth value={formData.yearOfPassing} onChange={(e) => setFormData({ ...formData, yearOfPassing: e.target.value })} />
            </Grid>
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

export default Qualifications;