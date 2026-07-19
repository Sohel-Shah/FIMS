// client/src/pages/Register.tsx
import { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Container, MenuItem, Alert } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const DEPARTMENTS = [
  "Computer Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "E&TC Engineering",
  "Electrical Engineering",
  "Instrumentation & Control",
  "Mathematics",
  "Physics",
  "Chemistry"
];

const Register = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    department: '',
    email: '',
    password: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post('/api/auth/register', formData);
      alert("Registration Successful! Please Login.");
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Registration failed. Email might be taken.");
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom color="primary" fontWeight="bold">
          Faculty Registration
        </Typography>
        <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 3 }}>
          Create your account to manage your profile
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField 
              required fullWidth label="First Name" name="firstName" 
              onChange={handleChange} 
            />
            <TextField 
              required fullWidth label="Last Name" name="lastName" 
              onChange={handleChange} 
            />
          </Box>

          <TextField 
            select required fullWidth label="Department" name="department" 
            value={formData.department} onChange={handleChange}
          >
            {DEPARTMENTS.map((dept) => (
              <MenuItem key={dept} value={dept}>{dept}</MenuItem>
            ))}
          </TextField>

          <TextField 
            required fullWidth label="Email Address" name="email" type="email" 
            onChange={handleChange} 
          />
          
          <TextField 
            required fullWidth label="Password" name="password" type="password" 
            onChange={handleChange} 
          />
          
          <Button type="submit" fullWidth variant="contained" size="large" sx={{ mt: 2 }}>
            Register
          </Button>

          <Box textAlign="center" sx={{ mt: 2 }}>
            <Link to="/" style={{ textDecoration: 'none', color: '#1976d2' }}>
              Already have an account? <strong>Login here</strong>
            </Link>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;