// client/src/pages/admin/AdminLogin.tsx
import { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Container, Alert, CircularProgress
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { loginSuccess } from '../../store/authSlice';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', { 
        email: email.trim(), 
        password 
      });

      // This portal is for Admin/Superadmin only
      if (response.data.user.role !== 'ADMIN' && response.data.user.role !== 'SUPERADMIN') {
        setError('This login is for Admin staff only. Please use the appropriate portal from the home page.');
        setLoading(false);
        return;
      }

      dispatch(loginSuccess({
        user: response.data.user,
        token: response.data.token
      }));

      navigate('/admin/dashboard');

    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = () => {
    setEmail('superadmin@coeptech.ac.in');
    setPassword('Super@123');
    setError('');
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh'
        }}
      >
        <Card elevation={4} sx={{ width: '100%', p: 2, borderRadius: 3 }}>
          <CardContent>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Typography variant="h4" component="h1" gutterBottom fontWeight="bold" color="primary">
                Admin Login
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Institute Administration Portal
              </Typography>
              <Link to="/" style={{ textDecoration: 'none', color: '#999', fontSize: '0.8rem' }}>
                &larr; Back to Home
              </Link>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <TextField
                label="Email Address or Username"
                type="text"
                fullWidth
                required
                margin="normal"
                value={email}
                placeholder="superadmin@coeptech.ac.in"
                onChange={(e) => setEmail(e.target.value)}
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                required
                margin="normal"
                value={password}
                placeholder="Super@123 or admin123"
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                sx={{ mt: 3, py: 1.5, fontWeight: 700 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>

              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Button 
                  size="small" 
                  variant="outlined" 
                  color="secondary"
                  onClick={handleQuickFill}
                  sx={{ textTransform: 'none', fontSize: '0.82rem' }}
                >
                  ⚡ Autofill Super Admin Credentials
                </Button>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default AdminLogin;
