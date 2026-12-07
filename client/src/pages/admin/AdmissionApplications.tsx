import React, { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, MenuItem, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions, Grid, InputAdornment,
  IconButton, Tooltip, Stack, Alert, Tab, Tabs, LinearProgress
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  QrCode2 as QrCodeIcon,
  ContentCopy as CopyIcon,
  OpenInNew as OpenInNewIcon,
  School as SchoolIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  Close as CloseIcon,
  CloudUpload as UploadIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { useAcademicYears } from '../../utils/academicYear';
import StudentBulkUploadModal from '../../components/StudentBulkUploadModal';

const DEPARTMENTS = [
  "All Departments",
  "Computer Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Electronics and Telecommunication",
  "Instrumentation and Control",
  "Information Technology",
  "Metallurgy and Materials Science",
  "Production Engineering and Industrial Management"
];

const QUOTAS = ["All Quotas", "CAP", "Institute Level", "NRI", "Management", "TFWS", "PIO/FN", "PMSSS"];
const STATUSES = ["All Statuses", "Submitted", "Verified", "MeritListed", "SeatAllocated", "Confirmed", "Rejected", "Cancelled"];

const STATUS_COLORS: Record<string, 'default' | 'info' | 'secondary' | 'warning' | 'success' | 'error'> = {
  Submitted: 'default',
  Verified: 'info',
  MeritListed: 'secondary',
  SeatAllocated: 'warning',
  Confirmed: 'success',
  Admitted: 'success',
  Rejected: 'error',
  Cancelled: 'error'
};

const AdmissionApplications: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [selectedQuota, setSelectedQuota] = useState('All Quotas');
  const [search, setSearch] = useState('');

  // Modals state
  const [reviewApp, setReviewApp] = useState<any>(null);
  const [admitApp, setAdmitApp] = useState<any>(null);
  const [rejectApp, setRejectApp] = useState<any>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [reviewTab, setReviewTab] = useState(0);

  // Admit form state
  const [admitRollNo, setAdmitRollNo] = useState('');
  const [admitDivision, setAdmitDivision] = useState('A');
  const [admitFeeAmount, setAdmitFeeAmount] = useState('');
  const [admitFeePaid, setAdmitFeePaid] = useState(true);
  const [admitLoading, setAdmitLoading] = useState(false);
  const [credentialsAlert, setCredentialsAlert] = useState<{ email: string; password: string; prn: string } | null>(null);

  // Reject form state
  const [rejectReason, setRejectReason] = useState('');
  const [rejectLoading, setRejectLoading] = useState(false);

  // Copy feedback toast
  const [copied, setCopied] = useState(false);

  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const { academicYears, activeYear } = useAcademicYears();
  const [selectedYear, setSelectedYear] = useState('');

  useEffect(() => {
    if (activeYear && !selectedYear) {
      setSelectedYear(activeYear);
    }
  }, [activeYear, selectedYear]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedDept !== 'All Departments') params.department = selectedDept;
      if (selectedYear && selectedYear !== 'All Years') params.academicYear = selectedYear;
      if (selectedStatus !== 'All Statuses') params.status = selectedStatus;
      if (selectedQuota !== 'All Quotas') params.quota = selectedQuota;
      if (search.trim()) params.search = search.trim();

      const res = await axios.get('/api/admissions/applications', { headers, params });
      setApplications(res.data);
    } catch (err) {
      console.error('Error fetching admission applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadApplications();
  }, [token, selectedDept, selectedYear, selectedStatus, selectedQuota]); // eslint-disable-line react-hooks/exhaustive-deps

  // Approve and Admit Student
  const handleOpenAdmitModal = (app: any) => {
    setAdmitApp(app);
    // Suggest Roll number / PRN based on year & app number or existing allocation
    const yearCode = (app.admissionYear || '2026').substring(2, 4);
    const suggestedPrn = app.allocatedRollNo || `64${yearCode}02${String(applications.length + 1).padStart(3, '0')}`;
    setAdmitRollNo(suggestedPrn);
    setAdmitDivision(app.allocatedDivision || 'A');
    setAdmitFeeAmount(app.admissionFeeAmount ? String(app.admissionFeeAmount) : '55000');
    setAdmitFeePaid(app.admissionFeePaid ?? true);
  };

  const handleConfirmAdmit = async () => {
    if (!admitRollNo.trim()) {
      alert('Please enter official Roll Number / PRN');
      return;
    }
    setAdmitLoading(true);
    try {
      const payload = {
        allocatedRollNo: admitRollNo.trim(),
        allocatedDivision: admitDivision,
        admissionFeeAmount: admitFeeAmount,
        admissionFeePaid: admitFeePaid
      };
      const res = await axios.post(`/api/admissions/applications/${admitApp.id}/confirm`, payload, { headers });
      setCredentialsAlert(res.data.credentials);
      setAdmitApp(null);
      if (reviewApp && reviewApp.id === admitApp.id) {
        setReviewApp(null);
      }
      loadApplications();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error admitting student.');
    } finally {
      setAdmitLoading(false);
    }
  };

  // Reject Application
  const handleConfirmReject = async () => {
    if (!rejectReason.trim()) {
      alert('Please specify the rejection or correction request reason.');
      return;
    }
    setRejectLoading(true);
    try {
      await axios.put(`/api/admissions/applications/${rejectApp.id}/reject`, {
        rejectionReason: rejectReason.trim()
      }, { headers });
      setRejectApp(null);
      if (reviewApp && reviewApp.id === rejectApp.id) {
        setReviewApp(null);
      }
      loadApplications();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error rejecting application.');
    } finally {
      setRejectLoading(false);
    }
  };

  // Copy shareable link
  const shareableUrl = `${window.location.origin}/admissions/apply`;
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const filtered = applications.filter((a) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      a.applicationNo?.toLowerCase().includes(q) ||
      `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
      (a.nameDevnagari && a.nameDevnagari.toLowerCase().includes(q)) ||
      (a.contactNo && a.contactNo.includes(q)) ||
      (a.personalEmail && a.personalEmail.toLowerCase().includes(q))
    );
  });

  return (
    <Container maxWidth="xl" sx={{ mt: 3, mb: 4 }}>
      {/* Top Banner */}
      <Paper
        elevation={2}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
          background: 'linear-gradient(135deg, #0a4d68 0%, #088395 100%)',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Student Admissions & Intake Management
          </Typography>
          <Typography variant="subtitle2" sx={{ opacity: 0.9 }}>
            Applicant Review, Verification, Seat Quota Allotment, and Student Directory Admission Workflow
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} flexWrap="wrap">
          <Button
            variant="contained"
            startIcon={<UploadIcon />}
            onClick={() => setBulkUploadOpen(true)}
            sx={{ bgcolor: '#fef08a', color: '#0a4d68', fontWeight: 800, '&:hover': { bgcolor: '#fde047' } }}
          >
            Bulk Excel Admission Upload
          </Button>
          <Button
            variant="contained"
            startIcon={<QrCodeIcon />}
            onClick={() => setShareModalOpen(true)}
            sx={{ bgcolor: 'white', color: '#0a4d68', fontWeight: 700, '&:hover': { bgcolor: '#f1f5f9' } }}
          >
            Public Intake Link & QR Code
          </Button>
          <Button
            variant="outlined"
            onClick={() => window.open('/admissions/apply', '_blank')}
            endIcon={<OpenInNewIcon />}
            sx={{ color: 'white', borderColor: 'white', fontWeight: 600 }}
          >
            Open Intake Form
          </Button>
        </Stack>
      </Paper>

      {/* Credentials Created Alert */}
      {credentialsAlert && (
        <Alert
          severity="success"
          sx={{ mb: 3, borderRadius: 2 }}
          onClose={() => setCredentialsAlert(null)}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            🎉 Student Admitted to Directory Successfully!
          </Typography>
          <Typography variant="body2">
            Roll No / PRN: <strong>{credentialsAlert.prn}</strong> | Login Email: <strong>{credentialsAlert.email}</strong> | Initial Password: <strong>{credentialsAlert.password}</strong>
          </Typography>
          <Typography variant="caption" color="text.secondary">
            The student profile is now live in the Student Directory and can log in immediately.
          </Typography>
        </Alert>
      )}

      {/* Filter Bar */}
      <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search by name, Marathi, application no, mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <TextField
              select
              size="small"
              fullWidth
              label="Department"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              {DEPARTMENTS.map((d) => (
                <MenuItem key={d} value={d}>{d}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <TextField
              select
              size="small"
              fullWidth
              label="Academic Year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              <MenuItem value="All Years">All Years</MenuItem>
              {academicYears.map((ay) => (
                <MenuItem key={ay} value={ay}>{ay}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <TextField
              select
              size="small"
              fullWidth
              label="Status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {STATUSES.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <TextField
              select
              size="small"
              fullWidth
              label="Quota / Seat Type"
              value={selectedQuota}
              onChange={(e) => setSelectedQuota(e.target.value)}
            >
              {QUOTAS.map((q) => (
                <MenuItem key={q} value={q}>{q}</MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Main Applicants Table */}
      {loading && <LinearProgress sx={{ mb: 1, borderRadius: 1 }} />}
      <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: '#0a4d68' }}>
            <TableRow>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>Application No.</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>Candidate Name</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>Department & Program</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>Quota / Seat Type</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>Category</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>Merit / Score</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700, textAlign: 'center' }}>Actions & Workflow</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filtered.map((a) => (
              <TableRow key={a.id} hover>
                <TableCell sx={{ fontWeight: 700, color: '#088395' }}>
                  {a.applicationNo}
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {a.firstName} {a.middleName || ''} {a.lastName}
                  </Typography>
                  {a.nameDevnagari && (
                    <Typography variant="caption" sx={{ color: '#0369a1', fontWeight: 600 }} display="block">
                      {a.nameDevnagari}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    {a.contactNo || a.personalEmail}
                  </Typography>
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{a.department}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {a.program || 'B.Tech'} ({a.admissionYear})
                  </Typography>
                </TableCell>

                <TableCell>
                  <Chip size="small" label={a.seatType || a.quota} variant="outlined" sx={{ fontWeight: 600 }} />
                </TableCell>

                <TableCell>
                  <Chip size="small" label={a.category || 'Open'} color="primary" sx={{ fontWeight: 600 }} />
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {a.meritRank ? `#${a.meritRank}` : '—'}
                  </Typography>
                  {(a.entrancePercentile || a.entranceExamScore) && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      Score: {a.entrancePercentile || a.entranceExamScore}
                    </Typography>
                  )}
                </TableCell>

                <TableCell>
                  <Chip
                    size="small"
                    label={a.status}
                    color={STATUS_COLORS[a.status] || 'default'}
                    sx={{ fontWeight: 700 }}
                  />
                  {a.allocatedRollNo && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      PRN: {a.allocatedRollNo}
                    </Typography>
                  )}
                </TableCell>

                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Tooltip title="Review Full Application Details & Documents">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<VisibilityIcon />}
                        onClick={() => { setReviewApp(a); setReviewTab(0); }}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Review
                      </Button>
                    </Tooltip>

                    {a.status !== 'Confirmed' && a.status !== 'Admitted' && a.status !== 'Rejected' && (
                      <Tooltip title="Approve & Transfer to Active Student Directory">
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircleIcon />}
                          onClick={() => handleOpenAdmitModal(a)}
                          sx={{ textTransform: 'none', fontWeight: 700 }}
                        >
                          Approve & Admit
                        </Button>
                      </Tooltip>
                    )}

                    {a.status !== 'Rejected' && a.status !== 'Confirmed' && a.status !== 'Admitted' && (
                      <Tooltip title="Reject / Request Corrections">
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<CancelIcon />}
                          onClick={() => { setRejectApp(a); setRejectReason(''); }}
                          sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                          Reject
                        </Button>
                      </Tooltip>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}

            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No applicant admission records found matching current filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ========================================================= */}
      {/* MODAL 1: SHAREABLE PUBLIC LINK & QR CODE                 */}
      {/* ========================================================= */}
      <Dialog open={shareModalOpen} onClose={() => setShareModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#0a4d68', color: 'white', fontWeight: 700 }}>
          Public Student Intake Link & QR Code
        </DialogTitle>
        <DialogContent sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Prospective students can scan this QR code or use the shareable intake URL to submit their official admission form online:
          </Typography>

          <Box
            sx={{
              display: 'inline-block',
              p: 2,
              borderRadius: 3,
              border: '2px solid #088395',
              bgcolor: '#ffffff',
              mb: 2.5
            }}
          >
            {/* Standard SVG QR Code visualization */}
            <Box
              component="img"
              src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(shareableUrl)}`}
              alt="QR Code"
              sx={{ width: 180, height: 180 }}
            />
          </Box>

          <Paper variant="outlined" sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#f8fafc' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, flexGrow: 1, wordBreak: 'break-all' }}>
              {shareableUrl}
            </Typography>
            <Button
              size="small"
              variant="contained"
              startIcon={<CopyIcon />}
              onClick={handleCopyLink}
              sx={{ bgcolor: '#088395' }}
            >
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </Paper>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setShareModalOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ========================================================= */}
      {/* MODAL 2: FULL APPLICATION REVIEW MODAL                   */}
      {/* ========================================================= */}
      {reviewApp && (
        <Dialog open={Boolean(reviewApp)} onClose={() => setReviewApp(null)} maxWidth="lg" fullWidth scroll="paper">
          <DialogTitle
            sx={{
              bgcolor: '#0a4d68',
              color: 'white',
              p: 2.5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Review Application: {reviewApp.applicationNo}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                {reviewApp.firstName} {reviewApp.middleName || ''} {reviewApp.lastName}
                {reviewApp.nameDevnagari && ` (${reviewApp.nameDevnagari})`} • Department: {reviewApp.department}
              </Typography>
            </Box>
            <IconButton onClick={() => setReviewApp(null)} sx={{ color: 'white' }}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#f8fafc', px: 2 }}>
            <Tabs
              value={reviewTab}
              onChange={(_, v) => setReviewTab(v)}
              sx={{
                '& .MuiTab-root': { fontWeight: 600, textTransform: 'none' },
                '& .Mui-selected': { color: '#088395', fontWeight: 700 }
              }}
            >
              <Tab icon={<PersonIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="1. Personal & Contact" />
              <Tab icon={<SchoolIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="2. Entrance & Past Academics" />
              <Tab icon={<AssignmentIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="3. Category & Reservation" />
              <Tab icon={<VisibilityIcon sx={{ fontSize: 18 }} />} iconPosition="start" label={`4. Documents (${reviewApp.documents?.length || 0})`} />
            </Tabs>
          </Box>

          <DialogContent sx={{ p: 3, bgcolor: '#f1f5f9' }}>
            {reviewTab === 0 && (
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Paper variant="outlined" sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
                    {reviewApp.photoUrl ? (
                      <Box
                        component="img"
                        src={reviewApp.photoUrl}
                        alt="Photo"
                        sx={{ width: 120, height: 140, objectFit: 'cover', borderRadius: 2, border: '2px solid #088395' }}
                      />
                    ) : (
                      <Box sx={{ width: 120, height: 140, bgcolor: '#e2e8f0', mx: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <PersonIcon sx={{ fontSize: 40, color: '#94a3b8' }} />
                      </Box>
                    )}
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 1 }}>
                      {reviewApp.firstName} {reviewApp.lastName}
                    </Typography>
                    <Chip label={reviewApp.status} color={STATUS_COLORS[reviewApp.status]} size="small" sx={{ fontWeight: 700, mt: 0.5 }} />
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, md: 8 }}>
                  <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
                    <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1.5 }}>
                      Personal Information
                    </Typography>
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Mother's Name</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{reviewApp.motherName || '—'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Date of Birth</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {reviewApp.dob ? new Date(reviewApp.dob).toLocaleDateString() : '—'}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Gender / Blood Group</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {reviewApp.gender || '—'} / {reviewApp.bloodGroup || '—'}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Mobile / Personal Email</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {reviewApp.contactNo || '—'} / {reviewApp.personalEmail || '—'}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <Typography variant="caption" color="text.secondary">Permanent Address</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {reviewApp.address || '—'}
                          {reviewApp.addressTaluka && `, Taluka: ${reviewApp.addressTaluka}`}
                          {reviewApp.addressDistrict && `, District: ${reviewApp.addressDistrict}`}
                          {reviewApp.addressPin && ` - ${reviewApp.addressPin}`}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Parent / Guardian</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {reviewApp.parentName || '—'} ({reviewApp.parentMobile || '—'})
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Annual Family Income</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#059669' }}>
                          {reviewApp.annualIncome || reviewApp.income ? `₹${Number(reviewApp.annualIncome || reviewApp.income).toLocaleString()}` : '—'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              </Grid>
            )}

            {reviewTab === 1 && (
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                      Entrance Examination
                    </Typography>
                    <Typography variant="body2">
                      Exam: <strong>{reviewApp.entranceExamName || reviewApp.entranceExamType || 'MHT-CET'}</strong>
                    </Typography>
                    <Typography variant="body2">
                      Roll Number: <strong>{reviewApp.entranceRollNo || '—'}</strong>
                    </Typography>
                    <Typography variant="body2">
                      Percentile / Score: <strong>{reviewApp.entrancePercentile || reviewApp.entranceExamScore || '—'}</strong>
                    </Typography>
                    <Typography variant="body2">
                      State / All India Rank: <strong>#{reviewApp.meritRank || '—'}</strong>
                    </Typography>
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                      Institutional IDs & Anti-Ragging
                    </Typography>
                    <Typography variant="body2">
                      ABC ID (APAAR): <strong>{reviewApp.abcId || 'Not specified'}</strong>
                    </Typography>
                    <Typography variant="body2">
                      Anti-Ragging Ref: <strong>{reviewApp.antiRaggingRefNo || 'Not specified'}</strong>
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            )}

            {reviewTab === 2 && (
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
                <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1.5 }}>
                  Category & Quota Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Allotted Quota / Seat Type</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{reviewApp.seatType || reviewApp.quota}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Category</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{reviewApp.category || 'Open'}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Religion & Caste</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{reviewApp.religion || '—'} ({reviewApp.caste || '—'})</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Linguistic Minority</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{reviewApp.isLinguisticMinority ? 'Yes' : 'No'}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Religious Minority</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{reviewApp.isReligiousMinority ? 'Yes' : 'No'}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">PWD Disability</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{reviewApp.isDisability ? 'Yes' : 'No'}</Typography>
                  </Grid>
                </Grid>
              </Paper>
            )}

            {reviewTab === 3 && (
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                  Attached Certificates ({reviewApp.documents?.length || 0})
                </Typography>
                {reviewApp.documents && reviewApp.documents.length > 0 ? (
                  <Grid container spacing={2}>
                    {reviewApp.documents.map((doc: any) => (
                      <Grid key={doc.id} size={{ xs: 12, sm: 6 }}>
                        <Paper
                          variant="outlined"
                          sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{doc.docType}</Typography>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<OpenInNewIcon />}
                            onClick={() => window.open(doc.url, '_blank')}
                          >
                            Preview
                          </Button>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                ) : (
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    No digital certificates uploaded.
                  </Alert>
                )}

                {reviewApp.pendingDocuments && (
                  <Paper sx={{ p: 2, mt: 2, bgcolor: '#fffbeb', border: '1px solid #fde68a' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#92400e' }}>
                      Pending Certificates Under Digital Undertaking:
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#78350f' }}>
                      {reviewApp.pendingDocuments}
                    </Typography>
                  </Paper>
                )}
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ p: 2.5, bgcolor: '#f8fafc' }}>
            <Button onClick={() => setReviewApp(null)}>Close</Button>
            {reviewApp.status !== 'Confirmed' && reviewApp.status !== 'Admitted' && (
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={() => handleOpenAdmitModal(reviewApp)}
                sx={{ fontWeight: 700 }}
              >
                Approve & Admit to Directory
              </Button>
            )}
          </DialogActions>
        </Dialog>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: APPROVE & ADMIT TO STUDENT DIRECTORY            */}
      {/* ========================================================= */}
      {admitApp && (
        <Dialog open={Boolean(admitApp)} onClose={() => setAdmitApp(null)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: '#047857', color: 'white', fontWeight: 700 }}>
            Approve & Admit Student: {admitApp.firstName} {admitApp.lastName}
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Confirming admission will generate the permanent student record in the <strong>Student Directory</strong> and issue login credentials:
            </Typography>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  required
                  label="Official Roll Number / PRN (Student ID) *"
                  value={admitRollNo}
                  onChange={(e) => setAdmitRollNo(e.target.value)}
                  placeholder="e.g. 642602011"
                  helperText="Unique institutional PRN used for student logins and transcript tracking."
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Allocated Division"
                  value={admitDivision}
                  onChange={(e) => setAdmitDivision(e.target.value)}
                  placeholder="Div A"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Admission Fee Collected (₹)"
                  type="number"
                  value={admitFeeAmount}
                  onChange={(e) => setAdmitFeeAmount(e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setAdmitApp(null)}>Cancel</Button>
            <Button
              variant="contained"
              color="success"
              disabled={admitLoading}
              onClick={handleConfirmAdmit}
              sx={{ fontWeight: 700, px: 3 }}
            >
              {admitLoading ? 'Admitting...' : 'Confirm Admission & Create Profile'}
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: REJECT / CORRECTION REQUEST                     */}
      {/* ========================================================= */}
      {rejectApp && (
        <Dialog open={Boolean(rejectApp)} onClose={() => setRejectApp(null)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: '#b91c1c', color: 'white', fontWeight: 700 }}>
            Reject / Request Corrections: {rejectApp.applicationNo}
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Specify the reason for rejecting or requesting corrections from applicant {rejectApp.firstName} {rejectApp.lastName}:
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              required
              label="Reason for Rejection / Missing Documents *"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Incomplete domicile certificate; caste validity not verified."
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setRejectApp(null)}>Cancel</Button>
            <Button
              variant="contained"
              color="error"
              disabled={rejectLoading}
              onClick={handleConfirmReject}
              sx={{ fontWeight: 700 }}
            >
              {rejectLoading ? 'Rejecting...' : 'Reject Application'}
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* Bulk Excel Upload Modal */}
      <StudentBulkUploadModal
        open={bulkUploadOpen}
        onClose={() => setBulkUploadOpen(false)}
        onSuccess={loadApplications}
      />
    </Container>
  );
};

export default AdmissionApplications;
