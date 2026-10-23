// client/src/pages/profile/sections/Qualifications.tsx
import { useState, useEffect, useMemo } from 'react';
import {
  Box, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Tooltip, Typography
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ClearIcon from '@mui/icons-material/Clear';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';
import { useProfile } from '../ProfileContext';
import FilterableDataTable, { type FilterableColumn } from '../../../components/FilterableDataTable';

interface Qualification {
  id: string;
  degree: string;
  specialization: string;
  university: string;
  yearOfPassing: number;
  proofUrl?: string | null;
}

const getFileUrl = (path?: string | null) => {
  if (!path) return '';
  const clean = path.replace(/\\/g, '/');
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
  return clean.startsWith('/') ? clean : `/${clean}`;
};

const Qualifications = () => {
  const { facultyId } = useProfile();
  const [quals, setQuals] = useState<Qualification[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    degree: '', specialization: '', university: '', yearOfPassing: ''
  });
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [existingProofUrl, setExistingProofUrl] = useState<string | null>(null);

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
      console.error("Error fetching qualifications:", error);
    }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowedExts = ['pdf', 'png', 'jpg', 'jpeg'];

    if (!allowedTypes.includes(file.type) && (!ext || !allowedExts.includes(ext))) {
      alert("Invalid file format. Please upload a PDF, PNG, or JPG document.");
      e.target.value = '';
      return;
    }

    setProofFile(file);
  };

  const handleSave = async () => {
    if (!formData.degree || !formData.university || !formData.yearOfPassing) {
      alert("Please fill in Degree, University / Institute, and Year of Passing.");
      return;
    }

    try {
      const data = new FormData();
      data.append('degree', formData.degree);
      data.append('specialization', formData.specialization);
      data.append('university', formData.university);
      data.append('yearOfPassing', formData.yearOfPassing);
      if (facultyId) {
        data.append('facultyId', facultyId);
      }

      if (proofFile) {
        data.append('proof', proofFile);
      } else if (existingProofUrl) {
        data.append('proofUrl', existingProofUrl);
      } else {
        data.append('proofUrl', '');
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      };

      if (editingId) {
        await axios.put(`/api/profile/qualification/${editingId}`, data, { headers });
      } else {
        await axios.post('/api/profile/qualification', data, { headers });
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error("Error saving qualification:", error);
      alert("Error saving qualification");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this qualification?")) return;
    try {
      await axios.delete(`/api/profile/qualification/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (error) {
      console.error("Error deleting qualification:", error);
      alert("Error deleting qualification");
    }
  };

  const handleEdit = (row: Qualification) => {
    setEditingId(row.id);
    setFormData({
      degree: row.degree,
      specialization: row.specialization || '',
      university: row.university,
      yearOfPassing: row.yearOfPassing ? row.yearOfPassing.toString() : ''
    });
    setExistingProofUrl(row.proofUrl || null);
    setProofFile(null);
    setOpen(true);
  };

  const resetForm = () => {
    setFormData({ degree: '', specialization: '', university: '', yearOfPassing: '' });
    setProofFile(null);
    setExistingProofUrl(null);
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const columns: FilterableColumn<Qualification>[] = useMemo(() => [
    { id: 'degree', label: 'Degree', minWidth: 150 },
    { id: 'specialization', label: 'Specialization', minWidth: 170, format: (val) => val || '—' },
    { id: 'university', label: 'University / Institute', minWidth: 220 },
    { id: 'yearOfPassing', label: 'Year', minWidth: 110 },
    {
      id: 'proofUrl',
      label: 'Attachment',
      minWidth: 110,
      align: 'center',
      disableFilter: true,
      disableSort: true,
      format: (val) => val ? (
        <Tooltip title="View / Download Degree Certificate">
          <IconButton
            component="a"
            href={getFileUrl(val)}
            target="_blank"
            rel="noopener noreferrer"
            color="primary"
            size="small"
          >
            <AttachFileIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : (
        <Typography variant="caption" color="text.secondary">—</Typography>
      )
    }
  ], []);

  const renderRowActions = (row: Qualification) => (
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
      <FilterableDataTable<Qualification>
        title="Academic Qualifications"
        columns={columns}
        data={quals}
        emptyMessage="No qualifications added yet."
        topAction={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Add Degree
          </Button>
        }
        rowActions={renderRowActions}
      />

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Edit Qualification" : "Add Qualification"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Degree (e.g. B.Tech)"
                fullWidth
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Specialization (e.g. CS)"
                fullWidth
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="University / Institute"
                fullWidth
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Year of Passing"
                type="number"
                fullWidth
                value={formData.yearOfPassing}
                onChange={(e) => setFormData({ ...formData, yearOfPassing: e.target.value })}
              />
            </Grid>

            {/* Supporting Document / Proof Upload Field */}
            <Grid size={{ xs: 12 }}>
              <Box sx={{ border: '1px dashed #b0bec5', borderRadius: 2, p: 2, bgcolor: '#fafafa' }}>
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 1, color: '#374151' }}>
                  Upload Proof / Degree Certificate (PDF, PNG, JPG)
                </Typography>
                <input
                  type="file"
                  id="qualification-proof-upload"
                  accept=".pdf,.png,.jpg,.jpeg"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <label htmlFor="qualification-proof-upload">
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
                  {proofFile ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" color="primary" sx={{ fontWeight: 500 }}>
                        {proofFile.name} ({(proofFile.size / 1024).toFixed(1)} KB)
                      </Typography>
                      <IconButton size="small" color="error" onClick={() => setProofFile(null)}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ) : existingProofUrl ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Current file:
                      </Typography>
                      <Button
                        component="a"
                        href={getFileUrl(existingProofUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="small"
                        startIcon={<OpenInNewIcon />}
                        sx={{ textTransform: 'none', py: 0 }}
                      >
                        View Attachment
                      </Button>
                      <IconButton
                        size="small"
                        color="error"
                        title="Remove attachment"
                        onClick={() => setExistingProofUrl(null)}
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ) : (
                    <Typography variant="caption" color="text.secondary">
                      No file chosen (Optional)
                    </Typography>
                  )}
                </Box>
              </Box>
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