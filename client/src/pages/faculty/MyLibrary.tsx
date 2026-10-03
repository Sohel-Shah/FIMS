// client/src/pages/faculty/MyLibrary.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Issue {
  id: string; issueDate: string; dueDate: string; returnDate: string | null; status: string;
  fineAmount: number; finePaid: boolean;
  book: { title: string; author: string };
}

const STATUS_COLORS: Record<string, 'warning' | 'success' | 'error'> = { Issued: 'warning', Returned: 'success', Lost: 'error' };

const MyLibrary = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    axios.get('/api/library/my-issues', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setIssues(res.data))
      .catch((err) => console.error(err));
  }, [token]);

  const unpaidFine = issues.reduce((s, i) => s + (i.fineAmount > 0 && !i.finePaid ? i.fineAmount : 0), 0);

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>My Library</Typography>
        <Typography variant="body2" color="text.secondary">
          Books currently borrowed and your issue history.
          {unpaidFine > 0 && <> &nbsp;<Chip size="small" color="error" label={`Unpaid fines: ${unpaidFine}`} /></>}
        </Typography>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Book</strong></TableCell>
              <TableCell><strong>Issue Date</strong></TableCell>
              <TableCell><strong>Due Date</strong></TableCell>
              <TableCell><strong>Return Date</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Fine</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {issues.map((i) => (
              <TableRow key={i.id} hover>
                <TableCell>{i.book.title} — {i.book.author}</TableCell>
                <TableCell>{new Date(i.issueDate).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(i.dueDate).toLocaleDateString()}</TableCell>
                <TableCell>{i.returnDate ? new Date(i.returnDate).toLocaleDateString() : '-'}</TableCell>
                <TableCell><Chip size="small" label={i.status} color={STATUS_COLORS[i.status]} variant="outlined" /></TableCell>
                <TableCell>{i.fineAmount > 0 ? `${i.fineAmount}${i.finePaid ? ' (paid)' : ''}` : '-'}</TableCell>
              </TableRow>
            ))}
            {issues.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No library activity yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default MyLibrary;
