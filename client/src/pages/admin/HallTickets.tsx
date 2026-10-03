// client/src/pages/admin/HallTickets.tsx
// Admin/SuperAdmin: bulk-generate exam seat allocations for a department +
// academic year + semester, then view/print each student's hall ticket.
import { useState } from 'react';
import {
  Box, Container, Typography, TextField, MenuItem, Button, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Alert, Dialog,
  DialogTitle, DialogContent, Divider
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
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

interface Allocation { id: string; studentId: string; seatNumber: string | null; examCenter: string | null; }
interface HallTicketData {
  allocation: Allocation;
  student: { firstName: string; lastName: string; prn: string } | null;
  enrollments: { course: { courseCode: string; courseName: string; exams: { title: string; examDate: string | null }[] } }[];
}

const HallTickets = () => {
  const [department, setDepartment] = useState('Mechanical Engineering');
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [semester, setSemester] = useState('5');
  const [examCenter, setExamCenter] = useState('');
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [message, setMessage] = useState('');
  const [ticket, setTicket] = useState<HallTicketData | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const handleGenerate = async () => {
    try {
      const res = await axios.post('/api/exams/hall-tickets/generate', { department, academicYear, semester, examCenter }, { headers });
      setAllocations(res.data.allocations);
      setMessage(res.data.message);
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Error generating hall tickets.');
      setAllocations([]);
    }
  };

  const handleView = async (studentId: string) => {
    const res = await axios.get('/api/exams/hall-tickets', { headers, params: { studentId, academicYear, semester } });
    setTicket(res.data);
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Hall Tickets</Typography>
        <Typography variant="body2" color="text.secondary">
          Bulk-generate exam seat allocations for a department, academic year, and semester.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <TextField select size="small" label="Department" sx={{ width: 220 }} value={department} onChange={(e) => setDepartment(e.target.value)}>
          {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Academic Year" sx={{ width: 160 }} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
          {getViewableAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
        <TextField size="small" label="Semester" type="number" sx={{ width: 120 }} value={semester} onChange={(e) => setSemester(e.target.value)} />
        <TextField size="small" label="Exam Center (optional)" sx={{ width: 220 }} value={examCenter} onChange={(e) => setExamCenter(e.target.value)} />
        <Button variant="contained" onClick={handleGenerate}>Generate Hall Tickets</Button>
      </Box>

      {message && <Alert severity={allocations.length > 0 ? 'success' : 'warning'} sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Seat Number</strong></TableCell>
              <TableCell><strong>Exam Center</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {allocations.map((a) => (
              <TableRow key={a.id} hover>
                <TableCell>{a.seatNumber}</TableCell>
                <TableCell>{a.examCenter || '-'}</TableCell>
                <TableCell><Button size="small" onClick={() => handleView(a.studentId)}>View / Print</Button></TableCell>
              </TableRow>
            ))}
            {allocations.length === 0 && <TableRow><TableCell colSpan={3} align="center" sx={{ py: 3 }}>No hall tickets generated yet for this selection.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={!!ticket} onClose={() => setTicket(null)} maxWidth="sm" fullWidth>
        <style>{`
          @media print {
            body * { visibility: hidden; }
            #hall-ticket-print, #hall-ticket-print * { visibility: visible; }
            #hall-ticket-print { position: fixed; top: 0; left: 0; width: 100%; }
            .no-print { display: none !important; }
          }
        `}</style>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Hall Ticket
          <Button className="no-print" size="small" startIcon={<PrintIcon />} onClick={() => window.print()}>Print</Button>
        </DialogTitle>
        <DialogContent dividers>
          {ticket && (
            <Box id="hall-ticket-print" sx={{ p: 1 }}>
              <Typography variant="h6" align="center">Hall Ticket</Typography>
              <Typography variant="body2" align="center" color="text.secondary">A.Y. {academicYear} &nbsp;|&nbsp; Semester {semester}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography><strong>Name:</strong> {ticket.student?.firstName} {ticket.student?.lastName}</Typography>
              <Typography><strong>PRN:</strong> {ticket.student?.prn}</Typography>
              <Typography><strong>Seat Number:</strong> {ticket.allocation.seatNumber}</Typography>
              <Typography><strong>Exam Center:</strong> {ticket.allocation.examCenter || '-'}</Typography>
              <Divider sx={{ my: 2 }} />
              <Table size="small">
                <TableHead>
                  <TableRow><TableCell><strong>Course</strong></TableCell><TableCell><strong>Exam Date</strong></TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {ticket.enrollments.map((e, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{e.course.courseCode} — {e.course.courseName}</TableCell>
                      <TableCell>{e.course.exams[0]?.examDate ? new Date(e.course.exams[0].examDate).toLocaleDateString() : 'TBA'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default HallTickets;
