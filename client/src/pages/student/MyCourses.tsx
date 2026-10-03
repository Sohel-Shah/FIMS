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
        My Courses
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Courses you are currently or have previously been registered for.
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Code</strong></TableCell>
              <TableCell><strong>Course Name</strong></TableCell>
              <TableCell><strong>Semester</strong></TableCell>
              <TableCell><strong>Credits</strong></TableCell>
              <TableCell><strong>Academic Year</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Grade</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {enrollments.map((e) => (
              <TableRow key={e.id} hover>
                <TableCell>{e.course.courseCode}</TableCell>
                <TableCell>{e.course.courseName}</TableCell>
                <TableCell>{e.course.semester}</TableCell>
                <TableCell>{e.course.credits}</TableCell>
                <TableCell>{e.academicYear}</TableCell>
                <TableCell>
                  <Chip label={e.status} size="small" color={e.status === 'Ongoing' ? 'success' : e.status === 'Completed' ? 'default' : 'error'} variant="outlined" />
                </TableCell>
                <TableCell>{e.grade || '-'}</TableCell>
              </TableRow>
            ))}
            {enrollments.length === 0 && (
              <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No course registrations on record yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default MyCourses;
