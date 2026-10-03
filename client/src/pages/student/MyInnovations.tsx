// client/src/pages/student/MyInnovations.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, TextField, MenuItem, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Alert
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

const CATEGORIES = ["Product", "Process", "Software", "Social Innovation", "Startup Idea"];
const STATUS_COLORS: Record<string, 'default' | 'info' | 'success' | 'error'> = {
  Submitted: 'default', UnderReview: 'info', Approved: 'success', Rejected: 'error'
};

interface Mentor { id: string; label: string; }
interface Innovation {
  id: string; title: string; description: string; category: string | null; academicYear: string;
  status: string; reviewRemarks: string | null; ipFiled: boolean;
  mentor: { firstName: string; lastName: string } | null;
}

const MyInnovations = () => {
  const [innovations, setInnovations] = useState<Innovation[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Product');
  const [academicYear, setAcademicYear] = useState('');
  const [mentorQuery, setMentorQuery] = useState('');
  const [mentorResults, setMentorResults] = useState<Mentor[]>([]);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [success, setSuccess] = useState(false);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get('/api/research/innovations/my', { headers });
    setInnovations(res.data);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mentorQuery) { setMentorResults([]); return; }
    const t = setTimeout(async () => {
      const res = await axios.get('/api/profile/search', { headers, params: { query: mentorQuery } });
      setMentorResults(res.data.map((f: any) => ({ id: f.id, label: `${f.firstName} ${f.lastName} (${f.department})` })));
    }, 300);
    return () => clearTimeout(t);
  }, [mentorQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async () => {
    if (!title || !description || !academicYear) { alert('Fill in the title, description and academic year.'); return; }
    try {
      await axios.post('/api/research/innovations', { title, description, category, academicYear, mentorId: selectedMentor?.id }, { headers });
      setSuccess(true);
      setTitle(''); setDescription(''); setAcademicYear('');
      setSelectedMentor(null); setMentorQuery(''); setMentorResults([]);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting innovation.');
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>My Innovations</Typography>
        <Typography variant="body2" color="text.secondary">Submit an innovative idea, product, or startup concept and track its review.</Typography>
      </Box>

      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>Innovation submitted.</Alert>}

      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>New Submission</Typography>
          <TextField label="Title" fullWidth sx={{ mb: 2 }} value={title} onChange={(e) => setTitle(e.target.value)} />
          <TextField label="Description" fullWidth multiline minRows={3} sx={{ mb: 2 }} value={description} onChange={(e) => setDescription(e.target.value)} />
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField select label="Category" fullWidth value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
            <TextField label="Academic Year" fullWidth placeholder="2026-2027" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} />
          </Box>
          <TextField
            size="small" fullWidth label={selectedMentor ? 'Selected Mentor' : 'Search Mentor (optional)'}
            value={selectedMentor ? selectedMentor.label : mentorQuery}
            onChange={(e) => { setSelectedMentor(null); setMentorQuery(e.target.value); }}
            sx={{ mb: 1 }}
          />
          {!selectedMentor && mentorResults.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
              {mentorResults.map((m) => <Chip key={m.id} label={m.label} size="small" onClick={() => setSelectedMentor(m)} clickable />)}
            </Box>
          )}
          <Button variant="contained" onClick={handleSubmit}>Submit</Button>
        </CardContent>
      </Card>

      <Typography variant="h6" sx={{ mb: 1 }}>My Submissions</Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Category</strong></TableCell>
              <TableCell><strong>Mentor</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>IP Filed</strong></TableCell>
              <TableCell><strong>Remarks</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {innovations.map((i) => (
              <TableRow key={i.id} hover>
                <TableCell>{i.title}</TableCell>
                <TableCell>{i.category || '-'}</TableCell>
                <TableCell>{i.mentor ? `${i.mentor.firstName} ${i.mentor.lastName}` : '-'}</TableCell>
                <TableCell><Chip size="small" label={i.status} color={STATUS_COLORS[i.status]} /></TableCell>
                <TableCell>{i.ipFiled ? <Chip size="small" label="Filed" color="success" variant="outlined" /> : '-'}</TableCell>
                <TableCell>{i.reviewRemarks || '-'}</TableCell>
              </TableRow>
            ))}
            {innovations.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No innovations submitted yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default MyInnovations;
