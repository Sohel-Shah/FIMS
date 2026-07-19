// client/src/pages/Dashboard.tsx
import { useEffect, useState } from 'react';
import { Box, Typography, Paper, CircularProgress, Container } from '@mui/material';
import Grid from '@mui/material/Grid'; // Standard Import
import { 
  AttachMoney, Description, School, Group, Assessment, Science 
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/api/profile/dashboard-stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (error) {
        console.error("Error loading stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  if (loading) return <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>;

  // Helper for Card Design
  const StatCard = ({ title, value, icon, color }: any) => (
    <Paper elevation={3} sx={{ p: 3, display: 'flex', alignItems: 'center', height: '100%' }}>
      <Box sx={{ p: 2, borderRadius: '50%', bgcolor: `${color}.light`, color: `${color}.main`, mr: 3 }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="h4" fontWeight="bold">{value}</Typography>
        <Typography variant="body1" color="text.secondary">{title}</Typography>
      </Box>
    </Paper>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        Welcome back, {stats?.userName} 👋
      </Typography>

      <Grid container spacing={3}>
        {/* Row 1: The Big Numbers */}
        <Grid size={{ xs: 12, md: 6 }}>
          <StatCard 
            title="Total Research Grants Received" 
            value={`₹ ${stats?.totalGrant.toLocaleString()}`} 
            icon={<AttachMoney fontSize="large" />} 
            color="success" 
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <StatCard 
            title="Total Citations (Research Impact)" 
            value={stats?.totalCitations} 
            icon={<Assessment fontSize="large" />} 
            color="info" 
          />
        </Grid>

        {/* Row 2: Counts */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard 
            title="Publications" 
            value={stats?.counts.publications} 
            icon={<Description fontSize="large" />} 
            color="primary" 
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard 
            title="Active Projects" 
            value={stats?.counts.projects} 
            icon={<Science fontSize="large" />} 
            color="secondary" 
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard 
            title="Students Guided" 
            value={stats?.counts.students} 
            icon={<Group fontSize="large" />} 
            color="warning" 
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard 
            title="FDPs / Training" 
            value={stats?.counts.trainings} 
            icon={<School fontSize="large" />} 
            color="error" 
          />
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;