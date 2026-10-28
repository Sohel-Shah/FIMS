import React, { useState } from 'react';
import {
  Box, Tabs, Tab, Typography, Paper, Button, Chip, Avatar, CircularProgress, Tooltip
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockResetIcon from '@mui/icons-material/LockReset';
import EmailIcon from '@mui/icons-material/Email';
import DescriptionIcon from '@mui/icons-material/Description';
import BoltIcon from '@mui/icons-material/Bolt';
import SummarizeIcon from '@mui/icons-material/Summarize';
import BadgeIcon from '@mui/icons-material/Badge';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import type { RootState } from '../../store/store';
import { ProfileProvider, useProfile } from './ProfileContext';
import ChangePasswordDialog from '../../components/ChangePasswordDialog';
import IDCardModal from '../../components/idcard/IDCardModal';

// Section Imports
import PersonalInfoForm from './sections/PersonalInfoForm';
import Qualifications from './sections/Qualifications';
import Publications from './sections/Publications';
import Patents from './sections/Patents';
import Projects from './sections/Projects';
import Consultancy from './sections/Consultancy';
import Training from './sections/Training';
import Thesis from './sections/Thesis';
import Experience from './sections/Experience';
import Memberships from './sections/Memberships';
import Awards from './sections/Awards';
import Moocs from './sections/Moocs';
import IndustryCollaboration from './sections/IndustryCollaboration';
import Mou from './sections/Mou';
import FacultyReportGeneration from '../faculty/FacultyReportGeneration';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: { xs: 2, sm: 3 } }}>{children}</Box>}
    </div>
  );
}

const ProfilePageContent = () => {
  const [value, setValue] = useState(0);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const navigate = useNavigate();

  const token = useSelector((state: RootState) => state.auth.token);
  const { facultyId, isSuperAdminView, profile, refreshProfile } = useProfile();

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const getImageUrl = (path?: string) => {
    if (!path) return undefined;
    const cleanPath = path.replace(/\\/g, '/');
    if (cleanPath.startsWith('http')) return cleanPath;
    return cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  };

  const [downloadingType, setDownloadingType] = useState<'detailed' | 'short' | null>(null);

  // Logic to download Detailed or Short CV PDF
  const handleDownloadCv = async (type: 'detailed' | 'short') => {
    try {
      setDownloadingType(type);
      const baseUrl = `/api/profile/report/cv/${type}`;
      const url = facultyId ? `${baseUrl}?facultyId=${facultyId}` : baseUrl;
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const facultyName = profile ? `${profile.firstName}_${profile.lastName}` : 'Faculty';
      const filename = type === 'detailed' ? `${facultyName}_Detailed_CV.pdf` : `${facultyName}_Short_CV.pdf`;
      const urlBlob = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = urlBlob;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(urlBlob);
    } catch (error) {
      console.error("CV download failed", error);
      alert("Failed to download CV. Please try again.");
    } finally {
      setDownloadingType(null);
    }
  };

  const targetUserInfo = profile ? {
    id: profile.id,
    facultyId: profile.id,
    userId: profile.userId || profile.user?.id,
    name: `${profile.firstName || ''} ${profile.lastName || ''}`.trim(),
    email: profile.user?.email || profile.universityEmail || profile.gmailAccount,
    department: profile.department,
    empId: profile.empId,
    photoUrl: getImageUrl(profile.photoUrl)
  } : null;

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      {/* Top Banner / Breadcrumb in Admin Mode */}
      {isSuperAdminView && (
        <Box sx={{ mb: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/admin/faculty-directory')}
            sx={{ mb: 1, textTransform: 'none', fontWeight: 600 }}
            color="primary"
          >
            Back to Faculty Directory
          </Button>
        </Box>
      )}

      {/* Header with Details & Action Buttons */}
      <Paper
        elevation={0}
        className="no-print"
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: 3,
          border: '1px solid #e0e0e0',
          background: isSuperAdminView
            ? 'linear-gradient(135deg, #f8faff 0%, #edf2ff 100%)'
            : 'linear-gradient(135deg, #fafbff 0%, #f0f4ff 100%)',
          '@media print': { display: 'none !important' }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            gap: 2
          }}
        >
          {/* Left: Info */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            {profile && (
              <Avatar
                src={getImageUrl(profile.photoUrl)}
                sx={{
                  width: { xs: 64, sm: 76 },
                  height: { xs: 64, sm: 76 },
                  bgcolor: 'primary.main',
                  boxShadow: 2,
                  border: '3px solid white',
                  fontSize: '1.75rem',
                  fontWeight: 'bold'
                }}
              >
                {profile.firstName?.[0] || 'F'}
              </Avatar>
            )}

            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
                  {isSuperAdminView
                    ? (profile ? `${profile.firstName} ${profile.middleName ? profile.middleName + ' ' : ''}${profile.lastName}` : 'Faculty Profile')
                    : 'My Faculty Profile'}
                </Typography>

                {isSuperAdminView && (
                  <Chip
                    label="Superadmin Editor"
                    size="small"
                    color="secondary"
                    sx={{ fontWeight: 'bold' }}
                  />
                )}
                {profile?.isHOD && (
                  <Chip label="HOD" size="small" color="success" sx={{ fontWeight: 'bold' }} />
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {profile ? `${profile.designation || 'Faculty'} • ${profile.department || 'Department'}` : 'Manage academic and personal profile records'}
                {profile?.empId ? ` • Emp ID: ${profile.empId}` : ''}
              </Typography>

              {profile?.user?.email && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5, color: 'text.secondary', fontSize: '0.825rem' }}>
                  <EmailIcon sx={{ fontSize: 16 }} />
                  <Typography variant="caption">{profile.user.email}</Typography>
                </Box>
              )}
            </Box>
          </Box>

          {/* Right: Actions */}
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', md: 'auto' } }}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<LockResetIcon />}
              onClick={() => setPasswordDialogOpen(true)}
              sx={{ textTransform: 'none', fontWeight: 600, flexGrow: { xs: 1, md: 0 } }}
            >
              {isSuperAdminView ? "Change Account Password" : "Change Password"}
            </Button>

            <Tooltip title="Download complete multi-page academic curriculum vitae with all publications, grants, patents & achievements">
              <span>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={downloadingType === 'detailed' ? <CircularProgress size={18} color="inherit" /> : <DescriptionIcon />}
                  onClick={() => handleDownloadCv('detailed')}
                  disabled={downloadingType !== null}
                  sx={{ textTransform: 'none', fontWeight: 600, flexGrow: { xs: 1, md: 0 } }}
                >
                  {downloadingType === 'detailed' ? 'Generating CV...' : 'Download Detailed CV'}
                </Button>
              </span>
            </Tooltip>

            <Tooltip title="Download crisp 2-page executive summary resume / bio-sketch">
              <span>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={downloadingType === 'short' ? <CircularProgress size={18} color="inherit" /> : <BoltIcon />}
                  onClick={() => handleDownloadCv('short')}
                  disabled={downloadingType !== null}
                  sx={{ textTransform: 'none', fontWeight: 600, flexGrow: { xs: 1, md: 0 } }}
                >
                  {downloadingType === 'short' ? 'Generating CV...' : 'Download Short CV'}
                </Button>
              </span>
            </Tooltip>

            <Tooltip title="Generate & Print Official COEP Tech University ID Card">
              <Button
                variant="contained"
                startIcon={<BadgeIcon />}
                onClick={() => setIdCardOpen(true)}
                sx={{
                  bgcolor: '#14295e',
                  color: '#ffffff',
                  fontWeight: 700,
                  textTransform: 'none',
                  flexGrow: { xs: 1, md: 0 },
                  '&:hover': { bgcolor: '#0a4d68' }
                }}
              >
                Print ID Card
              </Button>
            </Tooltip>

            <Tooltip title="Generate section-wise custom reports, NAAC/NBA dossiers, Excel & CSV exports">
              <Button
                variant="contained"
                sx={{
                  bgcolor: '#3b82f6',
                  '&:hover': { bgcolor: '#2563eb' },
                  textTransform: 'none',
                  fontWeight: 600,
                  flexGrow: { xs: 1, md: 0 }
                }}
                startIcon={<SummarizeIcon />}
                onClick={() => setValue(14)}
              >
                Report Generation
              </Button>
            </Tooltip>
          </Box>
        </Box>
      </Paper>

      {/* TABS HEADER */}
      <Paper
        square
        elevation={2}
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          '@media print': {
            boxShadow: 'none !important',
            border: 'none !important',
            p: '0 !important',
            m: '0 !important',
            bgcolor: 'transparent !important',
            borderRadius: '0 !important'
          }
        }}
      >
        <Tabs
          className="no-print"
          value={value}
          onChange={handleChange}
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
          sx={{
            bgcolor: 'white',
            borderBottom: '1px solid #e0e0e0',
            '@media print': { display: 'none !important' },
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.9rem',
              minHeight: 52
            }
          }}
        >
          <Tab label="1. Personal Info" />
          <Tab label="2. Qualifications" />
          <Tab label="3. Publications" />
          <Tab label="4. Patents & IPR" />
          <Tab label="5. Research Projects" />
          <Tab label="6. Consultancy" />
          <Tab label="7. Training & FDP" />
          <Tab label="8. Student Guidance" />
          <Tab label="9. Experience" />
          <Tab label="10. Memberships" />
          <Tab label="11. Awards" />
          <Tab label="12. MOOCs" />
          <Tab label="13. Industry Collaboration" />
          <Tab label="14. MoU" />
          <Tab label="15. Report Generation" />
        </Tabs>

        {/* TAB PANELS */}
        <TabPanel value={value} index={0}>
          <PersonalInfoForm />
        </TabPanel>

        <TabPanel value={value} index={1}>
          <Qualifications />
        </TabPanel>

        <TabPanel value={value} index={2}>
          <Publications />
        </TabPanel>

        <TabPanel value={value} index={3}>
          <Patents />
        </TabPanel>

        <TabPanel value={value} index={4}>
          <Projects />
        </TabPanel>

        <TabPanel value={value} index={5}>
          <Consultancy />
        </TabPanel>

        <TabPanel value={value} index={6}>
          <Training />
        </TabPanel>

        <TabPanel value={value} index={7}>
          <Thesis />
        </TabPanel>

        <TabPanel value={value} index={8}>
          <Experience />
        </TabPanel>

        <TabPanel value={value} index={9}>
          <Memberships />
        </TabPanel>

        <TabPanel value={value} index={10}>
          <Awards />
        </TabPanel>

        <TabPanel value={value} index={11}>
          <Moocs />
        </TabPanel>

        <TabPanel value={value} index={12}>
          <IndustryCollaboration />
        </TabPanel>

        <TabPanel value={value} index={13}>
          <Mou />
        </TabPanel>

        <TabPanel value={value} index={14}>
          <FacultyReportGeneration />
        </TabPanel>
      </Paper>

      {/* Password Reset Modal */}
      <ChangePasswordDialog
        open={passwordDialogOpen}
        onClose={() => setPasswordDialogOpen(false)}
        targetUser={targetUserInfo}
        onSuccess={() => {
          if (refreshProfile) refreshProfile();
        }}
      />

      {/* ID Card Generation & Print Modal */}
      {idCardOpen && profile && (
        <IDCardModal
          open={idCardOpen}
          onClose={() => setIdCardOpen(false)}
          person={profile}
          role="faculty"
        />
      )}
    </Box>
  );
};

const ProfilePage = () => {
  const { facultyId } = useParams<{ facultyId?: string }>();
  const [searchParams] = useSearchParams();
  const effectiveFacultyId = facultyId || searchParams.get('facultyId') || undefined;

  return (
    <ProfileProvider facultyId={effectiveFacultyId}>
      <ProfilePageContent />
    </ProfileProvider>
  );
};

export default ProfilePage;