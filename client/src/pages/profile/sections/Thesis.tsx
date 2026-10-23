// client/src/pages/profile/sections/Thesis.tsx
import { useState, useEffect, useMemo } from 'react';
import {
  Box, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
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
import FilterableDataTable, { type FilterableColumn } from '../../../components/FilterableDataTable';

const PROGRAMS = ["B.Tech", "M.Tech", "Ph.D", "Other"];
const STATUS_OPTIONS = ["Completed", "Ongoing", "Submitted"];

const Thesis = () => {
  const { facultyId } = useProfile();
  const [theses, setTheses] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    studentName: '',
    program: 'Ph.D',
    status: 'Ongoing',
    year: new Date().getFullYear().toString()
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.theses) setTheses(res.data.theses);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.studentName) return alert("Student Name is required");
    try {
      const payload = { ...formData, facultyId };
      if (editingId) {
        await axios.put(`/api/profile/thesis/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/profile/thesis', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) { alert("Error saving thesis record"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    try {
      await axios.delete(`/api/profile/thesis/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { alert("Delete failed"); }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      studentName: row.studentName || '',
      program: row.program || 'Ph.D',
      status: row.status || 'Ongoing',
      year: row.year ? row.year.toString() : new Date().getFullYear().toString()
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

  const columns: FilterableColumn<any>[] = useMemo(() => [
    {
      id: 'studentName',
      label: 'Student Name',
      minWidth: 220,
      format: (val) => <Typography variant="body2" fontWeight="bold">{val}</Typography>
    },
    {
      id: 'program',
      label: 'Program',
      minWidth: 140,
      format: (val) => <Chip label={val || 'Ph.D'} size="small" variant="outlined" color="primary" sx={{ height: 22 }} />
    },
    {
      id: 'status',
      label: 'Status',
      minWidth: 120,
      format: (val) => (
        <Chip
          label={val || 'Ongoing'}
          size="small"
          color={val === 'Completed' ? 'success' : 'warning'}
          sx={{ height: 22, fontWeight: 600 }}
        />
      )
    },
    {
      id: 'year',
      label: 'Year',
      minWidth: 110,
      format: (val) => String(val || '—')
    }
  ], []);

  const renderRowActions = (row: any) => (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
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
    </Box>
  );

  return (
    <Box>
      <FilterableDataTable
        title="Student Guidance / Thesis Supervision"
        columns={columns}
        data={theses}
        emptyMessage="No supervision records found."
        topAction={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Add Record
          </Button>
        }
        rowActions={renderRowActions}
      />

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Edit Thesis Supervision" : "Add Thesis Supervision"}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            <Grid size={{ xs: 12 }}>
              <TextField label="Student Name" fullWidth required name="studentName" value={formData.studentName} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Program" fullWidth name="program" value={formData.program} onChange={handleChange}>
                {PROGRAMS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Status" fullWidth name="status" value={formData.status} onChange={handleChange}>
                {STATUS_OPTIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Year" type="number" fullWidth name="year" value={formData.year} onChange={handleChange} />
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

export default Thesis;