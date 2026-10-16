// client/src/pages/profile/sections/Consultancy.tsx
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
import { useProfile } from '../ProfileContext';

const STATUS_OPTIONS = ["Ongoing", "Completed", "Cancelled"];
const ROLE_OPTIONS = ["Principal Consultant", "Co-Consultant", "Advisor", "Other"];

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = 0; i < 10; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const Consultancy = () => {
  const { facultyId, getApiUrl } = useProfile();
  const [projects, setProjects] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    academicYear: getAcademicYears()[0],
    projectTitle: '',
    category: 'Consultancy',
    role: 'Principal Consultant',
    status: 'Ongoing',
    facultyIncharge: '',
    coPiFaculty: '',
    fundingAgency: '',
    amount: '',
    amountUtilized: '',
    outcomes: '',
    durationFrom: '',
    durationTo: '',
    letterNo: '',
    donorContactName: '',
    donorEmail: '',
    donorMobile: ''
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
      // Filter exclusively for Consultancy records
      setProjects(res.data.filter((p: any) => p.category === 'Consultancy'));
    } catch (err) {
      console.error("Error fetching consultancy projects:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [facultyId]);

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
      alert("Consultancy Title/Description, Faculty Consultant, and Duration (From/To) are required.");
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
      alert("Failed to save consultancy record.");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this consultancy record?")) {
      try {
        await axios.delete(`/api/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleEdit = (p: any) => {
    setEditingId(p.id);
    setFormData({
      academicYear: p.academicYear || getAcademicYears()[0],
      projectTitle: p.projectTitle || '',
      category: 'Consultancy',
      role: p.role || 'Principal Consultant',
      status: p.status || 'Ongoing',
      facultyIncharge: p.facultyIncharge || '',
      coPiFaculty: p.coPiFaculty || '',
      fundingAgency: p.fundingAgency || '',
      amount: p.amount ? String(p.amount) : '',
      amountUtilized: p.amountUtilized ? String(p.amountUtilized) : '',
      outcomes: p.outcomes || '',
      durationFrom: p.durationFrom ? p.durationFrom.split('T')[0] : '',
      durationTo: p.durationTo ? p.durationTo.split('T')[0] : '',
      letterNo: p.letterNo || '',
      donorContactName: p.donorContactName || '',
      donorEmail: p.donorEmail || '',
      donorMobile: p.donorMobile || ''
    });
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

  const totalAmount = projects.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" color="primary" fontWeight="bold">
            Consultancy &amp; Advisory Services
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Total Revenue: <strong>₹ {totalAmount.toLocaleString('en-IN')}</strong> across {projects.length} assignments
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Consultancy
        </Button>
      </Box>

      {/* TABLE VIEW */}
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Title / Description of Work</strong></TableCell>
              <TableCell><strong>Client / Sponsoring Agency</strong></TableCell>
              <TableCell><strong>Amount (₹)</strong></TableCell>
              <TableCell><strong>Consultant (Role)</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Duration</strong></TableCell>
              <TableCell><strong>Docs</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                  No consultancy records found. Click &quot;Add Consultancy&quot; to add one.
                </TableCell>
              </TableRow>
            ) : (
              projects.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ maxWidth: 240 }}>
                    <Typography variant="body2" fontWeight="bold">
                      {row.projectTitle}
                    </Typography>
                    {row.letterNo && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Sanction/Order: {row.letterNo}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>{row.fundingAgency || '—'}</Typography>
                    {row.donorContactName && (
                      <Typography variant="caption" color="text.secondary">
                        Contact: {row.donorContactName}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold" color="success.main">
                      ₹ {Number(row.amount || 0).toLocaleString('en-IN')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{row.facultyIncharge}</Typography>
                    <Typography variant="caption" color="text.secondary">({row.role})</Typography>
                    {row.coPiFaculty && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Co-Consultant: {row.coPiFaculty}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.status}
                      size="small"
                      color={row.status === 'Ongoing' ? 'primary' : row.status === 'Completed' ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">
                      {row.durationFrom ? row.durationFrom.split('T')[0] : '—'} to {row.durationTo ? row.durationTo.split('T')[0] : 'Present'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {row.hyperlinkDoc && (
                        <Tooltip title="View Sanction / Report Document">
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
                    <IconButton size="small" color="primary" onClick={() => handleEdit(row)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(row.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ADD / EDIT DIALOG */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#0d1b4c', color: '#fff', fontWeight: 'bold' }}>
          {editingId ? "Edit Consultancy Assignment" : "Add New Consultancy Assignment"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                fullWidth
                label="Academic Year"
                name="academicYear"
                value={formData.academicYear}
                onChange={handleChange}
                size="small"
              >
                {getAcademicYears().map((yr) => (
                  <MenuItem key={yr} value={yr}>{yr}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                label="Consultancy Title / Description of Work"
                name="projectTitle"
                value={formData.projectTitle}
                onChange={handleChange}
                required
                size="small"
                placeholder="e.g., Structural Health Audit of Industrial Plant"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Client / Sponsoring Industry / Agency"
                name="fundingAgency"
                value={formData.fundingAgency}
                onChange={handleChange}
                required
                size="small"
                placeholder="e.g., Tata Motors Ltd / MIDC / PMC"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Consultancy Amount (in ₹ / Rupees)"
                name="amount"
                type="number"
                value={formData.amount}
                onChange={handleChange}
                required
                size="small"
                placeholder="e.g., 450000"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Faculty Consultant (PI / Incharge)"
                name="facultyIncharge"
                value={formData.facultyIncharge}
                onChange={handleChange}
                required
                size="small"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                fullWidth
                label="Role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                size="small"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Co-Consultant / Associated Faculty"
                name="coPiFaculty"
                value={formData.coPiFaculty}
                onChange={handleChange}
                size="small"
                placeholder="Comma separated names"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                fullWidth
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                size="small"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Duration From (Start Date)"
                type="date"
                name="durationFrom"
                value={formData.durationFrom}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
                size="small"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Duration To (End Date)"
                type="date"
                name="durationTo"
                value={formData.durationTo}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
                size="small"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 1 }}>Administrative &amp; Client Details</Divider>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Work Order / Letter No."
                name="letterNo"
                value={formData.letterNo}
                onChange={handleChange}
                size="small"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Client Contact Person"
                name="donorContactName"
                value={formData.donorContactName}
                onChange={handleChange}
                size="small"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Client Contact Mobile / Email"
                name="donorMobile"
                value={formData.donorMobile}
                onChange={handleChange}
                size="small"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Consultancy Outcomes / Deliverables / Remarks"
                name="outcomes"
                value={formData.outcomes}
                onChange={handleChange}
                multiline
                rows={2}
                size="small"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="caption" color="text.secondary">Upload Work Order / Sanction / Report (PDF):</Typography>
              <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} style={{ display: 'block', marginTop: 4 }} />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="caption" color="text.secondary">Upload Photos (Max 2):</Typography>
              <input type="file" accept="image/*" multiple onChange={handlePhotosChange} style={{ display: 'block', marginTop: 4 }} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} sx={{ bgcolor: '#0d1b4c' }}>
            {editingId ? "Update Consultancy" : "Save Consultancy"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Consultancy;
