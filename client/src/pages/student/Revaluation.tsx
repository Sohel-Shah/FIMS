// client/src/pages/student/Revaluation.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Alert
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Enrollment { courseId: string; academicYear: string; semester: number; course: { courseCode: string; courseName: string }; }
interface RevaluationRequest {
  id: string; reason: string; status: string; requestedAt: string; revisedMarks: number | null; remarks: string | null;
  course: { courseCode: string; courseName: string };
}

const STATUS_COLORS: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
  Pending: 'warning', Approved: 'success', Rejected: 'error', Completed: 'default'
};

const Revaluation = () => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [requests, setRequests] = useState<RevaluationRequest[]>([]);
  const [courseId, setCourseId] = useState('');
  const [reason, setReason] = useState('');
  const [success, setSuccess] = useState(false);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const [enrollRes, reqRes] = await Promise.all([
      axios.get('/api/academics/my-courses', { headers }),
      axios.get('/api/exams/revaluation/my', { headers })
    ]);
    setEnrollments(enrollRes.data);
    setRequests(reqRes.data);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async () => {
    const enrollment = enrollments.find((e) => e.courseId === courseId);
    if (!enrollment || !reason) { alert('Select a course and enter a reason.'); return; }
    try {
      await axios.post('/api/exams/revaluation', {
        courseId: enrollment.courseId, academicYear: enrollment.academicYear, semester: enrollment.semester, reason
      }, { headers });
      setSuccess(true);
      setCourseId('');
      setReason('');
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting revaluation request.');
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Revaluation Requests</Typography>
        <Typography variant="body2" color="text.secondary">
          Request a revaluation for a course and track its status.
        </Typography>
      </Box>

      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>Revaluation request submitted.</Alert>}

      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>New Request</Typography>
          <TextField select label="Course" fullWidth sx={{ mb: 2 }} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            {enrollments.map((e) => (
              <MenuItem key={e.courseId} value={e.courseId}>{e.course.courseCode} — {e.course.courseName} ({e.academicYear}, Sem {e.semester})</MenuItem>
            ))}
          </TextField>
          <TextField label="Reason" fullWidth multiline minRows={3} sx={{ mb: 2 }} value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button variant="contained" onClick={handleSubmit}>Submit Request</Button>
        </CardContent>
      </Card>

      <Typography variant="h6" sx={{ mb: 1 }}>My Requests</Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Course</strong></TableCell>
              <TableCell><strong>Reason</strong></TableCell>
              <TableCell><strong>Requested</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Revised Marks</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.course.courseCode} — {r.course.courseName}</TableCell>
                <TableCell>{r.reason}</TableCell>
                <TableCell>{new Date(r.requestedAt).toLocaleDateString()}</TableCell>
                <TableCell><Chip size="small" label={r.status} color={STATUS_COLORS[r.status]} /></TableCell>
                <TableCell>{r.revisedMarks ?? '-'}</TableCell>
              </TableRow>
            ))}
            {requests.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No revaluation requests yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default Revaluation;
