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

const PROJECT_TYPES = ["Research", "Consultancy", "Product Development", "Other"];
const STATUS_OPTIONS = ["Ongoing", "Completed", "Submitted", "Terminated"];

// Helper: Generate Academic Years
const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = 0; i < 10; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const Projects = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  // Initial State
  const initialForm = {
    academicYear: getAcademicYears()[0],
    title: '',
    pi: '',
    coPi: '',
    fundingAgency: '',
    amount: '',
    duration: '',
    startDate: '',
    endDate: '',
    status: 'Ongoing',
    projectType: 'Research',
    link: ''
  };

  const [formData, setFormData] = useState(initialForm);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [photoFiles, setPhotoFiles] = useState<FileList | null>(null);

  const fetchData = async () => {
    try {
      const res = await axios.get('/api/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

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
    if (!formData.title || !formData.status) {
      alert("Title and Status are required.");
      return;
    }

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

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
      title: row.title || '',
      pi: row.pi || '',
      coPi: row.coPi || '',
      fundingAgency: row.fundingAgency || '',
      amount: row.amount ? row.amount.toString() : '',
      duration: row.duration || '',
      startDate: row.startDate ? row.startDate.split('T')[0] : '',
      endDate: row.endDate ? row.endDate.split('T')[0] : '',
      status: row.status || 'Ongoing',
      projectType: row.projectType || 'Research',
      link: row.link || ''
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
        <Typography variant="h6" color="primary">Research / Consultancy Projects</Typography>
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
              <TableCell><strong>Agency & Amount</strong></TableCell>
              <TableCell><strong>Role (PI/Co-PI)</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Duration</strong></TableCell>
              <TableCell><strong>Docs</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell sx={{ maxWidth: 250 }}>
                  <Typography variant="body2" fontWeight="bold">
                    {row.title}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Type: {row.projectType}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{row.fundingAgency}</Typography>
                  <Typography variant="caption" fontWeight="bold">
                    ₹ {row.amount}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" display="block">PI: {row.pi}</Typography>
                  {row.coPi && <Typography variant="caption" color="textSecondary">Co-PI: {row.coPi}</Typography>}
                </TableCell>
                <TableCell>
                  <Chip label={row.status} size="small" color={row.status === 'Ongoing' ? 'success' : 'default'} variant="outlined" />
                </TableCell>
                <TableCell>
                  {row.startDate && row.startDate.split('T')[0]} to {row.endDate ? row.endDate.split('T')[0] : 'Present'}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {row.docUrl && (
                      <Tooltip title="View Document">
                        <IconButton href={`http://localhost:5000${row.docUrl}`} target="_blank" size="small" color="primary">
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
            {projects.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No projects found.</TableCell></TableRow>}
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
              <TextField label="Project Title" fullWidth required name="title" value={formData.title} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Project Type" fullWidth name="projectType" value={formData.projectType} onChange={handleChange}>
                {PROJECT_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 2. People & Agency */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Principal Investigator (PI)" fullWidth name="pi" value={formData.pi} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Co-PI (Optional)" fullWidth name="coPi" value={formData.coPi} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Funding Agency" fullWidth name="fundingAgency" value={formData.fundingAgency} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Amount (₹)" type="number" fullWidth name="amount" value={formData.amount} onChange={handleChange} />
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 3. Status & Dates */}
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField select label="Status" fullWidth name="status" value={formData.status} onChange={handleChange}>
                {STATUS_OPTIONS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField label="Start Date" type="date" fullWidth name="startDate" value={formData.startDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField label="End Date" type="date" fullWidth name="endDate" value={formData.endDate} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField label="Duration (e.g. 2 Years)" fullWidth name="duration" value={formData.duration} onChange={handleChange} />
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 4. Files & Links */}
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

            <Grid size={{ xs: 12 }}>
              <TextField label="Project Link / URL" fullWidth name="link" value={formData.link} onChange={handleChange} placeholder="https://..." />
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