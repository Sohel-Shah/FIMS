import React, { useState } from 'react';
import {
  Box, TextField, Typography, Card, CardContent, Avatar,
  InputAdornment, Chip, Container, MenuItem, Button,
  Tooltip, CardActions, Divider, CircularProgress, Paper
} from '@mui/material';
import Grid from '@mui/material/Grid';
import SearchIcon from '@mui/icons-material/Search';
import EmailIcon from '@mui/icons-material/Email';
import DownloadIcon from '@mui/icons-material/Download';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EditIcon from '@mui/icons-material/Edit';
import LockResetIcon from '@mui/icons-material/LockReset';
import DescriptionIcon from '@mui/icons-material/Description';
import AssessmentIcon from '@mui/icons-material/Assessment';
import BoltIcon from '@mui/icons-material/Bolt';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PeopleIcon from '@mui/icons-material/People';
import BadgeIcon from '@mui/icons-material/Badge';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear, getAcademicYears, formatAcademicYearRelative } from '../../utils/academicYear';
import ChangePasswordDialog from '../../components/ChangePasswordDialog';
import IDCardModal from '../../components/idcard/IDCardModal';

// --- CONSTANTS & HELPERS ---
const DEPARTMENTS = [
  "All Departments",
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

interface FacultySummary {
  id: string;
  userId?: string;
  empId?: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  designation: string;
  department: string;
  isHOD?: boolean;
  photoUrl?: string;
  user: { id?: string; email: string };
}

const FacultySearch = () => {
  const navigate = useNavigate();

  // --- STATE ---
  const [profiles, setProfiles] = useState<FacultySummary[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedYear, setSelectedYear] = useState(getCurrentAcademicYear());
  const [hasFetched, setHasFetched] = useState(false);
  const [loading, setLoading] = useState(false);

  // Password Dialog State
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [selectedFacultyForPassword, setSelectedFacultyForPassword] = useState<any | null>(null);

  // ID Card State
  const [idCardTarget, setIdCardTarget] = useState<{ person?: any; persons?: any[] } | null>(null);

  const token = useSelector((state: RootState) => state.auth.token);

  // --- ON-DEMAND API FETCH (NO AUTO-LOAD) ---
  const handleGenerateList = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/profile/search?query=${encodeURIComponent(searchTerm)}&academicYear=${encodeURIComponent(selectedYear)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfiles(res.data || []);
      setHasFetched(true);
    } catch (error) {
      console.error("Failed to search faculty", error);
    } finally {
      setLoading(false);
    }
  };

  // --- HANDLERS ---
  const downloadPdf = async (endpoint: string, filename: string) => {
    if (selectedDept === 'All Departments') {
      alert("Please select a specific department to download the report.");
      return;
    }
    try {
      const response = await axios.get(`${endpoint}?department=${selectedDept}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      alert("Error downloading report");
    }
  };

  const handleDownloadReport = () =>
    downloadPdf('/api/profile/report/department', `${selectedDept}_Table5A.pdf`);

  const handleDownloadFullNbaReport = () =>
    downloadPdf('/api/profile/report/nba-5-8', `${selectedDept}_NBA_Criteria5-8.pdf`);

  const handleDownloadFacultyCv = async (e: React.MouseEvent, prof: FacultySummary, type: 'detailed' | 'short') => {
    e.stopPropagation();
    try {
      const response = await axios.get(`/api/profile/report/cv/${type}?facultyId=${prof.id}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const filename = `${prof.firstName}_${prof.lastName}_${type === 'detailed' ? 'Detailed_CV' : 'Short_CV'}.pdf`;
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert(`Error downloading ${type} CV`);
    }
  };

  const getImageUrl = (path?: string) => {
    if (!path) return undefined;
    const cleanPath = path.replace(/\\/g, '/');
    if (cleanPath.startsWith('http')) return cleanPath;
    return cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  };

  const handleCardClick = (profId: string) => {
    navigate(`/admin/faculty-directory/edit/${profId}`);
  };

  const handleOpenPasswordDialog = (e: React.MouseEvent, prof: FacultySummary) => {
    e.stopPropagation(); // prevent card click
    setSelectedFacultyForPassword({
      id: prof.id,
      facultyId: prof.id,
      userId: prof.userId || prof.user?.id,
      name: `${prof.firstName} ${prof.lastName}`,
      email: prof.user?.email,
      department: prof.department,
      empId: prof.empId,
      photoUrl: getImageUrl(prof.photoUrl)
    });
    setPasswordDialogOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, profId: string) => {
    e.stopPropagation(); // prevent card click
    navigate(`/admin/faculty-directory/edit/${profId}`);
  };

  // --- CLIENT-SIDE FILTERING ---
  const filteredProfiles = profiles.filter((p: FacultySummary) => {
    if (selectedDept === "All Departments") return true;
    return p.department === selectedDept;
  });

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      {/* HEADER */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          Faculty Directory
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Click on any professor card to view and <strong>edit their complete profile</strong>, or change their password.
        </Typography>
      </Box>

      {/* CONTROLS AREA */}
      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* 1. Academic Year Selector */}
        <TextField
          select
          label="Academic Year"
          size="small"
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          sx={{ width: 195, bgcolor: 'white' }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><CalendarMonthIcon fontSize="small" /></InputAdornment>,
          }}
        >
          {getAcademicYears().map((year) => (
            <MenuItem key={year} value={year}>{formatAcademicYearRelative(year)}</MenuItem>
          ))}
        </TextField>

        {/* 2. Search Bar */}
        <TextField
          size="small"
          sx={{ flexGrow: 1, bgcolor: 'white', minWidth: '220px' }}
          variant="outlined"
          placeholder="Search by faculty name or department..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleGenerateList();
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />

        {/* 3. Department Dropdown */}
        <TextField
          select
          size="small"
          sx={{ width: 220, bgcolor: 'white' }}
          label="Filter by Department"
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          {DEPARTMENTS.map((dept) => (
            <MenuItem key={dept} value={dept}>{dept}</MenuItem>
          ))}
        </TextField>

        {/* 4. Primary On-Demand Trigger: Generate List */}
        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon />}
          onClick={handleGenerateList}
          disabled={loading}
          sx={{
            height: 40,
            bgcolor: '#1a237e',
            '&:hover': { bgcolor: '#0d1642' },
            fontWeight: 700,
            textTransform: 'none',
            borderRadius: 1.5,
            px: 2.2,
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 8px rgba(26, 35, 126, 0.25)'
          }}
        >
          {loading ? 'Fetching...' : 'Generate List'}
        </Button>

        {/* 5. Navigation & Download Buttons */}
        <Button
          variant="outlined"
          color="primary"
          startIcon={<AssessmentIcon />}
          onClick={() => navigate('/admin/reports/faculty')}
          sx={{ height: 40, textTransform: 'none', fontWeight: 600 }}
        >
          Faculty Reports
        </Button>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadFullNbaReport}
          disabled={selectedDept === 'All Departments'}
          sx={{ height: 40, textTransform: 'none' }}
        >
          NBA Report
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadReport}
          disabled={selectedDept === 'All Departments'}
          sx={{ height: 40, textTransform: 'none' }}
        >
          Table 5A
        </Button>

        {filteredProfiles.length > 0 && (
          <Button
            variant="contained"
            startIcon={<BadgeIcon />}
            onClick={() => setIdCardTarget({ persons: filteredProfiles })}
            sx={{
              height: 40,
              bgcolor: '#14295e',
              '&:hover': { bgcolor: '#0a4d68' },
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 1.5
            }}
          >
            Print ID Cards ({filteredProfiles.length})
          </Button>
        )}
      </Box>

      {/* RESULTS AREA */}
      {loading ? (
        <Box sx={{ p: 8, textAlign: 'center' }}>
          <CircularProgress size={44} />
          <Typography sx={{ mt: 2 }} variant="body1" fontWeight={600} color="text.secondary">
            Querying faculty directory records...
          </Typography>
        </Box>
      ) : !hasFetched ? (
        <Paper sx={{ p: 8, textAlign: 'center', borderRadius: 3, border: '1px dashed #cbd5e1', bgcolor: '#f8fafc' }}>
          <PeopleIcon sx={{ fontSize: 56, color: '#94a3b8', mb: 1.5 }} />
          <Typography variant="h6" fontWeight={700} color="#334155">
            Faculty Directory Ready
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460, mx: 'auto', mt: 0.5, mb: 2.5 }}>
            Select filters and click <strong>'Generate List'</strong> to view records.
          </Typography>
          <Button
            variant="contained"
            startIcon={<PlayArrowIcon />}
            onClick={handleGenerateList}
            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#0d1642' }, fontWeight: 700, textTransform: 'none', borderRadius: 1.5, px: 3 }}
          >
            Generate List
          </Button>
        </Paper>
      ) : filteredProfiles.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
          <Typography variant="h6" color="text.secondary" fontWeight={600}>
            No faculty profiles found matching the selected criteria.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
            Try adjusting your search query, department, or academic year.
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setSearchTerm('');
              setSelectedDept('All Departments');
            }}
            sx={{ textTransform: 'none' }}
          >
            Reset Filters
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
        {filteredProfiles.map((prof: FacultySummary) => (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={prof.id}>
            <Card
              onClick={() => handleCardClick(prof.id)}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                borderRadius: 2.5,
                border: '1px solid #e2e8f0',
                transition: 'all 0.25s ease-in-out',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  transform: 'translateY(-6px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                  borderColor: 'primary.main',
                  '& .edit-hint': {
                    opacity: 1,
                    transform: 'translateY(0)'
                  }
                }
              }}
            >
              {/* Quick Hover Top Bar */}
              <Box
                className="edit-hint"
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bgcolor: 'primary.main',
                  color: 'white',
                  py: 0.5,
                  textAlign: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  opacity: 0,
                  transform: 'translateY(-100%)',
                  transition: 'all 0.2s ease-in-out',
                  zIndex: 2
                }}
              >
                Click to Edit Full Profile
              </Box>

              <CardContent sx={{ flexGrow: 1, textAlign: 'center', pt: 3.5, pb: 1 }}>
                {/* Photo */}
                <Avatar
                  src={getImageUrl(prof.photoUrl)}
                  sx={{
                    width: 88,
                    height: 88,
                    mx: 'auto',
                    mb: 1.5,
                    border: '3px solid #f0f4f8',
                    boxShadow: 2,
                    fontSize: '1.75rem',
                    fontWeight: 'bold',
                    bgcolor: 'primary.main'
                  }}
                >
                  {!prof.photoUrl && prof.firstName && `${prof.firstName[0]}`}
                </Avatar>

                {/* Name & Designation */}
                <Typography variant="h6" fontWeight="bold" noWrap title={`${prof.firstName} ${prof.lastName}`}>
                  {prof.firstName} {prof.lastName}
                </Typography>

                <Typography variant="body2" color="text.secondary" gutterBottom noWrap>
                  {prof.designation}
                </Typography>

                {/* Department & HOD Chips */}
                <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'center', flexWrap: 'wrap', mt: 1, mb: 1.5 }}>
                  <Chip
                    label={prof.department}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontSize: '0.75rem', height: 24 }}
                  />
                  {prof.isHOD && (
                    <Chip label="HOD" size="small" color="success" sx={{ fontSize: '0.75rem', height: 24, fontWeight: 'bold' }} />
                  )}
                </Box>

                {/* Contact Info */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75, color: 'text.secondary', fontSize: '0.8rem', mt: 1 }}>
                  <EmailIcon sx={{ fontSize: 16 }} />
                  <Typography variant="caption" noWrap>{prof.user?.email || 'N/A'}</Typography>
                </Box>
              </CardContent>

              <Divider sx={{ my: 0.5 }} />

              {/* Card Actions for Superadmin / Admin */}
              <CardActions sx={{ px: 2, pb: 2, pt: 1, display: 'flex', justifyContent: 'space-between', gap: 0.75, flexWrap: 'wrap' }}>
                <Tooltip title="Generate & Print Official Faculty ID Card">
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<BadgeIcon fontSize="small" />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIdCardTarget({ person: prof });
                    }}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      px: 1.2,
                      bgcolor: '#14295e',
                      color: '#ffffff',
                      '&:hover': { bgcolor: '#0a4d68' }
                    }}
                  >
                    ID Card
                  </Button>
                </Tooltip>

                <Button
                  size="small"
                  variant="outlined"
                  color="primary"
                  startIcon={<EditIcon fontSize="small" />}
                  onClick={(e) => handleOpenEdit(e, prof.id)}
                  sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem' }}
                >
                  Edit
                </Button>

                <Tooltip title="Download Detailed CV (Full Multi-Page Academic CV)">
                  <Button
                    size="small"
                    variant="outlined"
                    color="primary"
                    startIcon={<DescriptionIcon fontSize="small" />}
                    onClick={(e) => handleDownloadFacultyCv(e, prof, 'detailed')}
                    sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', px: 1 }}
                  >
                    CV
                  </Button>
                </Tooltip>

                <Tooltip title="Download Short CV (2-Page Executive Resume)">
                  <Button
                    size="small"
                    variant="outlined"
                    color="success"
                    startIcon={<BoltIcon fontSize="small" />}
                    onClick={(e) => handleDownloadFacultyCv(e, prof, 'short')}
                    sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', px: 1 }}
                  >
                    Short
                  </Button>
                </Tooltip>

                <Tooltip title="Change account password">
                  <Button
                    size="small"
                    variant="outlined"
                    color="secondary"
                    startIcon={<LockResetIcon fontSize="small" />}
                    onClick={(e) => handleOpenPasswordDialog(e, prof)}
                    sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', px: 1 }}
                  >
                    Key
                  </Button>
                </Tooltip>
              </CardActions>
            </Card>
          </Grid>
        ))}
        </Grid>
      )}

      {/* Change Password Dialog */}
      <ChangePasswordDialog
        open={passwordDialogOpen}
        onClose={() => {
          setPasswordDialogOpen(false);
          setSelectedFacultyForPassword(null);
        }}
        targetUser={selectedFacultyForPassword}
        onSuccess={() => {
          handleGenerateList();
        }}
      />

      {/* ID Card Generation & Print Modal */}
      {idCardTarget && (
        <IDCardModal
          open={Boolean(idCardTarget)}
          onClose={() => setIdCardTarget(null)}
          person={idCardTarget.person}
          persons={idCardTarget.persons}
          role="faculty"
        />
      )}
    </Container>
  );
};

export default FacultySearch;