// client/src/pages/student/MyCGPA.tsx
import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, Card, CardContent, Grid, Button, Divider
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

const MyCGPA = () => {
  const [results, setResults] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const user = useSelector((state: RootState) => state.auth.user);
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      axios.get('/api/academics/my-results', { headers }),
      axios.get('/api/academics/my-courses', { headers })
    ]).then(([resultsRes, coursesRes]) => {
      setResults(resultsRes.data);
      setEnrollments(coursesRes.data);
    }).catch((err) => console.error(err));
  }, [token]);

  const latest = results[results.length - 1];

  return (
    <Box>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #transcript-print, #transcript-print * { visibility: visible; }
          #transcript-print { position: absolute; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <Box className="no-print" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          My CGPA
        </Typography>
        <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>Print Transcript</Button>
      </Box>

      <Box id="transcript-print">
        <Box className="no-print">
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card sx={{ bgcolor: 'secondary.main', color: 'white' }}>
                <CardContent>
                  <Typography variant="h3" fontWeight="bold">{latest ? latest.cgpa.toFixed(2) : '-'}</Typography>
                  <Typography variant="subtitle1">Current CGPA</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h3" fontWeight="bold">{latest ? latest.sgpa.toFixed(2) : '-'}</Typography>
                  <Typography variant="subtitle1" color="text.secondary">Latest Semester SGPA</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>

        <Box sx={{ display: 'none', '@media print': { display: 'block' }, textAlign: 'center', mb: 2 }}>
          <Typography variant="h6">Official Transcript</Typography>
          <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
        </Box>

        <Typography variant="h6" sx={{ mb: 1 }}>Semester Results</Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Semester</strong></TableCell>
                <TableCell><strong>Academic Year</strong></TableCell>
                <TableCell><strong>SGPA</strong></TableCell>
                <TableCell><strong>CGPA</strong></TableCell>
                <TableCell><strong>Result</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {results.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell>Semester {r.semester}</TableCell>
                  <TableCell>{r.academicYear}</TableCell>
                  <TableCell>{r.sgpa.toFixed(2)}</TableCell>
                  <TableCell>{r.cgpa.toFixed(2)}</TableCell>
                  <TableCell>
                    <Chip label={r.result} size="small" color={r.result === 'Pass' || r.result === 'Distinction' ? 'success' : 'error'} variant="outlined" />
                  </TableCell>
                </TableRow>
              ))}
              {results.length === 0 && (
                <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No semester results published yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h6" sx={{ mb: 1 }}>Course Grades</Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Course</strong></TableCell>
                <TableCell><strong>Academic Year</strong></TableCell>
                <TableCell><strong>Semester</strong></TableCell>
                <TableCell><strong>Credits</strong></TableCell>
                <TableCell><strong>Grade</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {enrollments.map((e) => (
                <TableRow key={e.id} hover>
                  <TableCell>{e.course?.courseCode} — {e.course?.courseName}</TableCell>
                  <TableCell>{e.academicYear}</TableCell>
                  <TableCell>{e.semester}</TableCell>
                  <TableCell>{e.course?.credits ?? '-'}</TableCell>
                  <TableCell>{e.grade || '-'}</TableCell>
                </TableRow>
              ))}
              {enrollments.length === 0 && (
                <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No course enrollments yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ display: 'none', '@media print': { display: 'block' } }}>
          <Divider sx={{ my: 3 }} />
          <Typography variant="body2">This is a system-generated transcript. Official transcripts require Controller of Examination signature and seal.</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default MyCGPA;
