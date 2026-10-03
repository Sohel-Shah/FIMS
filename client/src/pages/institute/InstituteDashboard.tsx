// client/src/pages/institute/InstituteDashboard.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Paper, Grid, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import PeopleIcon from '@mui/icons-material/People';
import ScienceIcon from '@mui/icons-material/Science';
import ApartmentIcon from '@mui/icons-material/Apartment';
import BuildIcon from '@mui/icons-material/Build';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface DepartmentSummary {
  department: string;
  sanctionedIntake: number | null;
  establishedYear: number | null;
  hodName: string | null;
  facultyCount: number;
  studentCount: number;
  labCount: number;
  infraAssetCount: number;
}
interface Summary {
  kpis: {
    totalFaculty: number; totalStudents: number; totalLabs: number;
    totalAssets: number; openMaintenanceRequests: number; totalDepartments: number;
  };
  departments: DepartmentSummary[];
}

const KpiCard = ({ title, value, icon, color }: any) => (
  <Paper elevation={2} sx={{ p: 3, display: 'flex', alignItems: 'center', height: '100%' }}>
    <Box sx={{ p: 1.5, borderRadius: '50%', bgcolor: `${color}.light`, color: `${color}.main`, mr: 2 }}>
      {icon}
    </Box>
    <Box>
      <Typography variant="h5" fontWeight="bold">{value}</Typography>
      <Typography variant="body2" color="text.secondary">{title}</Typography>
    </Box>
  </Paper>
);

const InstituteDashboard = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/institute/summary', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setSummary(res.data))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <Box sx={{ p: 6, textAlign: 'center' }}><CircularProgress /></Box>;
  if (!summary) return <Box sx={{ p: 6, textAlign: 'center' }}>Unable to load institute summary.</Box>;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3 }}>Institute at a Glance</Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <KpiCard title="Departments" value={summary.kpis.totalDepartments} icon={<AccountBalanceIcon />} color="primary" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <KpiCard title="Faculty" value={summary.kpis.totalFaculty} icon={<PeopleIcon />} color="secondary" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <KpiCard title="Students" value={summary.kpis.totalStudents} icon={<SchoolIcon />} color="success" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <KpiCard title="Laboratories" value={summary.kpis.totalLabs} icon={<ScienceIcon />} color="info" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <KpiCard title="Infrastructure Assets" value={summary.kpis.totalAssets} icon={<ApartmentIcon />} color="warning" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <KpiCard title="Open Maintenance Requests" value={summary.kpis.openMaintenanceRequests} icon={<BuildIcon />} color="error" />
        </Grid>
      </Grid>

      <Typography variant="h6" sx={{ mb: 2 }}>Departments</Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Department</strong></TableCell>
              <TableCell><strong>HOD</strong></TableCell>
              <TableCell><strong>Sanctioned Intake</strong></TableCell>
              <TableCell><strong>Established</strong></TableCell>
              <TableCell><strong>Faculty</strong></TableCell>
              <TableCell><strong>Students</strong></TableCell>
              <TableCell><strong>Labs</strong></TableCell>
              <TableCell><strong>Assets</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {summary.departments.map((d) => (
              <TableRow key={d.department} hover>
                <TableCell>{d.department}</TableCell>
                <TableCell>{d.hodName || '-'}</TableCell>
                <TableCell>{d.sanctionedIntake ?? '-'}</TableCell>
                <TableCell>{d.establishedYear ?? '-'}</TableCell>
                <TableCell>{d.facultyCount}</TableCell>
                <TableCell>{d.studentCount}</TableCell>
                <TableCell>{d.labCount}</TableCell>
                <TableCell>{d.infraAssetCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default InstituteDashboard;
