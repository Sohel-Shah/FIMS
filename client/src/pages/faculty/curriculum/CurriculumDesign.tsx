// client/src/pages/faculty/curriculum/CurriculumDesign.tsx
// Visible to every FACULTY account in the nav; the server enforces the real
// HOD-or-admin gate via checkHodOrAdminAccess (same "nav shows it, API
// enforces it" pattern already used for Question Paper Approvals/FPMS
// Review) - a non-HOD faculty can browse plans but writes will 403.
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, Button, MenuItem, Tabs, Tab, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Alert,
  Accordion, AccordionSummary, AccordionDetails
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

interface Plan { id: string; department: string; academicYear: string; status: string; }
interface CourseEntry {
  id: string; semester: number; courseCode: string; courseName: string;
  credits: number; type: string; category: string | null;
  syllabusUnits: SyllabusUnit[];
}
interface SyllabusUnit { id: string; unitNumber: number; title: string; topics: string; hours: number | null; }

const initialEntryForm = { semester: '1', courseCode: '', courseName: '', credits: '3', type: 'Core', category: '' };
const initialUnitForm = { unitNumber: '1', title: '', topics: '', hours: '' };

const CurriculumDesign = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activePlan, setActivePlan] = useState<Plan | null>(null);
  const [entries, setEntries] = useState<CourseEntry[]>([]);
  const [error, setError] = useState('');

  const [tab, setTab] = useState(0);

  const [entryOpen, setEntryOpen] = useState(false);
  const [entryForm, setEntryForm] = useState(initialEntryForm);

  const [unitOpen, setUnitOpen] = useState(false);
  const [unitEntryId, setUnitEntryId] = useState<string | null>(null);
  const [unitForm, setUnitForm] = useState(initialUnitForm);

  useEffect(() => {
    axios.get('/api/profile/me', { headers }).then((res) => {
      const dept = res.data?.department;
      if (dept) setDepartment(dept);
      const year = new Date().getMonth() > 5 ? new Date().getFullYear() : new Date().getFullYear() - 1;
      setAcademicYear(`${year}-${year + 1}`);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadPlans = async (dept: string) => {
    if (!dept) return;
    const res = await axios.get('/api/curriculum/plans', { headers, params: { department: dept } });
    setPlans(res.data);
  };
  useEffect(() => { if (department) loadPlans(department); }, [department]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadPlanDetail = async (planId: string) => {
    const res = await axios.get(`/api/curriculum/plans/${planId}`, { headers });
    setActivePlan(res.data);
    setEntries(res.data.courseEntries);
  };

  const createPlan = async () => {
    setError('');
    if (!department || !academicYear) { setError('Department and academic year are required.'); return; }
    try {
      const res = await axios.post('/api/curriculum/plans', { department, academicYear }, { headers });
      await loadPlans(department);
      await loadPlanDetail(res.data.id);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error creating plan.');
    }
  };

  const openAddEntry = () => { setEntryForm(initialEntryForm); setEntryOpen(true); };
  const saveEntry = async () => {
    if (!activePlan) return;
    if (!entryForm.courseCode || !entryForm.courseName) { alert('Course code and name are required.'); return; }
    try {
      await axios.post(`/api/curriculum/plans/${activePlan.id}/course-entries`, entryForm, { headers });
      setEntryOpen(false);
      loadPlanDetail(activePlan.id);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error adding course entry.');
    }
  };
  const deleteEntry = async (entryId: string) => {
    if (!activePlan || !confirm('Delete this course entry?')) return;
    try {
      await axios.delete(`/api/curriculum/course-entries/${entryId}`, { headers });
      loadPlanDetail(activePlan.id);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting course entry.');
    }
  };

  const openAddUnit = (entryId: string) => { setUnitEntryId(entryId); setUnitForm(initialUnitForm); setUnitOpen(true); };
  const saveUnit = async () => {
    if (!activePlan || !unitEntryId) return;
    if (!unitForm.title || !unitForm.topics) { alert('Title and topics are required.'); return; }
    try {
      await axios.post(`/api/curriculum/course-entries/${unitEntryId}/units`, unitForm, { headers });
      setUnitOpen(false);
      loadPlanDetail(activePlan.id);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error adding syllabus unit.');
    }
  };
  const deleteUnit = async (unitId: string) => {
    if (!activePlan || !confirm('Delete this syllabus unit?')) return;
    try {
      await axios.delete(`/api/curriculum/units/${unitId}`, { headers });
      loadPlanDetail(activePlan.id);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting syllabus unit.');
    }
  };

  const semesters = Array.from(new Set(entries.map((e) => e.semester))).sort((a, b) => a - b);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 1 }}>Curriculum Design</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Semester-wise course structure, credits, elective baskets, and unit-level syllabus content. Only your department's HOD or an admin can save changes.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField label="Department" size="small" value={department} onChange={(e) => setDepartment(e.target.value)} sx={{ minWidth: 220 }} />
          <TextField label="Academic Year" size="small" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} sx={{ minWidth: 140 }} />
          <TextField select label="Existing Plan" size="small" sx={{ minWidth: 220 }}
            value={activePlan?.id || ''}
            onChange={(e) => loadPlanDetail(e.target.value)}
          >
            {plans.map((p) => <MenuItem key={p.id} value={p.id}>{p.academicYear} ({p.status})</MenuItem>)}
          </TextField>
          <Button variant="contained" onClick={createPlan}>New Plan</Button>
        </Box>
      </Paper>

      {activePlan && (
        <>
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6">{activePlan.department} - {activePlan.academicYear}</Typography>
            <Chip label={activePlan.status} color={activePlan.status === 'Approved' ? 'success' : 'default'} size="small" />
          </Box>

          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
            <Tab label="Structure" />
            <Tab label="Syllabus" />
          </Tabs>

          {tab === 0 && (
            <>
              <Box sx={{ mb: 2, textAlign: 'right' }}>
                <Button variant="contained" startIcon={<AddIcon />} onClick={openAddEntry} disabled={activePlan.status === 'Approved'}>Add Course</Button>
              </Box>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead sx={{ bgcolor: 'grey.100' }}>
                    <TableRow>
                      <TableCell><strong>Sem</strong></TableCell>
                      <TableCell><strong>Code</strong></TableCell>
                      <TableCell><strong>Course</strong></TableCell>
                      <TableCell><strong>Credits</strong></TableCell>
                      <TableCell><strong>Type</strong></TableCell>
                      <TableCell><strong>Category</strong></TableCell>
                      <TableCell><strong>Action</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {entries.map((e) => (
                      <TableRow key={e.id} hover>
                        <TableCell>{e.semester}</TableCell>
                        <TableCell>{e.courseCode}</TableCell>
                        <TableCell>{e.courseName}</TableCell>
                        <TableCell>{e.credits}</TableCell>
                        <TableCell>{e.type}</TableCell>
                        <TableCell>{e.category || '-'}</TableCell>
                        <TableCell>
                          <IconButton size="small" color="error" onClick={() => deleteEntry(e.id)} disabled={activePlan.status === 'Approved'}><DeleteIcon fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    {entries.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No courses added yet.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {tab === 1 && (
            <Box>
              {semesters.map((sem) => (
                <Box key={sem} sx={{ mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>Semester {sem}</Typography>
                  {entries.filter((e) => e.semester === sem).map((e) => (
                    <Accordion key={e.id}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography>{e.courseCode} - {e.courseName} ({e.syllabusUnits.length} units)</Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>Unit</TableCell><TableCell>Title</TableCell><TableCell>Topics</TableCell><TableCell>Hours</TableCell><TableCell></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {e.syllabusUnits.sort((a, b) => a.unitNumber - b.unitNumber).map((u) => (
                              <TableRow key={u.id}>
                                <TableCell>{u.unitNumber}</TableCell>
                                <TableCell>{u.title}</TableCell>
                                <TableCell>{u.topics}</TableCell>
                                <TableCell>{u.hours ?? '-'}</TableCell>
                                <TableCell>
                                  <IconButton size="small" color="error" onClick={() => deleteUnit(u.id)} disabled={activePlan.status === 'Approved'}><DeleteIcon fontSize="small" /></IconButton>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        <Button size="small" startIcon={<AddIcon />} sx={{ mt: 1 }} onClick={() => openAddUnit(e.id)} disabled={activePlan.status === 'Approved'}>Add Unit</Button>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              ))}
              {entries.length === 0 && <Typography color="text.secondary">Add courses in the Structure tab first.</Typography>}
            </Box>
          )}
        </>
      )}

      <Dialog open={entryOpen} onClose={() => setEntryOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Add Course</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Semester" type="number" fullWidth value={entryForm.semester} onChange={(e) => setEntryForm({ ...entryForm, semester: e.target.value })} />
          <TextField label="Course Code" fullWidth required value={entryForm.courseCode} onChange={(e) => setEntryForm({ ...entryForm, courseCode: e.target.value })} />
          <TextField label="Course Name" fullWidth required value={entryForm.courseName} onChange={(e) => setEntryForm({ ...entryForm, courseName: e.target.value })} />
          <TextField label="Credits" type="number" fullWidth value={entryForm.credits} onChange={(e) => setEntryForm({ ...entryForm, credits: e.target.value })} />
          <TextField select label="Type" fullWidth value={entryForm.type} onChange={(e) => setEntryForm({ ...entryForm, type: e.target.value })}>
            <MenuItem value="Core">Core</MenuItem>
            <MenuItem value="Elective">Elective</MenuItem>
          </TextField>
          {entryForm.type === 'Elective' && (
            <TextField label="Elective Basket / Category" fullWidth value={entryForm.category} onChange={(e) => setEntryForm({ ...entryForm, category: e.target.value })} placeholder="e.g. Open Elective 1" />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEntryOpen(false)}>Cancel</Button>
          <Button onClick={saveEntry} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={unitOpen} onClose={() => setUnitOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Add Syllabus Unit</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Unit Number" type="number" fullWidth value={unitForm.unitNumber} onChange={(e) => setUnitForm({ ...unitForm, unitNumber: e.target.value })} />
          <TextField label="Title" fullWidth required value={unitForm.title} onChange={(e) => setUnitForm({ ...unitForm, title: e.target.value })} />
          <TextField label="Topics" fullWidth multiline rows={3} required value={unitForm.topics} onChange={(e) => setUnitForm({ ...unitForm, topics: e.target.value })} />
          <TextField label="Hours" type="number" fullWidth value={unitForm.hours} onChange={(e) => setUnitForm({ ...unitForm, hours: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setUnitOpen(false)}>Cancel</Button>
          <Button onClick={saveUnit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CurriculumDesign;
