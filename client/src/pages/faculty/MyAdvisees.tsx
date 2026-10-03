// client/src/pages/faculty/MyAdvisees.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, Avatar, TextField, MenuItem
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { groupStudents } from '../../utils/studentGrouping';
import { getCurrentAcademicYear } from '../../utils/academicYear';

// Includes future years too, so a professor can preview a batch's year label
// after it rolls forward (e.g. S.Y. becoming T.Y. next academic year).
const getViewableAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -2; i < 8; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const getDefaultAcademicYear = getCurrentAcademicYear;

const MyAdvisees = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    const fetchAdvisees = async () => {
      try {
        const res = await axios.get('/api/students/my-advisees', {
          headers: { Authorization: `Bearer ${token}` },
          params: { academicYear }
        });
        setStudents(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdvisees();
  }, [token, academicYear]);

  const groups = groupStudents(students);

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
            My Advisees
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Students you are assigned as Faculty Advisor for.
          </Typography>
        </Box>
        <TextField
          select size="small" sx={{ width: 180, bgcolor: 'white' }} label="Academic Year"
          value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}
        >
          {getViewableAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell></TableCell>
              <TableCell><strong>PRN</strong></TableCell>
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Department</strong></TableCell>
              <TableCell><strong>Year / Division</strong></TableCell>
              <TableCell><strong>Contact</strong></TableCell>
              <TableCell><strong>Email</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {groups.map((group) => (
              <React.Fragment key={`${group.branch}::${group.year}`}>
                <TableRow>
                  <TableCell colSpan={8} sx={{ bgcolor: 'primary.light', py: 0.75 }}>
                    <Typography variant="subtitle2" sx={{ color: 'primary.contrastText', fontWeight: 'bold' }}>
                      {group.branch} — {group.year} ({group.students.length})
                    </Typography>
                  </TableCell>
                </TableRow>
                {group.students.map((row: any) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Avatar sx={{ width: 32, height: 32 }}>{row.firstName?.[0]}</Avatar>
                    </TableCell>
                    <TableCell>{row.prn}</TableCell>
                    <TableCell>{row.firstName} {row.lastName}</TableCell>
                    <TableCell>{row.department}</TableCell>
                    <TableCell>{row.currentYear}{row.division ? ` / ${row.division}` : ''}</TableCell>
                    <TableCell>{row.contactNo || '-'}</TableCell>
                    <TableCell>{row.user?.email}</TableCell>
                    <TableCell>
                      <Chip label={row.status} size="small" color={row.status === 'Active' ? 'success' : 'default'} variant="outlined" />
                    </TableCell>
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
            {!loading && students.length === 0 && (
              <TableRow><TableCell colSpan={8} align="center" sx={{ py: 3 }}>No advisees assigned to you yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default MyAdvisees;
