// client/src/pages/admin/ReportGeneration.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box, Container, Typography, Paper, TextField, InputAdornment, MenuItem,
  Button, IconButton, Chip, Avatar, Tooltip, Tabs, Tab, CircularProgress,
  ToggleButtonGroup, ToggleButton, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Description as DescriptionIcon,
  Bolt as BoltIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  Print as PrintIcon,
  TableChart as TableChartIcon,
  Email as EmailIcon,
  AssignmentInd as AdvisorIcon,
  Assessment as AssessmentIcon,
  Sort as SortIcon,
  RestartAlt as RestartAltIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import type { RootState } from '../../store/store';
import StudentAcademicsDialog from './StudentAcademicsDialog';
import { getBranchLabel } from '../../utils/studentGrouping';

const STANDARD_DEPARTMENTS = [
  "All Departments",
  "Mechanical Engineering",
  "Computer Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "E&TC Engineering",
  "Instrumentation & Control",
  "Metallurgy & Materials Science",
  "Manufacturing Engineering",
  "Applied Science",
  "Hostel Administration",
  "Library Services",
  "Estate Office",
  "Administration"
];

const STANDARD_FACULTY_DESIGNATIONS = [
  "All Designations",
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Professor of Practice",
  "Tenure Assistant Professor",
  "Assistant Professor (Contractual)",
  "Adjunct Faculty",
  "Lab Assistant",
  "Non-Teaching Staff",
  "Chief Warden / Hostel Manager",
  "Librarian",
  "Storekeeper",
  "Clerk"
];

const STANDARD_STUDENT_YEARS = [
  "All Years",
  "First Year",
  "Second Year",
  "Third Year",
  "Final Year",
  "Graduated"
];

const STUDENT_ADMISSION_TYPES = [
  "All Types",
  "Regular",
  "Lateral Entry",
  "Supernumerary",
  "Multiple Entry"
];

const FACULTY_QUICK_TAGS = [
  "All", "Professors", "Associate Professors", "Assistant Professors",
  "PhD Holders", "HODs", "Active Grants", "Patents", "Mechanical", "Computer"
];

const STUDENT_QUICK_TAGS = [
  "All", "First Year", "Second Year", "Third Year", "Final Year",
  "Regular", "Lateral Entry", "Robotics & AI", "Active", "Mechanical"
];

export const ReportGeneration = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = useSelector((state: RootState) => state.auth.token);

  // Determine active tab from URL path
  const isStudentRoute = location.pathname.includes('/student');
  const [activeTab, setActiveTab] = useState<'faculty' | 'student'>(isStudentRoute ? 'student' : 'faculty');

  useEffect(() => {
    if (location.pathname.includes('/student')) {
      setActiveTab('student');
    } else if (location.pathname.includes('/faculty')) {
      setActiveTab('faculty');
    }
  }, [location.pathname]);

  // --- Shared Filter State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedQuickTag, setSelectedQuickTag] = useState('All');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [downloadingCv, setDownloadingCv] = useState<{ id: string; type: 'detailed' | 'short' } | null>(null);

  // --- Faculty Specific State ---
  const [facultyList, setFacultyList] = useState<any[]>([]);
  const [loadingFaculty, setLoadingFaculty] = useState(false);
  const [facultyDesignation, setFacultyDesignation] = useState('All Designations');
  const [facultyGroupBy, setFacultyGroupBy] = useState<'department' | 'designation' | 'qualification' | 'none'>('department');
  const [facultySortBy, setFacultySortBy] = useState<'name_asc' | 'name_desc' | 'dept_asc' | 'pub_desc' | 'grant_desc' | 'pat_desc' | 'desig_hier'>('name_asc');

  // --- Student Specific State ---
  const [studentList, setStudentList] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentYear, setStudentYear] = useState('All Years');
  const [studentAdmissionType, setStudentAdmissionType] = useState('All Types');
  const [studentGroupBy, setStudentGroupBy] = useState<'branch_year' | 'department' | 'currentYear' | 'none'>('branch_year');
  const [studentSortBy, setStudentSortBy] = useState<'name_asc' | 'name_desc' | 'prn_asc' | 'year_asc' | 'branch_asc' | 'div_asc'>('name_asc');
  const [academicsStudent, setAcademicsStudent] = useState<any | null>(null);

  // --- Dynamic Department Options ---
  const availableDepartments = useMemo(() => {
    const depts = new Set<string>();
    STANDARD_DEPARTMENTS.forEach(d => d !== 'All Departments' && depts.add(d));
    facultyList.forEach(f => f.department && depts.add(f.department.trim()));
    studentList.forEach(s => s.department && depts.add(s.department.trim()));
    return ['All Departments', ...Array.from(depts).sort()];
  }, [facultyList, studentList]);

  // --- Dynamic Faculty Designation Options ---
  const availableDesignations = useMemo(() => {
    const desigs = new Set<string>();
    STANDARD_FACULTY_DESIGNATIONS.forEach(d => d !== 'All Designations' && desigs.add(d));
    facultyList.forEach(f => f.designation && desigs.add(f.designation.trim()));
    return ['All Designations', ...Array.from(desigs).sort()];
  }, [facultyList]);

  // --- Dynamic Student Year Options ---
  const availableStudentYears = useMemo(() => {
    const years = new Set<string>();
    STANDARD_STUDENT_YEARS.forEach(y => y !== 'All Years' && years.add(y));
    studentList.forEach(s => s.currentYear && years.add(s.currentYear.trim()));
    return ['All Years', ...Array.from(years)];
  }, [studentList]);

  // --- Fetch Faculty Data ---
  const fetchFaculty = async () => {
    try {
      setLoadingFaculty(true);
      const res = await axios.get('/api/profile/search', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFacultyList(res.data || []);
    } catch (err) {
      console.error("Failed to fetch faculty list", err);
    } finally {
      setLoadingFaculty(false);
    }
  };

  // --- Fetch Students Data ---
  const fetchStudents = async () => {
    try {
      setLoadingStudents(true);
      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudentList(res.data || []);
    } catch (err) {
      console.error("Failed to fetch students list", err);
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchFaculty();
      fetchStudents();
    }
  }, [token]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: 'faculty' | 'student') => {
    setActiveTab(newValue);
    setSelectedQuickTag('All');
    navigate(`/admin/reports/${newValue}`, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedDept('All Departments');
    setSelectedQuickTag('All');
    setFacultyDesignation('All Designations');
    setStudentYear('All Years');
    setStudentAdmissionType('All Types');
    setFacultySortBy('name_asc');
    setStudentSortBy('name_asc');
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

  // --- Faculty CV Download Handler ---
  const handleDownloadCv = async (e: React.MouseEvent, prof: any, type: 'detailed' | 'short') => {
    e.stopPropagation();
    try {
      setDownloadingCv({ id: prof.id, type });
      const response = await axios.get(`/api/profile/report/cv/${type}?facultyId=${prof.id}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const name = `${prof.firstName || 'Faculty'}_${prof.lastName || ''}`.trim();
      const filename = `${name}_${type === 'detailed' ? 'Detailed_CV' : 'Short_CV'}.pdf`;
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert(`Error generating ${type} CV`);
    } finally {
      setDownloadingCv(null);
    }
  };

  // --- Filtered & Sorted Faculty Data ---
  const filteredFaculty = useMemo(() => {
    let list = [...facultyList];

    // Department filter
    if (selectedDept !== 'All Departments') {
      const deptKey = selectedDept.toLowerCase().trim();
      list = list.filter((f) => (f.department || '').toLowerCase().trim() === deptKey);
    }

    // Designation filter
    if (facultyDesignation !== 'All Designations') {
      const desigKey = facultyDesignation.toLowerCase().trim();
      list = list.filter((f) => (f.designation || '').toLowerCase().trim() === desigKey);
    }

    // Quick Tag filter
    if (selectedQuickTag && selectedQuickTag !== 'All') {
      const tag = selectedQuickTag.toLowerCase();
      if (tag === 'professors') {
        list = list.filter((f) => (f.designation || '').toLowerCase().includes('professor'));
      } else if (tag === 'associate professors') {
        list = list.filter((f) => (f.designation || '').toLowerCase().includes('associate'));
      } else if (tag === 'assistant professors') {
        list = list.filter((f) => (f.designation || '').toLowerCase().includes('assistant'));
      } else if (tag === 'phd holders') {
        list = list.filter((f) =>
          (f.highestQualification || '').toLowerCase().includes('ph') ||
          (f.qualifications || []).some((q: any) => (q.degree || '').toLowerCase().includes('ph'))
        );
      } else if (tag === 'hods') {
        list = list.filter((f) => f.isHOD === true);
      } else if (tag === 'active grants') {
        list = list.filter((f) => (f._count?.projects || 0) > 0);
      } else if (tag === 'patents') {
        list = list.filter((f) => (f._count?.patents || 0) > 0);
      } else if (tag === 'mechanical') {
        list = list.filter((f) => (f.department || '').toLowerCase().includes('mech'));
      } else if (tag === 'computer') {
        list = list.filter((f) => (f.department || '').toLowerCase().includes('comp'));
      }
    }

    // Multi-token Search Bar
    if (searchTerm.trim()) {
      const tokens = searchTerm.toLowerCase().trim().split(/\s+/);
      list = list.filter((f) => {
        const qualDegrees = (f.qualifications || []).map((q: any) => `${q.degree || ''} ${q.specialization || ''} ${q.university || ''}`).join(' ');
        const searchable = `${f.firstName || ''} ${f.middleName || ''} ${f.lastName || ''} ${f.empId || ''} ${f.user?.email || ''} ${f.department || ''} ${f.designation || ''} ${f.areaOfSpecialization || ''} ${f.highestQualification || ''} ${qualDegrees}`.toLowerCase();
        return tokens.every((tok) => searchable.includes(tok));
      });
    }

    // Sorting
    list.sort((a, b) => {
      if (facultySortBy === 'name_asc') {
        const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim();
        const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim();
        return nameA.localeCompare(nameB);
      } else if (facultySortBy === 'name_desc') {
        const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim();
        const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim();
        return nameB.localeCompare(nameA);
      } else if (facultySortBy === 'dept_asc') {
        return (a.department || '').localeCompare(b.department || '');
      } else if (facultySortBy === 'pub_desc') {
        return (b._count?.publications || 0) - (a._count?.publications || 0);
      } else if (facultySortBy === 'grant_desc') {
        return (b._count?.projects || 0) - (a._count?.projects || 0);
      } else if (facultySortBy === 'pat_desc') {
        return (b._count?.patents || 0) - (a._count?.patents || 0);
      } else if (facultySortBy === 'desig_hier') {
        const getRank = (d?: string) => {
          if (!d) return 99;
          const dl = d.toLowerCase();
          if (dl.includes('hod')) return 1;
          if (dl === 'professor') return 2;
          if (dl.includes('associate')) return 3;
          if (dl.includes('assistant')) return 4;
          if (dl.includes('practice')) return 5;
          if (dl.includes('adjunct')) return 6;
          return 10;
        };
        return getRank(a.designation) - getRank(b.designation);
      }
      return 0;
    });

    return list;
  }, [facultyList, selectedDept, facultyDesignation, selectedQuickTag, searchTerm, facultySortBy]);

  // --- Grouped Faculty Data ---
  const groupedFaculty = useMemo(() => {
    if (facultyGroupBy === 'none') {
      return [{ groupName: 'All Matching Faculty', items: filteredFaculty }];
    }

    const map = new Map<string, any[]>();
    filteredFaculty.forEach((f) => {
      let key = 'Other';
      if (facultyGroupBy === 'department') {
        key = f.department || 'Unassigned Department';
      } else if (facultyGroupBy === 'designation') {
        key = f.designation || 'Unassigned Designation';
      } else if (facultyGroupBy === 'qualification') {
        const hq = (f.highestQualification || '').toUpperCase();
        if (hq.includes('PHD') || hq.includes('PH.D')) key = 'Doctorate (Ph.D.)';
        else if (hq.includes('M.TECH') || hq.includes('M.E') || hq.includes('MASTER')) key = 'Masters / Post-Graduate';
        else if (hq.includes('B.TECH') || hq.includes('B.E') || hq.includes('BACHELOR')) key = 'Bachelors / Undergraduate';
        else key = f.highestQualification || 'Not Specified';
      }

      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(f);
    });

    return Array.from(map.entries()).map(([groupName, items]) => ({
      groupName,
      items
    })).sort((a, b) => a.groupName.localeCompare(b.groupName));
  }, [filteredFaculty, facultyGroupBy]);

  // --- Filtered & Sorted Students Data ---
  const filteredStudents = useMemo(() => {
    let list = [...studentList];

    // Department filter
    if (selectedDept !== 'All Departments') {
      const deptKey = selectedDept.toLowerCase().trim();
      list = list.filter((s) => (s.department || '').toLowerCase().trim() === deptKey);
    }

    // Year filter
    if (studentYear !== 'All Years') {
      const yearKey = studentYear.toLowerCase().trim();
      list = list.filter((s) => (s.currentYear || '').toLowerCase().trim() === yearKey);
    }

    // Admission Type filter
    if (studentAdmissionType !== 'All Types') {
      const admKey = studentAdmissionType.toLowerCase().trim();
      list = list.filter((s) => (s.admissionType || '').toLowerCase().trim() === admKey);
    }

    // Quick Tag filter
    if (selectedQuickTag && selectedQuickTag !== 'All') {
      const tag = selectedQuickTag.toLowerCase();
      if (tag === 'first year') {
        list = list.filter((s) => (s.currentYear || '').toLowerCase().includes('first'));
      } else if (tag === 'second year') {
        list = list.filter((s) => (s.currentYear || '').toLowerCase().includes('second'));
      } else if (tag === 'third year') {
        list = list.filter((s) => (s.currentYear || '').toLowerCase().includes('third'));
      } else if (tag === 'final year') {
        list = list.filter((s) => (s.currentYear || '').toLowerCase().includes('final'));
      } else if (tag === 'regular') {
        list = list.filter((s) => (s.admissionType || '').toLowerCase() === 'regular');
      } else if (tag === 'lateral entry') {
        list = list.filter((s) => (s.admissionType || '').toLowerCase().includes('lateral'));
      } else if (tag === 'active') {
        list = list.filter((s) => (s.status || '').toLowerCase() === 'active');
      } else if (tag === 'robotics & ai' || tag === 'robotics') {
        list = list.filter((s) => (s.program || '').toLowerCase().includes('robotics'));
      } else if (tag === 'mechanical') {
        list = list.filter((s) => (s.department || '').toLowerCase().includes('mech'));
      }
    }

    // Multi-token Search Bar
    if (searchTerm.trim()) {
      const tokens = searchTerm.toLowerCase().trim().split(/\s+/);
      list = list.filter((s) => {
        const advisor = s.facultyAdvisor ? `${s.facultyAdvisor.firstName || ''} ${s.facultyAdvisor.lastName || ''}` : '';
        const branch = getBranchLabel(s.department, s.program);
        const searchable = `${s.firstName || ''} ${s.middleName || ''} ${s.lastName || ''} ${s.prn || ''} ${s.user?.email || s.email || ''} ${s.department || ''} ${s.program || ''} ${branch} ${s.currentYear || ''} ${s.division || ''} ${s.admissionType || ''} ${advisor}`.toLowerCase();
        return tokens.every((tok) => searchable.includes(tok));
      });
    }

    // Sorting
    list.sort((a, b) => {
      if (studentSortBy === 'name_asc') {
        const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim();
        const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim();
        return nameA.localeCompare(nameB);
      } else if (studentSortBy === 'name_desc') {
        const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim();
        const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim();
        return nameB.localeCompare(nameA);
      } else if (studentSortBy === 'prn_asc') {
        return (a.prn || '').localeCompare(b.prn || '');
      } else if (studentSortBy === 'branch_asc') {
        const branchA = getBranchLabel(a.department, a.program);
        const branchB = getBranchLabel(b.department, b.program);
        return branchA.localeCompare(branchB);
      } else if (studentSortBy === 'year_asc') {
        const order: Record<string, number> = { 'First Year': 1, 'Second Year': 2, 'Third Year': 3, 'Final Year': 4, 'Graduated': 5 };
        return (order[a.currentYear] || 9) - (order[b.currentYear] || 9);
      } else if (studentSortBy === 'div_asc') {
        return (a.division || '').localeCompare(b.division || '');
      }
      return 0;
    });

    return list;
  }, [studentList, selectedDept, studentYear, studentAdmissionType, selectedQuickTag, searchTerm, studentSortBy]);

  // --- Grouped Students Data ---
  const groupedStudents = useMemo(() => {
    if (studentGroupBy === 'none') {
      return [{ groupName: 'All Matching Students', items: filteredStudents }];
    }

    const map = new Map<string, any[]>();
    filteredStudents.forEach((s) => {
      let key = 'Other';
      if (studentGroupBy === 'branch_year') {
        const branch = getBranchLabel(s.department, s.program);
        key = `${branch} • ${s.currentYear || 'Year Unspecified'}`;
      } else if (studentGroupBy === 'department') {
        key = s.department || 'Unassigned Department';
      } else if (studentGroupBy === 'currentYear') {
        key = s.currentYear || 'Year Unspecified';
      }

      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    });

    return Array.from(map.entries()).map(([groupName, items]) => ({
      groupName,
      items
    })).sort((a, b) => a.groupName.localeCompare(b.groupName));
  }, [filteredStudents, studentGroupBy]);

  // --- Dynamic CSV Export ---
  const handleExportCsv = () => {
    if (activeTab === 'faculty') {
      const headers = ['Emp ID', 'Full Name', 'Department', 'Designation', 'Email', 'Highest Qualification', 'Specialization', 'Publications', 'Projects', 'Patents', 'HOD'];
      const rows = filteredFaculty.map(f => [
        `"${f.empId || ''}"`,
        `"${f.firstName || ''} ${f.lastName || ''}"`,
        `"${f.department || ''}"`,
        `"${f.designation || ''}"`,
        `"${f.user?.email || ''}"`,
        `"${f.highestQualification || ''}"`,
        `"${f.areaOfSpecialization || ''}"`,
        `"${f._count?.publications || 0}"`,
        `"${f._count?.projects || 0}"`,
        `"${f._count?.patents || 0}"`,
        `"${f.isHOD ? 'Yes' : 'No'}"`
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Faculty_Report_${selectedDept.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else {
      const headers = ['PRN', 'Full Name', 'Department', 'Program / Branch', 'Current Year', 'Division', 'Email', 'Admission Type', 'Status', 'Faculty Advisor'];
      const rows = filteredStudents.map(s => [
        `"${s.prn || ''}"`,
        `"${s.firstName || ''} ${s.lastName || ''}"`,
        `"${s.department || ''}"`,
        `"${getBranchLabel(s.department, s.program)}"`,
        `"${s.currentYear || ''}"`,
        `"${s.division || ''}"`,
        `"${s.user?.email || s.email || ''}"`,
        `"${s.admissionType || ''}"`,
        `"${s.status || ''}"`,
        `"${s.facultyAdvisor ? `${s.facultyAdvisor.firstName} ${s.facultyAdvisor.lastName}` : ''}"`
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Student_Report_${selectedDept.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  // --- Dynamic Print Report ---
  const handlePrint = () => {
    window.print();
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 3, mb: 6 }}>
      {/* ============================================================ */}
      {/* 1. TOP HEADER & NAVIGATION */}
      {/* ============================================================ */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: 3,
          border: '1px solid #e0e6ed',
          background: 'linear-gradient(135deg, #1a237e 0%, #283593 50%, #0d47a1 100%)',
          color: 'white',
          boxShadow: '0 8px 24px rgba(26, 35, 126, 0.15)'
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <AssessmentIcon sx={{ fontSize: 36, color: '#ffca28' }} />
              <Typography variant="h4" fontWeight="bold" sx={{ letterSpacing: '-0.5px' }}>
                Dynamic Report Generation
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ opacity: 0.9, mt: 0.5, maxWidth: 700 }}>
              Live keyword-based segregation, filtered analysis, categorized card breakdowns, and official export suite for COEP Tech.
            </Typography>
          </Box>

          {/* Action Buttons: Export CSV, Reset Filters & Print */}
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<RestartAltIcon />}
              onClick={handleResetFilters}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(8px)',
                color: 'white',
                fontWeight: 600,
                textTransform: 'none',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.22)' }
              }}
            >
              Reset Filters
            </Button>
            <Button
              variant="contained"
              startIcon={<TableChartIcon />}
              onClick={handleExportCsv}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.18)',
                backdropFilter: 'blur(8px)',
                color: 'white',
                fontWeight: 600,
                textTransform: 'none',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.28)' }
              }}
            >
              Export CSV
            </Button>
            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              onClick={handlePrint}
              sx={{
                bgcolor: '#ffca28',
                color: '#1a237e',
                fontWeight: 700,
                textTransform: 'none',
                '&:hover': { bgcolor: '#ffd54f' }
              }}
            >
              Print Report
            </Button>
          </Box>
        </Box>

        {/* Primary Mode Tabs (Faculty Report vs Student Report) */}
        <Box sx={{ mt: 3, pt: 1, borderTop: '1px solid rgba(255, 255, 255, 0.15)' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            textColor="inherit"
            TabIndicatorProps={{
              style: { backgroundColor: '#ffca28', height: 4, borderRadius: 2 }
            }}
            sx={{
              '& .MuiTab-root': {
                color: 'rgba(255, 255, 255, 0.7)',
                fontWeight: 600,
                fontSize: '1rem',
                textTransform: 'none',
                minHeight: 48,
                '&.Mui-selected': { color: '#ffffff', fontWeight: 700 }
              }
            }}
          >
            <Tab
              value="faculty"
              icon={<PeopleIcon />}
              iconPosition="start"
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span>Faculty Reports</span>
                  <Chip
                    label={facultyList.length}
                    size="small"
                    sx={{ bgcolor: 'rgba(255, 255, 255, 0.25)', color: 'white', fontWeight: 'bold', height: 22 }}
                  />
                </Box>
              }
            />
            <Tab
              value="student"
              icon={<SchoolIcon />}
              iconPosition="start"
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span>Student Reports</span>
                  <Chip
                    label={studentList.length}
                    size="small"
                    sx={{ bgcolor: 'rgba(255, 255, 255, 0.25)', color: 'white', fontWeight: 'bold', height: 22 }}
                  />
                </Box>
              }
            />
          </Tabs>
        </Box>
      </Paper>

      {/* ============================================================ */}
      {/* 2. DYNAMIC SEARCH & FILTER CONTROLS */}
      {/* ============================================================ */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 2.5,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff'
        }}
      >
        {/* Top Filter Row: Search Bar & Core Selectors */}
        <Grid container spacing={2} alignItems="center">
          {/* Universal Search Bar */}
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder={
                activeTab === 'faculty'
                  ? "Search by faculty name, designation, department, email, research, Ph.D..."
                  : "Search by student name, PRN, branch, year, division, advisor..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="primary" />
                  </InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }}
              sx={{ bgcolor: '#f8fafc' }}
            />
          </Grid>

          {/* Department Filter */}
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Filter Department"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              sx={{ bgcolor: '#f8fafc' }}
            >
              {availableDepartments.map((dept) => (
                <MenuItem key={dept} value={dept}>{dept}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Sub-Filter (Designation for Faculty, Year & Admission for Students) */}
          {activeTab === 'faculty' ? (
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Designation"
                value={facultyDesignation}
                onChange={(e) => setFacultyDesignation(e.target.value)}
                sx={{ bgcolor: '#f8fafc' }}
              >
                {availableDesignations.map((desig) => (
                  <MenuItem key={desig} value={desig}>{desig}</MenuItem>
                ))}
              </TextField>
            </Grid>
          ) : (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Academic Class"
                  value={studentYear}
                  onChange={(e) => setStudentYear(e.target.value)}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {availableStudentYears.map((yr) => (
                    <MenuItem key={yr} value={yr}>{yr}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Admission Type"
                  value={studentAdmissionType}
                  onChange={(e) => setStudentAdmissionType(e.target.value)}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {STUDENT_ADMISSION_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </TextField>
              </Grid>
            </>
          )}

          {/* Sorting Dropdown */}
          <Grid size={{ xs: 12, sm: 6, md: activeTab === 'faculty' ? 1.8 : 1.5 }}>
            {activeTab === 'faculty' ? (
              <TextField
                select
                fullWidth
                size="small"
                label="Sort By"
                value={facultySortBy}
                onChange={(e) => setFacultySortBy(e.target.value as any)}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><SortIcon fontSize="small" /></InputAdornment>
                }}
                sx={{ bgcolor: '#f8fafc' }}
              >
                <MenuItem value="name_asc">Name (A → Z)</MenuItem>
                <MenuItem value="name_desc">Name (Z → A)</MenuItem>
                <MenuItem value="pub_desc">Publications (High)</MenuItem>
                <MenuItem value="grant_desc">Grants (High)</MenuItem>
                <MenuItem value="pat_desc">Patents (High)</MenuItem>
                <MenuItem value="dept_asc">Department (A-Z)</MenuItem>
                <MenuItem value="desig_hier">Designation Hierarchy</MenuItem>
              </TextField>
            ) : (
              <TextField
                select
                fullWidth
                size="small"
                label="Sort By"
                value={studentSortBy}
                onChange={(e) => setStudentSortBy(e.target.value as any)}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><SortIcon fontSize="small" /></InputAdornment>
                }}
                sx={{ bgcolor: '#f8fafc' }}
              >
                <MenuItem value="name_asc">Name (A → Z)</MenuItem>
                <MenuItem value="name_desc">Name (Z → A)</MenuItem>
                <MenuItem value="prn_asc">PRN (Ascending)</MenuItem>
                <MenuItem value="branch_asc">Branch (A-Z)</MenuItem>
                <MenuItem value="year_asc">Year (1st → Final)</MenuItem>
                <MenuItem value="div_asc">Division (A-Z)</MenuItem>
              </TextField>
            )}
          </Grid>

          {/* Grouping / Segregation Dropdown */}
          <Grid size={{ xs: 12, sm: 6, md: activeTab === 'faculty' ? 1.7 : 1.3 }}>
            {activeTab === 'faculty' ? (
              <TextField
                select
                fullWidth
                size="small"
                label="Segregate By"
                value={facultyGroupBy}
                onChange={(e) => setFacultyGroupBy(e.target.value as any)}
                sx={{ bgcolor: '#f8fafc' }}
              >
                <MenuItem value="department">By Department</MenuItem>
                <MenuItem value="designation">By Designation</MenuItem>
                <MenuItem value="qualification">By Qualification</MenuItem>
                <MenuItem value="none">Flat (No Group)</MenuItem>
              </TextField>
            ) : (
              <TextField
                select
                fullWidth
                size="small"
                label="Segregate"
                value={studentGroupBy}
                onChange={(e) => setStudentGroupBy(e.target.value as any)}
                sx={{ bgcolor: '#f8fafc' }}
              >
                <MenuItem value="branch_year">Branch & Year</MenuItem>
                <MenuItem value="department">Department</MenuItem>
                <MenuItem value="currentYear">Year</MenuItem>
                <MenuItem value="none">Flat</MenuItem>
              </TextField>
            )}
          </Grid>
        </Grid>

        {/* Quick Keyword Chips Row */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, flexWrap: 'wrap' }}>
          <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mr: 0.5 }}>
            QUICK FILTERS:
          </Typography>
          {(activeTab === 'faculty' ? FACULTY_QUICK_TAGS : STUDENT_QUICK_TAGS).map((tag) => {
            const isSelected = selectedQuickTag === tag;

            return (
              <Chip
                key={tag}
                label={tag}
                size="small"
                clickable
                color={isSelected ? "primary" : "default"}
                variant={isSelected ? "filled" : "outlined"}
                onClick={() => {
                  setSelectedQuickTag(tag);
                }}
                sx={{
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  borderRadius: 1.5,
                  transition: 'all 0.15s ease'
                }}
              />
            );
          })}

          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              View Mode:
            </Typography>
            <ToggleButtonGroup
              size="small"
              value={viewMode}
              exclusive
              onChange={(_e, val) => val && setViewMode(val)}
              sx={{ height: 32 }}
            >
              <ToggleButton value="cards" aria-label="Segregated Cards">
                <Tooltip title="Segregated Cards View">
                  <ViewModuleIcon fontSize="small" />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="table" aria-label="Structured Table">
                <Tooltip title="Structured Table View">
                  <ViewListIcon fontSize="small" />
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>
      </Paper>

      {/* ============================================================ */}
      {/* 3. DYNAMIC METRICS SUMMARY BANNER */}
      {/* ============================================================ */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8faff' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
              Matching Records
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="primary.main" sx={{ mt: 0.5 }}>
              {activeTab === 'faculty' ? filteredFaculty.length : filteredStudents.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {activeTab === 'faculty' ? `out of ${facultyList.length} faculty` : `out of ${studentList.length} students`}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#fbf8ff' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
              Segregated Groups
            </Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ color: '#6a1b9a', mt: 0.5 }}>
              {activeTab === 'faculty' ? groupedFaculty.length : groupedStudents.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Categories according to chosen segregation
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f0fdf4' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
              {activeTab === 'faculty' ? "Ph.D. Holders" : "Regular Admissions"}
            </Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ color: '#16a34a', mt: 0.5 }}>
              {activeTab === 'faculty'
                ? filteredFaculty.filter(f => (f.highestQualification || '').toLowerCase().includes('ph') || (f.qualifications || []).some((q: any) => (q.degree || '').toLowerCase().includes('ph'))).length
                : filteredStudents.filter(s => s.admissionType === 'Regular').length
              }
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {activeTab === 'faculty' ? "Doctoral degree credentials" : "Standard 4-year intake"}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#fffbeb' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
              {activeTab === 'faculty' ? "Total Publications" : "Lateral Entry (DSE)"}
            </Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ color: '#d97706', mt: 0.5 }}>
              {activeTab === 'faculty'
                ? filteredFaculty.reduce((acc, f) => acc + (f._count?.publications || 0), 0)
                : filteredStudents.filter(s => s.admissionType === 'Lateral Entry').length
              }
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {activeTab === 'faculty' ? "Indexed research papers" : "Direct second year intake"}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* ============================================================ */}
      {/* 4. MAIN CONTENT AREA (FACULTY TAB) */}
      {/* ============================================================ */}
      {activeTab === 'faculty' && (
        loadingFaculty ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }} color="text.secondary">Loading faculty directory...</Typography>
          </Box>
        ) : filteredFaculty.length === 0 ? (
          <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" color="text.secondary">No faculty records match your current search/filters.</Typography>
            <Button sx={{ mt: 2 }} variant="outlined" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          </Paper>
        ) : viewMode === 'cards' ? (
          /* --- SEGREGATED CARDS VIEW (FACULTY) --- */
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {groupedFaculty.map((group) => (
              <Box key={group.groupName}>
                {/* Category Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '2px solid #e2e8f0' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a237e' }}>
                      {group.groupName}
                    </Typography>
                    <Chip
                      label={`${group.items.length} Faculty`}
                      size="small"
                      color="primary"
                      sx={{ fontWeight: 'bold', fontSize: '0.75rem' }}
                    />
                  </Box>
                </Box>

                {/* Cards Grid */}
                <Grid container spacing={2.5}>
                  {group.items.map((prof: any) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={prof.id}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2.5,
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          borderRadius: 2.5,
                          border: '1px solid #e2e8f0',
                          transition: 'all 0.2s ease-in-out',
                          position: 'relative',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                            borderColor: 'primary.main'
                          }
                        }}
                      >
                        {/* Avatar & Basic Info */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                          <Avatar
                            src={getImageUrl(prof.photoUrl)}
                            sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontWeight: 'bold', fontSize: '1.25rem', boxShadow: 1 }}
                          >
                            {prof.firstName?.[0] || 'F'}
                          </Avatar>
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography variant="subtitle1" fontWeight="bold" noWrap title={`${prof.firstName} ${prof.lastName}`}>
                              {prof.firstName} {prof.lastName}
                            </Typography>
                            <Typography variant="body2" color="primary.main" fontWeight={600} noWrap>
                              {prof.designation || 'Faculty'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap display="block">
                              {prof.department}
                            </Typography>
                          </Box>
                        </Box>

                        {/* Chips / Status */}
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1.5 }}>
                          {prof.empId && (
                            <Chip label={`ID: ${prof.empId}`} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 20 }} />
                          )}
                          {prof.isHOD && (
                            <Chip label="HOD" size="small" color="success" sx={{ fontSize: '0.7rem', height: 20, fontWeight: 'bold' }} />
                          )}
                          {prof.highestQualification && (
                            <Chip label={prof.highestQualification} size="small" color="info" variant="outlined" sx={{ fontSize: '0.7rem', height: 20 }} />
                          )}
                        </Box>

                        {/* Specialization */}
                        {prof.areaOfSpecialization && (
                          <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            <strong>Spec:</strong> {prof.areaOfSpecialization}
                          </Typography>
                        )}

                        {/* Research & Academic Counters */}
                        <Box sx={{ mt: 'auto', pt: 1, borderTop: '1px dashed #e2e8f0', display: 'flex', justifyContent: 'space-around', textAlign: 'center', bgcolor: '#f8fafc', py: 1, borderRadius: 1.5, mb: 1.5 }}>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="bold" color="primary.main">
                              {prof._count?.publications || 0}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                              Pubs
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="bold" color="secondary.main">
                              {prof._count?.projects || 0}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                              Grants
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="bold" color="warning.main">
                              {prof._count?.patents || 0}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                              Patents
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="bold" color="info.main">
                              {prof._count?.thesis || 0}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                              Thesis
                            </Typography>
                          </Box>
                        </Box>

                        {/* Action Buttons: Detailed CV & Short CV */}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="contained"
                            color="primary"
                            startIcon={downloadingCv?.id === prof.id && downloadingCv?.type === 'detailed' ? <CircularProgress size={14} color="inherit" /> : <DescriptionIcon sx={{ fontSize: 16 }} />}
                            onClick={(e) => handleDownloadCv(e, prof, 'detailed')}
                            disabled={downloadingCv !== null}
                            sx={{ flex: 1, textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', py: 0.5 }}
                          >
                            Detailed CV
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={downloadingCv?.id === prof.id && downloadingCv?.type === 'short' ? <CircularProgress size={14} color="inherit" /> : <BoltIcon sx={{ fontSize: 16 }} />}
                            onClick={(e) => handleDownloadCv(e, prof, 'short')}
                            disabled={downloadingCv !== null}
                            sx={{ flex: 1, textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', py: 0.5 }}
                          >
                            Short CV
                          </Button>
                        </Box>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))}
          </Box>
        ) : (
          /* --- STRUCTURED TABLE VIEW (FACULTY) --- */
          <TableContainer component={Paper} sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Faculty Member</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Designation</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Emp ID / Email</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Highest Qualification</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }} align="center">Publications</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }} align="center">Grants</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }} align="center">Patents</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }} align="center">Download Reports</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredFaculty.map((prof) => (
                  <TableRow key={prof.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar src={getImageUrl(prof.photoUrl)} sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.85rem' }}>
                          {prof.firstName?.[0] || 'F'}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {prof.firstName} {prof.lastName}
                          </Typography>
                          {prof.isHOD && <Chip label="HOD" size="small" color="success" sx={{ height: 18, fontSize: '0.65rem' }} />}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{prof.department}</TableCell>
                    <TableCell>
                      <Chip label={prof.designation || 'Faculty'} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" display="block">{prof.empId || '—'}</Typography>
                      <Typography variant="caption" color="text.secondary">{prof.user?.email}</Typography>
                    </TableCell>
                    <TableCell>{prof.highestQualification || '—'}</TableCell>
                    <TableCell align="center">
                      <Chip label={prof._count?.publications || 0} size="small" color="primary" sx={{ height: 20 }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={prof._count?.projects || 0} size="small" color="secondary" sx={{ height: 20 }} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={prof._count?.patents || 0} size="small" color="warning" sx={{ height: 20 }} />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="primary"
                          onClick={(e) => handleDownloadCv(e, prof, 'detailed')}
                          sx={{ textTransform: 'none', fontSize: '0.72rem', px: 1, py: 0.25 }}
                        >
                          Detailed CV
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="success"
                          onClick={(e) => handleDownloadCv(e, prof, 'short')}
                          sx={{ textTransform: 'none', fontSize: '0.72rem', px: 1, py: 0.25 }}
                        >
                          Short CV
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      )}

      {/* ============================================================ */}
      {/* 5. MAIN CONTENT AREA (STUDENT TAB) */}
      {/* ============================================================ */}
      {activeTab === 'student' && (
        loadingStudents ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }} color="text.secondary">Loading student directory...</Typography>
          </Box>
        ) : filteredStudents.length === 0 ? (
          <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" color="text.secondary">No student records match your current search/filters.</Typography>
            <Button sx={{ mt: 2 }} variant="outlined" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          </Paper>
        ) : viewMode === 'cards' ? (
          /* --- SEGREGATED CARDS VIEW (STUDENT) --- */
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {groupedStudents.map((group) => (
              <Box key={group.groupName}>
                {/* Category Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, pb: 1, borderBottom: '2px solid #e2e8f0' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="h6" fontWeight="bold" sx={{ color: '#0d47a1' }}>
                      {group.groupName}
                    </Typography>
                    <Chip
                      label={`${group.items.length} Students`}
                      size="small"
                      color="primary"
                      sx={{ fontWeight: 'bold', fontSize: '0.75rem' }}
                    />
                  </Box>
                </Box>

                {/* Cards Grid */}
                <Grid container spacing={2.5}>
                  {group.items.map((stud: any) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={stud.id}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2.5,
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          borderRadius: 2.5,
                          border: '1px solid #e2e8f0',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                            borderColor: 'primary.main'
                          }
                        }}
                      >
                        {/* Avatar & Basic Info */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                          <Avatar sx={{ width: 50, height: 50, bgcolor: '#0288d1', fontWeight: 'bold', fontSize: '1.1rem' }}>
                            {stud.firstName?.[0] || 'S'}
                          </Avatar>
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography variant="subtitle1" fontWeight="bold" noWrap title={`${stud.firstName} ${stud.lastName}`}>
                              {stud.firstName} {stud.lastName}
                            </Typography>
                            <Typography variant="body2" color="primary.main" fontWeight={600} noWrap>
                              PRN: {stud.prn}
                            </Typography>
                          </Box>
                        </Box>

                        {/* Branch & Class Details */}
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1.5 }}>
                          <Chip
                            label={getBranchLabel(stud.department, stud.program)}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ fontSize: '0.7rem', height: 20 }}
                          />
                          <Chip
                            label={`${stud.currentYear || 'FY'} (Div ${stud.division || 'A'})`}
                            size="small"
                            sx={{ fontSize: '0.7rem', height: 20, bgcolor: '#e0f2fe', color: '#0369a1' }}
                          />
                          <Chip
                            label={stud.admissionType || 'Regular'}
                            size="small"
                            sx={{ fontSize: '0.7rem', height: 20, bgcolor: '#f1f5f9' }}
                          />
                        </Box>

                        {/* Contact & Advisor */}
                        <Box sx={{ mt: 'auto', pt: 1, borderTop: '1px dashed #e2e8f0', fontSize: '0.78rem', color: 'text.secondary', display: 'flex', flexDirection: 'column', gap: 0.5, mb: 1.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <EmailIcon sx={{ fontSize: 15 }} />
                            <Typography variant="caption" noWrap>{stud.user?.email || stud.email || 'N/A'}</Typography>
                          </Box>
                          {stud.facultyAdvisor && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                              <AdvisorIcon sx={{ fontSize: 15, color: '#16a34a' }} />
                              <Typography variant="caption" noWrap>
                                Advisor: {stud.facultyAdvisor.firstName} {stud.facultyAdvisor.lastName}
                              </Typography>
                            </Box>
                          )}
                        </Box>

                        {/* Action Buttons */}
                        <Button
                          size="small"
                          variant="outlined"
                          color="primary"
                          startIcon={<AssessmentIcon />}
                          onClick={() => setAcademicsStudent(stud)}
                          sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', width: '100%' }}
                        >
                          Academic Record & Transcripts
                        </Button>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))}
          </Box>
        ) : (
          /* --- STRUCTURED TABLE VIEW (STUDENT) --- */
          <TableContainer component={Paper} sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>PRN</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Student Name</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Branch / Program</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Year & Division</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Email Address</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Admission Type</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Faculty Advisor</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredStudents.map((stud) => (
                  <TableRow key={stud.id} hover>
                    <TableCell sx={{ fontWeight: 'bold' }}>{stud.prn}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {stud.firstName} {stud.lastName}
                      </Typography>
                    </TableCell>
                    <TableCell>{getBranchLabel(stud.department, stud.program)}</TableCell>
                    <TableCell>
                      <Chip label={`${stud.currentYear} - ${stud.division || 'A'}`} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{stud.user?.email || stud.email}</TableCell>
                    <TableCell>
                      <Chip label={stud.admissionType || 'Regular'} size="small" />
                    </TableCell>
                    <TableCell>
                      {stud.facultyAdvisor
                        ? `${stud.facultyAdvisor.firstName} ${stud.facultyAdvisor.lastName}`
                        : '—'}
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setAcademicsStudent(stud)}
                        sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0.25 }}
                      >
                        Academics
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      )}

      {/* Student Academic Transcripts & Records Dialog */}
      {academicsStudent && (
        <StudentAcademicsDialog
          open={Boolean(academicsStudent)}
          onClose={() => setAcademicsStudent(null)}
          student={academicsStudent}
        />
      )}
    </Container>
  );
};

export default ReportGeneration;
