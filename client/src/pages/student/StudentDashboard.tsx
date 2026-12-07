// client/src/pages/student/StudentDashboard.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, Chip,
  Avatar, CircularProgress, Button, Stack, Paper, Tab, Tabs,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Alert
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  EditNote as EditNoteIcon,
  LockReset as LockResetIcon,
  Person as PersonIcon,
  School as SchoolIcon,
  Assignment as CategoryIcon,
  History as HistoryIcon,
  Phone as PhoneIcon,
  Badge as BadgeIcon,
  SupervisorAccount as AdvisorIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear } from '../../utils/academicYear';
import StudentCorrectionRequestModal from '../../components/StudentCorrectionRequestModal';
import ChangePasswordDialog from '../../components/ChangePasswordDialog';

const InfoCard = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Card variant="outlined" sx={{ height: '100%', bgcolor: '#ffffff', borderRadius: 2 }}>
    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
      <Typography variant="caption" color="text.secondary" fontWeight={600}>{label}</Typography>
      <Typography variant="body1" fontWeight="bold" sx={{ mt: 0.5, color: '#0f172a' }}>{value ?? '-'}</Typography>
    </CardContent>
  </Card>
);

const DetailRow = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #f1f5f9' }}>
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    <Typography variant="body2" fontWeight={600} color="#0f172a" textAlign="right">
      {value || <em style={{ color: '#94a3b8' }}>Not provided</em>}
    </Typography>
  </Box>
);

const StudentDashboard = () => {
  const [profile, setProfile] = useState<any>(null);
  const [allocatedCourses, setAllocatedCourses] = useState<any[]>([]);
  const [latestCgpa, setLatestCgpa] = useState<number | null>(null);
  const [attendancePct, setAttendancePct] = useState<number | null>(null);
  const [feeBalance, setFeeBalance] = useState<number | null>(null);
  const [booksIssued, setBooksIssued] = useState<number | null>(null);
  const [changeRequests, setChangeRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const loadData = async () => {
    try {
      const [profileRes, coursesRes, resultsRes, attendanceRes, feeRes, libraryRes, requestsRes] = await Promise.all([
        axios.get('/api/students/me', { headers }).catch(() => null),
        axios.get('/api/academics/my-courses', { headers }).catch(() => null),
        axios.get('/api/academics/my-results', { headers }).catch(() => null),
        axios.get('/api/academics/my-attendance', { headers, params: { academicYear: getCurrentAcademicYear() } }).catch(() => null),
        axios.get('/api/fees/my-payments', { headers, params: { academicYear: getCurrentAcademicYear() } }).catch(() => null),
        axios.get('/api/library/my-issues', { headers }).catch(() => null),
        axios.get('/api/students/me/change-requests', { headers }).catch(() => null)
      ]);

      setProfile(profileRes?.data || null);
      setAllocatedCourses(Array.isArray(coursesRes?.data) ? coursesRes.data : []);

      const results = resultsRes?.data || [];
      if (results.length > 0) setLatestCgpa(results[results.length - 1].cgpa);

      const attendance = attendanceRes?.data || [];
      if (attendance.length > 0) {
        const totalLectures = attendance.reduce((s: number, a: any) => s + a.totalLectures, 0);
        const attendedLectures = attendance.reduce((s: number, a: any) => s + a.attendedLectures, 0);
        if (totalLectures > 0) setAttendancePct(Math.round((attendedLectures / totalLectures) * 1000) / 10);
      }

      if (feeRes?.data) setFeeBalance(feeRes.data.balance);

      const issues = libraryRes?.data || [];
      setBooksIssued(issues.filter((i: any) => i.status === 'Issued').length);

      setChangeRequests(requestsRes?.data || []);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress sx={{ color: '#088395' }} />
      </Box>
    );
  }

  const advisor = profile?.facultyAdvisor;

  return (
    <Container maxWidth="xl" sx={{ mt: 3, mb: 5 }}>
      {/* ─── WELCOME PROFILE BANNER ─── */}
      <Paper
        elevation={0}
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
          gap: 2.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
          {profile?.photoUrl ? (
            <Avatar
              src={profile.photoUrl}
              sx={{ width: 72, height: 72, border: '3px solid white', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
            />
          ) : (
            <Avatar
              sx={{
                width: 72,
                height: 72,
                bgcolor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontSize: 28,
                fontWeight: 'bold',
                border: '2px solid rgba(255,255,255,0.4)'
              }}
            >
              {profile?.firstName?.[0] || 'S'}
            </Avatar>
          )}

          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Typography variant="h4" fontWeight="800">
                Welcome, {profile?.firstName} {profile?.lastName} 👋
              </Typography>
              <Chip
                label={profile?.status || 'Active'}
                size="small"
                sx={{ bgcolor: '#10b981', color: 'white', fontWeight: 700 }}
              />
            </Box>

            {profile?.nameDevnagari && (
              <Typography variant="subtitle1" sx={{ color: '#fef08a', fontWeight: 600 }}>
                {profile.nameDevnagari}
              </Typography>
            )}

            <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
              PRN: <strong>{profile?.prn}</strong> &bull; {profile?.department} &bull; {profile?.program || 'B.Tech'} ({profile?.currentYear}{profile?.division ? ` / ${profile.division}` : ''})
            </Typography>
          </Box>
        </Box>

        {/* Action Buttons */}
        <Stack direction="row" spacing={1.5} flexWrap="wrap">
          <Button
            variant="contained"
            startIcon={<EditNoteIcon />}
            onClick={() => setCorrectionModalOpen(true)}
            sx={{
              bgcolor: '#ffffff',
              color: '#0a4d68',
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 2,
              '&:hover': { bgcolor: '#f1f5f9' }
            }}
          >
            Request Info Correction
          </Button>

          <Button
            variant="outlined"
            startIcon={<LockResetIcon />}
            onClick={() => setPasswordModalOpen(true)}
            sx={{
              borderColor: 'white',
              color: 'white',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 2,
              '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' }
            }}
          >
            Change Password
          </Button>
        </Stack>
      </Paper>

      {/* ─── TABS NAVIGATION ─── */}
      <Paper elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', mb: 3, bgcolor: '#ffffff', borderRadius: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{
            px: 2,
            '& .MuiTab-root': { fontWeight: 600, textTransform: 'none', minHeight: 48 },
            '& .Mui-selected': { color: '#088395', fontWeight: 700 }
          }}
        >
          <Tab icon={<SchoolIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Academic & Faculty Advisor" />
          <Tab icon={<PersonIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Registered Personal & Admission Record" />
          <Tab
            icon={<HistoryIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label={`Change Requests & Audit History (${changeRequests.length})`}
          />
        </Tabs>
      </Paper>

      {/* ========================================================================= */}
      {/* TAB 0: ACADEMICS & FACULTY ADVISOR                                       */}
      {/* ========================================================================= */}
      {activeTab === 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Key Metrics Grid */}
          <Grid container spacing={2}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <InfoCard label="Latest Attained CGPA" value={latestCgpa != null ? latestCgpa.toFixed(2) : 'No results yet'} />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <InfoCard label="Overall Attendance" value={attendancePct != null ? `${attendancePct}%` : 'No records yet'} />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <InfoCard label="Fee Ledger Balance" value={feeBalance != null ? `₹ ${feeBalance.toLocaleString()}` : 'Cleared'} />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <InfoCard label="Books Currently Issued" value={booksIssued ?? 0} />
            </Grid>
          </Grid>

          {/* Assigned Faculty Advisor Card */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <AdvisorIcon sx={{ color: '#088395' }} />
              <Typography variant="h6" fontWeight="bold" color="#0a4d68">
                Assigned Faculty Advisor &amp; Mentorship
              </Typography>
            </Box>

            {advisor ? (
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary">ADVISOR NAME</Typography>
                  <Typography variant="body1" fontWeight="bold">
                    Prof. {advisor.firstName} {advisor.lastName}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary">DESIGNATION</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {advisor.designation || 'Faculty Member'}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary">DEPARTMENT</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {advisor.department}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Typography variant="caption" color="text.secondary">OFFICIAL EMAIL</Typography>
                  <Typography variant="body1" fontWeight={600} color="#088395">
                    {advisor.universityEmail || `${advisor.firstName.toLowerCase()}.${advisor.lastName.toLowerCase()}@coeptech.ac.in`}
                  </Typography>
                </Grid>
              </Grid>
            ) : (
              <Alert severity="info" sx={{ borderRadius: 2 }}>
                Your department has not assigned a Faculty Advisor yet. You will be notified once assigned.
              </Alert>
            )}
          </Paper>

          {/* Academic Placement */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff', mb: 3 }}>
            <Typography variant="h6" fontWeight="bold" color="#0a4d68" sx={{ mb: 2 }}>
              Academic Programme &amp; Curriculum Placement
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}><InfoCard label="Enrolled Degree" value={profile?.program || 'B.Tech'} /></Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}><InfoCard label="Admission Batch" value={profile?.admissionYear} /></Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}><InfoCard label="Current Academic Year" value={profile?.currentYear} /></Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}><InfoCard label="Class Division & Semester" value={`${profile?.division || 'A'} (Sem ${profile?.semester || '1'})`} /></Grid>
            </Grid>
          </Paper>

          {/* Allocated / Enrolled Subjects */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="h6" fontWeight="bold" color="#0a4d68">
                Allocated &amp; Enrolled Subjects ({allocatedCourses.length})
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Synchronized from CO-PO Attainment course rosters and curriculum registrations
              </Typography>
            </Box>
            {allocatedCourses.length > 0 ? (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f8fafc' }}>
                    <TableRow>
                      <TableCell><strong>Code</strong></TableCell>
                      <TableCell><strong>Course Title</strong></TableCell>
                      <TableCell align="center"><strong>Credits</strong></TableCell>
                      <TableCell align="center"><strong>Semester</strong></TableCell>
                      <TableCell><strong>Academic Year</strong></TableCell>
                      <TableCell><strong>Assigned Faculty</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allocatedCourses.map((item: any) => (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                          {item.course?.courseCode || item.courseCode || '-'}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>
                          {item.course?.courseName || item.courseName || '-'}
                        </TableCell>
                        <TableCell align="center">{item.credits ?? item.course?.credits ?? '-'}</TableCell>
                        <TableCell align="center">{item.semester ?? item.course?.semester ?? '-'}</TableCell>
                        <TableCell>{item.academicYear || '-'}</TableCell>
                        <TableCell>{item.facultyName || item.course?.facultyName || 'Unassigned'}</TableCell>
                        <TableCell>
                          <Chip
                            label={item.status || 'Enrolled'}
                            size="small"
                            color={(item.status === 'Ongoing' || item.status === 'Enrolled') ? 'success' : 'default'}
                            variant="outlined"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info" sx={{ borderRadius: 2 }}>
                No subjects have been allocated to your roster yet. Subjects assigned in CO-PO Attainment will appear here automatically.
              </Alert>
            )}
          </Paper>
        </Box>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: REGISTERED PERSONAL & ADMISSION RECORD                            */}
      {/* ========================================================================= */}
      {activeTab === 1 && (
        <Grid container spacing={3}>
          {/* Identity & Personal Info */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff', height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <PersonIcon sx={{ color: '#088395' }} />
                <Typography variant="subtitle1" fontWeight="bold" color="#0a4d68">
                  Personal &amp; Demographic Details
                </Typography>
              </Box>
              <DetailRow label="Permanent Registration No. (PRN)" value={profile?.prn} />
              <DetailRow label="First Name" value={profile?.firstName} />
              <DetailRow label="Middle Name" value={profile?.middleName} />
              <DetailRow label="Last Name" value={profile?.lastName} />
              <DetailRow label="Name in Devnagari (Marathi)" value={profile?.nameDevnagari} />
              <DetailRow label="Mother's Name" value={profile?.motherName} />
              <DetailRow label="Gender" value={profile?.gender} />
              <DetailRow label="Date of Birth" value={profile?.dob ? new Date(profile.dob).toLocaleDateString() : undefined} />
              <DetailRow label="Blood Group" value={profile?.bloodGroup} />
              <DetailRow label="Nationality" value={profile?.nationality || 'Indian'} />
              <DetailRow label="Marital Status" value={profile?.maritalStatus} />
              <DetailRow label="Identification Mark" value={profile?.identificationMark} />
            </Paper>
          </Grid>

          {/* Contact & Correspondence */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff', height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <PhoneIcon sx={{ color: '#088395' }} />
                <Typography variant="subtitle1" fontWeight="bold" color="#0a4d68">
                  Contact &amp; Guardian Details
                </Typography>
              </Box>
              <DetailRow label="Contact Mobile" value={profile?.contactNo} />
              <DetailRow label="Personal Email" value={profile?.personalEmail} />
              <DetailRow label="College Login Email" value={profile?.user?.email} />
              <DetailRow label="Parent / Guardian Name" value={profile?.guardianName} />
              <DetailRow label="Parent / Guardian Contact" value={profile?.guardianContact} />
              <DetailRow label="Permanent Address" value={profile?.address} />
              <DetailRow label="Taluka" value={profile?.addressTaluka} />
              <DetailRow label="District" value={profile?.addressDistrict} />
              <DetailRow label="State" value={profile?.addressState} />
              <DetailRow label="PIN Code" value={profile?.addressPin} />
            </Paper>
          </Grid>

          {/* Category, Reservation & Quota */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff', height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <CategoryIcon sx={{ color: '#088395' }} />
                <Typography variant="subtitle1" fontWeight="bold" color="#0a4d68">
                  Reservation, Category &amp; Quota
                </Typography>
              </Box>
              <DetailRow label="Admission Category" value={profile?.category} />
              <DetailRow label="Caste" value={profile?.caste} />
              <DetailRow label="Religion" value={profile?.religion} />
              <DetailRow label="Seat Quota" value={profile?.quota} />
              <DetailRow label="Allotted Seat Type" value={profile?.seatType} />
              <DetailRow label="Annual Family Income" value={profile?.annualIncome ? `₹ ${profile.annualIncome.toLocaleString()}` : undefined} />
              <DetailRow label="Region" value={profile?.region} />
            </Paper>
          </Grid>

          {/* Entrance & Official IDs */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff', height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <BadgeIcon sx={{ color: '#088395' }} />
                <Typography variant="subtitle1" fontWeight="bold" color="#0a4d68">
                  Entrance Examination &amp; National IDs
                </Typography>
              </Box>
              <DetailRow label="Entrance Exam" value={profile?.entranceExamName} />
              <DetailRow label="Entrance Score / Percentile" value={profile?.entranceExamScore != null ? String(profile.entranceExamScore) : undefined} />
              <DetailRow label="Merit / State Rank" value={profile?.entranceRank != null ? String(profile.entranceRank) : undefined} />
              <DetailRow label="ABC ID / APAAR ID" value={profile?.abcId} />
              <DetailRow label="Anti-Ragging Reference No." value={profile?.antiRaggingRefNo} />
              <DetailRow label="Admission Type" value={profile?.admissionType} />
              <DetailRow label="Date of Admission" value={profile?.dateOfAdmission ? new Date(profile.dateOfAdmission).toLocaleDateString() : undefined} />
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: MY CHANGE REQUESTS & AUDIT HISTORY                                 */}
      {/* ========================================================================= */}
      {activeTab === 2 && (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight="bold" color="#0a4d68">
                My Profile Correction Requests
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Track status, reviewer comments, and audit trail of your requested updates
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<EditNoteIcon />}
              onClick={() => setCorrectionModalOpen(true)}
              sx={{ bgcolor: '#0a4d68', fontWeight: 700, textTransform: 'none', '&:hover': { bgcolor: '#088395' } }}
            >
              Submit New Request
            </Button>
          </Box>

          {changeRequests.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              You have not submitted any profile correction requests yet. If any of your personal details need updating, click &quot;Submit New Request&quot;.
            </Alert>
          ) : (
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0', borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f1f5f9' }}>
                    <TableCell sx={{ fontWeight: 700 }}>Requested Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Field</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Original Value</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Requested Value</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Reason for Change</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Reviewer Remarks</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {changeRequests.map((req) => (
                    <TableRow key={req.id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {new Date(req.submittedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#0a4d68' }}>
                        {req.fieldLabel || req.fieldName}
                      </TableCell>
                      <TableCell sx={{ color: '#64748b' }}>
                        {req.oldValue || <em>(Empty)</em>}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#0284c7' }}>
                        {req.newValue}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 200 }}>
                        <Typography variant="caption" color="text.secondary">
                          {req.reason}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {req.status === 'Pending' && (
                          <Chip label="Pending Review" color="warning" size="small" sx={{ fontWeight: 700, height: 22 }} />
                        )}
                        {req.status === 'Approved' && (
                          <Chip label="Approved" color="success" size="small" sx={{ fontWeight: 700, height: 22 }} />
                        )}
                        {req.status === 'Rejected' && (
                          <Chip label="Rejected" color="error" size="small" sx={{ fontWeight: 700, height: 22 }} />
                        )}
                      </TableCell>
                      <TableCell>
                        {req.reviewedByName && (
                          <Typography variant="caption" sx={{ fontWeight: 600, display: 'block' }}>
                            {req.reviewedByName}
                          </Typography>
                        )}
                        {req.reviewerComments && (
                          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic', display: 'block' }}>
                            &quot;{req.reviewerComments}&quot;
                          </Typography>
                        )}
                        {!req.reviewedByName && !req.reviewerComments && (
                          <Typography variant="caption" color="text.secondary">
                            Awaiting Faculty Advisor review
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}

      {/* ─── MODALS ─── */}
      <StudentCorrectionRequestModal
        open={correctionModalOpen}
        onClose={() => setCorrectionModalOpen(false)}
        studentProfile={profile}
        onSuccess={() => {
          loadData();
          setActiveTab(2); // Jump to change requests tab
        }}
      />

      <ChangePasswordDialog
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        targetUser={{
          userId: profile?.userId,
          name: `${profile?.firstName} ${profile?.lastName}`,
          email: profile?.user?.email,
          prn: profile?.prn,
          role: 'STUDENT'
        }}
        onSuccess={() => alert('Password changed successfully!')}
      />
    </Container>
  );
};

export default StudentDashboard;
