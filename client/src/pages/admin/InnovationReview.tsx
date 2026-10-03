// client/src/pages/admin/InnovationReview.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, Button, Chip, MenuItem, Paper, Checkbox, FormControlLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getAcademicYears } from '../../utils/academicYear';

interface Innovation {
  id: string; title: string; category: string | null; academicYear: string;
  status: string; reviewRemarks: string | null; ipFiled: boolean; createdAt: string;
  student: { firstName: string; lastName: string; prn: string; department: string };
  mentor: { firstName: string; lastName: string } | null;
}

const STATUS_COLORS: Record<string, 'default' | 'info' | 'success' | 'error'> = {
  Submitted: 'default', UnderReview: 'info', Approved: 'success', Rejected: 'error'
};

const InnovationReview = () => {
  const [innovations, setInnovations] = useState<Innovation[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('All Years');
  const [reviewTarget, setReviewTarget] = useState<Innovation | null>(null);
  const [reviewStatus, setReviewStatus] = useState('UnderReview');
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [ipFiled, setIpFiled] = useState(false);

  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const params: Record<string, string> = {};
    if (statusFilter) params.status = statusFilter;
    if (yearFilter !== 'All Years') params.academicYear = yearFilter;
    const res = await axios.get('/api/research/innovations', { headers, params });
    setInnovations(res.data);
  };
  useEffect(() => { load(); }, [statusFilter, yearFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const openReview = (i: Innovation) => {
    setReviewTarget(i);
    setReviewStatus(i.status === 'Submitted' ? 'UnderReview' : i.status === 'UnderReview' ? 'Approved' : i.status);
    setReviewRemarks(i.reviewRemarks || '');
    setIpFiled(i.ipFiled);
  };

  const handleReview = async () => {
    if (!reviewTarget) return;
    try {
      await axios.put(`/api/research/innovations/${reviewTarget.id}/review`, { status: reviewStatus, reviewRemarks, ipFiled }, { headers });
      setReviewTarget(null);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error reviewing innovation.');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Innovation Review</Typography>
        <Typography variant="body2" color="text.secondary">Review student-submitted innovations and track their status.</Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField select size="small" label="Status" sx={{ width: 220, bgcolor: 'white' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Submitted">Submitted</MenuItem>
          <MenuItem value="UnderReview">Under Review</MenuItem>
          <MenuItem value="Approved">Approved</MenuItem>
          <MenuItem value="Rejected">Rejected</MenuItem>
        </TextField>
        <TextField select size="small" label="Academic Year" sx={{ width: 200, bgcolor: 'white' }} value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
          <MenuItem value="All Years">All Years</MenuItem>
          {getAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Student</strong></TableCell><TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Category</strong></TableCell><TableCell><strong>Mentor</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell><TableCell><strong>IP Filed</strong></TableCell><TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {innovations.map((i) => (
              <TableRow key={i.id} hover>
                <TableCell>{i.student.firstName} {i.student.lastName} ({i.student.prn})</TableCell>
                <TableCell>{i.title}</TableCell>
                <TableCell>{i.category || '-'}</TableCell>
                <TableCell>{i.mentor ? `${i.mentor.firstName} ${i.mentor.lastName}` : '-'}</TableCell>
                <TableCell><Chip size="small" label={i.status} color={STATUS_COLORS[i.status]} /></TableCell>
                <TableCell>{i.ipFiled ? <Chip size="small" label="Filed" color="success" variant="outlined" /> : '-'}</TableCell>
                <TableCell><Button size="small" onClick={() => openReview(i)}>Review</Button></TableCell>
              </TableRow>
            ))}
            {innovations.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No innovations found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={!!reviewTarget} onClose={() => setReviewTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Review Innovation</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField select label="Status" fullWidth value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)}>
            <MenuItem value="UnderReview">Under Review</MenuItem>
            <MenuItem value="Approved">Approved</MenuItem>
            <MenuItem value="Rejected">Rejected</MenuItem>
          </TextField>
          <TextField label="Review Remarks" fullWidth multiline minRows={3} value={reviewRemarks} onChange={(e) => setReviewRemarks(e.target.value)} />
          <FormControlLabel control={<Checkbox checked={ipFiled} onChange={(e) => setIpFiled(e.target.checked)} />} label="IPR / Patent filing initiated" />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setReviewTarget(null)}>Cancel</Button>
          <Button onClick={handleReview} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default InnovationReview;
