// client/src/pages/student/HallTicket.tsx
import { useState, useEffect } from 'react';
import { Box, Container, Typography, Table, TableBody, TableCell, TableHead, TableRow, Divider, Button, Alert } from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface HallTicketData {
  allocation: { seatNumber: string | null; examCenter: string | null; academicYear: string; semester: number };
  student: { firstName: string; lastName: string; prn: string } | null;
  enrollments: { course: { courseCode: string; courseName: string; exams: { title: string; examDate: string | null }[] } }[];
}

const HallTicket = () => {
  const [ticket, setTicket] = useState<HallTicketData | null>(null);
  const [error, setError] = useState('');
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    axios.get('/api/exams/hall-tickets/my', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setTicket(res.data))
      .catch((err) => setError(err.response?.data?.message || 'No hall ticket found.'));
  }, [token]);

  return (
    <Container maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #hall-ticket-print, #hall-ticket-print * { visibility: visible; }
          #hall-ticket-print { position: absolute; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <Box className="no-print" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>My Hall Ticket</Typography>
        {ticket && <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>Print</Button>}
      </Box>

      {error && <Alert severity="info">{error}</Alert>}

      {ticket && (
        <Box id="hall-ticket-print" sx={{ p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
          <Typography variant="h6" align="center">Hall Ticket</Typography>
          <Typography variant="body2" align="center" color="text.secondary">
            A.Y. {ticket.allocation.academicYear} &nbsp;|&nbsp; Semester {ticket.allocation.semester}
          </Typography>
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
    </Container>
  );
};

export default HallTicket;
