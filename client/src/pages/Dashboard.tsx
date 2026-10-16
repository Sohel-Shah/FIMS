import { useEffect, useState } from 'react';
import { Box, Typography, Paper, CircularProgress, Container, Button, Tooltip } from '@mui/material';
import Grid from '@mui/material/Grid'; // Standard Import
import { 
  CurrencyRupee, Description, School, Group, Assessment, Science, Bolt as BoltIcon 
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingType, setDownloadingType] = useState<'detailed' | 'short' | null>(null);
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

  const handleDownloadCv = async (type: 'detailed' | 'short') => {
    try {
      setDownloadingType(type);
      const response = await axios.get(`/api/profile/report/cv/${type}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const facultyName = stats?.userName?.replace(/[^a-zA-Z0-9_-]/g, '_') || 'Faculty';
      const filename = `${facultyName}_${type === 'detailed' ? 'Detailed_CV' : 'Short_CV'}.pdf`;
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert(`Error downloading ${type} CV`);
    } finally {
      setDownloadingType(null);
    }
  };

  if (loading) return <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>;

  // Helper for Card Design
  const StatCard = ({ title, value, icon, color }: any) => (
    <Paper elevation={3} sx={{ p: 3, display: 'flex', alignItems: 'center', height: '100%', borderRadius: 2 }}>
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Welcome back, {stats?.userName} 👋
        </Typography>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Tooltip title="Download complete academic curriculum vitae with all publications, grants & patents">
            <span>
              <Button
                variant="contained"
                color="primary"
                startIcon={downloadingType === 'detailed' ? <CircularProgress size={18} color="inherit" /> : <Description />}
                onClick={() => handleDownloadCv('detailed')}
                disabled={downloadingType !== null}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {downloadingType === 'detailed' ? 'Generating CV...' : 'Download Detailed CV'}
              </Button>
            </span>
          </Tooltip>

          <Tooltip title="Download crisp 2-page executive summary resume / bio-sketch">
            <span>
              <Button
                variant="contained"
                color="success"
                startIcon={downloadingType === 'short' ? <CircularProgress size={18} color="inherit" /> : <BoltIcon />}
                onClick={() => handleDownloadCv('short')}
                disabled={downloadingType !== null}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {downloadingType === 'short' ? 'Generating CV...' : 'Download Short CV'}
              </Button>
            </span>
          </Tooltip>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Row 1: The Big Numbers */}
        <Grid size={{ xs: 12, md: 6 }}>
          <StatCard 
            title="Total Research Grants Received" 
            value={`₹ ${(stats?.totalGrant || 0).toLocaleString('en-IN')}`} 
            icon={<CurrencyRupee fontSize="large" />} 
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