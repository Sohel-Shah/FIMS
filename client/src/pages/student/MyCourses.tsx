// client/src/pages/student/MyCourses.tsx
import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

const MyCourses = () => {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get('/api/academics/my-courses', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEnrollments(res.data);
      } catch (err) { console.error(err); }
    };
    fetchCourses();
  }, [token]);

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 1 }}>
        My Allocated Subjects
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Subjects allocated and enrolled for you across semesters and CO-PO course rosters.
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Code</strong></TableCell>
              <TableCell><strong>Course Title</strong></TableCell>
              <TableCell><strong>Semester</strong></TableCell>
              <TableCell><strong>Credits</strong></TableCell>
              <TableCell><strong>Academic Year</strong></TableCell>
              <TableCell><strong>Assigned Faculty</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Grade</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {enrollments.map((e) => (
              <TableRow key={e.id} hover>
                <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>{e.course?.courseCode || e.courseCode || '-'}</TableCell>
                <TableCell>{e.course?.courseName || e.courseName || '-'}</TableCell>
                <TableCell>{e.semester ?? e.course?.semester ?? '-'}</TableCell>
                <TableCell>{e.credits ?? e.course?.credits ?? '-'}</TableCell>
                <TableCell>{e.academicYear || '-'}</TableCell>
                <TableCell>{e.facultyName || e.course?.facultyName || 'Unassigned'}</TableCell>
                <TableCell>
                  <Chip label={e.status || 'Enrolled'} size="small" color={(e.status === 'Ongoing' || e.status === 'Enrolled') ? 'success' : e.status === 'Completed' ? 'default' : 'error'} variant="outlined" />
                </TableCell>
                <TableCell>{e.grade || '-'}</TableCell>
              </TableRow>
            ))}
            {enrollments.length === 0 && (
              <TableRow><TableCell colSpan={8} align="center" sx={{ py: 3 }}>No allocated or enrolled subjects on record yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default MyCourses;
