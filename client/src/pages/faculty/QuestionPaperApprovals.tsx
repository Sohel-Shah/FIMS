// client/src/pages/faculty/QuestionPaperApprovals.tsx
// Department-scoped question paper approval queue. Any faculty can view the
// page, but Approve/Reject only work for HOD/admin - the server enforces
// this via checkHodOrAdminAccess regardless of what's shown here.
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, MenuItem, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Button, Link, Dialog,
  DialogTitle, DialogContent, DialogActions, Alert
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear } from '../../utils/academicYear';

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

const getViewableAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -2; i < 8; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};
const getDefaultAcademicYear = getCurrentAcademicYear;

interface Exam {
  id: string; title: string; examType: string; totalMarks: number; paperUrl: string | null;
  course: { courseCode: string; courseName: string; department: string; academicYear: string };
}

const QuestionPaperApprovals = () => {
  const [department, setDepartment] = useState('Mechanical Engineering');
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [exams, setExams] = useState<Exam[]>([]);
  const [isHOD, setIsHOD] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<Exam | null>(null);
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    try {
      const res = await axios.get('/api/exams/approvals', { headers, params: { department, academicYear } });
      setExams(res.data);
      setError('');
    } catch (err: any) {
      setExams([]);
      setError(err.response?.data?.message || 'Error loading pending approvals.');
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN' || user?.role === 'SUPERADMIN') { setIsHOD(true); return; }
    axios.get('/api/profile/me', { headers }).then((res) => setIsHOD(!!res.data.isHOD)).catch(() => setIsHOD(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [department, academicYear]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleApprove = async (exam: Exam) => {
    try {
      await axios.put(`/api/exams/${exam.id}/approve`, {}, { headers });
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error approving exam.');
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    try {
      await axios.put(`/api/exams/${rejectTarget.id}/reject`, { moderationRemarks: remarks }, { headers });
      setRejectTarget(null);
      setRemarks('');
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error rejecting exam.');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Question Paper Approvals</Typography>
        <Typography variant="body2" color="text.secondary">
          Question papers submitted for approval, department-wide. Only the department's HOD or an admin can approve/reject.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField select size="small" label="Department" sx={{ width: 240, bgcolor: 'white' }} value={department} onChange={(e) => setDepartment(e.target.value)}>
          {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Academic Year" sx={{ width: 180, bgcolor: 'white' }} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
          {getViewableAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
      </Box>

      {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}
      {!isHOD && (
        <Alert severity="info" sx={{ mb: 2 }}>
          You can view the queue, but only the department's HOD or an admin can approve/reject.
        </Alert>
      )}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Course</strong></TableCell>
              <TableCell><strong>Exam</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Total Marks</strong></TableCell>
              <TableCell><strong>Paper</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {exams.map((exam) => (
              <TableRow key={exam.id} hover>
                <TableCell>{exam.course.courseCode} — {exam.course.courseName}</TableCell>
                <TableCell>{exam.title}</TableCell>
                <TableCell><Chip size="small" label={exam.examType} variant="outlined" /></TableCell>
                <TableCell>{exam.totalMarks}</TableCell>
                <TableCell>{exam.paperUrl ? <Link href={`/${exam.paperUrl}`} target="_blank" rel="noopener">View</Link> : '-'}</TableCell>
                <TableCell>
                  {isHOD ? (
                    <>
                      <Button size="small" color="success" onClick={() => handleApprove(exam)}>Approve</Button>
                      <Button size="small" color="error" onClick={() => setRejectTarget(exam)}>Reject</Button>
                    </>
                  ) : '-'}
                </TableCell>
              </TableRow>
            ))}
            {exams.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No papers pending approval.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={!!rejectTarget} onClose={() => setRejectTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Reject Question Paper</DialogTitle>
        <DialogContent dividers sx={{ mt: 1 }}>
          <TextField label="Moderation Remarks" fullWidth multiline minRows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setRejectTarget(null)}>Cancel</Button>
          <Button onClick={handleReject} variant="contained" color="error">Reject</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default QuestionPaperApprovals;
