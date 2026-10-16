// client/src/pages/profile/sections/Projects.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Typography, Chip, Divider, Tooltip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import ImageIcon from '@mui/icons-material/Image';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

// NBA Criterion 6.2.4 / 6.2.6
const CATEGORIES = ["Sponsored Research", "Seed Money", "Grant-in-Aid", "Other Research"];
const ROLE_OPTIONS = ["PI", "CO_PI", "Other"];
const STATUS_OPTIONS = ["Ongoing", "Completed", "Cancelled"];

// Helper: Generate Academic Years
const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = 0; i < 10; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

import { useProfile } from '../ProfileContext';

const Projects = () => {
  const { facultyId, getApiUrl } = useProfile();
  const [projects, setProjects] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  // Initial State - matches the actual Project schema/backend fields
  const initialForm = {
    academicYear: getAcademicYears()[0],
    projectTitle: '',
    category: 'Sponsored Research',
    role: 'PI',
    status: 'Ongoing',
    facultyIncharge: '',
    coPiFaculty: '',
    fundingAgency: '',
    amount: '',
    amountUtilized: '',
    outcomes: '',
    durationFrom: '',
    durationTo: ''
  };

  const [formData, setFormData] = useState(initialForm);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [photoFiles, setPhotoFiles] = useState<FileList | null>(null);

  const fetchData = async () => {
    try {
      const url = getApiUrl('/api/projects');
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Exclude consultancy since it has its own dedicated tab
      setProjects(res.data.filter((p: any) => p.category !== 'Consultancy'));
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setDocFile(e.target.files[0]);
    }
  };

  const handlePhotosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setPhotoFiles(e.target.files);
    }
  };

  const handleSave = async () => {
    if (!formData.projectTitle || !formData.facultyIncharge || !formData.durationFrom || !formData.durationTo) {
      alert("Project Title, Faculty Incharge, and Duration (From/To) are required.");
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

      if (docFile) {
        data.append('hyperlinkDoc', docFile);
      }
      if (photoFiles) {
        Array.from(photoFiles).forEach((file) => {
          data.append('photos', file);
        });
      }

      if (editingId) {
        await axios.put(`/api/projects/${editingId}`, data, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await axios.post('/api/projects', data, {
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
      alert("Error saving project.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    try {
      await axios.delete(`/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { alert("Delete failed"); }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      academicYear: row.academicYear || getAcademicYears()[0],
      projectTitle: row.projectTitle || '',
      category: row.category || 'Sponsored Research',
      role: row.role || 'PI',
      status: row.status || 'Ongoing',
      facultyIncharge: row.facultyIncharge || '',
      coPiFaculty: row.coPiFaculty || '',
      fundingAgency: row.fundingAgency || '',
      amount: row.amount != null ? row.amount.toString() : '',
      amountUtilized: row.amountUtilized != null ? row.amountUtilized.toString() : '',
      outcomes: row.outcomes || '',
      durationFrom: row.durationFrom ? row.durationFrom.split('T')[0] : '',
      durationTo: row.durationTo ? row.durationTo.split('T')[0] : ''
    });
    // Note: We don't pre-fill files.
    // If user uploads new files, they replace/add to old ones based on backend logic.
    setDocFile(null);
    setPhotoFiles(null);
    setOpen(true);
  };

  const resetForm = () => {
    setFormData(initialForm);
    setDocFile(null);
    setPhotoFiles(null);
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">Sponsored &amp; Research Projects</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Project
        </Button>
      </Box>

      {/* TABLE VIEW */}
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Category</strong></TableCell>
              <TableCell><strong>Agency & Amount</strong></TableCell>
              <TableCell><strong>Role</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Duration</strong></TableCell>
              <TableCell><strong>Docs</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell sx={{ maxWidth: 220 }}>
                  <Typography variant="body2" fontWeight="bold">
                    {row.projectTitle}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={row.category} size="small" variant="outlined" color="secondary" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{row.fundingAgency}</Typography>
                  <Typography variant="caption" fontWeight="bold" color="success.main">
                    ₹ {Number(row.amount || 0).toLocaleString('en-IN')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" display="block">{row.facultyIncharge} ({row.role})</Typography>
                  {row.coPiFaculty && <Typography variant="caption" color="textSecondary">Co-PI: {row.coPiFaculty}</Typography>}
                </TableCell>
                <TableCell>
                  <Chip label={row.status} size="small" color={row.status === 'Ongoing' ? 'success' : 'default'} variant="outlined" />
                </TableCell>
                <TableCell>
                  {row.durationFrom && row.durationFrom.split('T')[0]} to {row.durationTo ? row.durationTo.split('T')[0] : 'Present'}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {row.hyperlinkDoc && (
                      <Tooltip title="View Document">
                        <IconButton href={`/${row.hyperlinkDoc.replace(/^\/+/, '')}`} target="_blank" size="small" color="primary">
                          <AttachFileIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {row.photos && row.photos.length > 0 && (
                      <Tooltip title={`${row.photos.length} Photos`}>
                        <IconButton size="small" color="secondary">
                          <ImageIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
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
            {projects.length === 0 && <TableRow><TableCell colSpan={8} align="center" sx={{ py: 3 }}>No projects found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      {/* DIALOG FORM */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? "Edit Project Details" : "Add Project Details"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            {/* 1. Basic Info */}
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField select label="Academic Year" fullWidth name="academicYear" value={formData.academicYear} onChange={handleChange}>
                {getAcademicYears().map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 5 }}>
              <TextField label="Project Title" fullWidth required name="projectTitle" value={formData.projectTitle} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Category (NBA 6.2.4-6.2.6)" fullWidth name="category" value={formData.category} onChange={handleChange}>
                {CATEGORIES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 2. People & Agency */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Faculty Incharge (PI)" fullWidth required name="facultyIncharge" value={formData.facultyIncharge} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Role" fullWidth name="role" value={formData.role} onChange={handleChange}>
                {ROLE_OPTIONS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Co-PI (Optional)" fullWidth name="coPiFaculty" value={formData.coPiFaculty} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Funding Agency" fullWidth name="fundingAgency" value={formData.fundingAgency} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Sanctioned Amount (in ₹ / Rupees)"
                type="number"
                fullWidth
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="e.g. 500000"
              />
            </Grid>

            {formData.category === 'Seed Money' && (
              <>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Amount Utilized (in ₹ / Rupees)"
                    type="number"
                    fullWidth
                    name="amountUtilized"
                    value={formData.amountUtilized}
                    onChange={handleChange}
                    placeholder="e.g. 350000"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField label="Outcomes" fullWidth name="outcomes" value={formData.outcomes} onChange={handleChange} />
                </Grid>
              </>
            )}

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 3. Status & Dates */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Status" fullWidth name="status" value={formData.status} onChange={handleChange}>
                {STATUS_OPTIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Duration From" type="date" fullWidth required name="durationFrom" value={formData.durationFrom} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Duration To" type="date" fullWidth required name="durationTo" value={formData.durationTo} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 4. Files */}
            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="primary">Files & Attachments</Typography></Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Button component="label" variant="outlined" startIcon={<AttachFileIcon />} fullWidth>
                Upload Document (PDF)
                <input type="file" hidden accept=".pdf,.doc,.docx" onChange={handleFileChange} />
              </Button>
              {docFile && <Typography variant="caption" display="block" sx={{ mt: 1 }}>Selected: {docFile.name}</Typography>}
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Button component="label" variant="outlined" startIcon={<ImageIcon />} fullWidth>
                Upload Photos (Multiple)
                <input type="file" hidden multiple accept="image/*" onChange={handlePhotosChange} />
              </Button>
              {photoFiles && <Typography variant="caption" display="block" sx={{ mt: 1 }}>{photoFiles.length} files selected</Typography>}
            </Grid>

          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save Project</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Projects;
