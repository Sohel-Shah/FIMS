// client/src/pages/library/LibraryCatalog.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, InputAdornment
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Book {
  id: string; isbn: string | null; title: string; author: string; publisher: string | null;
  edition: string | null; category: string | null; totalCopies: number; availableCopies: number;
}

const initialForm = { isbn: '', title: '', author: '', publisher: '', edition: '', category: '', totalCopies: '1' };

const LibraryCatalog = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get('/api/library/books', { headers, params: { search: search || undefined } });
    setBooks(res.data);
  };
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAdd = () => { setEditingId(null); setForm(initialForm); setOpen(true); };
  const openEdit = (b: Book) => {
    setEditingId(b.id);
    setForm({ isbn: b.isbn || '', title: b.title, author: b.author, publisher: b.publisher || '', edition: b.edition || '', category: b.category || '', totalCopies: String(b.totalCopies) });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.author) { alert('Title and author are required.'); return; }
    try {
      if (editingId) {
        await axios.put(`/api/library/books/${editingId}`, form, { headers });
      } else {
        await axios.post('/api/library/books', form, { headers });
      }
      setOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving book.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this book?')) return;
    try {
      await axios.delete(`/api/library/books/${id}`, { headers });
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting book.');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Library Catalog</Typography>
          <Typography variant="body2" color="text.secondary">Book master data and copy availability.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Add Book</Button>
      </Box>

      <TextField
        size="small" sx={{ width: 320, mb: 3, bgcolor: 'white' }} placeholder="Search by title or author..."
        value={search} onChange={(e) => setSearch(e.target.value)}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }}
      />

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Author</strong></TableCell>
              <TableCell><strong>Category</strong></TableCell>
              <TableCell><strong>ISBN</strong></TableCell>
              <TableCell><strong>Copies</strong></TableCell>
              <TableCell><strong>Available</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {books.map((b) => (
              <TableRow key={b.id} hover>
                <TableCell>{b.title}</TableCell>
                <TableCell>{b.author}</TableCell>
                <TableCell>{b.category || '-'}</TableCell>
                <TableCell>{b.isbn || '-'}</TableCell>
                <TableCell>{b.totalCopies}</TableCell>
                <TableCell><Chip size="small" label={b.availableCopies} color={b.availableCopies > 0 ? 'success' : 'error'} variant="outlined" /></TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => openEdit(b)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(b.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {books.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No books found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>{editingId ? 'Edit Book' : 'Add Book'}</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Title" fullWidth required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <TextField label="Author" fullWidth required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          <TextField label="ISBN" fullWidth value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
          <TextField label="Publisher" fullWidth value={form.publisher} onChange={(e) => setForm({ ...form, publisher: e.target.value })} />
          <TextField label="Edition" fullWidth value={form.edition} onChange={(e) => setForm({ ...form, edition: e.target.value })} />
          <TextField label="Category" fullWidth value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <TextField label="Total Copies" type="number" fullWidth required value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default LibraryCatalog;
