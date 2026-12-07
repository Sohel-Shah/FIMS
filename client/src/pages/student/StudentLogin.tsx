// client/src/pages/student/StudentLogin.tsx
import React, { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Container, Alert, CircularProgress
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { loginSuccess } from '../../store/authSlice';

const StudentLogin = () => {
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
      const response = await axios.post('/api/auth/login', { email, password });

      const user = response.data.user;
      const token = response.data.token;

      dispatch(loginSuccess({ user, token }));

      if (user.role === 'SUPERADMIN' || user.role === 'ADMIN') {
        navigate('/admin/students');
      } else if (user.role === 'FACULTY') {
        navigate('/dashboard');
      } else {
        navigate('/student/dashboard');
      }

    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your network.');
    } finally {
      setLoading(false);
    }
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
        <Card elevation={4} sx={{ width: '100%', p: 2 }}>
          <CardContent>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Typography variant="h4" component="h1" gutterBottom fontWeight="bold" color="secondary">
                SIMS Login
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Student Information Management System
              </Typography>
              <Link to="/" style={{ textDecoration: 'none', color: '#999', fontSize: '0.8rem' }}>
                &larr; Back to Home
              </Link>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <TextField
                label="PRN / Roll Number or College Email"
                type="text"
                fullWidth
                required
                margin="normal"
                placeholder="Enter PRN (e.g. 612410001) or email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                helperText="Use your Student PRN as username"
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                required
                margin="normal"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                helperText="Default initial password is coep@123"
              />

              <Button
                type="submit"
                variant="contained"
                color="secondary"
                fullWidth
                size="large"
                sx={{ mt: 3, py: 1.5 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>
              <Box textAlign="center" sx={{ mt: 2 }}>
                <Link to="/login" style={{ textDecoration: 'none', color: '#666' }}>
                  Faculty or Admin? Login here
                </Link>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default StudentLogin;
