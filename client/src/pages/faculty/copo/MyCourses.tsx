// client/src/pages/faculty/copo/MyCourses.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, CardActionArea, Chip, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem
} from '@mui/material';
import Grid from '@mui/material/Grid';
import AddIcon from '@mui/icons-material/Add';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -1; i < 8; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

interface Course {
  id: string;
  courseCode: string;
  courseName: string;
  department: string;
  semester: number;
  academicYear: string;
  faculty?: { firstName: string; lastName: string } | null;
  _count: { courseOutcomes: number; exams: number; enrollments: number };
}

const initialForm = {
  courseCode: '', courseName: '', department: 'Mechanical Engineering',
  semester: '', credits: '3', academicYear: getAcademicYears()[1]
};

const MyCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const token = useSelector((state: RootState) => state.auth.token);
  const navigate = useNavigate();

  const fetchCourses = async () => {
    try {
      const res = await axios.get('/api/copo/courses', { headers: { Authorization: `Bearer ${token}` } });
      setCourses(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, [token]);

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!formData.courseCode || !formData.courseName || !formData.semester) {
      alert('Course code, name, and semester are required.');
      return;
    }
    try {
      await axios.post('/api/copo/courses', formData, { headers: { Authorization: `Bearer ${token}` } });
      setOpen(false);
      setFormData(initialForm);
      fetchCourses();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error creating course.');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
            My Courses
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage course outcomes, CO-PO mapping, exams, marks, and attainment.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Add Course
        </Button>
      </Box>

      <Grid container spacing={3}>
        {courses.map((c) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={c.id}>
            <Card sx={{ height: '100%' }}>
              <CardActionArea sx={{ height: '100%', p: 1 }} onClick={() => navigate(`/my-courses/${c.id}`)}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <MenuBookIcon color="primary" />
                    <Typography variant="h6" fontWeight="bold">{c.courseCode}</Typography>
                  </Box>
                  <Typography variant="body1" gutterBottom>{c.courseName}</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
                    <Chip size="small" label={c.department} variant="outlined" />
                    <Chip size="small" label={`Sem ${c.semester}`} variant="outlined" />
                    <Chip size="small" label={c.academicYear} variant="outlined" />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {c._count.courseOutcomes} CO{c._count.courseOutcomes !== 1 ? 's' : ''} · {c._count.exams} exam{c._count.exams !== 1 ? 's' : ''} · {c._count.enrollments} enrolled
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
        {!loading && courses.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Box textAlign="center" mt={4}>
              <Typography variant="h6" color="text.secondary">No courses yet.</Typography>
              <Typography variant="body2" color="text.secondary">Click "Add Course" to create your first one.</Typography>
            </Box>
          </Grid>
        )}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Add Course</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Course Code" fullWidth required name="courseCode" value={formData.courseCode} onChange={handleChange} placeholder="e.g. ME-301" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Course Name" fullWidth required name="courseName" value={formData.courseName} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Department" fullWidth name="department" value={formData.department} onChange={handleChange}>
                {DEPARTMENTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Academic Year" fullWidth name="academicYear" value={formData.academicYear} onChange={handleChange}>
                {getAcademicYears().map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Semester" type="number" fullWidth required name="semester" value={formData.semester} onChange={handleChange} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Credits" type="number" fullWidth name="credits" value={formData.credits} onChange={handleChange} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save Course</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyCourses;
