// client/src/pages/profile/sections/Experience.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Checkbox, FormControlLabel,
  Tooltip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

interface Experience {
  id: string;
  organization: string;
  designation: string;
  type: string;
  startDate: string;
  endDate: string | null;
}

import { useProfile } from '../ProfileContext';

const TYPE_OPTIONS = ["Academic", "Industry", "Research"];

const Experience = () => {
  const { facultyId } = useProfile();
  const [exps, setExps] = useState<Experience[]>([]);
  const [open, setOpen] = useState(false);
  const [isCurrent, setIsCurrent] = useState(false); // Checkbox for "Currently working"
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    organization: '', designation: '', type: 'Academic', startDate: '', endDate: ''
  });

  const token = useSelector((state: RootState) => state.auth.token);

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Backend uses 'experiences' (plural)
      if (res.data.experiences) {
        setExps(res.data.experiences);
      }
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleSave = async () => {
    try {
      const payload = { ...formData, endDate: isCurrent ? null : formData.endDate, facultyId };

      if (editingId) {
        // Edit Mode
        await axios.put(`/api/profile/experience/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Add Mode
        await axios.post('/api/profile/experience', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (error) { alert("Error saving experience"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    try {
      await axios.delete(`/api/profile/experience/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (error) { alert("Error deleting"); }
  };

  const handleEdit = (row: Experience) => {
    setEditingId(row.id);
    setFormData({
      organization: row.organization,
      designation: row.designation,
      type: row.type,
      startDate: row.startDate ? row.startDate.split('T')[0] : '',
      endDate: row.endDate ? row.endDate.split('T')[0] : ''
    });
    setIsCurrent(row.endDate === null);
    setOpen(true);
  };

  const resetForm = () => {
    setFormData({ organization: '', designation: '', type: 'Academic', startDate: '', endDate: '' });
    setIsCurrent(false);
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "Present";
    return dateStr.split('T')[0];
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Experience
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Organization</strong></TableCell>
              <TableCell><strong>Designation</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Duration</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {exps.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.organization}</TableCell>
                <TableCell>{row.designation}</TableCell>
                <TableCell>{row.type}</TableCell>
                <TableCell>{formatDate(row.startDate)} to {formatDate(row.endDate)}</TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton color="primary" onClick={() => handleEdit(row)}>
                      <EditIcon fontSize="small" />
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
            {exps.length === 0 && <TableRow><TableCell colSpan={5} align="center">No experience records found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{editingId ? "Edit Experience" : "Add Experience"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Organization / Company" fullWidth value={formData.organization} onChange={(e) => setFormData({ ...formData, organization: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Designation" fullWidth value={formData.designation} onChange={(e) => setFormData({ ...formData, designation: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Type" select fullWidth value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                {TYPE_OPTIONS.map((opt) => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
              </TextField>
            </Grid>

            {/* Dates */}
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField label="Start Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                label="End Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                disabled={isCurrent}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={<Checkbox checked={isCurrent} onChange={(e) => setIsCurrent(e.target.checked)} />}
                label="I am currently working here"
              />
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

export default Experience;