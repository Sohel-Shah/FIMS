// client/src/pages/shared/ReportMaintenance.tsx
// Dual-mounted: reachable from both the FIMS (faculty) and Admin portal
// shells at /report-maintenance and /admin/report-maintenance respectively.
// Lets FACULTY/ADMIN/SUPERADMIN report a fault on lab equipment and see
// their own past reports.
import { useState, useEffect } from 'react';
import {
  Container, Typography, TextField, Button, MenuItem, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Alert
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Equipment { id: string; name: string; lab: { name: string; department: string }; }
interface MyRequest {
  id: string; issue: string; status: string; reportedAt: string;
  equipment: { name: string; lab: { name: string } };
}

const ReportMaintenance = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [equipmentId, setEquipmentId] = useState('');
  const [issue, setIssue] = useState('');
  const [myRequests, setMyRequests] = useState<MyRequest[]>([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadEquipment = async () => {
    const res = await axios.get('/api/infrastructure/equipment', { headers });
    setEquipmentList(res.data);
  };
  const loadMine = async () => {
    const res = await axios.get('/api/infrastructure/maintenance-requests/mine', { headers });
    setMyRequests(res.data);
  };

  useEffect(() => { loadEquipment(); loadMine(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    setSuccess(''); setError('');
    if (!equipmentId || !issue) { setError('Please select equipment and describe the issue.'); return; }
    try {
      await axios.post('/api/infrastructure/maintenance-requests', { equipmentId, issue }, { headers });
      setSuccess('Maintenance request submitted.');
      setEquipmentId(''); setIssue('');
      loadMine();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error submitting request.');
    }
  };

  const statusColor = (s: string) => s === 'Open' ? 'error' : s === 'In Progress' ? 'warning' : 'success';

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 1 }}>Report Maintenance</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Report a fault with lab equipment.</Typography>

      <Paper variant="outlined" sx={{ p: 3, mb: 4 }}>
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <TextField select label="Equipment" fullWidth sx={{ mb: 2 }} value={equipmentId} onChange={(e) => setEquipmentId(e.target.value)}>
          {equipmentList.map((eq) => (
            <MenuItem key={eq.id} value={eq.id}>{eq.name} - {eq.lab?.name} ({eq.lab?.department})</MenuItem>
          ))}
        </TextField>
        <TextField label="Describe the issue" fullWidth multiline rows={3} sx={{ mb: 2 }} value={issue} onChange={(e) => setIssue(e.target.value)} />
        <Button variant="contained" onClick={submit}>Submit Report</Button>
      </Paper>

      <Typography variant="h6" sx={{ mb: 2 }}>My Reported Requests</Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Equipment</strong></TableCell>
              <TableCell><strong>Issue</strong></TableCell>
              <TableCell><strong>Reported</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {myRequests.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.equipment?.name} ({r.equipment?.lab?.name})</TableCell>
                <TableCell>{r.issue}</TableCell>
                <TableCell>{new Date(r.reportedAt).toLocaleDateString()}</TableCell>
                <TableCell><Chip size="small" label={r.status} color={statusColor(r.status)} /></TableCell>
              </TableRow>
            ))}
            {myRequests.length === 0 && <TableRow><TableCell colSpan={4} align="center" sx={{ py: 3 }}>No requests reported yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default ReportMaintenance;
