// client/src/pages/profile/sections/IndustryCollaboration.tsx
// NBA Criterion 6.1.7: Faculty Internship/Training/Collaboration with Industry
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Typography, Tooltip, Chip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';
import { useProfile } from '../ProfileContext';

const getFileUrl = (path?: string | null) => {
  if (!path) return '';
  const clean = path.replace(/\\/g, '/');
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
  return clean.startsWith('/') ? clean : `/${clean}`;
};

const IndustryCollaboration = () => {
  const { facultyId } = useProfile();
  const [records, setRecords] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    title: '',
    companyName: '',
    place: '',
    duration: '',
    outcomes: ''
  };

  const [formData, setFormData] = useState(initialForm);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [existingProofUrl, setExistingProofUrl] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.industryCollaborations) setRecords(res.data.industryCollaborations);
    } catch (err) {
      console.error("Error fetching industry collaborations:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.title || !formData.companyName) {
      alert("Title and Company Name are required");
      return;
    }

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('companyName', formData.companyName);
      if (formData.place) data.append('place', formData.place);
      if (formData.duration) data.append('duration', formData.duration);
      if (formData.outcomes) data.append('outcomes', formData.outcomes);

      if (facultyId) {
        data.append('facultyId', facultyId);
      }

      if (proofFile) {
        data.append('proof', proofFile);
      } else if (existingProofUrl) {
        data.append('proofUrl', existingProofUrl);
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      };

      if (editingId) {
        await axios.put(`/api/profile/industry/${editingId}`, data, { headers });
      } else {
        await axios.post('/api/profile/industry', data, { headers });
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error saving record");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await axios.delete(`/api/profile/industry/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      title: row.title || '',
      companyName: row.companyName || '',
      place: row.place || '',
      duration: row.duration || '',
      outcomes: row.outcomes || ''
    });
    setExistingProofUrl(row.proofUrl || null);
    setProofFile(null);
    setOpen(true);
  };

  const resetForm = () => {
    setFormData(initialForm);
    setProofFile(null);
    setExistingProofUrl(null);
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">
          13. Industry Internship / Training / Collaboration
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => { resetForm(); setOpen(true); }}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Add Record
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Company & Place</strong></TableCell>
              <TableCell><strong>Duration</strong></TableCell>
              <TableCell><strong>Outcomes</strong></TableCell>
              <TableCell align="center"><strong>Attachment</strong></TableCell>
              <TableCell align="center"><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{row.title}</TableCell>
                <TableCell>{row.companyName}{row.place ? `, ${row.place}` : ''}</TableCell>
                <TableCell>{row.duration || '-'}</TableCell>
                <TableCell sx={{ maxWidth: 250 }}>{row.outcomes || '-'}</TableCell>
                <TableCell align="center">
                  {row.proofUrl ? (
                    <Tooltip title="View / Download Supporting Document">
                      <IconButton
                        component="a"
                        href={getFileUrl(row.proofUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        color="primary"
                        size="small"
                      >
                        <AttachFileIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <Typography variant="caption" color="textSecondary">—</Typography>
                  )}
                </TableCell>
                <TableCell align="center">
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
            {records.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                  No records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? "Edit Record" : "Add Record"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Title (Internship/Training/Collaboration Name)"
                fullWidth
                required
                name="title"
                value={formData.title}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Company Name"
                fullWidth
                required
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Place"
                fullWidth
                name="place"
                value={formData.place}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Duration (e.g. 3 months)"
                fullWidth
                name="duration"
                value={formData.duration}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Outcomes"
                fullWidth
                multiline
                rows={2}
                name="outcomes"
                value={formData.outcomes}
                onChange={handleChange}
              />
            </Grid>

            {/* Proof Attachment */}
            <Grid size={{ xs: 12 }}>
              <Box sx={{ border: '1px dashed #b0bec5', borderRadius: 2, p: 2, bgcolor: '#fafafa' }}>
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>
                  Upload Proof / Supporting Document / Report (Optional, accepting PDF, PNG, JPG)
                </Typography>
                <input
                  type="file"
                  id="industry-proof-upload"
                  accept=".pdf,.png,.jpg,.jpeg"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setProofFile(e.target.files[0]);
                    }
                  }}
                />
                <label htmlFor="industry-proof-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    size="small"
                    startIcon={<AttachFileIcon />}
                    sx={{ textTransform: 'none' }}
                  >
                    Select File
                  </Button>
                </label>

                {proofFile && (
                  <Chip
                    label={proofFile.name}
                    onDelete={() => setProofFile(null)}
                    color="primary"
                    size="small"
                    sx={{ ml: 1.5 }}
                  />
                )}

                {!proofFile && existingProofUrl && (
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', ml: 1.5 }}>
                    <Chip
                      label="Current Attachment"
                      color="success"
                      size="small"
                      onDelete={() => setExistingProofUrl(null)}
                    />
                    <IconButton
                      size="small"
                      href={getFileUrl(existingProofUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      color="primary"
                      sx={{ ml: 0.5 }}
                    >
                      <OpenInNewIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" sx={{ textTransform: 'none', px: 3 }}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default IndustryCollaboration;
