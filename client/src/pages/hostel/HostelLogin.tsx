// client/src/pages/hostel/HostelLogin.tsx
import { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Container, Alert, CircularProgress, Paper, Stack, Chip
} from '@mui/material';
import HotelIcon from '@mui/icons-material/Hotel';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { loginSuccess } from '../../store/authSlice';

const HostelLogin = () => {
  const [email, setEmail] = useState('hostelmanager@coeptech.ac.in');
  const [password, setPassword] = useState('Hostel@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', { email, password });

      const role = response.data.user.role;
      if (role !== 'HOSTEL_MANAGER' && role !== 'ADMIN' && role !== 'SUPERADMIN') {
        setError('This portal is restricted to Hostel Manager & Admin accounts. Faculty and Students cannot access this system.');
        setLoading(false);
        return;
      }

      dispatch(loginSuccess({
        user: response.data.user,
        token: response.data.token
      }));

      navigate('/hostel');

    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0d1b4c 0%, #1a2f6e 50%, #2a3d7c 100%)',
        p: 2
      }}
    >
      <Container maxWidth="sm">
        <Card 
          elevation={8} 
          sx={{ 
            borderRadius: 3, 
            p: { xs: 2, md: 3 },
            boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
            border: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <CardContent>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Box 
                sx={{ 
                  width: 56, 
                  height: 56, 
                  borderRadius: '50%', 
                  bgcolor: 'primary.main', 
                  color: 'white', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  mb: 1.5,
                  boxShadow: '0 4px 12px rgba(13,27,76,0.3)'
                }}
              >
                <HotelIcon sx={{ fontSize: 32 }} />
              </Box>
              <Typography variant="h4" component="h1" gutterBottom fontWeight="bold" color="primary">
                Hostel Administration
              </Typography>
              <Typography variant="body2" color="text.secondary">
                COEP Tech Hostel Admission, Merit List &amp; Room Allotment System
              </Typography>
              <Box sx={{ mt: 1 }}>
                <Link to="/" style={{ textDecoration: 'none', color: '#64748b', fontSize: '0.85rem' }}>
                  &larr; Back to Portal Directory
                </Link>
              </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <TextField
                label="Hostel Manager / Admin Email"
                type="email"
                fullWidth
                required
                margin="normal"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hostelmanager@coeptech.ac.in"
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                required
                margin="normal"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loading}
                sx={{ 
                  mt: 3, 
                  mb: 2, 
                  py: 1.4, 
                  fontWeight: 'bold',
                  bgcolor: '#a91d3a',
                  '&:hover': { bgcolor: '#8a1730' }
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In to Hostel Portal'}
              </Button>
            </form>

            <Paper 
              variant="outlined" 
              sx={{ 
                mt: 2, 
                p: 2, 
                bgcolor: '#f8fafc', 
                borderRadius: 2,
                borderColor: '#e2e8f0' 
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                  DEFAULT AUTHORIZED CREDENTIALS:
                </Typography>
                <Chip label="Chief Warden / Admin" size="small" color="primary" sx={{ height: 20, fontSize: '0.65rem' }} />
              </Stack>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#1e293b' }}>
                <strong>Email:</strong> hostelmanager@coeptech.ac.in<br />
                <strong>Password:</strong> Hostel@123
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                (Or login using your Admin / SuperAdmin credentials)
              </Typography>
            </Paper>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default HostelLogin;
