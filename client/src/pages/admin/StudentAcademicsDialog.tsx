// client/src/pages/admin/StudentAcademicsDialog.tsx
// Admin/HOD tool: manage a specific student's course enrollment, CGPA, and attendance
import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Tabs, Tab, Box,
  TextField, MenuItem, Grid, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, IconButton, Typography, Divider, Chip
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Props {
  open: boolean;
  onClose: () => void;
  student: any;
}

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = 0; i < 8; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};

const RESULT_OPTIONS = ["Pass", "Fail", "Distinction"];
const PAYMENT_TYPES = ["Payment", "Scholarship", "Refund"];
const PAYMENT_MODES = ["Cash", "Cheque", "DD", "Online", "Bank Transfer"];
const TYPE_COLORS: Record<string, 'success' | 'info' | 'warning'> = { Payment: 'success', Scholarship: 'info', Refund: 'warning' };

const StudentAcademicsDialog = ({ open, onClose, student }: Props) => {
  const [tab, setTab] = useState(0);
  const token = useSelector((state: RootState) => state.auth.token);
  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  // --- Courses / Enrollment state ---
  const [catalog, setCatalog] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [newCourse, setNewCourse] = useState({ courseCode: '', courseName: '', semester: '1', credits: '3', academicYear: getAcademicYears()[0] });

  // --- CGPA state ---
  const [results, setResults] = useState<any[]>([]);
  const [newResult, setNewResult] = useState({ semester: '1', academicYear: getAcademicYears()[0], sgpa: '', cgpa: '', result: 'Pass' });

  // --- Attendance state ---
  const [attendance, setAttendance] = useState<any[]>([]);
  const [newAttendance, setNewAttendance] = useState({ subjectName: '', semester: '1', academicYear: getAcademicYears()[0], totalLectures: '', attendedLectures: '' });

  // --- Fees state ---
  const [feeYear, setFeeYear] = useState(getAcademicYears()[0]);
  const [ledger, setLedger] = useState<any>(null);
  const [newPayment, setNewPayment] = useState({ semester: '1', amount: '', type: 'Payment', paymentMode: 'Cash', remarks: '' });

  const fetchAll = async () => {
    if (!student) return;
    try {
      const [catRes, enrRes, resRes, attRes] = await Promise.all([
        axios.get('/api/academics/courses', { ...authHeader, params: { department: student.department } }),
        axios.get(`/api/academics/enrollments/student/${student.id}`, authHeader),
        axios.get(`/api/academics/results/student/${student.id}`, authHeader),
        axios.get(`/api/academics/attendance/student/${student.id}`, authHeader),
      ]);
      setCatalog(catRes.data);
      setEnrollments(enrRes.data);
      setResults(resRes.data);
      setAttendance(attRes.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (open && student) fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, student]);

  const loadLedger = async () => {
    if (!student) return;
    try {
      const res = await axios.get(`/api/fees/payments/student/${student.id}`, { ...authHeader, params: { academicYear: feeYear } });
      setLedger(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (open && student) loadLedger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, student, feeYear]);

  // --- Course actions ---
  const handleAddCourseToCatalog = async () => {
    if (!newCourse.courseCode || !newCourse.courseName) return alert("Course code and name are required");
    try {
      await axios.post('/api/academics/courses', {
        ...newCourse, department: student.department, semester: parseInt(newCourse.semester), credits: parseFloat(newCourse.credits)
      }, authHeader);
      setNewCourse({ ...newCourse, courseCode: '', courseName: '' });
      fetchAll();
    } catch (err: any) { alert(err.response?.data?.message || "Error adding course"); }
  };

  const handleEnroll = async (courseId: string) => {
    try {
      await axios.post('/api/academics/enrollments', {
        studentId: student.id, courseId, academicYear: student.admissionYear, semester: student.semester || 1
      }, authHeader);
      fetchAll();
    } catch (err: any) { alert(err.response?.data?.message || "Error enrolling student"); }
  };

  const handleRemoveEnrollment = async (id: string) => {
    if (!confirm("Remove this enrollment?")) return;
    await axios.delete(`/api/academics/enrollments/${id}`, authHeader);
    fetchAll();
  };

  // --- CGPA actions ---
  const handleAddResult = async () => {
    if (!newResult.sgpa || !newResult.cgpa) return alert("SGPA and CGPA are required");
    try {
      await axios.post('/api/academics/results', { ...newResult, studentId: student.id }, authHeader);
      setNewResult({ ...newResult, sgpa: '', cgpa: '' });
      fetchAll();
    } catch (err: any) { alert(err.response?.data?.message || "Error adding result"); }
  };

  const handleDeleteResult = async (id: string) => {
    if (!confirm("Delete this result?")) return;
    await axios.delete(`/api/academics/results/${id}`, authHeader);
    fetchAll();
  };

  // --- Attendance actions ---
  const handleAddAttendance = async () => {
    if (!newAttendance.subjectName || !newAttendance.totalLectures || !newAttendance.attendedLectures) {
      return alert("Subject, total lectures, and attended lectures are required");
    }
    try {
      await axios.post('/api/academics/attendance', { ...newAttendance, studentId: student.id }, authHeader);
      setNewAttendance({ ...newAttendance, subjectName: '', totalLectures: '', attendedLectures: '' });
      fetchAll();
    } catch (err: any) { alert(err.response?.data?.message || "Error adding attendance record"); }
  };

  const handleDeleteAttendance = async (id: string) => {
    if (!confirm("Delete this attendance record?")) return;
    await axios.delete(`/api/academics/attendance/${id}`, authHeader);
    fetchAll();
  };

  // --- Fee actions ---
  const handleRecordPayment = async () => {
    if (!newPayment.amount) return alert("Amount is required");
    try {
      await axios.post('/api/fees/payments', { studentId: student.id, academicYear: feeYear, ...newPayment }, authHeader);
      setNewPayment({ ...newPayment, amount: '', remarks: '' });
      loadLedger();
    } catch (err: any) { alert(err.response?.data?.message || "Error recording payment"); }
  };

  const handleDeletePayment = async (id: string) => {
    if (!confirm("Delete this payment entry?")) return;
    await axios.delete(`/api/fees/payments/${id}`, authHeader);
    loadLedger();
  };

  if (!student) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
        Manage Academics — {student.firstName} {student.lastName} ({student.prn})
      </DialogTitle>
      <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ borderBottom: '1px solid #ddd', px: 2 }}>
        <Tab label="Courses" />
        <Tab label="CGPA" />
        <Tab label="Attendance" />
        <Tab label="Fees" />
      </Tabs>
      <DialogContent dividers sx={{ minHeight: 400 }}>

        {/* ===== COURSES TAB ===== */}
        {tab === 0 && (
          <Box>
            <Typography variant="subtitle2" color="primary" gutterBottom>Add Course to Catalog ({student.department})</Typography>
            <Grid container spacing={1} sx={{ mb: 2 }}>
              <Grid size={{ xs: 6, sm: 2 }}>
                <TextField label="Code" size="small" fullWidth value={newCourse.courseCode} onChange={(e) => setNewCourse({ ...newCourse, courseCode: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField label="Name" size="small" fullWidth value={newCourse.courseName} onChange={(e) => setNewCourse({ ...newCourse, courseName: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="Sem" size="small" type="number" fullWidth value={newCourse.semester} onChange={(e) => setNewCourse({ ...newCourse, semester: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="Credits" size="small" type="number" fullWidth value={newCourse.credits} onChange={(e) => setNewCourse({ ...newCourse, credits: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <Button fullWidth variant="contained" size="small" startIcon={<AddIcon />} onClick={handleAddCourseToCatalog}>Add</Button>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" color="primary" gutterBottom>Catalog — click to enroll {student.firstName}</Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {catalog.map((c) => (
                <Chip key={c.id} label={`${c.courseCode} — ${c.courseName} (Sem ${c.semester})`} onClick={() => handleEnroll(c.id)} clickable color="default" variant="outlined" />
              ))}
              {catalog.length === 0 && <Typography variant="body2" color="text.secondary">No courses in catalog for {student.department} yet — add one above.</Typography>}
            </Box>

            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" color="primary" gutterBottom>Current Enrollments</Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow>
                    <TableCell>Code</TableCell><TableCell>Name</TableCell><TableCell>Sem</TableCell><TableCell>Year</TableCell><TableCell>Status</TableCell><TableCell></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {enrollments.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell>{e.course.courseCode}</TableCell>
                      <TableCell>{e.course.courseName}</TableCell>
                      <TableCell>{e.semester}</TableCell>
                      <TableCell>{e.academicYear}</TableCell>
                      <TableCell><Chip label={e.status} size="small" /></TableCell>
                      <TableCell>
                        <IconButton size="small" color="error" onClick={() => handleRemoveEnrollment(e.id)}><DeleteIcon fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {enrollments.length === 0 && <TableRow><TableCell colSpan={6} align="center">No enrollments yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ===== CGPA TAB ===== */}
        {tab === 1 && (
          <Box>
            <Typography variant="subtitle2" color="primary" gutterBottom>Add Semester Result</Typography>
            <Grid container spacing={1} sx={{ mb: 2 }}>
              <Grid size={{ xs: 6, sm: 2 }}>
                <TextField label="Semester" size="small" type="number" fullWidth value={newResult.semester} onChange={(e) => setNewResult({ ...newResult, semester: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField select label="Academic Year" size="small" fullWidth value={newResult.academicYear} onChange={(e) => setNewResult({ ...newResult, academicYear: e.target.value })}>
                  {getAcademicYears().map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="SGPA" size="small" type="number" fullWidth value={newResult.sgpa} onChange={(e) => setNewResult({ ...newResult, sgpa: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="CGPA" size="small" type="number" fullWidth value={newResult.cgpa} onChange={(e) => setNewResult({ ...newResult, cgpa: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField select label="Result" size="small" fullWidth value={newResult.result} onChange={(e) => setNewResult({ ...newResult, result: e.target.value })}>
                  {RESULT_OPTIONS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 1 }}>
                <Button fullWidth variant="contained" size="small" onClick={handleAddResult}>Add</Button>
              </Grid>
            </Grid>

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow><TableCell>Sem</TableCell><TableCell>Year</TableCell><TableCell>SGPA</TableCell><TableCell>CGPA</TableCell><TableCell>Result</TableCell><TableCell></TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {results.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.semester}</TableCell>
                      <TableCell>{r.academicYear}</TableCell>
                      <TableCell>{r.sgpa}</TableCell>
                      <TableCell>{r.cgpa}</TableCell>
                      <TableCell><Chip label={r.result} size="small" /></TableCell>
                      <TableCell><IconButton size="small" color="error" onClick={() => handleDeleteResult(r.id)}><DeleteIcon fontSize="small" /></IconButton></TableCell>
                    </TableRow>
                  ))}
                  {results.length === 0 && <TableRow><TableCell colSpan={6} align="center">No results yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ===== ATTENDANCE TAB ===== */}
        {tab === 2 && (
          <Box>
            <Typography variant="subtitle2" color="primary" gutterBottom>Add Attendance Record</Typography>
            <Grid container spacing={1} sx={{ mb: 2 }}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField label="Subject" size="small" fullWidth value={newAttendance.subjectName} onChange={(e) => setNewAttendance({ ...newAttendance, subjectName: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="Semester" size="small" type="number" fullWidth value={newAttendance.semester} onChange={(e) => setNewAttendance({ ...newAttendance, semester: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 8, sm: 3 }}>
                <TextField select label="Academic Year" size="small" fullWidth value={newAttendance.academicYear} onChange={(e) => setNewAttendance({ ...newAttendance, academicYear: e.target.value })}>
                  {getAcademicYears().map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <TextField label="Total Lect." size="small" type="number" fullWidth value={newAttendance.totalLectures} onChange={(e) => setNewAttendance({ ...newAttendance, totalLectures: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <TextField label="Attended" size="small" type="number" fullWidth value={newAttendance.attendedLectures} onChange={(e) => setNewAttendance({ ...newAttendance, attendedLectures: e.target.value })} />
              </Grid>
            </Grid>
            <Button variant="contained" size="small" onClick={handleAddAttendance} sx={{ mb: 2 }}>Add Record</Button>

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow><TableCell>Subject</TableCell><TableCell>Sem</TableCell><TableCell>Year</TableCell><TableCell>Attended/Total</TableCell><TableCell></TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {attendance.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>{a.subjectName}</TableCell>
                      <TableCell>{a.semester}</TableCell>
                      <TableCell>{a.academicYear}</TableCell>
                      <TableCell>{a.attendedLectures} / {a.totalLectures}</TableCell>
                      <TableCell><IconButton size="small" color="error" onClick={() => handleDeleteAttendance(a.id)}><DeleteIcon fontSize="small" /></IconButton></TableCell>
                    </TableRow>
                  ))}
                  {attendance.length === 0 && <TableRow><TableCell colSpan={5} align="center">No attendance records yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ===== FEES TAB ===== */}
        {tab === 3 && (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle2" color="primary">Fee Ledger</Typography>
              <TextField select label="Academic Year" size="small" sx={{ width: 160 }} value={feeYear} onChange={(e) => setFeeYear(e.target.value)}>
                {getAcademicYears().map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
              </TextField>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
              <Chip label={`Total Fee: ${ledger ? ledger.totalFee.toFixed(2) : '-'}`} variant="outlined" />
              <Chip label={`Paid: ${ledger ? ledger.paid.toFixed(2) : '-'}`} color="success" variant="outlined" />
              <Chip label={`Balance: ${ledger ? ledger.balance.toFixed(2) : '-'}`} color={ledger?.balance > 0 ? 'error' : 'default'} variant="outlined" />
            </Box>

            <Typography variant="subtitle2" color="primary" gutterBottom>Record Payment</Typography>
            <Grid container spacing={1} sx={{ mb: 2 }}>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="Semester" size="small" type="number" fullWidth value={newPayment.semester} onChange={(e) => setNewPayment({ ...newPayment, semester: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="Amount" size="small" type="number" fullWidth value={newPayment.amount} onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField select label="Type" size="small" fullWidth value={newPayment.type} onChange={(e) => setNewPayment({ ...newPayment, type: e.target.value })}>
                  {PAYMENT_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <TextField select label="Mode" size="small" fullWidth value={newPayment.paymentMode} onChange={(e) => setNewPayment({ ...newPayment, paymentMode: e.target.value })}>
                  {PAYMENT_MODES.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <TextField label="Remarks" size="small" fullWidth value={newPayment.remarks} onChange={(e) => setNewPayment({ ...newPayment, remarks: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 12, sm: 2 }}>
                <Button fullWidth variant="contained" size="small" onClick={handleRecordPayment}>Record</Button>
              </Grid>
            </Grid>

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow><TableCell>Receipt No.</TableCell><TableCell>Date</TableCell><TableCell>Type</TableCell><TableCell>Mode</TableCell><TableCell>Amount</TableCell><TableCell></TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {ledger?.payments.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.receiptNo}</TableCell>
                      <TableCell>{new Date(p.paymentDate).toLocaleDateString()}</TableCell>
                      <TableCell><Chip label={p.type} size="small" color={TYPE_COLORS[p.type]} variant="outlined" /></TableCell>
                      <TableCell>{p.paymentMode}</TableCell>
                      <TableCell>{p.amount.toFixed(2)}</TableCell>
                      <TableCell><IconButton size="small" color="error" onClick={() => handleDeletePayment(p.id)}><DeleteIcon fontSize="small" /></IconButton></TableCell>
                    </TableRow>
                  ))}
                  {(!ledger || ledger.payments.length === 0) && <TableRow><TableCell colSpan={6} align="center">No payment records yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="contained">Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default StudentAcademicsDialog;
