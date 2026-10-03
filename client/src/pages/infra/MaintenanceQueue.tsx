// client/src/pages/infra/MaintenanceQueue.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Chip, MenuItem, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Button, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface MaintenanceRequest {
  id: string;
  issue: string;
  status: string;
  reportedAt: string;
  resolutionNotes: string | null;
  equipment: { name: string; lab: { name: string; department: string } };
  reportedByFaculty: { firstName: string; lastName: string; empId: string } | null;
  reportedByStudent: { firstName: string; lastName: string; prn: string } | null;
}

const STATUS_FILTERS = ['All', 'Open', 'In Progress', 'Resolved'];

const MaintenanceQueue = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState('Open');
  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolveStatus, setResolveStatus] = useState('Resolved');
  const [resolutionNotes, setResolutionNotes] = useState('');

  const load = async () => {
    const params = statusFilter !== 'All' ? { status: statusFilter } : {};
    const res = await axios.get('/api/infrastructure/maintenance-requests', { headers, params });
    setRequests(res.data);
  };
  useEffect(() => { load(); }, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const openResolve = (id: string) => {
    setResolvingId(id);
    setResolveStatus('Resolved');
    setResolutionNotes('');
    setResolveOpen(true);
  };

  const submitResolve = async () => {
    if (!resolvingId) return;
    try {
      await axios.put(`/api/infrastructure/maintenance-requests/${resolvingId}/resolve`, { status: resolveStatus, resolutionNotes }, { headers });
      setResolveOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error updating request.');
    }
  };

  const reporterName = (r: MaintenanceRequest) => {
    if (r.reportedByFaculty) return `${r.reportedByFaculty.firstName} ${r.reportedByFaculty.lastName} (${r.reportedByFaculty.empId})`;
    if (r.reportedByStudent) return `${r.reportedByStudent.firstName} ${r.reportedByStudent.lastName} (${r.reportedByStudent.prn})`;
    return 'Unknown';
  };

  const statusColor = (s: string) => s === 'Open' ? 'error' : s === 'In Progress' ? 'warning' : 'success';

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Maintenance Queue</Typography>
          <Typography variant="body2" color="text.secondary">Fault reports across every lab and department.</Typography>
        </Box>
        <TextField select size="small" label="Status" sx={{ minWidth: 160 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          {STATUS_FILTERS.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Equipment</strong></TableCell>
              <TableCell><strong>Lab / Department</strong></TableCell>
              <TableCell><strong>Issue</strong></TableCell>
              <TableCell><strong>Reported By</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.equipment?.name}</TableCell>
                <TableCell>{r.equipment?.lab?.name} ({r.equipment?.lab?.department})</TableCell>
                <TableCell>{r.issue}</TableCell>
                <TableCell>{reporterName(r)}</TableCell>
                <TableCell><Chip size="small" label={r.status} color={statusColor(r.status)} /></TableCell>
                <TableCell>
                  {r.status !== 'Resolved' && <Button size="small" variant="outlined" onClick={() => openResolve(r.id)}>Update</Button>}
                </TableCell>
              </TableRow>
            ))}
            {requests.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No maintenance requests found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={resolveOpen} onClose={() => setResolveOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Update Maintenance Request</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField select label="Status" fullWidth value={resolveStatus} onChange={(e) => setResolveStatus(e.target.value)}>
            <MenuItem value="In Progress">In Progress</MenuItem>
            <MenuItem value="Resolved">Resolved</MenuItem>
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

export default MaintenanceQueue;
