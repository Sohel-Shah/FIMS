// client/src/pages/profile/sections/Awards.tsx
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

const Awards = () => {
  const { facultyId } = useProfile();
  const [awards, setAwards] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    title: '',
    agency: '',
    year: new Date().getFullYear().toString(),
    description: ''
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
      if (res.data.awards) setAwards(res.data.awards);
    } catch (err) {
      console.error("Error fetching awards:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.title) {
      alert("Title is required");
      return;
    }

    try {
      const data = new FormData();
      data.append('title', formData.title);
      if (formData.agency) data.append('agency', formData.agency);
      data.append('year', formData.year);
      if (formData.description) data.append('description', formData.description);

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
        await axios.put(`/api/profile/award/${editingId}`, data, { headers });
      } else {
        await axios.post('/api/profile/award', data, { headers });
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error saving award");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this award?")) return;
    try {
      await axios.delete(`/api/profile/award/${id}`, {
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
      agency: row.agency || '',
      year: row.year ? row.year.toString() : new Date().getFullYear().toString(),
      description: row.description || ''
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
          11. Awards & Recognitions
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => { resetForm(); setOpen(true); }}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Add Award
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Awarding Agency</strong></TableCell>
              <TableCell><strong>Year</strong></TableCell>
              <TableCell align="center"><strong>Attachment</strong></TableCell>
              <TableCell align="center"><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {awards.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {row.title}
                  </Typography>
                  {row.description && <Typography variant="caption" color="textSecondary">{row.description}</Typography>}
                </TableCell>
                <TableCell>{row.agency}</TableCell>
                <TableCell>{row.year}</TableCell>
                <TableCell align="center">
                  {row.proofUrl ? (
                    <Tooltip title="View / Download Award Certificate">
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
            {awards.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                  No awards found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? "Edit Award" : "Add Award"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField label="Award Title" fullWidth required name="title" value={formData.title} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField label="Awarding Agency" fullWidth name="agency" value={formData.agency} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Year" type="number" fullWidth name="year" value={formData.year} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Description (Optional)" multiline rows={2} fullWidth name="description" value={formData.description} onChange={handleChange} />
            </Grid>

            {/* Proof Attachment */}
            <Grid size={{ xs: 12 }}>
              <Box sx={{ border: '1px dashed #b0bec5', borderRadius: 2, p: 2, bgcolor: '#fafafa' }}>
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>
                  Upload Proof / Award Certificate (Optional, accepting PDF, PNG, JPG)
                </Typography>
                <input
                  type="file"
                  id="award-proof-upload"
                  accept=".pdf,.png,.jpg,.jpeg"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setProofFile(e.target.files[0]);
                    }
                  }}
                />
                <label htmlFor="award-proof-upload">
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

export default Awards;