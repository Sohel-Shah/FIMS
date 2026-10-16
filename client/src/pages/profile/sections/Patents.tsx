// client/src/pages/profile/sections/Patents.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Typography, Divider, Tooltip, Chip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

import { useProfile } from '../ProfileContext';

const PATENT_TYPES = ["National", "International", "Utility", "Design"];
const STATUS_OPTIONS = ["Filed", "Published", "Granted"];

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = 0; i < 10; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const Patents = () => {
  const { facultyId, getApiUrl } = useProfile();
  const [patents, setPatents] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    academicYear: getAcademicYears()[0],
    patentType: 'National',
    title: '',
    applicationNo: '',
    patentNo: '',
    status: 'Filed',
    inventors: '',
    assignee: '',
    fileDate: '',
    publishedDate: '',
    grantedDate: '',
    country: 'India' // Default
  };

  const [formData, setFormData] = useState(initialForm);
  const [proofFile, setProofFile] = useState<File | null>(null);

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
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (facultyId) {
        data.append('facultyId', facultyId);
      }
      if (proofFile) {
        data.append('proof', proofFile);
      }

      if (editingId) {
        await axios.put(`/api/patents/${editingId}`, data, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await axios.post('/api/patents', data, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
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
      academicYear: row.academicYear || getAcademicYears()[0],
      patentType: row.patentType || 'National',
      title: row.patentTitle || row.title || '',
      applicationNo: row.applicationNo || '',
      patentNo: row.patentNo || '',
      status: row.currentStatus || row.status || 'Filed',
      inventors: row.facultyPI || row.inventors || '',
      assignee: row.details || row.assignee || '',
      fileDate: row.fileDate ? row.fileDate.split('T')[0] : '',
      publishedDate: row.publishedDate ? row.publishedDate.split('T')[0] : '',
      grantedDate: row.grantedDate ? row.grantedDate.split('T')[0] : '',
      country: row.patentAgency || row.country || 'India'
    });
    setProofFile(null);
    setOpen(true);
  };

  const resetForm = () => {
    setFormData(initialForm);
    setProofFile(null);
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">Patents &amp; IPR</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Patent Details
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Academic Year</strong></TableCell>
              <TableCell><strong>Title &amp; App No.</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Patent No. / Granted</strong></TableCell>
              <TableCell><strong>Inventors</strong></TableCell>
              <TableCell><strong>Dates</strong></TableCell>
              <TableCell><strong>Proof</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {patents.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>{row.academicYear || '-'}</TableCell>
                <TableCell sx={{ maxWidth: 260 }}>
                  <Typography variant="body2" fontWeight="bold">
                    {row.patentTitle || row.title}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    App No: {row.applicationNo || '-'} | {row.patentAgency || row.country || 'India'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={row.patentType || 'National'} size="small" variant="outlined" color="primary" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color={(row.currentStatus || row.status) === 'Granted' ? 'success.main' : 'textPrimary'} fontWeight="bold">
                    {row.currentStatus || row.status}
                  </Typography>
                </TableCell>
                <TableCell>
                  {row.patentNo ? (
                    <Box>
                      <Typography variant="body2" fontWeight="bold">No: {row.patentNo}</Typography>
                      {row.grantedDate && (
                        <Typography variant="caption" color="success.main" display="block">
                          Granted: {row.grantedDate.split('T')[0]}
                        </Typography>
                      )}
                    </Box>
                  ) : (
                    <Typography variant="caption" color="textSecondary">—</Typography>
                  )}
                </TableCell>
                <TableCell sx={{ maxWidth: 180 }}>
                  <Typography variant="caption">{row.facultyPI || row.inventors || '-'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" display="block">Filed: {row.fileDate?.split('T')[0]}</Typography>
                  {row.publishedDate && <Typography variant="caption" display="block">Pub: {row.publishedDate?.split('T')[0]}</Typography>}
                </TableCell>
                <TableCell>
                  {row.proofUrl ? (
                    <Tooltip title="View Proof Document">
                      <IconButton href={`/${row.proofUrl.replace(/^\/+/, '')}`} target="_blank" size="small" color="primary">
                        <AttachFileIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <Typography variant="caption" color="textSecondary">—</Typography>
                  )}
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
            {patents.length === 0 && <TableRow><TableCell colSpan={9} align="center" sx={{ py: 3 }}>No patents found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? "Edit Patent Details" : "Add Patent Details"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            {/* 1. Academic Year, Type, Status */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Academic Year" fullWidth name="academicYear" value={formData.academicYear} onChange={handleChange}>
                {getAcademicYears().map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Patent Type" fullWidth name="patentType" value={formData.patentType} onChange={handleChange}>
                {PATENT_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Status" fullWidth name="status" value={formData.status} onChange={handleChange}>
                {STATUS_OPTIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>

            {/* 2. Title */}
            <Grid size={{ xs: 12 }}>
              <TextField label="Title of Invention" fullWidth required name="title" value={formData.title} onChange={handleChange} />
            </Grid>

            {/* 3. Numbers */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Application Number" fullWidth name="applicationNo" value={formData.applicationNo} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Patent Number" fullWidth name="patentNo" value={formData.patentNo} onChange={handleChange} placeholder="Assigned Patent Number (if granted)" />
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 4. Dates */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Filing Date" type="date" fullWidth required name="fileDate" value={formData.fileDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Publication Date" type="date" fullWidth name="publishedDate" value={formData.publishedDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Patent Granted Date" type="date" fullWidth name="grantedDate" value={formData.grantedDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 5. Inventors & Assignee */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Inventors (Comma Separated)" fullWidth name="inventors" value={formData.inventors} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Assignee / Owner" fullWidth name="assignee" value={formData.assignee} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Country / Patent Office" fullWidth name="country" value={formData.country} onChange={handleChange} />
            </Grid>

            {/* 6. Upload Proof */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Button component="label" variant="outlined" startIcon={<AttachFileIcon />} fullWidth sx={{ py: 1.8 }}>
                Upload Proof (PDF / Images)
                <input
                  type="file"
                  hidden
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setProofFile(e.target.files[0]);
                    }
                  }}
                />
              </Button>
              {proofFile && (
                <Typography variant="caption" color="primary" display="block" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                  Selected: {proofFile.name}
                </Typography>
              )}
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