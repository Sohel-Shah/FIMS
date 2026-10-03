// client/src/pages/student/MyAttendance.tsx
import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, Card, CardContent, Grid, LinearProgress,
  TextField, MenuItem
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear, getAcademicYears } from '../../utils/academicYear';

const MyAttendance = () => {
  const [records, setRecords] = useState<any[]>([]);
  const [academicYear, setAcademicYear] = useState(getCurrentAcademicYear());
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const res = await axios.get('/api/academics/my-attendance', {
          headers: { Authorization: `Bearer ${token}` },
          params: { academicYear }
        });
        setRecords(res.data);
      } catch (err) { console.error(err); }
    };
    fetchAttendance();
  }, [token, academicYear]);

  // Scoped to the selected academic year (the backend already filters by it),
  // so this no longer silently blends multiple years into one percentage.
  const totalLectures = records.reduce((sum, r) => sum + r.totalLectures, 0);
  const totalAttended = records.reduce((sum, r) => sum + r.attendedLectures, 0);
  const overallPct = totalLectures > 0 ? (totalAttended / totalLectures) * 100 : 0;

  const pctColor = (pct: number) => (pct >= 75 ? 'success' : pct >= 60 ? 'warning' : 'error');

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          My Attendance
        </Typography>
        <TextField select size="small" label="Academic Year" sx={{ width: 200 }} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
          {getAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card sx={{ bgcolor: pctColor(overallPct) === 'success' ? 'success.main' : pctColor(overallPct) === 'warning' ? 'warning.main' : 'error.main', color: 'white' }}>
            <CardContent>
              <Typography variant="h3" fontWeight="bold">{records.length > 0 ? overallPct.toFixed(1) : '-'}%</Typography>
              <Typography variant="subtitle1">Overall Attendance ({academicYear})</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Subject</strong></TableCell>
              <TableCell><strong>Semester</strong></TableCell>
              <TableCell><strong>Academic Year</strong></TableCell>
              <TableCell><strong>Attended / Total</strong></TableCell>
              <TableCell sx={{ width: 200 }}><strong>Percentage</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map((r) => {
              const pct = r.totalLectures > 0 ? (r.attendedLectures / r.totalLectures) * 100 : 0;
              return (
                <TableRow key={r.id} hover>
                  <TableCell>{r.subjectName}</TableCell>
                  <TableCell>{r.semester}</TableCell>
                  <TableCell>{r.academicYear}</TableCell>
                  <TableCell>{r.attendedLectures} / {r.totalLectures}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(pct, 100)}
                        color={pctColor(pct)}
                        sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                      />
                      <Chip label={`${pct.toFixed(0)}%`} size="small" color={pctColor(pct)} variant="outlined" />
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
            {records.length === 0 && (
              <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No attendance records on file for {academicYear}.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default MyAttendance;
