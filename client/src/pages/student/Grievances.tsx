// client/src/pages/student/Grievances.tsx
import { useState, useEffect } from 'react';
import {
  Container, Typography, TextField, Button, MenuItem, Chip, Tabs, Tab, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

const CATEGORIES = ['Academic', 'Infrastructure', 'Library', 'Administrative', 'Other'];

interface Grievance {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  deadline: string | null;
  submittedAt: string;
  resolvedAt: string | null;
  resolutionNotes: string | null;
}

const initialForm = { category: 'Academic', subject: '', description: '' };

const statusColor = (s: string) => s === 'Open' ? 'default' : s === 'InProgress' ? 'warning' : s === 'Resolved' ? 'success' : 'error';

const Grievances = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [tab, setTab] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const res = await axios.get('/api/grievances/my', { headers });
    setGrievances(res.data);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    setSuccess(''); setError('');
    if (!form.subject || !form.description) { setError('Subject and description are required.'); return; }
    try {
      await axios.post('/api/grievances', form, { headers });
      setSuccess('Grievance submitted. The respective authority has been notified.');
      setForm(initialForm);
      load();
      setTab(1);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error submitting grievance.');
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 1 }}>Grievances</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Raise any problem you're facing in the department and track its resolution.
      </Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Raise New" />
        <Tab label="My Grievances" />
      </Tabs>

      {tab === 0 && (
        <Paper variant="outlined" sx={{ p: 3 }}>
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField select label="Category" fullWidth sx={{ mb: 2 }} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <TextField label="Subject" fullWidth sx={{ mb: 2 }} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <TextField label="Description" fullWidth multiline rows={4} sx={{ mb: 2 }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Button variant="contained" onClick={submit}>Submit Grievance</Button>
        </Paper>
      )}

      {tab === 1 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Category</strong></TableCell>
                <TableCell><strong>Subject</strong></TableCell>
                <TableCell><strong>Submitted</strong></TableCell>
                <TableCell><strong>Deadline</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Resolution</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {grievances.map((g) => (
                <TableRow key={g.id} hover>
                  <TableCell>{g.category}</TableCell>
                  <TableCell>{g.subject}</TableCell>
                  <TableCell>{new Date(g.submittedAt).toLocaleDateString()}</TableCell>
                  <TableCell>{g.deadline ? new Date(g.deadline).toLocaleDateString() : 'Not set yet'}</TableCell>
                  <TableCell><Chip size="small" label={g.status} color={statusColor(g.status)} /></TableCell>
                  <TableCell>{g.resolutionNotes || '-'}</TableCell>
                </TableRow>
              ))}
              {grievances.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No grievances raised yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
};

export default Grievances;
