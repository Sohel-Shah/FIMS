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
  RestartAlt as RestartAltIcon,
  PlayArrow as PlayArrowIcon,
  FileDownload as FileDownloadIcon,
  Visibility as VisibilityIcon,
  Badge as BadgeIcon
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import type { RootState } from '../../store/store';
import StudentAcademicsDialog from './StudentAcademicsDialog';
import StudentDetailDrawer from '../../components/StudentDetailDrawer';
import IDCardModal from '../../components/idcard/IDCardModal';
import FacultySectionReports, { type SectionReportType } from './FacultySectionReports';
import CustomReportBuilder from './CustomReportBuilder';
import {
  getBranchLabel,
  matchAcademicLevel,
  getLevelCategory,
  getAvailableYearLevels,
  matchBranch
} from '../../utils/studentGrouping';
import { getCurrentAcademicYear, getAcademicYears, fetchCentralAcademicYears, formatAcademicYearRelative } from '../../utils/academicYear';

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
  "Emeritus Professor",
  "Adjunct Faculty",
  "Visiting Faculty",
  "Lab Assistant",
  "Non-Teaching Staff",
  "Chief Warden / Hostel Manager",
  "Librarian",
  "Storekeeper",
  "Clerk"
];


const STUDENT_ADMISSION_TYPES = [
  "All Types",
  "Regular",
  "Lateral Entry",
  "Transfer",
  "Supernumerary",
  "Multiple Entry",
  "Other"
];

const STUDENT_STATUS_OPTIONS = [
  "All Statuses",
  "Active",
  "Inactive",
  "Graduated",
  "Terminated",
  "Suspended"
];

const FACULTY_QUICK_TAGS = [
  "All", "Professors", "Associate Professors", "Assistant Professors",
  "PhD Holders", "HODs", "Active Grants", "Patents", "Mechanical", "Computer"
];

const formatDivisionBadge = (division?: string | null) => {
  if (!division) return '-';
  const d = division.trim();
  if (d.toUpperCase().startsWith('DIV')) return d;
  return `Div ${d}`;
};

const getViewableAcademicYears = () => getAcademicYears(15);

const getDefaultAcademicYear = getCurrentAcademicYear;

export const ReportGeneration = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = useSelector((state: RootState) => state.auth.token);

  // Sync centrally managed academic years from database
  useEffect(() => {
    fetchCentralAcademicYears(token || '');
  }, [token]);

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

  // Read URL search params to preserve context when navigating from other sections (e.g., Student Directory)
  useEffect(() => {
    if (!location.search) return;
    const params = new URLSearchParams(location.search);
    const qDept = params.get('department');
    const qAcademicYear = params.get('academicYear');
    const qAcademicLevel = params.get('academicLevel') || params.get('level');
    const qYear = params.get('currentYear') || params.get('year');
    const qBranch = params.get('branch');
    const qDivision = params.get('division');
    const qAdmissionType = params.get('admissionType');
    const qStatus = params.get('status');
    const qQuery = params.get('query') || params.get('search');
    const qAdvisor = params.get('advisor') || params.get('facultyAdvisorId');

    if (qDept) setSelectedDept(qDept);
    if (qAcademicYear) setSelectedAcademicYear(qAcademicYear);
    if (qAcademicLevel) setSelectedAcademicLevel(qAcademicLevel);
    if (qBranch) setSelectedBranch(qBranch);
    if (qYear) setStudentYear(qYear);
    if (qDivision) setSelectedDivision(qDivision);
    if (qAdmissionType) setStudentAdmissionType(qAdmissionType);
    if (qStatus) setStudentStatus(qStatus);
    if (qQuery) setSearchTerm(qQuery);
    if (qAdvisor) setSelectedAdvisor(qAdvisor);
  }, [location.search]);

  // --- Shared Filter State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedQuickTag, setSelectedQuickTag] = useState('All');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [downloadingCv, setDownloadingCv] = useState<{ id: string; type: 'detailed' | 'short' } | null>(null);

  // --- Faculty Specific State ---
  const [facultySubTab, setFacultySubTab] = useState<string>('faculty_info');
  const [activeExportData, setActiveExportData] = useState<{ headers: string[]; rows: (string | number)[][]; filename: string } | null>(null);
  const [facultyList, setFacultyList] = useState<any[]>([]);
  const [loadingFaculty, setLoadingFaculty] = useState(false);
  const [facultyDesignation, setFacultyDesignation] = useState('All Designations');
  const [facultyGroupBy, setFacultyGroupBy] = useState<'department' | 'designation' | 'qualification' | 'none'>('department');
  const [facultySortBy, setFacultySortBy] = useState<'name_asc' | 'name_desc' | 'dept_asc' | 'pub_desc' | 'grant_desc' | 'pat_desc' | 'desig_hier'>('name_asc');

  // Applied Faculty Filters for Overview (Disable Auto-Filter on Change)
  const [appliedFacultySearch, setAppliedFacultySearch] = useState('');
  const [appliedFacultyDept, setAppliedFacultyDept] = useState('All Departments');
  const [appliedFacultyDesignation, setAppliedFacultyDesignation] = useState('All Designations');
  const [appliedFacultyTag, setAppliedFacultyTag] = useState('All');
  const [appliedFacultySortBy, setAppliedFacultySortBy] = useState<'name_asc' | 'name_desc' | 'dept_asc' | 'pub_desc' | 'grant_desc' | 'pat_desc' | 'desig_hier'>('name_asc');
  const [appliedFacultyGroupBy, setAppliedFacultyGroupBy] = useState<'department' | 'designation' | 'qualification' | 'none'>('department');

  const [hasGeneratedFacultyOverview, setHasGeneratedFacultyOverview] = useState(false);

  const handleGenerateFacultyOverview = async () => {
    if (facultyList.length === 0) {
      await fetchFaculty();
    }
    setAppliedFacultySearch(searchTerm);
    setAppliedFacultyDept(selectedDept);
    setAppliedFacultyDesignation(facultyDesignation);
    setAppliedFacultyTag(selectedQuickTag);
    setAppliedFacultySortBy(facultySortBy);
    setAppliedFacultyGroupBy(facultyGroupBy);
    setHasGeneratedFacultyOverview(true);
  };

  // --- Student Specific State (Aligned with Student Directory) ---
  const [studentList, setStudentList] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [hasGeneratedStudentReport, setHasGeneratedStudentReport] = useState(false);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState(getDefaultAcademicYear());
  const [selectedAcademicLevel, setSelectedAcademicLevel] = useState('All Levels');
  const [studentYear, setStudentYear] = useState('All Years');
  const [selectedDivision, setSelectedDivision] = useState('All Divisions');
  const [studentAdmissionType, setStudentAdmissionType] = useState('All Types');
  const [studentStatus, setStudentStatus] = useState('All Statuses');
  const [selectedAdvisor, setSelectedAdvisor] = useState('All Advisors');
  const [selectedBranch, setSelectedBranch] = useState('All Branches');
  const [allAdvisorsList, setAllAdvisorsList] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [studentGroupBy, setStudentGroupBy] = useState<'branch_year' | 'department' | 'currentYear' | 'none'>('branch_year');
  const [studentSortBy, setStudentSortBy] = useState<'name_asc' | 'name_desc' | 'prn_asc' | 'year_asc' | 'branch_asc' | 'div_asc'>('name_asc');
  const [academicsStudent, setAcademicsStudent] = useState<any | null>(null);
  const [selectedDetailStudentId, setSelectedDetailStudentId] = useState<string | null>(null);
  const [selectedIdCardStudent, setSelectedIdCardStudent] = useState<any | null>(null);

  // --- Dynamic Department Options ---
  const availableDepartments = useMemo(() => {
    const depts = new Set<string>();
    STANDARD_DEPARTMENTS.forEach(d => d !== 'All Departments' && depts.add(d));
    facultyList.forEach(f => f.department && depts.add(f.department.trim()));
    studentList.forEach(s => s.department && depts.add(s.department.trim()));
    return ['All Departments', ...Array.from(depts).sort()];
  }, [facultyList, studentList]);

  // 1. Department -> Academic Level: populate Academic Level with only those levels actually configured/available for that department
  const availableAcademicLevels = useMemo(() => {
    const levels = new Set<string>();
    programs.forEach((p) => {
      const matchDept = selectedDept === 'All Departments' || p.department?.toLowerCase() === selectedDept.toLowerCase();
      if (matchDept) {
        const cat = getLevelCategory(p.level || p.name);
        if (cat) levels.add(cat);
      }
    });
    studentList.forEach((s) => {
      const matchDept = selectedDept === 'All Departments' || s.department?.toLowerCase() === selectedDept.toLowerCase();
      if (matchDept) {
        const cat = getLevelCategory(s.program);
        if (cat) levels.add(cat);
      }
    });
    const ordered = ["Undergraduate (UG)", "Postgraduate (PG)", "Doctoral (PhD)", "Diploma"];
    const found = ordered.filter((lvl) => levels.has(lvl));
    return ["All Levels", ...(found.length > 0 ? found : ordered)];
  }, [programs, studentList, selectedDept]);

  useEffect(() => {
    if (selectedAcademicLevel !== 'All Levels' && !availableAcademicLevels.includes(selectedAcademicLevel)) {
      setSelectedAcademicLevel('All Levels');
    }
  }, [availableAcademicLevels, selectedAcademicLevel]);

  // 2. Academic Level -> Branch / Program: dynamically filter Branch options
  const branchOptions = useMemo(() => {
    const branches = new Set<string>();
    programs.forEach((p) => {
      const matchDept = selectedDept === 'All Departments' || p.department?.toLowerCase() === selectedDept.toLowerCase();
      const matchLevel = matchAcademicLevel(selectedAcademicLevel, p.name, p.level);
      if (matchDept && matchLevel) {
        if (p.name) branches.add(p.name);
        const label = getBranchLabel(p.department, p.name);
        if (label) branches.add(label);
      }
    });
    studentList.forEach((s) => {
      const matchDept = selectedDept === 'All Departments' || s.department?.toLowerCase() === selectedDept.toLowerCase();
      const matchLevel = matchAcademicLevel(selectedAcademicLevel, s.program);
      if (matchDept && matchLevel) {
        if (s.program) branches.add(s.program);
        const label = getBranchLabel(s.department, s.program);
        if (label) branches.add(label);
      }
    });
    return ['All Branches', ...Array.from(branches).sort()];
  }, [programs, studentList, selectedDept, selectedAcademicLevel]);

  useEffect(() => {
    if (selectedBranch !== 'All Branches' && !branchOptions.includes(selectedBranch)) {
      setSelectedBranch('All Branches');
    }
  }, [branchOptions, selectedBranch]);

  // 3. Branch / Program -> Year Level options based on program duration
  const availableYearLevels = useMemo(() => {
    return getAvailableYearLevels(selectedAcademicLevel, selectedBranch, programs);
  }, [selectedAcademicLevel, selectedBranch, programs]);

  useEffect(() => {
    if (studentYear !== 'All Years' && !availableYearLevels.includes(studentYear)) {
      setStudentYear('All Years');
    }
  }, [availableYearLevels, studentYear]);

  // --- Dynamic Faculty Designation Options ---
  const availableDesignations = useMemo(() => {
    const desigs = new Set<string>();
    STANDARD_FACULTY_DESIGNATIONS.forEach(d => d !== 'All Designations' && desigs.add(d));
    facultyList.forEach(f => f.designation && desigs.add(f.designation.trim()));
    return ['All Designations', ...Array.from(desigs).sort()];
  }, [facultyList]);

  // 4. Branch / Program / Level -> Dynamic Division Filter Options
  const divisionOptions = useMemo(() => {
    const configuredDivs = new Set<string>();

    let relevantPrograms = programs;
    if (selectedDept !== 'All Departments') {
      relevantPrograms = relevantPrograms.filter(
        (p) => p.department?.toLowerCase() === selectedDept.toLowerCase()
      );
    }
    if (selectedAcademicLevel !== 'All Levels') {
      relevantPrograms = relevantPrograms.filter(
        (p) => matchAcademicLevel(selectedAcademicLevel, p.name, p.level)
      );
    }
    if (selectedBranch !== 'All Branches') {
      relevantPrograms = relevantPrograms.filter(
        (p) =>
          p.name === selectedBranch ||
          getBranchLabel(p.department, p.name) === selectedBranch ||
          p.code === selectedBranch ||
          p.specialization === selectedBranch
      );
    }

    relevantPrograms.forEach((p) => {
      if (Array.isArray(p.divisions) && p.divisions.length > 0) {
        p.divisions.forEach((d: string) => {
          if (d && d.trim()) {
            configuredDivs.add(formatDivisionBadge(d));
          }
        });
      }
    });

    studentList.forEach((s) => {
      const matchDept = selectedDept === 'All Departments' || s.department?.toLowerCase() === selectedDept.toLowerCase();
      const matchLevel = matchAcademicLevel(selectedAcademicLevel, s.program);
      const matchBr = matchBranch(selectedBranch, s.department, s.program);
      if (matchDept && matchLevel && matchBr && s.division && s.division.trim()) {
        configuredDivs.add(formatDivisionBadge(s.division));
      }
    });

    if (configuredDivs.size === 0) {
      if (selectedAcademicLevel === 'Postgraduate (PG)' || selectedAcademicLevel === 'Doctoral (PhD)') {
        configuredDivs.add('Div I');
      } else {
        configuredDivs.add('Div I');
        configuredDivs.add('Div II');
      }
    }

    return ["All Divisions", ...Array.from(configuredDivs)];
  }, [programs, selectedDept, selectedAcademicLevel, selectedBranch, studentList]);

  useEffect(() => {
    if (selectedDivision !== 'All Divisions' && !divisionOptions.includes(selectedDivision)) {
      setSelectedDivision('All Divisions');
    }
  }, [divisionOptions, selectedDivision]);

  // --- Fetch Faculty Data (for Faculty Tab) ---
  const fetchFaculty = async () => {
    try {
      setLoadingFaculty(true);
      try {
        const res = await axios.get('/api/profile/report/faculty-data', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data && Array.isArray(res.data)) {
          setFacultyList(res.data);
          return;
        }
      } catch (err) {
        console.warn("Comprehensive report data fallback:", err);
      }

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

  // --- Fetch Advisors and Academic Programs Metadata on mount ---
  const fetchMetadata = async () => {
    try {
      const [advisorsRes, programsRes] = await Promise.allSettled([
        axios.get('/api/profile/search', {
          headers: { Authorization: `Bearer ${token}` },
          params: { query: '', academicYear: getDefaultAcademicYear() }
        }),
        axios.get('/api/programs', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (advisorsRes.status === 'fulfilled') {
        setAllAdvisorsList(advisorsRes.value.data || []);
      }
      if (programsRes.status === 'fulfilled') {
        const list = programsRes.value.data?.data || programsRes.value.data?.programs || (Array.isArray(programsRes.value.data) ? programsRes.value.data : []);
        setPrograms(list);
      }
    } catch (err) {
      console.error("Failed to fetch report metadata", err);
    }
  };

  useEffect(() => {
    if (token) {
      // Defer bulk faculty fetching until user explicitly clicks 'Generate Report'
      fetchMetadata();
    }
  }, [token]);

  // --- On-Demand Dynamic Student Report Generator ---
  const handleGenerateStudentReport = async () => {
    try {
      setLoadingStudents(true);
      const params: any = {
        academicYear: selectedAcademicYear
      };

      if (searchTerm.trim()) params.query = searchTerm.trim();
      if (selectedDept !== 'All Departments') params.department = selectedDept;
      if (selectedAcademicLevel !== 'All Levels') params.academicLevel = selectedAcademicLevel;
      if (studentYear !== 'All Years') params.currentYear = studentYear;
      if (selectedDivision !== 'All Divisions') params.division = selectedDivision;
      if (studentAdmissionType !== 'All Types') params.admissionType = studentAdmissionType;
      if (studentStatus !== 'All Statuses') params.status = studentStatus;
      if (selectedAdvisor !== 'All Advisors') {
        if (selectedAdvisor === 'Unassigned') {
          params.facultyAdvisorId = 'Unassigned';
        } else {
          params.facultyAdvisorId = selectedAdvisor;
        }
      }

      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setStudentList(res.data || []);
      setHasGeneratedStudentReport(true);
    } catch (err) {
      console.error("Failed to generate student report", err);
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: 'faculty' | 'student') => {
    setActiveTab(newValue);
    setSelectedQuickTag('All');
    navigate(`/admin/reports/${newValue}`, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedDept('All Departments');
    setSelectedBranch('All Branches');
    setSelectedQuickTag('All');
    setFacultyDesignation('All Designations');
    setSelectedAcademicYear(getDefaultAcademicYear());
    setSelectedAcademicLevel('All Levels');
    setStudentYear('All Years');
    setSelectedDivision('All Divisions');
    setStudentAdmissionType('All Types');
    setStudentStatus('All Statuses');
    setSelectedAdvisor('All Advisors');
    setFacultySortBy('name_asc');
    setStudentSortBy('name_asc');
    setAppliedFacultySearch('');
    setAppliedFacultyDept('All Departments');
    setAppliedFacultyDesignation('All Designations');
    setAppliedFacultyTag('All');
    setAppliedFacultySortBy('name_asc');
    setAppliedFacultyGroupBy('department');
    if (activeTab === 'student') {
      setStudentList([]);
      setHasGeneratedStudentReport(false);
    }
  };

  const getImageUrl = (path?: string) => {
    if (!path) return undefined;
    const cleanPath = path.replace(/\\/g, '/');
    if (cleanPath.startsWith('http')) return cleanPath;
    return cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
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

  // --- Filtered & Sorted Faculty Data (Uses Explicitly Applied Filters) ---
  const filteredFaculty = useMemo(() => {
    let list = [...facultyList];

    // Department filter
    if (appliedFacultyDept !== 'All Departments') {
      const deptKey = appliedFacultyDept.toLowerCase().trim();
      list = list.filter((f) => (f.department || '').toLowerCase().trim() === deptKey);
    }

    // Designation filter
    if (appliedFacultyDesignation !== 'All Designations') {
      const desigKey = appliedFacultyDesignation.toLowerCase().trim();
      list = list.filter((f) => (f.designation || '').toLowerCase().trim() === desigKey);
    }

    // Quick Tag filter
    if (appliedFacultyTag && appliedFacultyTag !== 'All') {
      const tag = appliedFacultyTag.toLowerCase();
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
    if (appliedFacultySearch.trim()) {
      const tokens = appliedFacultySearch.toLowerCase().trim().split(/\s+/);
      list = list.filter((f) => {
        const qualDegrees = (f.qualifications || []).map((q: any) => `${q.degree || ''} ${q.specialization || ''} ${q.university || ''}`).join(' ');
        const searchable = `${f.firstName || ''} ${f.middleName || ''} ${f.lastName || ''} ${f.empId || ''} ${f.user?.email || ''} ${f.department || ''} ${f.designation || ''} ${f.areaOfSpecialization || ''} ${f.highestQualification || ''} ${qualDegrees}`.toLowerCase();
        return tokens.every((tok) => searchable.includes(tok));
      });
    }

    // Sorting
    list.sort((a, b) => {
      if (appliedFacultySortBy === 'name_asc') {
        const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim();
        const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim();
        return nameA.localeCompare(nameB);
      } else if (appliedFacultySortBy === 'name_desc') {
        const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim();
        const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim();
        return nameB.localeCompare(nameA);
      } else if (appliedFacultySortBy === 'dept_asc') {
        return (a.department || '').localeCompare(b.department || '');
      } else if (appliedFacultySortBy === 'pub_desc') {
        return (b._count?.publications || 0) - (a._count?.publications || 0);
      } else if (appliedFacultySortBy === 'grant_desc') {
        return (b._count?.projects || 0) - (a._count?.projects || 0);
      } else if (appliedFacultySortBy === 'pat_desc') {
        return (b._count?.patents || 0) - (a._count?.patents || 0);
      } else if (appliedFacultySortBy === 'desig_hier') {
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
  }, [facultyList, appliedFacultyDept, appliedFacultyDesignation, appliedFacultyTag, appliedFacultySearch, appliedFacultySortBy]);

  // --- Grouped Faculty Data ---
  const groupedFaculty = useMemo(() => {
    if (appliedFacultyGroupBy === 'none') {
      return [{ groupName: 'All Matching Faculty', items: filteredFaculty }];
    }

    const map = new Map<string, any[]>();
    filteredFaculty.forEach((f) => {
      let key = 'Other';
      if (appliedFacultyGroupBy === 'department') {
        key = f.department || 'Unassigned Department';
      } else if (appliedFacultyGroupBy === 'designation') {
        key = f.designation || 'Unassigned Designation';
      } else if (appliedFacultyGroupBy === 'qualification') {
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
  }, [filteredFaculty, appliedFacultyGroupBy]);

  // --- Filtered & Sorted Students Data ---
  const filteredStudents = useMemo(() => {
    let list = [...studentList];

    // Department filter
    if (selectedDept !== 'All Departments') {
      const deptKey = selectedDept.toLowerCase().trim();
      list = list.filter((s) => (s.department || '').toLowerCase().trim() === deptKey);
    }

    // Academic Level filter
    if (selectedAcademicLevel !== 'All Levels') {
      list = list.filter((s) => matchAcademicLevel(selectedAcademicLevel, s.program));
    }

    // Branch filter
    if (selectedBranch !== 'All Branches') {
      list = list.filter((s) => matchBranch(selectedBranch, s.department, s.program));
    }

    // Year filter
    if (studentYear !== 'All Years') {
      const yearKey = studentYear.toLowerCase().trim();
      list = list.filter((s) => (s.currentYear || '').toLowerCase().trim() === yearKey);
    }

    // Division filter
    if (selectedDivision !== 'All Divisions') {
      const divKey = formatDivisionBadge(selectedDivision).toLowerCase();
      list = list.filter((s) => formatDivisionBadge(s.division).toLowerCase() === divKey);
    }

    // Admission Type filter
    if (studentAdmissionType !== 'All Types') {
      const admKey = studentAdmissionType.toLowerCase().trim();
      list = list.filter((s) => (s.admissionType || '').toLowerCase().trim() === admKey);
    }

    // Status filter
    if (studentStatus !== 'All Statuses') {
      const statusKey = studentStatus.toLowerCase().trim();
      list = list.filter((s) => (s.status || '').toLowerCase().trim() === statusKey);
    }

    // Faculty Advisor filter
    if (selectedAdvisor !== 'All Advisors') {
      if (selectedAdvisor === 'Unassigned') {
        list = list.filter((s) => !s.facultyAdvisorId && !s.facultyAdvisor);
      } else {
        list = list.filter((s) => s.facultyAdvisorId === selectedAdvisor || s.facultyAdvisor?.id === selectedAdvisor);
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
  }, [studentList, selectedDept, selectedAcademicLevel, selectedBranch, studentYear, selectedDivision, studentAdmissionType, studentStatus, selectedAdvisor, searchTerm, studentSortBy]);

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
    if (activeTab === 'faculty' && facultySubTab !== 'overview' && activeExportData) {
      const csvContent = 'data:text/csv;charset=utf-8,' + [
        activeExportData.headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
        ...activeExportData.rows.map(row => row.map(val => `"${String(val ?? '').replace(/"/g, '""')}"`).join(','))
      ].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', activeExportData.filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }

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
      if (!hasGeneratedStudentReport || filteredStudents.length === 0) {
        alert("Please generate a student report first before exporting.");
        return;
      }
      const headers = ['PRN', 'Full Name', 'Department', 'Program / Branch', 'Academic Year', 'Current Year', 'Division', 'Email', 'Admission Type', 'Status', 'Faculty Advisor'];
      const rows = filteredStudents.map(s => [
        `"${s.prn || ''}"`,
        `"${s.firstName || ''} ${s.lastName || ''}"`,
        `"${s.department || ''}"`,
        `"${getBranchLabel(s.department, s.program)}"`,
        `"${s.admissionYear || selectedAcademicYear || ''}"`,
        `"${s.currentYear || ''}"`,
        `"${formatDivisionBadge(s.division)}"`,
        `"${s.user?.email || s.email || ''}"`,
        `"${s.admissionType || ''}"`,
        `"${s.status || ''}"`,
        `"${s.facultyAdvisor ? `${s.facultyAdvisor.firstName} ${s.facultyAdvisor.lastName}` : 'Unassigned'}"`
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Student_Report_${selectedDept.replace(/\s+/g, '_')}_${selectedAcademicYear}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  // --- Dynamic Excel Export (.xlsx) ---
  const handleExportExcel = () => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    let reportTitle = 'Report';

    if (activeTab === 'faculty' && facultySubTab !== 'overview' && activeExportData) {
      headers = activeExportData.headers;
      rows = activeExportData.rows;
      reportTitle = facultySubTab.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    } else if (activeTab === 'faculty') {
      headers = ['Emp ID', 'Full Name', 'Department', 'Designation', 'Email', 'Highest Qualification', 'Specialization', 'Publications', 'Projects', 'Patents', 'HOD'];
      rows = filteredFaculty.map(f => [
        f.empId || '',
        `${f.firstName || ''} ${f.lastName || ''}`.trim(),
        f.department || '',
        f.designation || '',
        f.user?.email || '',
        f.highestQualification || '',
        f.areaOfSpecialization || '',
        f._count?.publications || 0,
        f._count?.projects || 0,
        f._count?.patents || 0,
        f.isHOD ? 'Yes' : 'No'
      ]);
      reportTitle = 'Faculty Directory';
    } else {
      if (!hasGeneratedStudentReport || filteredStudents.length === 0) {
        alert("Please generate a student report first before exporting.");
        return;
      }
      headers = ['PRN', 'Full Name', 'Department', 'Program / Branch', 'Academic Year', 'Current Year', 'Division', 'Email', 'Admission Type', 'Status', 'Faculty Advisor'];
      rows = filteredStudents.map(s => [
        s.prn || '',
        `${s.firstName || ''} ${s.lastName || ''}`.trim(),
        s.department || '',
        getBranchLabel(s.department, s.program),
        s.admissionYear || selectedAcademicYear || '',
        s.currentYear || '',
        formatDivisionBadge(s.division),
        s.user?.email || s.email || '',
        s.admissionType || '',
        s.status || '',
        s.facultyAdvisor ? `${s.facultyAdvisor.firstName} ${s.facultyAdvisor.lastName}` : 'Unassigned'
      ]);
      reportTitle = 'Student Directory';
    }

    const cleanTitle = reportTitle.replace(/\s+Report$/i, '').trim();

    // Clean metadata banner rows
    const sheetData: any[][] = [
      ['COLLEGE OF ENGINEERING PUNE (COEP) TECHNOLOGICAL UNIVERSITY'],
      [`Report: ${cleanTitle}`],
      [`Department: ${selectedDept}`, `Academic Year: ${selectedAcademicYear}`, `Total Records: ${rows.length}`],
      [], // blank row
      headers,
      ...rows
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetData);

    const totalCols = Math.max(headers.length, 3);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } }
    ];

    if (ws['A1']) {
      ws['A1'].s = {
        font: { sz: 16, bold: true, color: { rgb: "1A237E" } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }
    if (ws['A2']) {
      ws['A2'].s = {
        font: { sz: 13, bold: true, color: { rgb: "283593" } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }
    ws['!rows'] = [{ hpt: 28 }, { hpt: 20 }];

    const colWidths = headers.map((h, i) => {
      let maxLen = h.length;
      rows.forEach(r => {
        if (r[i] && String(r[i]).length > maxLen) maxLen = String(r[i]).length;
      });
      return { wch: Math.min(Math.max(maxLen + 3, 14), 45) };
    });
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, reportTitle.slice(0, 31));
    const filename = `${reportTitle.replace(/\s+/g, '_')}_${selectedDept.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, filename);
  };

  // --- Dynamic Print Report ---
  const handlePrint = () => {
    if (activeTab === 'student' && (!hasGeneratedStudentReport || filteredStudents.length === 0)) {
      alert("Please generate a student report first before printing.");
      return;
    }
    window.print();
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 3, mb: 6 }}>
      {/* =========================================================================
          PRINT-ONLY OFFICIAL LETTERHEAD & BANNER (Visible ONLY during print/PDF)
         ========================================================================= */}
      <Box
        className="print-only-header"
        sx={{
          display: 'none',
          '@media print': {
            display: 'block !important',
            mb: 3,
            pb: 2,
            borderBottom: '2px solid #1a237e'
          }
        }}
      >
        <Typography variant="h5" align="center" sx={{ fontWeight: 800, color: '#1a237e' }}>
          COEP TECHNOLOGICAL UNIVERSITY
        </Typography>
        <Typography variant="subtitle2" align="center" color="text.secondary">
          (A Unitary Public University of Government of Maharashtra) • Pune – 411005
        </Typography>
        <Typography variant="h6" align="center" sx={{ fontWeight: 700, mt: 1.5, color: '#283593', letterSpacing: '0.5px' }}>
          {activeTab === 'faculty'
            ? (facultySubTab === 'overview'
                ? 'FACULTY OVERVIEW DIRECTORY'
                : `${facultySubTab.toUpperCase().replace(/_/g, ' ')} REPORT`)
            : 'STUDENT DIRECTORY REPORT'}
        </Typography>
        <Box sx={{ mt: 2, p: 1.5, bgcolor: '#f5f7fa', border: '1px solid #dcdfe6', borderRadius: 1 }}>
          <Grid container spacing={1}>
            <Grid size={{ xs: 6 }}>
              <Typography variant="body2"><strong>Department Filter:</strong> {selectedDept}</Typography>
              <Typography variant="body2"><strong>Academic Year:</strong> {selectedAcademicYear}</Typography>
            </Grid>
            <Grid size={{ xs: 6 }}>
              <Typography variant="body2"><strong>Filter Status:</strong> {activeTab === 'faculty' ? facultyDesignation : studentStatus}</Typography>
              <Typography variant="body2"><strong>Total Records:</strong> {activeTab === 'faculty' ? filteredFaculty.length : filteredStudents.length}</Typography>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* ============================================================ */}
      {/* 1. TOP HEADER & NAVIGATION */}
      {/* ============================================================ */}
      <Paper
        elevation={0}
        className="no-print"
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
              startIcon={<FileDownloadIcon />}
              onClick={handleExportExcel}
              sx={{
                bgcolor: '#16a34a',
                color: 'white',
                fontWeight: 600,
                textTransform: 'none',
                '&:hover': { bgcolor: '#15803d' }
              }}
            >
              Export Excel (.xlsx)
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
                    label={hasGeneratedStudentReport ? studentList.length : 0}
                    size="small"
                    sx={{ bgcolor: 'rgba(255, 255, 255, 0.25)', color: 'white', fontWeight: 'bold', height: 22 }}
                  />
                </Box>
              }
            />
          </Tabs>
        </Box>
      </Paper>

      {/* Print Stylesheet */}
      <style>{`
        @media print {
          @page {
            size: landscape;
            margin: 8mm 10mm;
          }
          .no-print,
          .summary-metric-cards,
          .metric-summary-cards,
          header,
          nav,
          aside,
          .MuiDrawer-root,
          .MuiAppBar-root,
          .MuiTabs-root,
          button,
          .MuiButton-root,
          .search-filter-panel,
          .filter-controls {
            display: none !important;
          }
          body, html, main, [role="main"], .MuiContainer-root, .MuiBox-root {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            box-shadow: none !important;
          }
          .MuiPaper-root {
            box-shadow: none !important;
            border: none !important;
          }
          .MuiTableContainer-root {
            width: 100% !important;
            max-width: 100% !important;
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
          }
          table, .MuiTable-root {
            font-size: 10px !important;
            width: 100% !important;
            max-width: 100% !important;
            table-layout: auto !important;
          }
          th, td, .MuiTableCell-root {
            padding: 4px 6px !important;
            font-size: 10px !important;
            line-height: 1.3 !important;
            word-break: break-word !important;
            white-space: normal !important;
          }
          th, .MuiTableCell-head {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
            font-weight: 700 !important;
          }
        }
      `}</style>

      {/* ============================================================ */}
      {/* 1B. SUB-SECTION NAVIGATION (FACULTY REPORTS) */}
      {/* ============================================================ */}
      {activeTab === 'faculty' && (
        <Paper
          elevation={0}
          className="no-print"
          sx={{
            p: 0.5,
            mb: 3,
            borderRadius: 2.5,
            border: '1px solid #e2e8f0',
            bgcolor: '#ffffff',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
          }}
        >
          <Tabs
            value={facultySubTab}
            onChange={(_e, val) => setFacultySubTab(val)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 44,
              '& .MuiTabs-indicator': {
                bgcolor: '#1a237e',
                height: 3,
                borderRadius: '3px 3px 0 0'
              },
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.85rem',
                minHeight: 44,
                py: 0.5,
                px: 1.8,
                color: '#64748b',
                '&.Mui-selected': {
                  color: '#1a237e',
                  fontWeight: 700
                }
              }
            }}
          >
            <Tab value="overview" label="Directory Overview" icon={<PeopleIcon sx={{ fontSize: 18 }} />} iconPosition="start" />
            <Tab value="faculty_info" label="1. Faculty Info" />
            <Tab value="publications" label="2. Publications" />
            <Tab value="patents" label="3. Patents" />
            <Tab value="projects" label="4. Research Projects" />
            <Tab value="consultancy" label="5. Consultancy" />
            <Tab value="events" label="6. Training & FDP" />
            <Tab value="experience" label="7. Experience" />
            <Tab value="memberships" label="8. Memberships" />
            <Tab value="awards" label="9. Awards" />
            <Tab value="industry" label="10. Industry Collaboration" />
            <Tab value="mou" label="11. MoU" />
            <Tab
              value="custom"
              label="🛠️ Custom Report Builder"
              sx={{
                color: '#b45309 !important',
                fontWeight: '700 !important',
                bgcolor: facultySubTab === 'custom' ? '#fef3c7' : 'transparent',
                borderRadius: 1.5
              }}
            />
          </Tabs>
        </Paper>
      )}

      {/* Render Custom Report Builder when selected */}
      {activeTab === 'faculty' && facultySubTab === 'custom' && (
        <CustomReportBuilder
          facultyList={facultyList}
          availableDepartments={availableDepartments}
          viewableAcademicYears={getViewableAcademicYears()}
          onExportDataReady={setActiveExportData}
        />
      )}

      {/* Render Dedicated Section Reports when selected */}
      {activeTab === 'faculty' && facultySubTab !== 'overview' && facultySubTab !== 'custom' && (
        <FacultySectionReports
          reportType={facultySubTab as SectionReportType}
          facultyList={facultyList}
          loadingFaculty={loadingFaculty}
          onFetchFacultyData={fetchFaculty}
          availableDepartments={availableDepartments}
          viewableAcademicYears={getViewableAcademicYears()}
          onExportDataReady={setActiveExportData}
        />
      )}

      {/* ============================================================ */}
      {/* 2. DYNAMIC SEARCH & FILTER CONTROLS (OVERVIEW & STUDENT) */}
      {/* ============================================================ */}
      {(activeTab === 'student' || (activeTab === 'faculty' && facultySubTab === 'overview')) && (
      <>
      <Paper
        elevation={0}
        className="no-print"
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 2.5,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff'
        }}
      >
        {activeTab === 'faculty' ? (
          /* --- Faculty Filter Bar --- */
          <Grid container spacing={2} alignItems="center">
            {/* Universal Search Bar */}
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by faculty name, designation, department, email, research, Ph.D..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGenerateFacultyOverview();
                }}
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
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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

            {/* Designation */}
            <Grid size={{ xs: 12, sm: 6, md: 1.8 }}>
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

            {/* Sorting Dropdown */}
            <Grid size={{ xs: 12, sm: 6, md: 1.7 }}>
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
            </Grid>

            {/* Grouping / Segregation Dropdown */}
            <Grid size={{ xs: 12, sm: 6, md: 1.7 }}>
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
            </Grid>

            {/* Prominent Generate Report Button */}
            <Grid size={{ xs: 12, sm: 6, md: 1.8 }}>
              <Button
                variant="contained"
                fullWidth
                onClick={handleGenerateFacultyOverview}
                startIcon={<PlayArrowIcon />}
                sx={{
                  height: 40,
                  bgcolor: '#1a237e',
                  color: 'white',
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  boxShadow: '0 4px 12px rgba(26, 35, 126, 0.25)',
                  '&:hover': { bgcolor: '#0d47a1' }
                }}
              >
                Generate Report
              </Button>
            </Grid>
          </Grid>
        ) : (
          /* --- Student Dynamic Filter Bar (Fully Aligned with Student Directory) --- */
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Row 1: Search Bar, Academic Year, Department, Academic Level, Branch */}
            <Grid container spacing={2} alignItems="center">
              {/* 1. Search Bar */}
              <Grid size={{ xs: 12, md: 3.5 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by Name, PRN / MIS, Email, or Contact..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGenerateStudentReport();
                  }}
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

              {/* 2. Academic Year */}
              <Grid size={{ xs: 6, sm: 3, md: 1.75 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Academic Year"
                  value={selectedAcademicYear}
                  onChange={(e) => setSelectedAcademicYear(e.target.value)}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {getViewableAcademicYears().map((y) => (
                    <MenuItem key={y} value={y}>{formatAcademicYearRelative(y)}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* 3. Department */}
              <Grid size={{ xs: 12, sm: 6, md: 2.25 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Department"
                  value={selectedDept}
                  onChange={(e) => {
                    setSelectedDept(e.target.value);
                    setSelectedAcademicLevel('All Levels');
                    setSelectedBranch('All Branches');
                    setStudentYear('All Years');
                    setSelectedDivision('All Divisions');
                  }}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {availableDepartments.map((dept) => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* 4. Academic Level */}
              <Grid size={{ xs: 6, sm: 3, md: 2.25 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Academic Level"
                  value={selectedAcademicLevel}
                  onChange={(e) => {
                    setSelectedAcademicLevel(e.target.value);
                    setSelectedBranch('All Branches');
                    setStudentYear('All Years');
                    setSelectedDivision('All Divisions');
                  }}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {availableAcademicLevels.map((lvl) => (
                    <MenuItem key={lvl} value={lvl}>{lvl}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* 5. Branch */}
              <Grid size={{ xs: 12, sm: 6, md: 2.25 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Branch"
                  value={selectedBranch}
                  onChange={(e) => {
                    setSelectedBranch(e.target.value);
                    setStudentYear('All Years');
                    setSelectedDivision('All Divisions');
                  }}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {branchOptions.map((branch) => (
                    <MenuItem key={branch} value={branch}>{branch}</MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>

            {/* Row 2: Year Level, Division, Admission Type, Status, Faculty Advisor, Sort By, Segregate, and Generate Report Button */}
            <Grid container spacing={2} alignItems="center">
              {/* 6. Year Level */}
              <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Year Level"
                  value={studentYear}
                  onChange={(e) => setStudentYear(e.target.value)}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {availableYearLevels.map((yr) => (
                    <MenuItem key={yr} value={yr}>{yr}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* 7. Division */}
              <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Division"
                  value={selectedDivision}
                  onChange={(e) => setSelectedDivision(e.target.value)}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {divisionOptions.map((div) => (
                    <MenuItem key={div} value={div}>{div}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* 8. Admission Type */}
              <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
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

              {/* 9. Status */}
              <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Status"
                  value={studentStatus}
                  onChange={(e) => setStudentStatus(e.target.value)}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  {STUDENT_STATUS_OPTIONS.map((status) => (
                    <MenuItem key={status} value={status}>{status}</MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* 10. Faculty Advisor */}
              <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Faculty Advisor"
                  value={selectedAdvisor}
                  onChange={(e) => setSelectedAdvisor(e.target.value)}
                  sx={{ bgcolor: '#f8fafc' }}
                >
                  <MenuItem value="All Advisors">All Advisors</MenuItem>
                  <MenuItem value="Unassigned">Unassigned (No Advisor)</MenuItem>
                  {allAdvisorsList.map((a: any) => (
                    <MenuItem key={a.id} value={a.id}>
                      {a.firstName} {a.lastName} ({a.department?.split(' ')[0] || ''})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* 11. Sort By */}
              <Grid size={{ xs: 6, sm: 3, md: 1.25 }}>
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
              </Grid>

              {/* 12. Segregate Dropdown */}
              <Grid size={{ xs: 6, sm: 3, md: 1.25 }}>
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
              </Grid>

              {/* 13. Prominent Generate Report Button */}
              <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleGenerateStudentReport}
                  disabled={loadingStudents}
                  startIcon={loadingStudents ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon />}
                  sx={{
                    height: 40,
                    bgcolor: '#1a237e',
                    color: 'white',
                    fontWeight: 700,
                    textTransform: 'none',
                    borderRadius: 1.5,
                    boxShadow: '0 4px 12px rgba(26, 35, 126, 0.25)',
                    '&:hover': { bgcolor: '#0d47a1' }
                  }}
                >
                  {loadingStudents ? 'Generating...' : 'Generate Report'}
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Mode Toggle & Optional Faculty Quick Filters */}
        {activeTab === 'faculty' ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, flexWrap: 'wrap' }}>
            <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mr: 0.5 }}>
              QUICK FILTERS:
            </Typography>
            {FACULTY_QUICK_TAGS.map((tag) => {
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
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1.5, mt: 1.5, pt: 1.5, borderTop: '1px solid #f1f5f9' }}>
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
        )}
      </Paper>

      {/* ============================================================ */}
      {/* 3. DYNAMIC METRICS SUMMARY BANNER (Screen Only - Hidden in Print View) */}
      {/* ============================================================ */}
      <Grid
        container
        spacing={2}
        className="no-print summary-metric-cards"
        sx={{
          mb: 3,
          '@media print': {
            display: 'none !important'
          }
        }}
      >
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8faff' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
              Matching Records
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="primary.main" sx={{ mt: 0.5 }}>
              {activeTab === 'faculty' ? (hasGeneratedFacultyOverview ? filteredFaculty.length : 0) : (hasGeneratedStudentReport ? filteredStudents.length : 0)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {activeTab === 'faculty'
                ? (hasGeneratedFacultyOverview ? `out of ${facultyList.length} faculty` : "Click 'Generate Report' to view")
                : (hasGeneratedStudentReport ? `out of ${studentList.length} students` : "Click 'Generate Report' to view")}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#fbf8ff' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
              Segregated Groups
            </Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ color: '#6a1b9a', mt: 0.5 }}>
              {activeTab === 'faculty' ? (hasGeneratedFacultyOverview ? groupedFaculty.length : 0) : (hasGeneratedStudentReport ? groupedStudents.length : 0)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {hasGeneratedStudentReport || (activeTab === 'faculty' && hasGeneratedFacultyOverview) ? "Categories according to chosen segregation" : "Pending report generation"}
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
                ? (hasGeneratedFacultyOverview ? filteredFaculty.filter(f => (f.highestQualification || '').toLowerCase().includes('ph') || (f.qualifications || []).some((q: any) => (q.degree || '').toLowerCase().includes('ph'))).length : 0)
                : (hasGeneratedStudentReport ? filteredStudents.filter(s => s.admissionType === 'Regular').length : 0)
              }
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {activeTab === 'faculty'
                ? (hasGeneratedFacultyOverview ? "Doctoral degree credentials" : "Pending report generation")
                : (hasGeneratedStudentReport ? "Standard 4-year intake" : "Pending report generation")}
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
                ? (hasGeneratedFacultyOverview ? filteredFaculty.reduce((acc, f) => acc + (f._count?.publications || 0), 0) : 0)
                : (hasGeneratedStudentReport ? filteredStudents.filter(s => s.admissionType === 'Lateral Entry').length : 0)
              }
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {activeTab === 'faculty'
                ? (hasGeneratedFacultyOverview ? "Indexed research papers" : "Pending report generation")
                : (hasGeneratedStudentReport ? "Direct second year intake" : "Pending report generation")}
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      </>
      )}

      {/* ============================================================ */}
      {/* 4. MAIN CONTENT AREA (FACULTY TAB - OVERVIEW) */}
      {/* ============================================================ */}
      {activeTab === 'faculty' && facultySubTab === 'overview' && (
        !hasGeneratedFacultyOverview ? (
          <Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
            <Box sx={{ maxWidth: 480, mx: 'auto' }}>
              <PeopleIcon sx={{ fontSize: 52, color: '#1a237e', opacity: 0.65, mb: 1.5 }} />
              <Typography variant="h6" fontWeight="bold" color="#0f172a" gutterBottom>
                Faculty Directory Overview Ready
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.6 }}>
                Configure filters above and click <strong>'Generate Report'</strong> to view faculty records.
              </Typography>
              <Button
                variant="contained"
                onClick={handleGenerateFacultyOverview}
                disabled={loadingFaculty}
                startIcon={loadingFaculty ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon />}
                sx={{
                  height: 40,
                  bgcolor: '#1a237e',
                  color: 'white',
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  px: 3,
                  boxShadow: '0 4px 12px rgba(26, 35, 126, 0.25)',
                  '&:hover': { bgcolor: '#0d47a1' }
                }}
              >
                {loadingFaculty ? 'Generating...' : 'Generate Report'}
              </Button>
            </Box>
          </Paper>
        ) : loadingFaculty ? (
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
        ) : (
          <>
            {/* --- SEGREGATED CARDS VIEW (FACULTY - SCREEN ONLY) --- */}
            {viewMode === 'cards' && (
              <Box className="no-print" sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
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
            )}

            {/* --- STRUCTURED TABLE VIEW (FACULTY - SCREEN & PRINT) --- */}
            <TableContainer
              component={Paper}
              className="faculty-data-table"
              sx={{
                borderRadius: 2,
                border: '1px solid #e2e8f0',
                display: viewMode === 'table' ? 'block' : 'none',
                '@media print': {
                  display: 'block !important',
                  mt: 0
                }
              }}
            >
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
                  <TableCell sx={{ fontWeight: 'bold' }} align="center" className="no-print">Download Reports</TableCell>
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
                    <TableCell align="center" className="no-print">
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
          </>
        )
      )}

      {/* ============================================================ */}
      {/* 5. MAIN CONTENT AREA (STUDENT TAB) */}
      {/* ============================================================ */}
      {activeTab === 'student' && (
        !hasGeneratedStudentReport && !loadingStudents ? (
          /* --- INITIAL PROMPT STATE (ON-DEMAND GENERATION) --- */
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, sm: 6 },
              textAlign: 'center',
              borderRadius: 3,
              border: '2px dashed #cbd5e1',
              bgcolor: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 320
            }}
          >
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                bgcolor: '#e0e7ff',
                color: '#1a237e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2.5,
                boxShadow: '0 4px 14px rgba(26, 35, 126, 0.12)'
              }}
            >
              <SchoolIcon sx={{ fontSize: 38 }} />
            </Box>
            <Typography variant="h5" fontWeight="bold" color="#1e293b" gutterBottom>
              Dynamic Student Report Generation
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 540, mb: 3 }}>
              Select filters and click <strong>'Generate Report'</strong> to view student data.
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayArrowIcon />}
              onClick={handleGenerateStudentReport}
              disabled={loadingStudents}
              sx={{
                bgcolor: '#1a237e',
                color: 'white',
                fontWeight: 700,
                px: 4,
                py: 1.2,
                borderRadius: 2,
                textTransform: 'none',
                boxShadow: '0 6px 16px rgba(26, 35, 126, 0.25)',
                '&:hover': { bgcolor: '#0d47a1' }
              }}
            >
              Generate Report
            </Button>
          </Paper>
        ) : loadingStudents ? (
          /* --- LOADING STATE --- */
          <Box sx={{ p: 8, textAlign: 'center' }}>
            <CircularProgress size={44} />
            <Typography sx={{ mt: 2.5 }} variant="h6" color="text.secondary">
              Generating student report...
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Querying matching student records across departments and academic tiers
            </Typography>
          </Box>
        ) : filteredStudents.length === 0 ? (
          /* --- EMPTY RESULT STATE --- */
          <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
            <Typography variant="h6" color="text.secondary" fontWeight={600}>
              No student records match your generated report filters.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
              Try adjusting your search criteria, department, academic year, or division.
            </Typography>
            <Button variant="outlined" startIcon={<RestartAltIcon />} onClick={handleResetFilters}>
              Reset Filters
            </Button>
          </Paper>
        ) : (
          <>
            {/* --- SEGREGATED CARDS VIEW (STUDENT - SCREEN ONLY) --- */}
            {viewMode === 'cards' && (
              <Box className="no-print" sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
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
                                label={`${stud.currentYear || 'FY'} (${formatDivisionBadge(stud.division)})`}
                                size="small"
                                sx={{ fontSize: '0.7rem', height: 20, bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 600 }}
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
                            <Box sx={{ display: 'flex', gap: 1, mt: 0.5, alignItems: 'center' }}>
                              <Button
                                size="small"
                                variant="contained"
                                startIcon={<VisibilityIcon sx={{ fontSize: 15 }} />}
                                onClick={() => setSelectedDetailStudentId(stud.id)}
                                sx={{
                                  textTransform: 'none',
                                  fontWeight: 700,
                                  fontSize: '0.75rem',
                                  flex: 1,
                                  bgcolor: '#088395',
                                  color: '#ffffff',
                                  borderRadius: 1,
                                  '&:hover': { bgcolor: '#0a4d68' }
                                }}
                              >
                                View Details
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="primary"
                                startIcon={<AssessmentIcon sx={{ fontSize: 15 }} />}
                                onClick={() => setAcademicsStudent(stud)}
                                sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', flex: 1, borderRadius: 1 }}
                              >
                                Academics
                              </Button>
                              <Tooltip title="Generate & Print Official ID Card">
                                <IconButton
                                  size="small"
                                  onClick={() => setSelectedIdCardStudent(stud)}
                                  sx={{
                                    color: '#14295e',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: 1,
                                    p: 0.5
                                  }}
                                >
                                  <BadgeIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                ))}
              </Box>
            )}

            {/* --- STRUCTURED TABLE VIEW (STUDENT - SCREEN & PRINT) --- */}
            <TableContainer
              component={Paper}
              className="student-data-table"
              sx={{
                borderRadius: 2,
                border: '1px solid #e2e8f0',
                display: viewMode === 'table' ? 'block' : 'none',
                '@media print': {
                  display: 'block !important',
                  mt: 0
                }
              }}
            >
              <Table size="small">
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>PRN / Roll</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Student Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Department / Program</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Year</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Division</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Email Address</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Admission Type</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Faculty Advisor</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="center" className="no-print">Actions</TableCell>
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
                        <Chip label={stud.currentYear || '—'} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={formatDivisionBadge(stud.division)}
                          size="small"
                          sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>{stud.user?.email || stud.email || '—'}</TableCell>
                      <TableCell>
                        <Chip label={stud.admissionType || 'Regular'} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={stud.status || 'Active'}
                          size="small"
                          color={(stud.status || 'Active').toLowerCase() === 'active' ? 'success' : 'default'}
                          sx={{ height: 22, fontSize: '0.72rem' }}
                        />
                      </TableCell>
                      <TableCell>
                        {stud.facultyAdvisor
                          ? `${stud.facultyAdvisor.firstName} ${stud.facultyAdvisor.lastName}`
                          : 'Unassigned'}
                      </TableCell>
                      <TableCell align="center" className="no-print">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}>
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<VisibilityIcon sx={{ fontSize: 15 }} />}
                            onClick={() => setSelectedDetailStudentId(stud.id)}
                            sx={{
                              textTransform: 'none',
                              fontSize: '0.72rem',
                              py: 0.35,
                              px: 1.2,
                              fontWeight: 700,
                              bgcolor: '#088395',
                              color: '#ffffff',
                              borderRadius: 1,
                              '&:hover': { bgcolor: '#0a4d68' }
                            }}
                          >
                            View Details
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => setAcademicsStudent(stud)}
                            sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0.35, px: 1, fontWeight: 600, borderRadius: 1 }}
                          >
                            Academics
                          </Button>
                          <Tooltip title="Generate & Print Official ID Card">
                            <IconButton
                              size="small"
                              onClick={() => setSelectedIdCardStudent(stud)}
                              sx={{
                                color: '#14295e',
                                bgcolor: '#f1f5f9',
                                '&:hover': { bgcolor: '#e2e8f0' },
                                p: 0.5
                              }}
                            >
                              <BadgeIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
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

      {/* Student Full Profile Detail Drawer */}
      <StudentDetailDrawer
        open={Boolean(selectedDetailStudentId)}
        studentId={selectedDetailStudentId}
        onClose={() => setSelectedDetailStudentId(null)}
      />

      {/* Student ID Card Modal */}
      {selectedIdCardStudent && (
        <IDCardModal
          open={Boolean(selectedIdCardStudent)}
          onClose={() => setSelectedIdCardStudent(null)}
          person={selectedIdCardStudent}
          role="student"
        />
      )}
    </Container>
  );
};

export default ReportGeneration;
