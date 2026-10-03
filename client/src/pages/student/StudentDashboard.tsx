// client/src/pages/student/StudentDashboard.tsx
import { useState, useEffect } from 'react';
import { Box, Container, Typography, Card, CardContent, Grid, Chip, Avatar, CircularProgress } from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear } from '../../utils/academicYear';

const InfoCard = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Card variant="outlined" sx={{ height: '100%' }}>
    <CardContent>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="h6" fontWeight="bold">{value ?? '-'}</Typography>
    </CardContent>
  </Card>
);

const StudentDashboard = () => {
  const [profile, setProfile] = useState<any>(null);
  const [latestCgpa, setLatestCgpa] = useState<number | null>(null);
  const [attendancePct, setAttendancePct] = useState<number | null>(null);
  const [feeBalance, setFeeBalance] = useState<number | null>(null);
  const [booksIssued, setBooksIssued] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const load = async () => {
      const [profileRes, resultsRes, attendanceRes, feeRes, libraryRes] = await Promise.all([
        axios.get('/api/students/me', { headers }).catch(() => null),
        axios.get('/api/academics/my-results', { headers }).catch(() => null),
        axios.get('/api/academics/my-attendance', { headers, params: { academicYear: getCurrentAcademicYear() } }).catch(() => null),
        axios.get('/api/fees/my-payments', { headers, params: { academicYear: getCurrentAcademicYear() } }).catch(() => null),
        axios.get('/api/library/my-issues', { headers }).catch(() => null)
      ]);

      setProfile(profileRes?.data || null);

      const results = resultsRes?.data || [];
      if (results.length > 0) setLatestCgpa(results[results.length - 1].cgpa);

      const attendance = attendanceRes?.data || [];
      if (attendance.length > 0) {
        const totalLectures = attendance.reduce((s: number, a: any) => s + a.totalLectures, 0);
        const attendedLectures = attendance.reduce((s: number, a: any) => s + a.attendedLectures, 0);
        if (totalLectures > 0) setAttendancePct(Math.round((attendedLectures / totalLectures) * 1000) / 10);
      }

      if (feeRes?.data) setFeeBalance(feeRes.data.balance);

      const issues = libraryRes?.data || [];
      setBooksIssued(issues.filter((i: any) => i.status === 'Issued').length);

      setLoading(false);
    };
    load();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
          {profile?.firstName?.[0]}
        </Avatar>
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Welcome, {profile?.firstName || '...'} 👋
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {profile?.prn} &middot; {profile?.department} &middot; {profile?.currentYear}{profile?.division ? ` / ${profile.division}` : ''}
          </Typography>
        </Box>
      </Box>

      <Typography variant="h6" sx={{ mb: 1.5 }}>Academics</Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 3 }}><InfoCard label="Latest CGPA" value={latestCgpa != null ? latestCgpa.toFixed(2) : 'No results yet'} /></Grid>
        <Grid size={{ xs: 6, sm: 3 }}><InfoCard label="Overall Attendance" value={attendancePct != null ? `${attendancePct}%` : 'No records yet'} /></Grid>
        <Grid size={{ xs: 6, sm: 3 }}><InfoCard label="Admission Batch" value={profile?.admissionYear} /></Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <InfoCard label="Status" value={<Chip label={profile?.status} size="small" color={profile?.status === 'Active' ? 'success' : 'default'} />} />
        </Grid>
      </Grid>

      <Typography variant="h6" sx={{ mb: 1.5 }}>Fees &amp; Library</Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <InfoCard label="Fee Balance" value={feeBalance != null ? `₹ ${feeBalance.toLocaleString()}` : 'N/A'} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <InfoCard label="Books Currently Issued" value={booksIssued ?? 0} />
        </Grid>
      </Grid>

      <Typography variant="h6" sx={{ mb: 1.5 }}>Profile</Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard label="Program" value={profile?.program} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard label="Admission Type" value={profile?.admissionType} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6 }}>
          <InfoCard
            label="Faculty Advisor"
            value={profile?.facultyAdvisor
              ? `${profile.facultyAdvisor.firstName} ${profile.facultyAdvisor.lastName} (${profile.facultyAdvisor.designation})`
              : 'Not assigned yet'}
          />
        </Grid>
      </Grid>
    </Container>
  );
};

export default StudentDashboard;
