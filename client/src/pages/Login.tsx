// src/pages/Login.tsx
import { useState } from 'react';
import { 
  Box, Card, CardContent, TextField, Button, Typography, 
  Container, Alert, CircularProgress 
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { loginSuccess } from '../store/authSlice';
import { Link } from 'react-router-dom';

const Login = () => {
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
      // 1. Call the Backend
      // Note: We use relative path '/api' because we set up the proxy in vite.config.ts
      const response = await axios.post('/api/auth/login', {
        email: email.trim(),
        password
      });

      const user = response.data.user;
      const token = response.data.token;

      // 2. Dispatch to Redux Store
      dispatch(loginSuccess({ user, token }));

      // 3. Route according to role
      if (user.role === 'SUPERADMIN' || user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (user.role === 'STUDENT') {
        navigate('/student/dashboard');
      } else if (user.role === 'LIBRARIAN') {
        navigate('/library/catalog');
      } else if (user.role === 'INFRA_STAFF') {
        navigate('/infra/management');
      } else {
        navigate('/dashboard');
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
              <Typography variant="h4" component="h1" gutterBottom fontWeight="bold" color="primary">
                FIMS Login
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Faculty Information Management System
              </Typography>
              <Link to="/" style={{ textDecoration: 'none', color: '#999', fontSize: '0.8rem' }}>
                &larr; Back to Home
              </Link>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <TextField
                label="Email Address"
                type="email"
                fullWidth
                required
                margin="normal"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                sx={{ mt: 3, py: 1.5 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>
              <Box textAlign="center" sx={{ mt: 1.5 }}>
                <Button 
                  size="small" 
                  variant="text" 
                  color="secondary"
                  onClick={() => {
                    setEmail('superadmin@coeptech.ac.in');
                    setPassword('Super@123');
                    setError('');
                  }}
                  sx={{ textTransform: 'none', fontSize: '0.8rem' }}
                >
                  ⚡ Autofill Super Admin Credentials
                </Button>
              </Box>
              <Box textAlign="center" sx={{ mt: 1 }}>
                <Link to="/register" style={{ textDecoration: 'none', color: '#1976d2' }}>
                Don't have an account? Register here
                </Link>
              </Box>
              <Box textAlign="center" sx={{ mt: 1 }}>
                <Link to="/student" style={{ textDecoration: 'none', color: '#666' }}>
                Student? Login to the Student Portal
                </Link>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default Login;