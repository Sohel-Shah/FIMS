// client/src/pages/admin/AdmissionApplicationDetail.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Tabs, Tab, Chip, CircularProgress, TextField, MenuItem,
  Button, Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Alert, Checkbox, FormControlLabel, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, ToggleButtonGroup, ToggleButton, Link
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import PrintIcon from '@mui/icons-material/Print';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

const STATUS_COLORS: Record<string, 'default' | 'info' | 'secondary' | 'warning' | 'success' | 'error'> = {
  Submitted: 'default', Verified: 'info', MeritListed: 'secondary', SeatAllocated: 'warning',
  Confirmed: 'success', Cancelled: 'error', Migrated: 'default'
};
const DOC_TYPES = ["10th Marksheet", "12th Marksheet", "Domicile Certificate", "Caste Certificate", "Income Certificate", "Entrance Scorecard", "Photo", "Other"];

interface TabPanelProps { children?: React.ReactNode; index: number; value: number; }
function TabPanel({ children, value, index }: TabPanelProps) {
  return <div hidden={value !== index}>{value === index && <Box sx={{ pt: 3 }}>{children}</Box>}</div>;
}

const AdmissionApplicationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [credentials, setCredentials] = useState<{ email: string; password: string } | null>(null);

  const [docType, setDocType] = useState(DOC_TYPES[0]);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [verifyRemarks, setVerifyRemarks] = useState('');
  const [meritScore, setMeritScore] = useState('');
  const [meritRank, setMeritRank] = useState('');
  const [allocatedDivision, setAllocatedDivision] = useState('');
  const [allocatedRollNo, setAllocatedRollNo] = useState('');
  const [feeAmount, setFeeAmount] = useState('');
  const [feePaid, setFeePaid] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [migrateOpen, setMigrateOpen] = useState(false);
  const [migrateTo, setMigrateTo] = useState('');
  const [printMode, setPrintMode] = useState<'slip' | 'lc'>('slip');

  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    try {
      const res = await axios.get(`/api/admissions/applications/${id}`, { headers });
      setApp(res.data);
      setMeritScore(res.data.meritScore ?? '');
      setMeritRank(res.data.meritRank ?? '');
      setAllocatedDivision(res.data.allocatedDivision || '');
      setAllocatedRollNo(res.data.allocatedRollNo || '');
      setFeeAmount(res.data.admissionFeeAmount ?? '');
      setFeePaid(res.data.admissionFeePaid);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleVerify = async () => {
    await axios.put(`/api/admissions/applications/${id}/verify`, { verificationRemarks: verifyRemarks }, { headers });
    load();
  };

  const handleUploadDoc = async () => {
    if (!docFile) { alert('Choose a file first.'); return; }
    const formData = new FormData();
    formData.append('docType', docType);
    formData.append('file', docFile);
    await axios.post(`/api/admissions/applications/${id}/documents`, formData, { headers });
    setDocFile(null);
    load();
  };

  const handleDeleteDoc = async (docId: string) => {
    if (!confirm('Delete this document?')) return;
    await axios.delete(`/api/admissions/documents/${docId}`, { headers });
    load();
  };

  const handleSaveMerit = async () => {
    try {
      await axios.put(`/api/admissions/applications/${id}/merit`, { meritScore, meritRank }, { headers });
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving merit.');
    }
  };

  const handleAllocateSeat = async () => {
    if (!allocatedRollNo) { alert('Roll number is required.'); return; }
    try {
      await axios.put(`/api/admissions/applications/${id}/allocate-seat`, { allocatedDivision, allocatedRollNo }, { headers });
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error allocating seat.');
    }
  };

  const handleSaveFee = async () => {
    await axios.put(`/api/admissions/applications/${id}/fee`, { admissionFeeAmount: feeAmount, admissionFeePaid: feePaid }, { headers });
    load();
  };

  const handleConfirm = async () => {
    if (!confirm('Confirm this admission? This will create the student login.')) return;
    try {
      const res = await axios.post(`/api/admissions/applications/${id}/confirm`, {}, { headers });
      setCredentials(res.data.credentials);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error confirming admission.');
    }
  };

  const handleCancel = async () => {
    await axios.put(`/api/admissions/applications/${id}/cancel`, { cancellationReason: cancelReason }, { headers });
    setCancelOpen(false);
    setCancelReason('');
    load();
  };

  const handleMigrate = async () => {
    if (!migrateTo) { alert('Destination institute is required.'); return; }
    await axios.put(`/api/admissions/applications/${id}/migrate`, { migratedTo: migrateTo }, { headers });
    setMigrateOpen(false);
    setMigrateTo('');
    load();
  };

  if (loading) return <Container sx={{ mt: 6, textAlign: 'center' }}><CircularProgress /></Container>;
  if (!app) return <Container sx={{ mt: 6 }}><Typography color="error">Application not found.</Typography></Container>;

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #admission-print, #admission-print * { visibility: visible; }
          #admission-print { position: absolute; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <Box className="no-print" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <IconButton onClick={() => navigate('/admin/admissions')}><ArrowBackIcon /></IconButton>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          {app.applicationNo} — {app.firstName} {app.lastName}
        </Typography>
      </Box>
      <Box className="no-print" sx={{ display: 'flex', gap: 1, mb: 3, ml: 6, flexWrap: 'wrap' }}>
        <Chip size="small" label={app.department} variant="outlined" />
        <Chip size="small" label={app.quota} variant="outlined" />
        <Chip size="small" label={app.category || 'No category'} variant="outlined" />
        <Chip size="small" label={app.status} color={STATUS_COLORS[app.status]} />
      </Box>

      {credentials && (
        <Alert className="no-print" severity="success" sx={{ mb: 2 }} onClose={() => setCredentials(null)}>
          Student account created — Login: <strong>{credentials.email}</strong> / Password: <strong>{credentials.password}</strong> (share this with the student; it won't be shown again)
        </Alert>
      )}

      <Tabs className="no-print" value={tab} onChange={(_e, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Details" />
        <Tab label="Documents" />
        <Tab label="Verification" />
        <Tab label="Merit & Seat" />
        <Tab label="Fee & Confirm" />
        <Tab label="Print" />
      </Tabs>

      <TabPanel value={tab} index={0}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Gender</Typography><Typography>{app.gender || '-'}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Date of Birth</Typography><Typography>{app.dob ? app.dob.split('T')[0] : '-'}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Contact No.</Typography><Typography>{app.contactNo || '-'}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Personal Email</Typography><Typography>{app.personalEmail || '-'}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Address</Typography><Typography>{app.address || '-'}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Guardian</Typography><Typography>{app.guardianName || '-'} ({app.guardianContact || '-'})</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Program</Typography><Typography>{app.program || '-'}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Admission Year</Typography><Typography>{app.admissionYear}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Admission Type</Typography><Typography>{app.admissionType}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Annual Income</Typography><Typography>{app.income ?? '-'}</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Previous Institute</Typography><Typography>{app.previousInstitute || '-'} ({app.previousPercentage ?? '-'}%)</Typography></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Typography variant="body2" color="text.secondary">Entrance Exam</Typography><Typography>{app.entranceExamName || '-'} ({app.entranceExamScore ?? '-'})</Typography></Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tab} index={1}>
        <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
          <TextField select size="small" label="Document Type" sx={{ width: 220 }} value={docType} onChange={(e) => setDocType(e.target.value)}>
            {DOC_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
          <Button variant="outlined" component="label">
            {docFile ? docFile.name : 'Choose File'}
            <input type="file" hidden onChange={(e) => setDocFile(e.target.files?.[0] || null)} />
          </Button>
          <Button variant="contained" onClick={handleUploadDoc}>Upload</Button>
        </Box>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow><TableCell><strong>Type</strong></TableCell><TableCell><strong>File</strong></TableCell><TableCell><strong>Action</strong></TableCell></TableRow>
            </TableHead>
            <TableBody>
              {app.documents?.map((d: any) => (
                <TableRow key={d.id}>
                  <TableCell>{d.docType}</TableCell>
                  <TableCell><Link href={`/${d.url}`} target="_blank" rel="noopener">View</Link></TableCell>
                  <TableCell><IconButton size="small" color="error" onClick={() => handleDeleteDoc(d.id)}><DeleteIcon fontSize="small" /></IconButton></TableCell>
                </TableRow>
              ))}
              {(!app.documents || app.documents.length === 0) && <TableRow><TableCell colSpan={3} align="center">No documents uploaded yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tab} index={2}>
        {app.verifiedAt ? (
          <Alert severity="success" sx={{ mb: 2 }}>
            Verified by {app.verifiedBy?.firstName} {app.verifiedBy?.lastName} on {new Date(app.verifiedAt).toLocaleDateString()}
            {app.verificationRemarks ? ` — "${app.verificationRemarks}"` : ''}
          </Alert>
        ) : (
          <Typography color="text.secondary" sx={{ mb: 2 }}>Not verified yet.</Typography>
        )}
        <TextField label="Verification Remarks" fullWidth multiline minRows={2} sx={{ mb: 2 }} value={verifyRemarks} onChange={(e) => setVerifyRemarks(e.target.value)} />
        <Button variant="contained" onClick={handleVerify}>Mark Verified</Button>
      </TabPanel>

      <TabPanel value={tab} index={3}>
        <Typography variant="h6" sx={{ mb: 1 }}>Merit</Typography>
        <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
          <TextField label="Merit Score" type="number" size="small" value={meritScore} onChange={(e) => setMeritScore(e.target.value)} />
          <TextField label="Merit Rank" type="number" size="small" value={meritRank} onChange={(e) => setMeritRank(e.target.value)} />
          <Button variant="contained" onClick={handleSaveMerit} disabled={!app.verifiedAt}>Save Merit</Button>
        </Box>
        {!app.verifiedAt && <Alert severity="info" sx={{ mb: 3 }}>Verify the application first.</Alert>}

        <Typography variant="h6" sx={{ mb: 1 }}>Seat Allocation</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField label="Division" size="small" value={allocatedDivision} onChange={(e) => setAllocatedDivision(e.target.value)} />
          <TextField label="Roll Number (PRN)" size="small" required value={allocatedRollNo} onChange={(e) => setAllocatedRollNo(e.target.value)} />
          <Button variant="contained" onClick={handleAllocateSeat} disabled={app.status !== 'MeritListed' && app.status !== 'SeatAllocated'}>Allocate Seat</Button>
        </Box>
        {app.status !== 'MeritListed' && app.status !== 'SeatAllocated' && app.status !== 'Confirmed' && (
          <Alert severity="info" sx={{ mt: 2 }}>Set merit first.</Alert>
        )}
      </TabPanel>

      <TabPanel value={tab} index={4}>
        <Typography variant="h6" sx={{ mb: 1 }}>Admission Fee</Typography>
        <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
          <TextField label="Fee Amount" type="number" size="small" value={feeAmount} onChange={(e) => setFeeAmount(e.target.value)} />
          <FormControlLabel control={<Checkbox checked={feePaid} onChange={(e) => setFeePaid(e.target.checked)} />} label="Fee Paid" />
          <Button variant="outlined" onClick={handleSaveFee}>Save Fee Status</Button>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {app.status === 'Confirmed' ? (
          <Alert severity="success">Admission confirmed{app.confirmedStudent ? ` — Student PRN: ${app.confirmedStudent.prn}` : ''}.</Alert>
        ) : (
          <Button
            variant="contained" color="success" size="large" onClick={handleConfirm}
            disabled={app.status !== 'SeatAllocated' || !app.admissionFeePaid}
          >
            Confirm Admission
          </Button>
        )}
        {app.status !== 'SeatAllocated' && app.status !== 'Confirmed' && (
          <Alert severity="info" sx={{ mt: 2 }}>Allocate a seat first.</Alert>
        )}
        {app.status === 'SeatAllocated' && !app.admissionFeePaid && (
          <Alert severity="warning" sx={{ mt: 2 }}>Mark the admission fee as paid before confirming.</Alert>
        )}

        {app.status !== 'Confirmed' && (
          <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
            <Button color="error" variant="outlined" onClick={() => setCancelOpen(true)}>Cancel Application</Button>
            <Button color="warning" variant="outlined" onClick={() => setMigrateOpen(true)}>Mark Migrated</Button>
          </Box>
        )}
        {app.status === 'Cancelled' && <Alert severity="error" sx={{ mt: 2 }}>Cancelled{app.cancellationReason ? `: ${app.cancellationReason}` : ''}.</Alert>}
        {app.status === 'Migrated' && <Alert severity="warning" sx={{ mt: 2 }}>Migrated to {app.migratedTo}.</Alert>}
      </TabPanel>

      <TabPanel value={tab} index={5}>
        <Box className="no-print" sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <ToggleButtonGroup size="small" value={printMode} exclusive onChange={(_e, v) => v && setPrintMode(v)}>
            <ToggleButton value="slip">Admission Slip</ToggleButton>
            <ToggleButton value="lc" disabled={app.status !== 'Cancelled' && app.status !== 'Migrated'}>Leaving Certificate</ToggleButton>
          </ToggleButtonGroup>
          <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>Print</Button>
        </Box>
        <Box id="admission-print" sx={{ p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
          {printMode === 'slip' ? (
            <>
              <Typography variant="h6" align="center">Admission Confirmation Slip</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography><strong>Application No:</strong> {app.applicationNo}</Typography>
              <Typography><strong>Name:</strong> {app.firstName} {app.middleName} {app.lastName}</Typography>
              <Typography><strong>Department / Program:</strong> {app.department} — {app.program || '-'}</Typography>
              <Typography><strong>Admission Year:</strong> {app.admissionYear} ({app.admissionType})</Typography>
              <Typography><strong>Quota / Category:</strong> {app.quota} / {app.category || '-'}</Typography>
              <Typography><strong>Division:</strong> {app.allocatedDivision || '-'}</Typography>
              <Typography><strong>Roll No. (PRN):</strong> {app.allocatedRollNo || '-'}</Typography>
              <Typography><strong>Status:</strong> {app.status}</Typography>
            </>
          ) : (
            <>
              <Typography variant="h6" align="center">Leaving Certificate</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography><strong>Application No:</strong> {app.applicationNo}</Typography>
              <Typography><strong>Name:</strong> {app.firstName} {app.middleName} {app.lastName}</Typography>
              <Typography><strong>Department / Program:</strong> {app.department} — {app.program || '-'}</Typography>
              <Typography><strong>Status:</strong> {app.status}</Typography>
              {app.status === 'Cancelled' && <Typography><strong>Cancellation Reason:</strong> {app.cancellationReason || '-'}</Typography>}
              {app.status === 'Migrated' && <Typography><strong>Migrated To:</strong> {app.migratedTo}</Typography>}
              <Divider sx={{ my: 3 }} />
              <Typography variant="body2">This certifies that the above applicant is no longer under consideration for admission to this institute.</Typography>
              <Box sx={{ mt: 4 }}><Typography variant="body2">Registrar Signature: ______________________</Typography></Box>
            </>
          )}
        </Box>
      </TabPanel>

      <Dialog open={cancelOpen} onClose={() => setCancelOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Cancel Application</DialogTitle>
        <DialogContent dividers sx={{ mt: 1 }}>
          <TextField label="Reason" fullWidth multiline minRows={3} value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCancelOpen(false)}>Back</Button>
          <Button color="error" variant="contained" onClick={handleCancel}>Cancel Application</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={migrateOpen} onClose={() => setMigrateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>Mark Migrated</DialogTitle>
        <DialogContent dividers sx={{ mt: 1 }}>
          <TextField label="Destination Institute" fullWidth value={migrateTo} onChange={(e) => setMigrateTo(e.target.value)} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setMigrateOpen(false)}>Back</Button>
          <Button color="warning" variant="contained" onClick={handleMigrate}>Mark Migrated</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdmissionApplicationDetail;
