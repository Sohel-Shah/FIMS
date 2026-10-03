import React, { useState, useEffect } from 'react';
import {
  Box, TextField, Typography, Card, CardContent, Avatar,
  InputAdornment, Chip, Container, MenuItem, Button,
  Tooltip, CardActions, Divider
} from '@mui/material';
import Grid from '@mui/material/Grid';
import SearchIcon from '@mui/icons-material/Search';
import EmailIcon from '@mui/icons-material/Email';
import DownloadIcon from '@mui/icons-material/Download';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EditIcon from '@mui/icons-material/Edit';
import LockResetIcon from '@mui/icons-material/LockReset';
import DescriptionIcon from '@mui/icons-material/Description';
import BoltIcon from '@mui/icons-material/Bolt';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear } from '../../utils/academicYear';
import ChangePasswordDialog from '../../components/ChangePasswordDialog';

// --- CONSTANTS & HELPERS ---
const DEPARTMENTS = [
  "All Departments",
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -1; i < 15; i++) {
    years.push(`${current - i}-${current - i + 1}`);
  }
  return years;
};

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

  // Password Dialog State
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [selectedFacultyForPassword, setSelectedFacultyForPassword] = useState<any | null>(null);

  const token = useSelector((state: RootState) => state.auth.token);

  // --- API FETCH ---
  const fetchProfiles = async () => {
    try {
      const res = await axios.get(`/api/profile/search?query=${searchTerm}&academicYear=${selectedYear}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfiles(res.data);
    } catch (error) {
      console.error("Failed to search faculty");
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchProfiles();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, selectedYear, token]);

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

    const hostname = window.location.hostname;
    const baseUrl = `http://${hostname}:5001`;
    const relativePath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;

    return `${baseUrl}${relativePath}`;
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
  const filteredProfiles = profiles.filter(p => {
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
          sx={{ width: 180, bgcolor: 'white' }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><CalendarMonthIcon fontSize="small" /></InputAdornment>,
          }}
        >
          {getAcademicYears().map((year) => (
            <MenuItem key={year} value={year}>{year}</MenuItem>
          ))}
        </TextField>

        {/* 2. Search Bar */}
        <TextField
          size="small"
          sx={{ flexGrow: 1, bgcolor: 'white', minWidth: '200px' }}
          variant="outlined"
          placeholder="Search by faculty name or department..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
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

        {/* 4. Download Buttons */}
        <Button
          variant="contained"
          color="primary"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadFullNbaReport}
          disabled={selectedDept === 'All Departments'}
          sx={{ height: 40 }}
        >
          NBA Report (Criteria 5-8)
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadReport}
          disabled={selectedDept === 'All Departments'}
          sx={{ height: 40 }}
        >
          Table 5A Only
        </Button>
      </Box>

      {/* RESULTS GRID */}
      <Grid container spacing={3}>
        {filteredProfiles.map((prof) => (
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
              <CardActions sx={{ px: 2, pb: 2, pt: 1, display: 'flex', justifyContent: 'space-between', gap: 0.75 }}>
                <Button
                  size="small"
                  variant="outlined"
                  color="primary"
                  startIcon={<EditIcon fontSize="small" />}
                  onClick={(e) => handleOpenEdit(e, prof.id)}
                  sx={{ flex: 1, textTransform: 'none', fontWeight: 600, fontSize: '0.78rem' }}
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

        {/* Empty State */}
        {filteredProfiles.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Box textAlign="center" mt={6} p={4} sx={{ bgcolor: 'grey.50', borderRadius: 3, border: '1px dashed #cbd5e1' }}>
              <Typography variant="h6" color="text.secondary">
                No faculty found for {selectedYear}.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Try adjusting the academic year or search filters.
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>

      {/* Change Password Dialog */}
      <ChangePasswordDialog
        open={passwordDialogOpen}
        onClose={() => {
          setPasswordDialogOpen(false);
          setSelectedFacultyForPassword(null);
        }}
        targetUser={selectedFacultyForPassword}
        onSuccess={() => {
          fetchProfiles();
        }}
      />
    </Container>
  );
};

export default FacultySearch;