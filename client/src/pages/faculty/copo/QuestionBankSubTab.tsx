// client/src/pages/faculty/copo/QuestionBankSubTab.tsx
// Standalone reusable question repository - not linked to ExamQuestion.
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const DIFFICULTY_COLORS: Record<string, 'success' | 'warning' | 'error'> = { Easy: 'success', Medium: 'warning', Hard: 'error' };

interface CourseOutcome { id: string; coNumber: string; }
interface QuestionBankItem {
  id: string; questionText: string; courseOutcomeId: string | null;
  marks: number | null; unit: string | null; difficulty: string | null;
}

const QuestionBankSubTab = ({ courseId, outcomes }: { courseId: string; outcomes: CourseOutcome[] }) => {
  const [items, setItems] = useState<QuestionBankItem[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ questionText: '', courseOutcomeId: '', marks: '', unit: '', difficulty: '' });
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get(`/api/teaching/courses/${courseId}/question-bank`, { headers });
    setItems(res.data);
  };
  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAdd = () => {
    setEditingId(null);
    setForm({ questionText: '', courseOutcomeId: '', marks: '', unit: '', difficulty: '' });
    setOpen(true);
  };

  const openEdit = (i: QuestionBankItem) => {
    setEditingId(i.id);
    setForm({
      questionText: i.questionText, courseOutcomeId: i.courseOutcomeId || '',
      marks: i.marks !== null ? String(i.marks) : '', unit: i.unit || '', difficulty: i.difficulty || ''
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.questionText) { alert('Question text is required.'); return; }
    try {
      if (editingId) {
        await axios.put(`/api/teaching/question-bank/${editingId}`, form, { headers });
      } else {
        await axios.post(`/api/teaching/courses/${courseId}/question-bank`, form, { headers });
      }
      setOpen(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving question.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this question from the bank?')) return;
    try {
      await axios.delete(`/api/teaching/question-bank/${id}`, { headers });
      load();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  const coNumber = (id: string | null) => outcomes.find((o) => o.id === id)?.coNumber || '-';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Add Question</Button>
      </Box>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Question</strong></TableCell>
              <TableCell><strong>CO</strong></TableCell>
              <TableCell><strong>Unit</strong></TableCell>
              <TableCell><strong>Marks</strong></TableCell>
              <TableCell><strong>Difficulty</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((i) => (
              <TableRow key={i.id} hover>
                <TableCell>{i.questionText}</TableCell>
                <TableCell>{coNumber(i.courseOutcomeId)}</TableCell>
                <TableCell>{i.unit || '-'}</TableCell>
                <TableCell>{i.marks ?? '-'}</TableCell>
                <TableCell>{i.difficulty ? <Chip size="small" label={i.difficulty} color={DIFFICULTY_COLORS[i.difficulty]} /> : '-'}</TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => openEdit(i)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(i.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No questions in the bank yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? 'Edit Question' : 'Add Question'}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Question Text" fullWidth required multiline minRows={2} value={form.questionText} onChange={(e) => setForm({ ...form, questionText: e.target.value })} />
          <TextField select label="Course Outcome" fullWidth value={form.courseOutcomeId} onChange={(e) => setForm({ ...form, courseOutcomeId: e.target.value })}>
            <MenuItem value="">Not linked</MenuItem>
            {outcomes.map((o) => <MenuItem key={o.id} value={o.id}>{o.coNumber}</MenuItem>)}
          </TextField>
          <TextField label="Unit" fullWidth value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          <TextField label="Marks" type="number" fullWidth value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} />
          <TextField select label="Difficulty" fullWidth value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
            <MenuItem value="">Not specified</MenuItem>
            {DIFFICULTIES.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QuestionBankSubTab;
