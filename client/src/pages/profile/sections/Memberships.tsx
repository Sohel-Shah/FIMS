// client/src/pages/profile/sections/Memberships.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Typography, Tooltip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

import { useProfile } from '../ProfileContext';

const MEMBERSHIP_TYPES = ["Professional Society", "Academic Body", "Editorial Board", "Other"];

const Memberships = () => {
  const { facultyId } = useProfile();
  const [memberships, setMemberships] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    societyName: '',
    membershipId: '',
    type: 'Professional Society',
    grade: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.memberships) setMemberships(res.data.memberships);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.societyName) return alert("Society Name is required");
    try {
      const payload = { ...formData, facultyId };
      if (editingId) {
        await axios.put(`/api/profile/membership/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/profile/membership', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) { alert("Error saving membership"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this membership?")) return;
    try {
      await axios.delete(`/api/profile/membership/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { alert("Delete failed"); }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      societyName: row.societyName || '',
      membershipId: row.membershipId || '',
      type: row.type || 'Professional Society',
      grade: row.grade || ''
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
        <Typography variant="h6" color="primary">Professional Memberships</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Membership
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Society / Body</strong></TableCell>
              <TableCell><strong>Membership ID</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Grade</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {memberships.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>{row.societyName}</TableCell>
                <TableCell>{row.membershipId}</TableCell>
                <TableCell>{row.type}</TableCell>
                <TableCell>{row.grade}</TableCell>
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
            {memberships.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No memberships found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Edit Membership" : "Add Membership"}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            <Grid size={{ xs: 12 }}>
              <TextField label="Society Name (e.g. IEEE)" fullWidth required name="societyName" value={formData.societyName} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Membership ID" fullWidth name="membershipId" value={formData.membershipId} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Type" fullWidth name="type" value={formData.type} onChange={handleChange}>
                {MEMBERSHIP_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Grade (e.g. Senior Member)" fullWidth name="grade" value={formData.grade} onChange={handleChange} />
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

export default Memberships;