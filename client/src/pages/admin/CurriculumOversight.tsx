// client/src/pages/admin/CurriculumOversight.tsx
import { useState, useEffect } from 'react';
import {
  Container, Typography, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Plan {
  id: string; department: string; academicYear: string; status: string;
  _count: { courseEntries: number };
}

const CurriculumOversight = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [plans, setPlans] = useState<Plan[]>([]);

  const load = async () => {
    const res = await axios.get('/api/curriculum/plans', { headers });
    setPlans(res.data);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const approve = async (id: string) => {
    if (!confirm('Approve this curriculum plan? It cannot be edited afterward.')) return;
    try {
      await axios.put(`/api/curriculum/plans/${id}/approve`, {}, { headers });
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error approving plan.');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 1 }}>Curriculum Oversight</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Curriculum plans across every department, drafted by each HOD.</Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Department</strong></TableCell>
              <TableCell><strong>Academic Year</strong></TableCell>
              <TableCell><strong>Courses</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {plans.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>{p.department}</TableCell>
                <TableCell>{p.academicYear}</TableCell>
                <TableCell>{p._count?.courseEntries ?? 0}</TableCell>
                <TableCell><Chip size="small" label={p.status} color={p.status === 'Approved' ? 'success' : 'default'} /></TableCell>
                <TableCell>
                  {p.status !== 'Approved' && <Button size="small" variant="outlined" onClick={() => approve(p.id)}>Approve</Button>}
                </TableCell>
              </TableRow>
            ))}
            {plans.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 3 }}>No curriculum plans found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default CurriculumOversight;
