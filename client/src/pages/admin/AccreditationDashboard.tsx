// client/src/pages/admin/AccreditationDashboard.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, Button, Chip, MenuItem, Paper, Grid, Card, CardContent,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Peo { id: string; peoId: string; description: string; department: string; }
interface Audit { id: string; department: string; academicYear: string; auditDate: string; auditors: string | null; findings: string; actionTaken: string | null; status: string; }
interface Dashboard {
  facultyCount: number; phdFacultyCount: number; studentCount: number;
  publicationCount: number; patentCount: number; projectCount: number;
  labCount: number; openAuditCount: number;
}

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

const getAuditYears = () => {
  const years: string[] = [];
  const current = new Date().getFullYear();
  for (let i = -1; i < 10; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const initialPeoForm = { peoId: '', description: '' };
const initialAuditForm = { academicYear: '', auditDate: '', auditors: '', findings: '', actionTaken: '', status: 'Open' };

const AUDIT_STATUS_COLORS: Record<string, 'warning' | 'success'> = { Open: 'warning', Closed: 'success' };

const AccreditationDashboard = () => {
  const [department, setDepartment] = useState(DEPARTMENTS[0]);

  const [dashboard, setDashboard] = useState<Dashboard | null>(null);

  const [vision, setVision] = useState('');
  const [mission, setMission] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [peos, setPeos] = useState<Peo[]>([]);
  const [peoDialogOpen, setPeoDialogOpen] = useState(false);
  const [editingPeoId, setEditingPeoId] = useState<string | null>(null);
  const [peoForm, setPeoForm] = useState(initialPeoForm);

  const [audits, setAudits] = useState<Audit[]>([]);
  const [auditYear, setAuditYear] = useState('All Years');
  const [auditDialogOpen, setAuditDialogOpen] = useState(false);
  const [editingAuditId, setEditingAuditId] = useState<string | null>(null);
  const [auditForm, setAuditForm] = useState(initialAuditForm);

  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const loadAll = async () => {
    const [profileRes, peosRes, auditsRes, dashRes] = await Promise.all([
      axios.get('/api/accreditation/profile', { headers, params: { department } }),
      axios.get('/api/accreditation/peos', { headers, params: { department } }),
      axios.get('/api/accreditation/audits', { headers, params: { department, academicYear: auditYear === 'All Years' ? undefined : auditYear } }),
      axios.get('/api/accreditation/dashboard', { headers, params: { department } })
    ]);
    setVision(profileRes.data?.vision || '');
    setMission(profileRes.data?.mission || '');
    setPeos(peosRes.data);
    setAudits(auditsRes.data);
    setDashboard(dashRes.data);
  };
  useEffect(() => { loadAll(); }, [department, auditYear]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Vision & Mission ---
  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await axios.put('/api/accreditation/profile', { department, vision, mission }, { headers });
      loadAll();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving vision/mission.');
    } finally {
      setSavingProfile(false);
    }
  };

  // --- PEO CRUD ---
  const openAddPeo = () => { setEditingPeoId(null); setPeoForm(initialPeoForm); setPeoDialogOpen(true); };
  const openEditPeo = (p: Peo) => { setEditingPeoId(p.id); setPeoForm({ peoId: p.peoId, description: p.description }); setPeoDialogOpen(true); };
  const handleSavePeo = async () => {
    if (!peoForm.peoId || !peoForm.description) { alert('PEO ID and description are required.'); return; }
    try {
      if (editingPeoId) await axios.put(`/api/accreditation/peos/${editingPeoId}`, peoForm, { headers });
      else await axios.post('/api/accreditation/peos', { ...peoForm, department }, { headers });
      setPeoDialogOpen(false);
      loadAll();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving PEO.');
    }
  };
  const handleDeletePeo = async (id: string) => {
    if (!confirm('Delete this PEO?')) return;
    try {
      await axios.delete(`/api/accreditation/peos/${id}`, { headers });
      loadAll();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting PEO.');
    }
  };

  // --- Academic Audit CRUD ---
  const openAddAudit = () => { setEditingAuditId(null); setAuditForm(initialAuditForm); setAuditDialogOpen(true); };
  const openEditAudit = (a: Audit) => {
    setEditingAuditId(a.id);
    setAuditForm({ academicYear: a.academicYear, auditDate: a.auditDate.split('T')[0], auditors: a.auditors || '', findings: a.findings, actionTaken: a.actionTaken || '', status: a.status });
    setAuditDialogOpen(true);
  };
  const handleSaveAudit = async () => {
    if (!auditForm.academicYear || !auditForm.auditDate || !auditForm.findings) { alert('Academic year, audit date and findings are required.'); return; }
    try {
      if (editingAuditId) await axios.put(`/api/accreditation/audits/${editingAuditId}`, auditForm, { headers });
      else await axios.post('/api/accreditation/audits', { ...auditForm, department }, { headers });
      setAuditDialogOpen(false);
      loadAll();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving academic audit.');
    }
  };

  // --- NBA report downloads (reuses FacultySearch.tsx's exact pattern/endpoints) ---
  const downloadPdf = async (endpoint: string, filename: string) => {
    try {
      const response = await axios.get(`${endpoint}?department=${department}`, {
        headers, responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      alert('Error downloading report');
    }
  };

  const summaryCards = dashboard ? [
    { label: 'Faculty', value: dashboard.facultyCount },
    { label: 'Ph.D Faculty', value: dashboard.phdFacultyCount },
    { label: 'Students', value: dashboard.studentCount },
    { label: 'Publications', value: dashboard.publicationCount },
    { label: 'Patents', value: dashboard.patentCount },
    { label: 'Projects', value: dashboard.projectCount },
    { label: 'Laboratories', value: dashboard.labCount },
    { label: 'Open Audits', value: dashboard.openAuditCount },
  ] : [];

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Accreditation</Typography>
        <Typography variant="body2" color="text.secondary">Vision &amp; Mission, Program Educational Objectives, Academic Audits, and NBA reports.</Typography>
      </Box>

      <TextField select size="small" label="Department" sx={{ width: 260, mb: 3, bgcolor: 'white' }} value={department} onChange={(e) => setDepartment(e.target.value)}>
        {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
      </TextField>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {summaryCards.map((c) => (
          <Grid size={{ xs: 6, sm: 4, md: 2.4 }} key={c.label}>
            <Card variant="outlined">
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h5" fontWeight="bold" color="primary">{c.value}</Typography>
                <Typography variant="caption" color="text.secondary">{c.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Vision & Mission */}
      <Paper variant="outlined" sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Vision &amp; Mission</Typography>
        <TextField label="Vision" fullWidth multiline minRows={2} value={vision} onChange={(e) => setVision(e.target.value)} sx={{ mb: 2 }} />
        <TextField label="Mission" fullWidth multiline minRows={2} value={mission} onChange={(e) => setMission(e.target.value)} sx={{ mb: 2 }} />
        <Button variant="contained" onClick={handleSaveProfile} disabled={savingProfile}>Save</Button>
      </Paper>

      {/* Program Educational Objectives */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6">Program Educational Objectives</Typography>
        <Button variant="outlined" startIcon={<AddIcon />} onClick={openAddPeo}>Add PEO</Button>
      </Box>
      <TableContainer component={Paper} variant="outlined" sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>PEO</strong></TableCell><TableCell><strong>Description</strong></TableCell><TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {peos.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>{p.peoId}</TableCell>
                <TableCell>{p.description}</TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => openEditPeo(p)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDeletePeo(p.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {peos.length === 0 && <TableRow><TableCell colSpan={3} align="center" sx={{ py: 3 }}>No PEOs defined yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Academic Audits */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6">Academic Audits</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField select size="small" label="Academic Year" sx={{ width: 200 }} value={auditYear} onChange={(e) => setAuditYear(e.target.value)}>
            <MenuItem value="All Years">All Years</MenuItem>
            {getAuditYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
          </TextField>
          <Button variant="outlined" startIcon={<AddIcon />} onClick={openAddAudit}>Add Audit</Button>
        </Box>
      </Box>
      <TableContainer component={Paper} variant="outlined" sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Academic Year</strong></TableCell><TableCell><strong>Audit Date</strong></TableCell>
              <TableCell><strong>Auditors</strong></TableCell><TableCell><strong>Status</strong></TableCell><TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {audits.map((a) => (
              <TableRow key={a.id} hover>
                <TableCell>{a.academicYear}</TableCell>
                <TableCell>{new Date(a.auditDate).toLocaleDateString()}</TableCell>
                <TableCell>{a.auditors || '-'}</TableCell>
                <TableCell><Chip size="small" label={a.status} color={AUDIT_STATUS_COLORS[a.status]} /></TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => openEditAudit(a)}><EditIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {audits.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No academic audits recorded yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      {/* NBA Reports */}
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>NBA Reports</Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => downloadPdf('/api/profile/report/nba-5-8', `${department}_NBA_Criteria5-8.pdf`)}>
            Download NBA Criteria 5-8 Report
          </Button>
          <Button variant="outlined" startIcon={<DownloadIcon />} onClick={() => downloadPdf('/api/profile/report/department', `${department}_Table5A.pdf`)}>
            Download Table 5A
          </Button>
        </Box>
      </Paper>

      {/* PEO Dialog */}
      <Dialog open={peoDialogOpen} onClose={() => setPeoDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>{editingPeoId ? 'Edit PEO' : 'Add PEO'}</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="PEO ID" placeholder="PEO1" fullWidth required value={peoForm.peoId} onChange={(e) => setPeoForm({ ...peoForm, peoId: e.target.value })} />
          <TextField label="Description" fullWidth multiline minRows={3} required value={peoForm.description} onChange={(e) => setPeoForm({ ...peoForm, description: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPeoDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSavePeo} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Audit Dialog */}
      <Dialog open={auditDialogOpen} onClose={() => setAuditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>{editingAuditId ? 'Edit Academic Audit' : 'Add Academic Audit'}</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Academic Year" placeholder="2026-2027" fullWidth required value={auditForm.academicYear} onChange={(e) => setAuditForm({ ...auditForm, academicYear: e.target.value })} />
          <TextField label="Audit Date" type="date" fullWidth required InputLabelProps={{ shrink: true }} value={auditForm.auditDate} onChange={(e) => setAuditForm({ ...auditForm, auditDate: e.target.value })} />
          <TextField label="Auditors" fullWidth value={auditForm.auditors} onChange={(e) => setAuditForm({ ...auditForm, auditors: e.target.value })} />
          <TextField label="Findings" fullWidth multiline minRows={3} required value={auditForm.findings} onChange={(e) => setAuditForm({ ...auditForm, findings: e.target.value })} />
          <TextField label="Action Taken" fullWidth multiline minRows={2} value={auditForm.actionTaken} onChange={(e) => setAuditForm({ ...auditForm, actionTaken: e.target.value })} />
          <TextField select label="Status" fullWidth value={auditForm.status} onChange={(e) => setAuditForm({ ...auditForm, status: e.target.value })}>
            <MenuItem value="Open">Open</MenuItem>
            <MenuItem value="Closed">Closed</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAuditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveAudit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AccreditationDashboard;
