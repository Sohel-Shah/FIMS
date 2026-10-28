// client/src/components/StudentDetailDrawer.tsx
import React, { useState, useEffect } from 'react';
import {
  Drawer, Box, Typography, Tabs, Tab, Grid, Chip, Paper, Divider,
  CircularProgress, Alert, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, Button, Tooltip
} from '@mui/material';
import {
  Person as PersonIcon,
  School as SchoolIcon,
  Assignment as CategoryIcon,
  Description as DocumentIcon,
  Payment as PaymentIcon,
  Close as CloseIcon,
  OpenInNew as OpenInNewIcon,
  Print as PrintIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Badge as BadgeIcon,
  Phone as PhoneIcon,
  AccountBalance as BankIcon,
  Security as SecurityIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import IDCardModal from './idcard/IDCardModal';

export interface StudentDetailDrawerProps {
  studentId: string | null;
  open?: boolean;
  onClose: () => void;
}

export const StudentDetailDrawer: React.FC<StudentDetailDrawerProps> = ({
  studentId,
  open,
  onClose
}) => {
  const token = useSelector((state: RootState) => state.auth.token);
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [idCardOpen, setIdCardOpen] = useState(false);

  const isDrawerOpen = open !== undefined ? open : Boolean(studentId);

  useEffect(() => {
    if (isDrawerOpen && studentId) {
      const fetchProfile = async () => {
        setLoading(true);
        setError(null);
        try {
          const res = await axios.get(`/api/students/${studentId}/full-profile`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setStudent(res.data);
        } catch (err: any) {
          console.error('Error fetching student full profile:', err);
          setError(err.response?.data?.message || 'Failed to load student profile.');
        } finally {
          setLoading(false);
        }
      };
      fetchProfile();
    } else if (!isDrawerOpen) {
      setStudent(null);
      setActiveTab(0);
    }
  }, [isDrawerOpen, studentId, token]);

  const app = student?.admissionApplication;

  // Extract parsed academic records
  let academicRecords: any[] = [];
  if (student?.academicRecords) {
    academicRecords = typeof student.academicRecords === 'string'
      ? JSON.parse(student.academicRecords)
      : student.academicRecords;
  } else if (app?.academicRecords) {
    academicRecords = typeof app.academicRecords === 'string'
      ? JSON.parse(app.academicRecords)
      : app.academicRecords;
  }

  // Extract documents from admissionApplication
  const documents: any[] = app?.documents || [];

  return (
    <Drawer
      anchor="right"
      open={isDrawerOpen}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 680, md: 840, lg: 940 },
          maxWidth: '100vw',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: '#f8fafc',
          boxShadow: '-6px 0 28px rgba(0,0,0,0.15)'
        }
      }}
    >
      {/* ─── DRAWER HEADER ─── */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #0a4d68 0%, #088395 100%)',
          color: 'white',
          p: 2.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid rgba(255,255,255,0.1)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
          {student?.photoUrl || app?.photoUrl ? (
            <Box
              component="img"
              src={student?.photoUrl || app?.photoUrl}
              alt="Photo"
              sx={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2.5px solid white',
                flexShrink: 0
              }}
            />
          ) : (
            <Box
              sx={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                bgcolor: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                border: '2px solid rgba(255,255,255,0.3)'
              }}
            >
              <PersonIcon sx={{ fontSize: 34, color: '#fef08a' }} />
            </Box>
          )}

          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }} noWrap>
                {student ? `${student.firstName} ${student.middleName ? student.middleName + ' ' : ''}${student.lastName}` : 'Student Profile'}
              </Typography>
              {student?.status && (
                <Chip
                  label={student.status}
                  size="small"
                  sx={{
                    bgcolor: student.status.toLowerCase() === 'active' ? '#10b981' : '#64748b',
                    color: 'white',
                    fontWeight: 700,
                    height: 22,
                    fontSize: '0.7rem'
                  }}
                />
              )}
            </Box>

            {student?.nameDevnagari && (
              <Typography variant="caption" sx={{ color: '#e0f2fe', fontWeight: 600, display: 'block' }}>
                {student.nameDevnagari}
              </Typography>
            )}

            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', display: 'block' }}>
              PRN / MIS: <strong style={{ color: '#fef08a' }}>{student?.prn || 'N/A'}</strong> • {student?.department || 'Department'} ({student?.currentYear || 'Year 1'})
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          <Button
            size="small"
            variant="contained"
            startIcon={<BadgeIcon fontSize="small" />}
            onClick={() => setIdCardOpen(true)}
            sx={{
              bgcolor: '#fef08a',
              color: '#0a4d68',
              fontWeight: 800,
              fontSize: '0.75rem',
              textTransform: 'none',
              borderRadius: 1.5,
              px: 1.5,
              '&:hover': { bgcolor: '#ffffff' }
            }}
          >
            Print ID Card
          </Button>

          <Tooltip title="Print Student Dossier">
            <IconButton
              onClick={() => window.print()}
              sx={{
                color: 'white',
                bgcolor: 'rgba(255,255,255,0.15)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' }
              }}
              size="small"
            >
              <PrintIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <IconButton
            onClick={onClose}
            sx={{
              color: 'white',
              bgcolor: 'rgba(255,255,255,0.15)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' }
            }}
            size="small"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* ─── TABS NAVIGATION ─── */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#ffffff', px: 2, position: 'sticky', top: 0, zIndex: 1 }}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': { fontWeight: 600, textTransform: 'none', minHeight: 46, fontSize: '0.85rem' },
            '& .Mui-selected': { color: '#088395', fontWeight: 700 }
          }}
        >
          <Tab icon={<PersonIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="1. Personal & Contact" />
          <Tab icon={<SchoolIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="2. Academic & Entrance" />
          <Tab icon={<CategoryIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="3. Category & Reservation" />
          <Tab icon={<DocumentIcon sx={{ fontSize: 18 }} />} iconPosition="start" label={`4. Documents & Undertakings (${documents.length})`} />
          <Tab icon={<PaymentIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="5. Seat & Fee Ledger" />
        </Tabs>
      </Box>

      {/* ─── SCROLLABLE CONTENT BODY ─── */}
      <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto' }}>
        {loading && (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <CircularProgress sx={{ color: '#0a4d68' }} />
            <Typography variant="body2" sx={{ mt: 2 }} color="text.secondary">
              Loading comprehensive student admission dossier...
            </Typography>
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {!loading && student && (
          <Box>
            {/* ========================================================= */}
            {/* TAB 1: PERSONAL & CONTACT INFO                            */}
            {/* ========================================================= */}
            {activeTab === 0 && (
              <Grid container spacing={2.5}>
                {/* Column 1: Identity Card */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      border: '1px solid #e2e8f0',
                      textAlign: 'center',
                      bgcolor: '#ffffff'
                    }}
                  >
                    {student.photoUrl || app?.photoUrl ? (
                      <Box
                        component="img"
                        src={student.photoUrl || app?.photoUrl}
                        alt="Photo"
                        sx={{
                          width: 120,
                          height: 145,
                          objectFit: 'cover',
                          borderRadius: 2,
                          mb: 1.5,
                          border: '2px solid #088395',
                          mx: 'auto'
                        }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: 120,
                          height: 145,
                          mx: 'auto',
                          mb: 1.5,
                          bgcolor: '#e2e8f0',
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <PersonIcon sx={{ fontSize: 48, color: '#94a3b8' }} />
                      </Box>
                    )}

                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                      {student.firstName} {student.middleName || ''} {student.lastName}
                    </Typography>

                    {student.nameDevnagari && (
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#088395', mb: 0.5 }}>
                        {student.nameDevnagari}
                      </Typography>
                    )}

                    <Chip
                      label={student.status || 'Active'}
                      color={student.status?.toLowerCase() === 'active' ? 'success' : 'default'}
                      size="small"
                      sx={{ mt: 0.5, fontWeight: 700 }}
                    />

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Permanent PRN / MIS
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1e293b' }}>
                          {student.prn}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          ABC ID (APAAR ID)
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#088395' }}>
                          {student.abcId || app?.abcId || 'Not Registered'}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Anti-Ragging Ref No.
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
                          {student.antiRaggingRefNo || app?.antiRaggingRefNo || '—'}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>

                {/* Column 2: Personal & Contact Breakdown */}
                <Grid size={{ xs: 12, md: 8 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      border: '1px solid #e2e8f0',
                      mb: 2.5,
                      bgcolor: '#ffffff'
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <BadgeIcon fontSize="small" sx={{ color: '#088395' }} />
                      Personal & Demographic Details
                    </Typography>

                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Typography variant="caption" color="text.secondary">Mother's Name</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.motherName || app?.motherName || '—'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Typography variant="caption" color="text.secondary">Date of Birth</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {student.dob ? new Date(student.dob).toLocaleDateString() : '—'}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Typography variant="caption" color="text.secondary">Gender / Blood Group</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {student.gender || '—'} / {student.bloodGroup || app?.bloodGroup || '—'}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Typography variant="caption" color="text.secondary">Place of Birth</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {app?.birthPlaceCity || '—'}, {app?.birthPlaceState || 'Maharashtra'}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Typography variant="caption" color="text.secondary">Nationality / Region</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {student.nationality || 'Indian'} ({student.region || app?.region || 'Urban'})
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Typography variant="caption" color="text.secondary">Annual Family Income</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#059669' }}>
                          {student.annualIncome || app?.annualIncome || app?.income ? `₹${Number(student.annualIncome || app?.annualIncome || app?.income).toLocaleString()}` : '—'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      border: '1px solid #e2e8f0',
                      bgcolor: '#ffffff'
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PhoneIcon fontSize="small" sx={{ color: '#088395' }} />
                      Contact & Communication Details
                    </Typography>

                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Candidate Mobile No.</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.contactNo || '—'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Personal Email</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.personalEmail || student.user?.email || '—'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <Typography variant="caption" color="text.secondary">Permanent Address</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {student.address || '—'}
                          {(student.addressTaluka || app?.addressTaluka) && `, Taluka: ${student.addressTaluka || app?.addressTaluka}`}
                          {(student.addressDistrict || app?.addressDistrict) && `, District: ${student.addressDistrict || app?.addressDistrict}`}
                          {(student.addressPin || app?.addressPin) && ` - ${student.addressPin || app?.addressPin}`}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Parent / Guardian</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {student.guardianName || app?.parentName || '—'} ({student.guardianContact || app?.parentMobile || '—'})
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">Local Guardian (Pune)</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {app?.localGuardianName ? `${app.localGuardianName} (${app.localGuardianContact || 'No Contact'})` : 'Not Applicable'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              </Grid>
            )}

            {/* ========================================================= */}
            {/* TAB 2: ACADEMIC & ENTRANCE HISTORY                        */}
            {/* ========================================================= */}
            {activeTab === 1 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SchoolIcon fontSize="small" sx={{ color: '#088395' }} />
                    Academic Department, Year Level & Advisor
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Department</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#0a4d68' }}>{student.department}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Program / Degree</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.program || 'B.Tech'}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Admission Batch & Division</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {student.admissionYear} | Division {student.division || 'A'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Admission Type</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.admissionType}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Current Year</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#088395' }}>
                        {student.currentYear}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Assigned Faculty Advisor</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {student.facultyAdvisor
                          ? `${student.facultyAdvisor.firstName} ${student.facultyAdvisor.lastName}`
                          : 'Unassigned'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>

                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CategoryIcon fontSize="small" sx={{ color: '#088395' }} />
                    Entrance Examination Scores & Ranks
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography variant="caption" color="text.secondary">Entrance Exam</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {student.entranceExamName || app?.entranceExamType || app?.entranceExamName || 'MHT-CET'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography variant="caption" color="text.secondary">Roll Number</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {app?.entranceRollNo || '—'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography variant="caption" color="text.secondary">Percentile / Score</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#088395' }}>
                        {student.entranceExamScore || app?.entrancePercentile || app?.entranceExamScore || '—'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Typography variant="caption" color="text.secondary">Merit Rank</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#059669' }}>
                        #{student.entranceRank || app?.meritRank || '—'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>

                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DocumentIcon fontSize="small" sx={{ color: '#088395' }} />
                    Previous Academic History & Marksheets
                  </Typography>

                  {academicRecords.length > 0 ? (
                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                      <Table size="small">
                        <TableHead sx={{ bgcolor: '#f8fafc' }}>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Examination</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Board / University</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Year</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>School / College</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Score / Percentage</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {academicRecords.map((rec: any, idx: number) => (
                            <TableRow key={idx} hover>
                              <TableCell sx={{ fontWeight: 600 }}>{rec.exam}</TableCell>
                              <TableCell>{rec.board || '—'}</TableCell>
                              <TableCell>{rec.year || '—'}</TableCell>
                              <TableCell>{rec.institute || '—'}</TableCell>
                              <TableCell sx={{ fontWeight: 700, color: '#088395' }}>{rec.percentage || rec.marks || '—'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Previous Institute: <strong>{app?.previousInstitute || '—'}</strong> | Percentage: <strong>{app?.previousPercentage ? `${app.previousPercentage}%` : '—'}</strong>
                    </Typography>
                  )}
                </Paper>
              </Box>
            )}

            {/* ========================================================= */}
            {/* TAB 3: CATEGORY & RESERVATION DETAILS                     */}
            {/* ========================================================= */}
            {activeTab === 2 && (
              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CategoryIcon fontSize="small" sx={{ color: '#088395' }} />
                  Reservation, Caste, Quota & Minority Details
                </Typography>

                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Admitted Category</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip label={student.category || app?.category || 'Open'} color="primary" sx={{ fontWeight: 700 }} />
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Seat Quota / Allotment Type</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip label={student.seatType || app?.seatType || student.quota || 'CAP'} variant="outlined" sx={{ fontWeight: 700 }} />
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Religion & Caste</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                      {student.religion || app?.religion || 'Hindu'} - {student.caste || app?.caste || 'General'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Mother Tongue</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                      {app?.motherTongue || 'Marathi'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Linguistic Minority</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                      {app?.isLinguisticMinority ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" color="text.secondary">Religious Minority</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                      {app?.isReligiousMinority ? `Yes (${app.religiousMinorityType || 'Minority'})` : 'No'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: app?.isDisability ? '#fef2f2' : '#f8fafc' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        Person with Disability (PWD / Physically Handicapped)
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {app?.isDisability
                          ? `Yes: ${app.disabilityDetails || 'Specified under PWD Quota'}`
                          : 'No physical disability recorded.'}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Paper>
            )}

            {/* ========================================================= */}
            {/* TAB 4: SUBMITTED DOCUMENTS & UNDERTAKINGS                */}
            {/* ========================================================= */}
            {activeTab === 3 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DocumentIcon fontSize="small" sx={{ color: '#088395' }} />
                    Uploaded Documents & Verification Status ({documents.length} files)
                  </Typography>

                  {documents.length > 0 ? (
                    <Grid container spacing={2}>
                      {documents.map((doc: any) => (
                        <Grid key={doc.id} size={{ xs: 12, sm: 6 }}>
                          <Paper
                            variant="outlined"
                            sx={{
                              p: 2,
                              borderRadius: 2,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              bgcolor: '#ffffff'
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, maxWidth: '75%' }}>
                              <CheckCircleIcon sx={{ color: '#059669', fontSize: 24 }} />
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {doc.docType}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Uploaded on: {new Date(doc.uploadedAt).toLocaleDateString()}
                                </Typography>
                              </Box>
                            </Box>

                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<OpenInNewIcon />}
                              onClick={() => window.open(doc.url, '_blank')}
                              sx={{ textTransform: 'none', fontWeight: 600 }}
                            >
                              View
                            </Button>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  ) : (
                    <Alert severity="info" sx={{ borderRadius: 2 }}>
                      No direct scanned documents linked to this profile. Candidate was admitted under institutional physical verification.
                    </Alert>
                  )}
                </Paper>

                {(student.pendingDocuments || app?.pendingDocuments) && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      bgcolor: '#fffbeb',
                      border: '1px solid #fde68a'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <WarningIcon sx={{ color: '#d97706' }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#92400e' }}>
                        Conditional Admission Undertaking
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: '#78350f', mb: 1 }}>
                      Pending Original Certificates: <strong>{student.pendingDocuments || app?.pendingDocuments}</strong>
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Undertaking agreed on: {student.undertakingDate ? new Date(student.undertakingDate).toLocaleDateString() : (app?.undertakingDate ? new Date(app.undertakingDate).toLocaleDateString() : 'At time of admission')}
                    </Typography>
                  </Paper>
                )}
              </Box>
            )}

            {/* ========================================================= */}
            {/* TAB 5: SEAT & FEE LEDGER                                  */}
            {/* ========================================================= */}
            {activeTab === 4 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SecurityIcon fontSize="small" sx={{ color: '#088395' }} />
                    Admission Seat Allocation
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Admission Application No.</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#088395' }}>
                        {app?.applicationNo || 'Direct Enrollment'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Confirmed Date</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {app?.confirmedAt ? new Date(app.confirmedAt).toLocaleDateString() : (student.dateOfAdmission ? new Date(student.dateOfAdmission).toLocaleDateString() : '—')}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">Verification Officer</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {app?.verifiedBy ? `${app.verifiedBy.firstName} ${app.verifiedBy.lastName}` : 'Admission Cell Admin'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>

                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BankIcon fontSize="small" sx={{ color: '#088395' }} />
                    Institutional Fee Payments
                  </Typography>

                  {student.feePayments && student.feePayments.length > 0 ? (
                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                      <Table size="small">
                        <TableHead sx={{ bgcolor: '#f8fafc' }}>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Receipt No.</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Type / Remarks</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Mode</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Amount (₹)</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {student.feePayments.map((p: any) => (
                            <TableRow key={p.id} hover>
                              <TableCell sx={{ fontWeight: 700, color: '#088395' }}>{p.receiptNo}</TableCell>
                              <TableCell>{new Date(p.paymentDate).toLocaleDateString()}</TableCell>
                              <TableCell>{p.remarks || p.type}</TableCell>
                              <TableCell>{p.paymentMode}</TableCell>
                              <TableCell sx={{ fontWeight: 700, color: '#059669' }}>₹{p.amount.toLocaleString()}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Admission Fee Status: <strong>{app?.admissionFeePaid ? `Paid (₹${app.admissionFeeAmount || 'Recorded'})` : 'Exempted / To be collected'}</strong>
                    </Typography>
                  )}
                </Paper>
              </Box>
            )}
          </Box>
        )}
      </Box>

      {/* ─── DRAWER FOOTER ─── */}
      <Box
        sx={{
          p: 2,
          bgcolor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Button onClick={onClose} variant="outlined" sx={{ fontWeight: 600 }}>
          Close
        </Button>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            onClick={() => setIdCardOpen(true)}
            variant="contained"
            startIcon={<BadgeIcon />}
            sx={{
              bgcolor: '#14295e',
              fontWeight: 700,
              textTransform: 'none',
              '&:hover': { bgcolor: '#0a4d68' }
            }}
          >
            Generate & Print ID Card
          </Button>
          <Button
            onClick={() => window.print()}
            variant="outlined"
            startIcon={<PrintIcon />}
            sx={{ fontWeight: 700, textTransform: 'none' }}
          >
            Print Dossier
          </Button>
        </Box>
      </Box>

      {/* ID Card Printing Engine Modal */}
      {idCardOpen && student && (
        <IDCardModal
          open={idCardOpen}
          onClose={() => setIdCardOpen(false)}
          person={student}
          role="student"
        />
      )}
    </Drawer>
  );
};

export default StudentDetailDrawer;
