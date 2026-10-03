// client/src/pages/institute/InstituteLogin.tsx
// No role check at all - open to every authenticated role, including
// STUDENT, unlike every other portal login in this app.
import { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Container, Alert, CircularProgress
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { loginSuccess } from '../../store/authSlice';

const InstituteLogin = () => {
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

      dispatch(loginSuccess({
        user: response.data.user,
        token: response.data.token
      }));

      navigate('/institute/dashboard');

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
                Institute Login
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Open to everyone - students, faculty, and staff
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
            </form>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default InstituteLogin;
