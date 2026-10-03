// client/src/pages/faculty/copo/ExamsTab.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
  Accordion, AccordionSummary, AccordionDetails, Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

const EXAM_TYPES = ['Internal', 'Mid Semester', 'End Semester', 'Assignment'];

const STATUS_COLORS: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
  Draft: 'default', Submitted: 'warning', Approved: 'success', Rejected: 'error'
};

interface CourseOutcome { id: string; coNumber: string; }
interface ExamQuestion { id: string; label: string; maxMarks: number; courseOutcomeId: string | null; courseOutcome?: { coNumber: string } | null; }
interface Exam {
  id: string; title: string; examType: string; totalMarks: number; questions: ExamQuestion[];
  status: string; paperUrl: string | null; moderationRemarks: string | null;
}

const ExamsTab = ({ courseId, outcomes }: { courseId: string; outcomes: CourseOutcome[] }) => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [examForm, setExamForm] = useState({ title: '', examType: 'Internal', totalMarks: '20', examDate: '' });
  const [questionForms, setQuestionForms] = useState<Record<string, { label: string; maxMarks: string; courseOutcomeId: string }>>({});
  const [submitExamId, setSubmitExamId] = useState<string | null>(null);
  const [submitFile, setSubmitFile] = useState<File | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const res = await axios.get(`/api/copo/courses/${courseId}/exams`, { headers });
    setExams(res.data);
  };

  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreateExam = async () => {
    if (!examForm.title || !examForm.totalMarks) { alert('Title and total marks are required.'); return; }
    try {
      await axios.post(`/api/copo/courses/${courseId}/exams`, examForm, { headers });
      setExamDialogOpen(false);
      setExamForm({ title: '', examType: 'Internal', totalMarks: '20', examDate: '' });
      load();
    } catch (err) {
      alert('Error creating exam.');
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!confirm('Delete this exam and all its questions/marks?')) return;
    await axios.delete(`/api/copo/exams/${id}`, { headers });
    load();
  };

  const getQuestionForm = (examId: string) =>
    questionForms[examId] || { label: '', maxMarks: '', courseOutcomeId: '' };

  const handleAddQuestion = async (examId: string) => {
    const qf = getQuestionForm(examId);
    if (!qf.label || !qf.maxMarks) { alert('Question label and max marks are required.'); return; }
    try {
      await axios.post(`/api/copo/exams/${examId}/questions`, qf, { headers });
      setQuestionForms({ ...questionForms, [examId]: { label: '', maxMarks: '', courseOutcomeId: '' } });
      load();
    } catch (err) {
      alert('Error adding question.');
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm('Delete this question and its recorded marks?')) return;
    await axios.delete(`/api/copo/questions/${id}`, { headers });
    load();
  };

  const handleSubmitForApproval = async () => {
    if (!submitExamId) return;
    try {
      const formData = new FormData();
      if (submitFile) formData.append('paper', submitFile);
      await axios.put(`/api/exams/${submitExamId}/submit`, formData, { headers });
      setSubmitExamId(null);
      setSubmitFile(null);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting exam for approval.');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setExamDialogOpen(true)}>Add Exam</Button>
      </Box>

      {exams.map((exam) => {
        const qf = getQuestionForm(exam.id);
        const taggedMarks = exam.questions.reduce((s, q) => s + q.maxMarks, 0);
        return (
          <Accordion key={exam.id} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1 }}>
                <Typography fontWeight="bold">{exam.title}</Typography>
                <Chip size="small" label={exam.examType} variant="outlined" />
                <Chip size="small" label={`${taggedMarks} / ${exam.totalMarks} marks tagged`} color={taggedMarks === exam.totalMarks ? 'success' : 'default'} variant="outlined" />
                <Chip size="small" label={exam.status || 'Draft'} color={STATUS_COLORS[exam.status || 'Draft']} />
              </Box>
              {(!exam.status || exam.status === 'Draft') && (
                <Button size="small" onClick={(e) => { e.stopPropagation(); setSubmitExamId(exam.id); }} sx={{ mr: 1 }}>
                  Submit for Approval
                </Button>
              )}
              <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); handleDeleteExam(exam.id); }}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </AccordionSummary>
            <AccordionDetails>
              {exam.moderationRemarks && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Moderation remarks: {exam.moderationRemarks}
                </Typography>
              )}
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: 'grey.100' }}>
                    <TableRow>
                      <TableCell><strong>Question</strong></TableCell>
                      <TableCell><strong>Max Marks</strong></TableCell>
                      <TableCell><strong>CO</strong></TableCell>
                      <TableCell><strong>Action</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {exam.questions.map((q) => (
                      <TableRow key={q.id}>
                        <TableCell>{q.label}</TableCell>
                        <TableCell>{q.maxMarks}</TableCell>
                        <TableCell>{q.courseOutcome?.coNumber || '-'}</TableCell>
                        <TableCell>
                          <IconButton size="small" color="error" onClick={() => handleDeleteQuestion(q.id)}><DeleteIcon fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell>
                        <TextField size="small" placeholder="Q1a" value={qf.label} onChange={(e) => setQuestionForms({ ...questionForms, [exam.id]: { ...qf, label: e.target.value } })} />
                      </TableCell>
                      <TableCell>
                        <TextField size="small" type="number" sx={{ width: 90 }} value={qf.maxMarks} onChange={(e) => setQuestionForms({ ...questionForms, [exam.id]: { ...qf, maxMarks: e.target.value } })} />
                      </TableCell>
                      <TableCell>
                        <TextField size="small" select sx={{ width: 100 }} value={qf.courseOutcomeId} onChange={(e) => setQuestionForms({ ...questionForms, [exam.id]: { ...qf, courseOutcomeId: e.target.value } })}>
                          <MenuItem value="">-</MenuItem>
                          {outcomes.map((co) => <MenuItem key={co.id} value={co.id}>{co.coNumber}</MenuItem>)}
                        </TextField>
                      </TableCell>
                      <TableCell>
                        <Button size="small" onClick={() => handleAddQuestion(exam.id)}>Add</Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>
        );
      })}
      {exams.length === 0 && <Typography color="text.secondary">No exams yet. Add one to start tagging questions to Course Outcomes.</Typography>}

      <Dialog open={examDialogOpen} onClose={() => setExamDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Add Exam</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Title" fullWidth required value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} placeholder="e.g. Unit Test 1" />
          <TextField select label="Type" fullWidth value={examForm.examType} onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })}>
            {EXAM_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
          <TextField label="Total Marks" type="number" fullWidth required value={examForm.totalMarks} onChange={(e) => setExamForm({ ...examForm, totalMarks: e.target.value })} />
          <TextField label="Exam Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={examForm.examDate} onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setExamDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateExam} variant="contained">Save Exam</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!submitExamId} onClose={() => setSubmitExamId(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Submit Question Paper for Approval</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Upload the question paper (optional) and submit for HOD/admin approval.
          </Typography>
          <Button variant="outlined" component="label">
            {submitFile ? submitFile.name : 'Choose File'}
            <input type="file" hidden onChange={(e) => setSubmitFile(e.target.files?.[0] || null)} />
          </Button>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSubmitExamId(null)}>Cancel</Button>
          <Button onClick={handleSubmitForApproval} variant="contained">Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ExamsTab;
