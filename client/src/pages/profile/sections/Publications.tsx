// client/src/pages/profile/sections/Publications.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Typography, Link, Chip, Divider, Tooltip
} from '@mui/material';
import Grid from '@mui/material/Grid'; // <--- UPDATED IMPORT to Grid2
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import LaunchIcon from '@mui/icons-material/Launch';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

// Dropdown Options
const PUB_TYPES = ["Journal", "Conference", "Book Chapter", "Book"];
const INDEXING_OPTIONS = ["SCI", "ESCI", "SCOPUS", "Web of Science", "Other"];
const QUARTILES = ["Q1", "Q2", "Q3", "Q4", "NA"];

// Helper: Generate Academic Years
const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = 0; i < 10; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

import { useProfile } from '../ProfileContext';

const Publications = () => {
  const { facultyId, getApiUrl } = useProfile();
  const [publications, setPublications] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  // Initial State for 23 Fields
  const initialForm = {
    academicYear: getAcademicYears()[0],
    facultyName: '',
    title: '',
    publicationName: '',
    publisherName: '',
    publicationType: 'Journal',
    indexing: 'SCOPUS',
    link: '',
    apaCitation: '',
    mlaCitation: '',
    volume: '',
    issue: '',
    year: new Date().getFullYear().toString(),
    pages: '',
    quartile: 'NA',
    impactFactor: '',
    doi: '',
    hIndex: '',
    i10Index: '',
    dateOfPublication: '',
    issn: '',
    coAuthors: '',
    sponsoredBy: ''
  };

  const [formData, setFormData] = useState(initialForm);

  // Fetch from the publication endpoint
  const fetchData = async () => {
    try {
      const url = getApiUrl('/api/publications');
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPublications(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.title || !formData.dateOfPublication) {
      alert("Title and Date of Publication are required.");
      return;
    }
    try {
      const payload = { ...formData, facultyId };
      if (editingId) {
        await axios.put(`/api/publications/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/publications', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error saving publication. Please check all fields.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this publication?")) return;
    try {
      await axios.delete(`/api/publications/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { alert("Delete failed"); }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    // Map row data to form data
    setFormData({
      academicYear: row.academicYear || getAcademicYears()[0],
      facultyName: row.facultyName || '',
      title: row.title || '',
      publicationName: row.publicationName || '',
      publisherName: row.publisherName || '',
      publicationType: row.publicationType || 'Journal',
      indexing: row.indexing || 'SCOPUS',
      link: row.link || '',
      apaCitation: row.apaCitation || '',
      mlaCitation: row.mlaCitation || '',
      volume: row.volume || '',
      issue: row.issue || '',
      year: row.year ? row.year.toString() : new Date().getFullYear().toString(),
      pages: row.pages || '',
      quartile: row.quartile || 'NA',
      impactFactor: row.impactFactor || '',
      doi: row.doi || '',
      hIndex: row.hIndex || '',
      i10Index: row.i10Index || '',
      dateOfPublication: row.dateOfPublication ? row.dateOfPublication.split('T')[0] : '',
      issn: row.issn || '',
      coAuthors: row.coAuthors || '',
      sponsoredBy: row.sponsoredBy || ''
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6" color="primary">Research Publications</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Publication
        </Button>
      </Box>

      {/* TABLE VIEW */}
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Year</strong></TableCell>
              <TableCell><strong>Title & Journal</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Indexing</strong></TableCell>
              <TableCell><strong>Impact</strong></TableCell>
              <TableCell><strong>Link</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {publications.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>{row.academicYear}</TableCell>
                <TableCell sx={{ maxWidth: 350 }}>
                  <Typography variant="body2" fontWeight="bold" sx={{ lineHeight: 1.2, mb: 0.5 }}>
                    {row.title}
                  </Typography>
                  <Typography variant="caption" display="block" color="textPrimary">
                    {row.publicationName}{row.publisherName ? ` • ${row.publisherName}` : ''}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Vol: {row.volume || '-'}, Issue: {row.issue || '-'}, pp: {row.pages || '-'}
                  </Typography>
                </TableCell>
                <TableCell>{row.publicationType}</TableCell>
                <TableCell>
                  <Chip label={row.indexing} size="small" color="primary" variant="outlined" />
                  {row.quartile && row.quartile !== 'NA' && (
                    <Chip label={row.quartile} size="small" sx={{ ml: 0.5, bgcolor: '#e3f2fd' }} />
                  )}
                </TableCell>
                <TableCell>{row.impactFactor > 0 ? row.impactFactor : '-'}</TableCell>
                <TableCell>
                  {row.link && (
                    <IconButton href={row.link} target="_blank" size="small" color="secondary" title="Open Link">
                      <LaunchIcon fontSize="small" />
                    </IconButton>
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
            {publications.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No publications found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      {/* FULL SCREEN DIALOG FOR 23 FIELDS */}
      <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? "Edit Research Publication" : "Add Research Publication Details"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>

            {/* 1. Basic Identity */}
            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="primary">1. Basic Info</Typography></Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField select label="Academic Year" fullWidth name="academicYear" value={formData.academicYear} onChange={handleChange}>
                {getAcademicYears().map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 9 }}>
              <TextField label="Faculty Name (As in Paper)" fullWidth name="facultyName" value={formData.facultyName} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Paper Title" fullWidth required multiline rows={2} name="title" value={formData.title} onChange={handleChange} />
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 2. Journal / Conf Details */}
            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="primary">2. Journal/Conference Details</Typography></Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Name of Journal / Conference" fullWidth required name="publicationName" value={formData.publicationName} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Publisher Name" fullWidth name="publisherName" value={formData.publisherName} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Type" fullWidth name="publicationType" value={formData.publicationType} onChange={handleChange}>
                {PUB_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Indexing" fullWidth name="indexing" value={formData.indexing} onChange={handleChange}>
                {INDEXING_OPTIONS.map(i => <MenuItem key={i} value={i}>{i}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 3. Metrics */}
            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="primary">3. Metrics & Indices</Typography></Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField select label="Quartile" fullWidth name="quartile" value={formData.quartile} onChange={handleChange}>
                {QUARTILES.map(q => <MenuItem key={q} value={q}>{q}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField label="Impact Factor" type="number" fullWidth name="impactFactor" value={formData.impactFactor} helperText="Thomson Reuters" onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField label="h-Index" type="number" fullWidth name="hIndex" value={formData.hIndex} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField label="i-10 Index" type="number" fullWidth name="i10Index" value={formData.i10Index} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="ISSN / ISBN No." fullWidth name="issn" value={formData.issn} onChange={handleChange} />
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 4. Volume Info */}
            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="primary">4. Volume & Issue Info</Typography></Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField label="Volume" fullWidth name="volume" value={formData.volume} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField label="Issue" fullWidth name="issue" value={formData.issue} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField label="Year" type="number" fullWidth name="year" value={formData.year} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField label="Pages (pp)" fullWidth name="pages" value={formData.pages} onChange={handleChange} placeholder="e.g. 100-112" />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="DOI" fullWidth name="doi" value={formData.doi} onChange={handleChange} />
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 5. Links & Citations */}
            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="primary">5. Links & Citations</Typography></Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Paper Hyperlink" fullWidth name="link" value={formData.link} onChange={handleChange} placeholder="https://..." />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="APA Format Citation" multiline rows={3} fullWidth name="apaCitation" value={formData.apaCitation} onChange={handleChange} helperText="Paste exact APA string" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="MLA Format Citation" multiline rows={3} fullWidth name="mlaCitation" value={formData.mlaCitation} onChange={handleChange} helperText="Paste exact MLA string" />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant="caption">
                Generate citations here: <Link href="https://scholar.google.com" target="_blank">Google Scholar</Link>
              </Typography>
            </Grid>

            <Grid size={{ xs: 12 }}><Divider /></Grid>

            {/* 6. Others */}
            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="primary">6. Other Details</Typography></Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Date of Publication" type="date" fullWidth required name="dateOfPublication" value={formData.dateOfPublication} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Co-Authors" fullWidth name="coAuthors" value={formData.coAuthors} onChange={handleChange} placeholder="Separate by comma" />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Sponsored By (If any)" fullWidth name="sponsoredBy" value={formData.sponsoredBy} onChange={handleChange} />
            </Grid>

          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: '1px solid #ddd' }}>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save Publication</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Publications;