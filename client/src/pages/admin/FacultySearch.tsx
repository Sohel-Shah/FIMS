// client/src/pages/admin/FacultySearch.tsx
import { useState, useEffect } from 'react';
import {
  Box, TextField, Typography, Card, CardContent, Avatar,
  InputAdornment, Chip, Container, MenuItem, Button
} from '@mui/material';
import Grid from '@mui/material/Grid'; // <--- Use Grid2 (Standard in MUI v6)
import SearchIcon from '@mui/icons-material/Search';
import EmailIcon from '@mui/icons-material/Email';
import DownloadIcon from '@mui/icons-material/Download';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

// --- CONSTANTS & HELPERS ---
const DEPARTMENTS = [
  "All Departments",
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

const getAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  // Generate next year down to 10 years ago
  for (let i = -1; i < 15; i++) {
    years.push(`${current - i}-${current - i + 1}`);
  }
  return years;
};

interface FacultySummary {
  id: string;
  firstName: string;
  lastName: string;
  designation: string;
  department: string;
  photoUrl?: string;
  user: { email: string };
}

const FacultySearch = () => {
  // --- STATE ---
  const [profiles, setProfiles] = useState<FacultySummary[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');

  // Logic: If current month > May (5), we are in new academic year
  const currentYear = new Date().getMonth() > 5
    ? `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
    : `${new Date().getFullYear() - 1}-${new Date().getFullYear()}`;

  const [selectedYear, setSelectedYear] = useState(currentYear);

  const token = useSelector((state: RootState) => state.auth.token);

  // --- API FETCH ---
  useEffect(() => {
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

    const timeoutId = setTimeout(() => {
      fetchProfiles();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, selectedYear, token]);

  // --- HANDLERS ---
  const handleDownloadReport = async () => {
    if (selectedDept === 'All Departments') {
      alert("Please select a specific department to download the report.");
      return;
    }
    try {
      const response = await axios.get(`/api/profile/report/department?department=${selectedDept}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${selectedDept}_NBA_Report.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      alert("Error downloading report");
    }
  };

  const getImageUrl = (path?: string) => {
    if (!path) return undefined;
    const cleanPath = path.replace(/\\/g, '/');
    if (cleanPath.startsWith('http')) return cleanPath;

    // Robust Fix: Construct Key API URL dynamically
    // This allows images to load whether you use 'localhost' or the IP '10.1.113.48'
    const hostname = window.location.hostname;
    const baseUrl = `http://${hostname}:5001`;
    const relativePath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;

    return `${baseUrl}${relativePath}`;
  };

  // --- CLIENT-SIDE FILTERING ---
  const filteredProfiles = profiles.filter(p => {
    if (selectedDept === "All Departments") return true;
    return p.department === selectedDept;
  });

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* HEADER */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          Faculty Directory
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Viewing records for Academic Year: <strong>{selectedYear}</strong>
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
          placeholder="Search by Name..."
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

        {/* 4. Download Button */}
        <Button
          variant="contained"
          color="secondary"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadReport}
          disabled={selectedDept === 'All Departments'}
          sx={{ height: 40 }}
        >
          NBA Report
        </Button>
      </Box>

      {/* RESULTS GRID */}
      {/* FIX: Use container spacing */}
      <Grid container spacing={3}>
        {filteredProfiles.map((prof) => (
          // FIX: Use 'size' instead of xs/sm/md/lg and remove 'item'
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={prof.id}>
            <Card sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              transition: '0.3s',
              '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 }
            }}>
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', pt: 3 }}>
                {/* Photo */}
                <Avatar
                  src={getImageUrl(prof.photoUrl)}
                  sx={{
                    width: 90, height: 90, mx: 'auto', mb: 2,
                    border: '3px solid #f0f0f0', boxShadow: 2
                  }}
                >
                  {!prof.photoUrl && prof.firstName && `${prof.firstName[0]}`}
                </Avatar>

                {/* Name & Designation */}
                <Typography variant="h6" fontWeight="bold" noWrap>
                  {prof.firstName} {prof.lastName}
                </Typography>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {prof.designation}
                </Typography>

                {/* Department Chip */}
                <Chip
                  label={prof.department}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ mt: 1, mb: 2 }}
                />

                {/* Contact Info */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, color: 'text.secondary', fontSize: '0.85rem' }}>
                  <EmailIcon fontSize="small" />
                  <Typography variant="caption" noWrap>{prof.user?.email || 'N/A'}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {/* Empty State */}
        {filteredProfiles.length === 0 && (
          // FIX: Use size prop
          <Grid size={{ xs: 12 }}>
            <Box textAlign="center" mt={4}>
              <Typography variant="h6" color="text.secondary">
                No faculty found for {selectedYear}.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try adjusting the academic year or search filters.
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default FacultySearch;