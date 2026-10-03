// client/src/pages/profile/sections/Training.tsx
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

const EVENT_TYPES = ["FDP", "Workshop", "Seminar", "Conferences", "Short Term Course", "STTP"];
// NBA Criterion 6.1.5 (Organizer, department-run) vs 6.1.2 (Resource Person / Participant, elsewhere)
const ROLE_OPTIONS = ["Organizer", "Resource Person", "Participant"];

const Training = () => {
  const { facultyId } = useProfile();
  const [events, setEvents] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    name: '',
    type: 'FDP',
    role: 'Organizer',
    location: '',
    organizer: '',
    startDate: '',
    endDate: '',
    durationDays: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.events) setEvents(res.data.events);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.name) return alert("Event Name is required");
    try {
      const payload = { ...formData, facultyId };
      if (editingId) {
        await axios.put(`/api/profile/event/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/profile/event', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) { alert("Error saving event"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this event?")) return;
    try {
      await axios.delete(`/api/profile/event/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { alert("Delete failed"); }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      name: row.name || '',
      type: row.type || 'FDP',
      role: row.role || 'Organizer',
      location: row.location || '',
      organizer: row.organizer || '',
      startDate: row.startDate ? row.startDate.split('T')[0] : '',
      endDate: row.endDate ? row.endDate.split('T')[0] : '',
      durationDays: row.durationDays ? row.durationDays.toString() : ''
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
        <Typography variant="h6" color="primary">Training / FDPs / STTPs</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Event
        </Button>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        Use "Organizer" for FDP/STTP your department ran (NBA 6.1.5). Use "Resource Person" or "Participant" for events held elsewhere that you spoke at or attended (NBA 6.1.2).
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Event Name</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Your Role</strong></TableCell>
              <TableCell><strong>Location</strong></TableCell>
              <TableCell><strong>Organizer</strong></TableCell>
              <TableCell><strong>Dates</strong></TableCell>
              <TableCell><strong>Duration</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.type}</TableCell>
                <TableCell>{row.role || 'Organizer'}</TableCell>
                <TableCell>{row.location || '-'}</TableCell>
                <TableCell>{row.organizer}</TableCell>
                <TableCell>
                  {row.startDate && row.startDate.split('T')[0]} to {row.endDate && row.endDate.split('T')[0]}
                </TableCell>
                <TableCell>{row.durationDays} Days</TableCell>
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
            {events.length === 0 && <TableRow><TableCell colSpan={8} align="center" sx={{ py: 3 }}>No events found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Edit Event" : "Add Event Details"}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            <Grid size={{ xs: 12 }}>
              <TextField label="Event Name" fullWidth required name="name" value={formData.name} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Type" fullWidth name="type" value={formData.type} onChange={handleChange}>
                {EVENT_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Organizer" fullWidth name="organizer" value={formData.organizer} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Your Role" fullWidth name="role" value={formData.role} onChange={handleChange}>
                {ROLE_OPTIONS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Location" fullWidth name="location" value={formData.location} onChange={handleChange} />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Start Date" type="date" fullWidth name="startDate" value={formData.startDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="End Date" type="date" fullWidth name="endDate" value={formData.endDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Duration (Days)" type="number" fullWidth name="durationDays" value={formData.durationDays} onChange={handleChange} />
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

export default Training;