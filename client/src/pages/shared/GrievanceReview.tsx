// client/src/pages/shared/GrievanceReview.tsx
// Quad-mounted: reachable from FIMS (/grievances/review), Admin
// (/admin/grievances), Library (/library/grievances), and Infrastructure
// (/infra/grievances). No client-side role branching - GET /api/grievances
// already filters server-side to exactly what the caller may see (HOD's own
// department Academic/Other, INFRA_STAFF's Infrastructure queue, etc.), same
// trust model as ReportMaintenance.tsx.
import { useState, useEffect } from 'react';
import {
  Container, Typography, Chip, MenuItem, TextField, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Grievance {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  deadline: string | null;
  submittedAt: string;
  student: { firstName: string; lastName: string; prn: string; department: string };
}

const statusColor = (s: string) => s === 'Open' ? 'default' : s === 'InProgress' ? 'warning' : s === 'Resolved' ? 'success' : 'error';

const GrievanceReview = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [grievances, setGrievances] = useState<Grievance[]>([]);

  const [deadlineOpen, setDeadlineOpen] = useState(false);
  const [deadlineTargetId, setDeadlineTargetId] = useState<string | null>(null);
  const [deadline, setDeadline] = useState('');

  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolveTargetId, setResolveTargetId] = useState<string | null>(null);
  const [resolveStatus, setResolveStatus] = useState('Resolved');
  const [resolutionNotes, setResolutionNotes] = useState('');

  const load = async () => {
    const res = await axios.get('/api/grievances', { headers });
    setGrievances(res.data);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openDeadline = (id: string) => { setDeadlineTargetId(id); setDeadline(''); setDeadlineOpen(true); };
  const submitDeadline = async () => {
    if (!deadlineTargetId || !deadline) return;
    try {
      await axios.put(`/api/grievances/${deadlineTargetId}/deadline`, { deadline }, { headers });
      setDeadlineOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error setting deadline.');
    }
  };

  const openResolve = (id: string) => { setResolveTargetId(id); setResolveStatus('Resolved'); setResolutionNotes(''); setResolveOpen(true); };
  const submitResolve = async () => {
    if (!resolveTargetId) return;
    try {
      await axios.put(`/api/grievances/${resolveTargetId}/resolve`, { status: resolveStatus, resolutionNotes }, { headers });
      setResolveOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error resolving grievance.');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 1 }}>Grievance Review</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Grievances routed to you. Set a deadline to acknowledge one, then mark it resolved once addressed.
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Student</strong></TableCell>
              <TableCell><strong>Category</strong></TableCell>
              <TableCell><strong>Subject</strong></TableCell>
              <TableCell><strong>Submitted</strong></TableCell>
              <TableCell><strong>Deadline</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {grievances.map((g) => (
              <TableRow key={g.id} hover>
                <TableCell>{g.student.firstName} {g.student.lastName} ({g.student.prn})</TableCell>
                <TableCell>{g.category}</TableCell>
                <TableCell>{g.subject}</TableCell>
                <TableCell>{new Date(g.submittedAt).toLocaleDateString()}</TableCell>
                <TableCell>{g.deadline ? new Date(g.deadline).toLocaleDateString() : '-'}</TableCell>
                <TableCell><Chip size="small" label={g.status} color={statusColor(g.status)} /></TableCell>
                <TableCell>
                  {g.status === 'Open' && <Button size="small" variant="outlined" onClick={() => openDeadline(g.id)}>Set Deadline</Button>}
                  {g.status === 'InProgress' && <Button size="small" variant="outlined" onClick={() => openResolve(g.id)}>Resolve</Button>}
                </TableCell>
              </TableRow>
            ))}
            {grievances.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No grievances in your queue.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={deadlineOpen} onClose={() => setDeadlineOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Set Resolution Deadline</DialogTitle>
        <DialogContent dividers sx={{ mt: 1 }}>
          <TextField
            label="Deadline" type="date" fullWidth required
            InputLabelProps={{ shrink: true }}
            value={deadline} onChange={(e) => setDeadline(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeadlineOpen(false)}>Cancel</Button>
          <Button onClick={submitDeadline} variant="contained">Set Deadline</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={resolveOpen} onClose={() => setResolveOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Resolve Grievance</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField select label="Outcome" fullWidth value={resolveStatus} onChange={(e) => setResolveStatus(e.target.value)}>
            <MenuItem value="Resolved">Resolved</MenuItem>
            <MenuItem value="Rejected">Rejected</MenuItem>
          </TextField>
          <TextField label="Resolution Notes" fullWidth multiline rows={3} value={resolutionNotes} onChange={(e) => setResolutionNotes(e.target.value)} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setResolveOpen(false)}>Cancel</Button>
          <Button onClick={submitResolve} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default GrievanceReview;
