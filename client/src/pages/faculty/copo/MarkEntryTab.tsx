// client/src/pages/faculty/copo/MarkEntryTab.tsx
import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, TextField, MenuItem, Button, Alert
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

interface Exam { id: string; title: string; questions: { id: string; label: string; maxMarks: number; courseOutcome?: { coNumber: string } | null }[]; }
interface RosterStudent { id: string; prn: string; firstName: string; lastName: string; division: string | null; }
interface Mark { studentId: string; questionId: string; marksObtained: number; }

const MarkEntryTab = ({ courseId }: { courseId: string }) => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [values, setValues] = useState<Record<string, Record<string, string>>>({}); // studentId -> questionId -> value
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`/api/copo/courses/${courseId}/exams`, { headers }).then((res) => {
      setExams(res.data);
      if (res.data.length > 0) setSelectedExamId(res.data[0].id);
    });
    axios.get(`/api/copo/courses/${courseId}/roster`, { headers }).then((res) => setRoster(res.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  useEffect(() => {
    if (!selectedExamId) return;
    axios.get(`/api/copo/courses/${courseId}/marks`, { headers, params: { examId: selectedExamId } }).then((res) => {
      const v: Record<string, Record<string, string>> = {};
      for (const m of res.data as Mark[]) {
        if (!v[m.studentId]) v[m.studentId] = {};
        v[m.studentId][m.questionId] = String(m.marksObtained);
      }
      setValues(v);
    });
    setSaved(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExamId]);

  const exam = exams.find((e) => e.id === selectedExamId);

  const setValue = (studentId: string, questionId: string, val: string) => {
    setValues((prev) => ({ ...prev, [studentId]: { ...prev[studentId], [questionId]: val } }));
    setSaved(false);
  };

  const handleSave = async () => {
    if (!exam) return;
    const entries: Mark[] = [];
    for (const student of roster) {
      for (const q of exam.questions) {
        const raw = values[student.id]?.[q.id];
        if (raw !== undefined && raw !== '') {
          entries.push({ studentId: student.id, questionId: q.id, marksObtained: parseFloat(raw) });
        }
      }
    }
    if (entries.length === 0) { alert('No marks entered.'); return; }
    setSaving(true);
    try {
      await axios.post('/api/copo/marks/bulk', { entries }, { headers });
      setSaved(true);
    } catch (err) {
      alert('Error saving marks.');
    } finally {
      setSaving(false);
    }
  };

  if (roster.length === 0) {
    return <Alert severity="info">No students are enrolled in this course yet. Enroll students via the Student Directory's course enrollment feature first.</Alert>;
  }
  if (exams.length === 0) {
    return <Alert severity="info">Add an exam with questions first, then enter marks here.</Alert>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
        <TextField select size="small" label="Exam" sx={{ width: 260 }} value={selectedExamId} onChange={(e) => setSelectedExamId(e.target.value)}>
          {exams.map((e) => <MenuItem key={e.id} value={e.id}>{e.title}</MenuItem>)}
        </TextField>
        <Button variant="contained" onClick={handleSave} disabled={saving || !exam}>Save Marks</Button>
      </Box>
      {saved && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSaved(false)}>Marks saved.</Alert>}

      {exam && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>PRN</strong></TableCell>
                <TableCell><strong>Name</strong></TableCell>
                {exam.questions.map((q) => (
                  <TableCell key={q.id} align="center">
                    <strong>{q.label}</strong> ({q.maxMarks})
                    {q.courseOutcome && <Typography variant="caption" display="block" color="text.secondary">{q.courseOutcome.coNumber}</Typography>}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {roster.map((student) => (
                <TableRow key={student.id} hover>
                  <TableCell>{student.prn}</TableCell>
                  <TableCell>{student.firstName} {student.lastName}</TableCell>
                  {exam.questions.map((q) => (
                    <TableCell key={q.id} align="center">
                      <TextField
                        size="small" type="number" sx={{ width: 70 }}
                        value={values[student.id]?.[q.id] ?? ''}
                        onChange={(e) => setValue(student.id, q.id, e.target.value)}
                        inputProps={{ min: 0, max: q.maxMarks, step: 0.5 }}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default MarkEntryTab;
