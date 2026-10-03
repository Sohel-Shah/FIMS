// client/src/pages/library/LibraryIssueDesk.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, Button, Chip, MenuItem, Grid, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Alert, Divider
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Book { id: string; title: string; author: string; availableCopies: number; }
interface Member { id: string; firstName: string; lastName: string; label: string; }
interface Issue {
  id: string; issueDate: string; dueDate: string; returnDate: string | null; status: string;
  fineAmount: number; finePaid: boolean;
  book: { title: string };
  student: { firstName: string; lastName: string; prn: string } | null;
  faculty: { firstName: string; lastName: string; empId: string } | null;
}

const defaultDueDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
};

const LibraryIssueDesk = () => {
  const [memberType, setMemberType] = useState<'student' | 'faculty'>('student');
  const [memberQuery, setMemberQuery] = useState('');
  const [memberResults, setMemberResults] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const [bookQuery, setBookQuery] = useState('');
  const [bookResults, setBookResults] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const [dueDate, setDueDate] = useState(defaultDueDate());
  const [issued, setIssued] = useState<Issue[]>([]);
  const [overdue, setOverdue] = useState<Issue[]>([]);
  const [unpaidFines, setUnpaidFines] = useState<Issue[]>([]);
  const [message, setMessage] = useState('');

  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const loadLists = async () => {
    const [issuedRes, overdueRes, returnedRes] = await Promise.all([
      axios.get('/api/library/issues', { headers, params: { status: 'Issued' } }),
      axios.get('/api/library/reports/overdue', { headers }),
      axios.get('/api/library/issues', { headers, params: { status: 'Returned' } })
    ]);
    setIssued(issuedRes.data);
    setOverdue(overdueRes.data);
    setUnpaidFines(returnedRes.data.filter((i: Issue) => i.fineAmount > 0 && !i.finePaid));
  };
  useEffect(() => { loadLists(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!memberQuery) { setMemberResults([]); return; }
    const t = setTimeout(async () => {
      if (memberType === 'student') {
        const res = await axios.get('/api/students', { headers, params: { query: memberQuery } });
        setMemberResults(res.data.map((s: any) => ({ id: s.id, firstName: s.firstName, lastName: s.lastName, label: `${s.firstName} ${s.lastName} (${s.prn})` })));
      } else {
        const res = await axios.get('/api/profile/search', { headers, params: { query: memberQuery } });
        setMemberResults(res.data.map((f: any) => ({ id: f.id, firstName: f.firstName, lastName: f.lastName, label: `${f.firstName} ${f.lastName} (${f.empId})` })));
      }
    }, 300);
    return () => clearTimeout(t);
  }, [memberQuery, memberType]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!bookQuery) { setBookResults([]); return; }
    const t = setTimeout(async () => {
      const res = await axios.get('/api/library/books', { headers, params: { search: bookQuery } });
      setBookResults(res.data);
    }, 300);
    return () => clearTimeout(t);
  }, [bookQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleIssue = async () => {
    if (!selectedMember || !selectedBook || !dueDate) { alert('Select a member, a book, and a due date.'); return; }
    try {
      const body: any = { bookId: selectedBook.id, dueDate };
      if (memberType === 'student') body.studentId = selectedMember.id; else body.facultyId = selectedMember.id;
      await axios.post('/api/library/issues', body, { headers });
      setMessage(`Issued "${selectedBook.title}" to ${selectedMember.label}.`);
      setSelectedMember(null); setMemberQuery(''); setMemberResults([]);
      setSelectedBook(null); setBookQuery(''); setBookResults([]);
      loadLists();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error issuing book.');
    }
  };

  const handleReturn = async (id: string) => {
    try {
      const res = await axios.put(`/api/library/issues/${id}/return`, {}, { headers });
      if (res.data.fineAmount > 0) setMessage(`Returned. Fine due: ${res.data.fineAmount}`);
      loadLists();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error returning book.');
    }
  };

  const handleFineAction = async (id: string, waive: boolean) => {
    try {
      await axios.put(`/api/library/issues/${id}/fine`, { waive }, { headers });
      loadLists();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error updating fine.');
    }
  };

  const memberLabel = (i: Issue) => i.student ? `${i.student.firstName} ${i.student.lastName} (${i.student.prn})` : i.faculty ? `${i.faculty.firstName} ${i.faculty.lastName} (${i.faculty.empId})` : '-';

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Library Issue Desk</Typography>
        <Typography variant="body2" color="text.secondary">Issue and return books, track overdue fines.</Typography>
      </Box>

      {message && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>Issue a Book</Typography>
        <Grid container spacing={2} alignItems="flex-start">
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField select size="small" fullWidth label="Member Type" value={memberType} onChange={(e) => { setMemberType(e.target.value as any); setSelectedMember(null); setMemberQuery(''); }}>
              <MenuItem value="student">Student</MenuItem>
              <MenuItem value="faculty">Faculty</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField size="small" fullWidth label={selectedMember ? 'Selected Member' : 'Search Member'} value={selectedMember ? selectedMember.label : memberQuery} onChange={(e) => { setSelectedMember(null); setMemberQuery(e.target.value); }} />
            {!selectedMember && memberResults.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                {memberResults.map((m) => <Chip key={m.id} label={m.label} size="small" onClick={() => setSelectedMember(m)} clickable />)}
              </Box>
            )}
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField size="small" fullWidth label={selectedBook ? 'Selected Book' : 'Search Book'} value={selectedBook ? selectedBook.title : bookQuery} onChange={(e) => { setSelectedBook(null); setBookQuery(e.target.value); }} />
            {!selectedBook && bookResults.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                {bookResults.map((b) => (
                  <Chip key={b.id} label={`${b.title} (${b.availableCopies} avail.)`} size="small" onClick={() => b.availableCopies > 0 && setSelectedBook(b)} clickable color={b.availableCopies > 0 ? 'default' : 'error'} />
                ))}
              </Box>
            )}
          </Grid>
          <Grid size={{ xs: 12, sm: 1 }}>
            <TextField size="small" fullWidth type="date" label="Due Date" InputLabelProps={{ shrink: true }} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </Grid>
        </Grid>
        <Button variant="contained" sx={{ mt: 2 }} onClick={handleIssue}>Issue Book</Button>
      </Paper>

      <Typography variant="h6" sx={{ mb: 1 }}>Currently Issued ({issued.length})</Typography>
      <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Book</strong></TableCell><TableCell><strong>Borrower</strong></TableCell>
              <TableCell><strong>Issue Date</strong></TableCell><TableCell><strong>Due Date</strong></TableCell><TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {issued.map((i) => (
              <TableRow key={i.id} hover>
                <TableCell>{i.book.title}</TableCell>
                <TableCell>{memberLabel(i)}</TableCell>
                <TableCell>{new Date(i.issueDate).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(i.dueDate).toLocaleDateString()}</TableCell>
                <TableCell><Button size="small" onClick={() => handleReturn(i.id)}>Return</Button></TableCell>
              </TableRow>
            ))}
            {issued.length === 0 && <TableRow><TableCell colSpan={5} align="center">No books currently issued.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Divider sx={{ mb: 3 }} />

      <Typography variant="h6" sx={{ mb: 1 }}>Overdue ({overdue.length})</Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Book</strong></TableCell><TableCell><strong>Borrower</strong></TableCell>
              <TableCell><strong>Due Date</strong></TableCell><TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {overdue.map((i) => (
              <TableRow key={i.id} hover>
                <TableCell>{i.book.title}</TableCell>
                <TableCell>{memberLabel(i)}</TableCell>
                <TableCell>{new Date(i.dueDate).toLocaleDateString()}</TableCell>
                <TableCell><Button size="small" color="error" onClick={() => handleReturn(i.id)}>Return</Button></TableCell>
              </TableRow>
            ))}
            {overdue.length === 0 && <TableRow><TableCell colSpan={4} align="center">Nothing overdue.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      {unpaidFines.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>Unpaid Fines ({unpaidFines.length})</Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow><TableCell><strong>Book</strong></TableCell><TableCell><strong>Borrower</strong></TableCell><TableCell><strong>Fine</strong></TableCell><TableCell><strong>Action</strong></TableCell></TableRow>
              </TableHead>
              <TableBody>
                {unpaidFines.map((i) => (
                  <TableRow key={i.id} hover>
                    <TableCell>{i.book.title}</TableCell>
                    <TableCell>{memberLabel(i)}</TableCell>
                    <TableCell>{i.fineAmount}</TableCell>
                    <TableCell>
                      <Button size="small" onClick={() => handleFineAction(i.id, false)}>Mark Paid</Button>
                      <Button size="small" color="warning" onClick={() => handleFineAction(i.id, true)}>Waive</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Container>
  );
};

export default LibraryIssueDesk;
