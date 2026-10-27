// client/src/pages/faculty/DepartmentLaboratories.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box, Container, Typography, Card, CardContent, Chip, Tooltip,
  TextField, MenuItem, Tabs, Tab, Button, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Dialog, DialogTitle,
  DialogContent, DialogActions, FormControl, InputLabel, Select,
  CircularProgress, Alert, Snackbar, InputAdornment, Divider, Stack,
  IconButton, Checkbox, Autocomplete
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Science as ScienceIcon,
  Dashboard as DashboardIcon,
  Build as EquipmentIcon,
  Engineering as MaintenanceIcon,
  Assessment as ReportsIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Print as PrintIcon,
  FileDownload as ExcelIcon,
  CloudUpload as UploadIcon,
  AttachFile as AttachFileIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  LocationOn as LocationIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  AccountTree as SubBranchIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import * as XLSX from 'xlsx';
import type { RootState } from '../../store/store';
import { useAcademicYears, getRelativeYearMeta } from '../../utils/academicYear';

export const DEPARTMENTS = [
  "Mechanical Engineering",
  "Computer Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Electronics and Telecommunication",
  "Instrumentation and Control",
  "Information Technology",
  "Metallurgy and Materials Science",
  "Production Engineering and Industrial Management",
  "Planning Engineering",
  "Physics",
  "Chemistry",
  "Mathematics"
];

const CATEGORIES = [
  "Measuring Instruments",
  "Testing Machines",
  "Manufacturing Equipment",
  "CAD/CAM Systems",
  "Thermal Equipment",
  "Material Testing",
  "Electrical & Electronics",
  "Computing Systems",
  "Other"
];

const MAINTENANCE_TYPES = [
  "Routine Maintenance",
  "Repair",
  "Calibration",
  "Upgrade",
  "Emergency Repair"
];

const LAB_LEVELS = [
  "UG",
  "PG",
  "UG & PG"
];

interface ProgramSubBranch {
  id: string;
  department: string;
  level: string;
  code: string;
  name: string;
  specialization?: string | null;
  degree?: string;
  intakeCapacity?: number;
}

interface Laboratory {
  id: string;
  code?: string | null;
  name: string;
  department: string;
  academicYear?: string | null;
  level?: string | null;
  subBranches?: string[];
  location?: string | null;
  incharge?: string | null;
  inchargeFacultyId?: string | null;
  assistant?: string | null;
  assistantFacultyId?: string | null;
  floorArea?: number | null;
  capacity?: number | null;
  description?: string | null;
  link?: string | null;
  equipmentCount?: number;
  investment?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface EquipmentItem {
  id: string;
  equipmentCode?: string | null;
  deadstockNo?: string | null;
  name: string;
  labId: string;
  category?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  purchaseDate?: string | null;
  purchaseOrder?: string | null;
  cost?: number | null;
  supplier?: string | null;
  status: string; // working | maintenance | faulty
  location?: string | null;
  description?: string | null;
  remarks?: string | null;
  attachments?: string | null; // JSON string
  lab?: {
    id: string;
    name: string;
    code?: string | null;
    department?: string;
    academicYear?: string | null;
    level?: string | null;
    subBranches?: string[];
  };
  maintenanceRecords?: {
    date: string;
    nextDate?: string | null;
    type: string;
  }[];
}

interface MaintenanceRecord {
  id: string;
  equipmentId: string;
  type: string;
  date: string;
  performedBy?: string | null;
  nextDate?: string | null;
  cost: number;
  notes?: string | null;
  equipment?: {
    id: string;
    name: string;
    equipmentCode?: string | null;
    deadstockNo?: string | null;
    lab?: {
      id: string;
      name: string;
      code?: string | null;
      department?: string;
      level?: string | null;
      subBranches?: string[];
    };
  };
}

interface FacultyOption {
  id: string;
  empId?: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  designation: string;
  department: string;
  fullName: string;
  displayText: string;
}

const DepartmentLaboratories: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const isElevated = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

  // Central Academic Years integration (Requirement 2)
  const { academicYears, activeYear } = useAcademicYears();

  // Navigation tab: 'dashboard' | 'equipment' | 'labs' | 'maintenance' | 'reports'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'equipment' | 'labs' | 'maintenance' | 'reports'>('dashboard');

  // Global filters (Requirement 2: "All Departments" Global View Support)
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>(isElevated ? 'ALL' : 'Mechanical Engineering');

  // Primary Data State
  const [labs, setLabs] = useState<Laboratory[]>([]);
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>([]);
  const [maintenanceList, setMaintenanceList] = useState<MaintenanceRecord[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>(null);

  // Loading & Feedback
  const [loading, setLoading] = useState<boolean>(true);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // Filter States inside Sub-tabs
  const [equipmentSearch, setEquipmentSearch] = useState('');
  const [filterLabId, setFilterLabId] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  // Dialog States - Laboratory
  const [labDialogOpen, setLabDialogOpen] = useState(false);
  const [editingLabId, setEditingLabId] = useState<string | null>(null);
  const [labFormData, setLabFormData] = useState<{
    name: string;
    code: string;
    department: string;
    academicYear: string;
    level: string;
    subBranches: string[];
    location: string;
    incharge: string;
    inchargeFacultyId: string;
    assistant: string;
    assistantFacultyId: string;
    floorArea: string | number;
    capacity: string | number;
    description: string;
  }>({
    name: '',
    code: '',
    department: 'Mechanical Engineering',
    academicYear: '',
    level: 'UG & PG',
    subBranches: [],
    location: '',
    incharge: '',
    inchargeFacultyId: '',
    assistant: '',
    assistantFacultyId: '',
    floorArea: '',
    capacity: '',
    description: '',
  });

  // Dynamic Sub-Branches State (Requirement 1)
  const [deptSubBranches, setDeptSubBranches] = useState<ProgramSubBranch[]>([]);
  const [fetchingSubBranches, setFetchingSubBranches] = useState(false);
  const [subBranchSearch, setSubBranchSearch] = useState('');

  // Dynamic Faculty Dropdowns State (Requirements 4 & 5)
  const [deptFacultyList, setDeptFacultyList] = useState<FacultyOption[]>([]);
  const [fetchingDeptFaculty, setFetchingDeptFaculty] = useState(false);
  const [assistantList, setAssistantList] = useState<FacultyOption[]>([]);

  // Equipment Form Dialog
  const [eqDialogOpen, setEqDialogOpen] = useState(false);
  const [editingEqId, setEditingEqId] = useState<string | null>(null);
  const [eqFormData, setEqFormData] = useState<{
    name: string;
    id: string;
    deadstockNo: string;
    labId: string;
    category: string;
    manufacturer: string;
    model: string;
    purchaseDate: string;
    purchaseOrder: string;
    cost: string | number;
    supplier: string;
    status: string;
    location: string;
    description: string;
    attachments: {
      poFile?: string;
      image?: string;
      invoice?: string;
      manual?: string;
    };
  }>({
    name: '',
    id: '',
    deadstockNo: '',
    labId: '',
    category: 'Measuring Instruments',
    manufacturer: '',
    model: '',
    purchaseDate: '',
    purchaseOrder: '',
    cost: '',
    supplier: '',
    status: 'working',
    location: '',
    description: '',
    attachments: {},
  });

  // Equipment Details View Modal
  const [viewEquipment, setViewEquipment] = useState<EquipmentItem | null>(null);

  // Maintenance Form Dialog
  const [maintDialogOpen, setMaintDialogOpen] = useState(false);
  const [maintFormData, setMaintFormData] = useState({
    equipmentId: '',
    type: 'Routine Maintenance',
    date: new Date().toISOString().split('T')[0],
    performedBy: '',
    nextDate: '',
    cost: '',
    notes: '',
  });

  // Maintenance Details Modal
  const [viewMaintenance, setViewMaintenance] = useState<MaintenanceRecord | null>(null);

  // Reports Tab State (Requirement 3: Department and Branch Filters in Reports)
  const [reportType, setReportType] = useState<string>('laboverview');
  const [reportDepartment, setReportDepartment] = useState<string>('ALL');
  const [reportSubBranch, setReportSubBranch] = useState<string>('ALL');
  const [reportLabFilter, setReportLabFilter] = useState<string>('');
  const [reportYearFilter, setReportYearFilter] = useState<string>('');
  const [reportSubBranchOptions, setReportSubBranchOptions] = useState<ProgramSubBranch[]>([]);

  // File Upload Status
  const [uploadingFileType, setUploadingFileType] = useState<string | null>(null);

  // Initialize Department & Academic Year defaults
  useEffect(() => {
    if (activeYear && !selectedAcademicYear) {
      setSelectedAcademicYear(activeYear);
    }
  }, [activeYear, selectedAcademicYear]);

  useEffect(() => {
    if (!isElevated) {
      const userDept = (user as any)?.department || 'Mechanical Engineering';
      setSelectedDepartment(userDept);
    }
  }, [user, isElevated]);

  // Load Assistant Faculty Directory list once
  useEffect(() => {
    const fetchAssistants = async () => {
      try {
        const res = await axios.get('/api/laboratories/faculty-assistants', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAssistantList(res.data);
      } catch (err) {
        console.error('Error fetching assistants:', err);
      }
    };
    if (token) fetchAssistants();
  }, [token]);

  // Dynamic fetch of Faculty Members when Department changes in Lab Form
  const fetchFacultyForDepartment = useCallback(async (dept: string) => {
    if (!dept) return;
    setFetchingDeptFaculty(true);
    try {
      const res = await axios.get('/api/laboratories/faculty-by-department', {
        headers: { Authorization: `Bearer ${token}` },
        params: { department: dept },
      });
      setDeptFacultyList(res.data);
    } catch (err) {
      console.error('Error fetching faculty for department:', err);
      setDeptFacultyList([]);
    } finally {
      setFetchingDeptFaculty(false);
    }
  }, [token]);

  // Dynamic fetch of Sub-Branches for Department (Requirement 1)
  const fetchSubBranchesForDepartment = useCallback(async (dept: string, autoSelectPrimary: boolean = false) => {
    if (!dept) return;
    setFetchingSubBranches(true);
    try {
      const res = await axios.get('/api/laboratories/sub-branches', {
        headers: { Authorization: `Bearer ${token}` },
        params: { department: dept },
      });
      const programs: ProgramSubBranch[] = res.data;
      setDeptSubBranches(programs);

      // Auto-include primary sub-branch if requested (Requirement 1: primary core UG branch checked by default)
      if (autoSelectPrimary && programs.length > 0) {
        const primary = programs.find((p) => p.level === 'UG') || programs[0];
        setLabFormData((prev) => ({
          ...prev,
          subBranches: primary ? [primary.code] : [],
        }));
      }
    } catch (err) {
      console.error('Error fetching sub-branches for department:', err);
      setDeptSubBranches([]);
    } finally {
      setFetchingSubBranches(false);
    }
  }, [token]);

  // Dynamic fetch of Sub-Branches for Reports section (Requirement 3)
  useEffect(() => {
    const fetchReportBranches = async () => {
      try {
        const params: any = {};
        if (reportDepartment && reportDepartment !== 'ALL') {
          params.department = reportDepartment;
        }
        const res = await axios.get('/api/laboratories/sub-branches', {
          headers: { Authorization: `Bearer ${token}` },
          params,
        });
        setReportSubBranchOptions(res.data);
      } catch (err) {
        console.error('Error fetching report sub-branches:', err);
        setReportSubBranchOptions([]);
      }
    };
    if (token) fetchReportBranches();
  }, [token, reportDepartment]);

  // Load all laboratory, equipment, maintenance, and dashboard data
  // Requirement 2: When selectedDepartment is "ALL", fetch without restriction
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const params: any = {};
      if (selectedDepartment && selectedDepartment !== 'ALL' && selectedDepartment !== 'All Departments') {
        params.department = selectedDepartment;
      }
      if (selectedAcademicYear && selectedAcademicYear !== 'ALL' && selectedAcademicYear !== 'All Years') {
        params.academicYear = selectedAcademicYear;
      }

      const [labsRes, eqRes, maintRes, statsRes] = await Promise.all([
        axios.get('/api/laboratories', { headers, params }),
        axios.get('/api/laboratories/items/equipment', { headers, params }),
        axios.get('/api/laboratories/items/maintenance', { headers, params }),
        axios.get('/api/laboratories/stats', { headers, params }),
      ]);

      setLabs(labsRes.data);
      setEquipmentList(eqRes.data);
      setMaintenanceList(maintRes.data);
      setDashboardStats(statsRes.data);
    } catch (err) {
      console.error('Error fetching laboratory data:', err);
      setSnackbar({ open: true, message: 'Failed to load laboratory data. Please refresh.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, [token, selectedDepartment, selectedAcademicYear]);

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [fetchData, token]);

  // Open Add Lab Form (Requirement 1: primary sub-branch included by default)
  const handleOpenAddLab = () => {
    setEditingLabId(null);
    setSubBranchSearch('');
    const initialDept = selectedDepartment && selectedDepartment !== 'ALL' ? selectedDepartment : 'Mechanical Engineering';
    setLabFormData({
      name: '',
      code: '',
      department: initialDept,
      academicYear: selectedAcademicYear && selectedAcademicYear !== 'ALL' ? selectedAcademicYear : (activeYear || ''),
      level: 'UG & PG',
      subBranches: [],
      location: '',
      incharge: '',
      inchargeFacultyId: '',
      assistant: '',
      assistantFacultyId: '',
      floorArea: '',
      capacity: '',
      description: '',
    });
    fetchFacultyForDepartment(initialDept);
    fetchSubBranchesForDepartment(initialDept, true);
    setLabDialogOpen(true);
  };

  // Open Edit Lab Form (Requirement 6 - persistence & reopening)
  const handleOpenEditLab = async (lab: Laboratory) => {
    setEditingLabId(lab.id);
    setSubBranchSearch('');
    const savedSubBranches = Array.isArray(lab.subBranches) ? lab.subBranches : [];
    setLabFormData({
      name: lab.name,
      code: lab.code || '',
      department: lab.department || 'Mechanical Engineering',
      academicYear: lab.academicYear || '',
      level: lab.level || 'UG & PG',
      subBranches: savedSubBranches,
      location: lab.location || '',
      incharge: lab.incharge ? lab.incharge.replace(/\s*\([^)]*\)\s*/g, '').trim() : '',
      inchargeFacultyId: lab.inchargeFacultyId || '',
      assistant: lab.assistant ? lab.assistant.replace(/\s*\([^)]*\)\s*/g, '').trim() : '',
      assistantFacultyId: lab.assistantFacultyId || '',
      floorArea: lab.floorArea ?? '',
      capacity: lab.capacity ?? '',
      description: lab.description || '',
    });
    await fetchFacultyForDepartment(lab.department || 'Mechanical Engineering');
    await fetchSubBranchesForDepartment(lab.department || 'Mechanical Engineering', savedSubBranches.length === 0);
    setLabDialogOpen(true);
  };

  // Handle Department Change in Form (Requirement 3 & 4 & 1)
  const handleLabDepartmentChange = (dept: string) => {
    setLabFormData((prev) => ({
      ...prev,
      department: dept,
      incharge: '',
      inchargeFacultyId: '',
      subBranches: [],
    }));
    fetchFacultyForDepartment(dept);
    fetchSubBranchesForDepartment(dept, true);
  };

  // Sub-branch toggle handler (Requirement 1: multi-select support)
  const handleToggleSubBranch = (code: string) => {
    setLabFormData((prev) => {
      const exists = prev.subBranches.includes(code);
      const updated = exists
        ? prev.subBranches.filter((c) => c !== code)
        : [...prev.subBranches, code];
      return { ...prev, subBranches: updated };
    });
  };

  // Select All Sub-Branches
  const handleSelectAllSubBranches = () => {
    setLabFormData((prev) => ({
      ...prev,
      subBranches: deptSubBranches.map((p) => p.code),
    }));
  };

  // Clear All Sub-Branches
  const handleClearAllSubBranches = () => {
    setLabFormData((prev) => ({
      ...prev,
      subBranches: [],
    }));
  };

  // Reset to primary sub-branch
  const handleResetToPrimarySubBranch = () => {
    const primary = deptSubBranches.find((p) => p.level === 'UG') || deptSubBranches[0];
    setLabFormData((prev) => ({
      ...prev,
      subBranches: primary ? [primary.code] : [],
    }));
  };

  // Primary sub-branch helper
  const primarySubBranch = useMemo(() => {
    return deptSubBranches.find((p) => p.level === 'UG') || deptSubBranches[0];
  }, [deptSubBranches]);

  // Filtered sub-branches in modal
  const filteredSubBranches = useMemo(() => {
    if (!subBranchSearch.trim()) return deptSubBranches;
    const q = subBranchSearch.toLowerCase();
    return deptSubBranches.filter(
      (p) =>
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.specialization && p.specialization.toLowerCase().includes(q)) ||
        p.level.toLowerCase().includes(q)
    );
  }, [deptSubBranches, subBranchSearch]);

  // Save Laboratory
  const handleSaveLab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!labFormData.name.trim()) {
      setSnackbar({ open: true, message: 'Please enter Laboratory Name', severity: 'error' });
      return;
    }
    if (!labFormData.department) {
      setSnackbar({ open: true, message: 'Please select a Department', severity: 'error' });
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const payload = {
        ...labFormData,
        incharge: labFormData.incharge ? labFormData.incharge.replace(/\s*\([^)]*\)\s*/g, '').trim() : '',
        assistant: labFormData.assistant ? labFormData.assistant.replace(/\s*\([^)]*\)\s*/g, '').trim() : '',
      };
      if (editingLabId) {
        await axios.put(`/api/laboratories/${editingLabId}`, payload, { headers });
        setSnackbar({ open: true, message: 'Laboratory updated successfully!', severity: 'success' });
      } else {
        await axios.post('/api/laboratories', payload, { headers });
        setSnackbar({ open: true, message: 'Laboratory created successfully!', severity: 'success' });
      }
      setLabDialogOpen(false);
      fetchData();
    } catch (err: any) {
      console.error('Error saving lab:', err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || 'Error saving laboratory',
        severity: 'error',
      });
    }
  };

  // Delete Laboratory
  const handleDeleteLab = async (labId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete laboratory "${name}"? All related equipment records will be removed.`)) {
      return;
    }
    try {
      await axios.delete(`/api/laboratories/${labId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSnackbar({ open: true, message: 'Laboratory deleted successfully', severity: 'success' });
      fetchData();
    } catch (err: any) {
      console.error('Error deleting lab:', err);
      setSnackbar({ open: true, message: err.response?.data?.message || 'Error deleting laboratory', severity: 'error' });
    }
  };

  // Open Add Equipment Form
  const handleOpenAddEquipment = () => {
    setEditingEqId(null);
    setEqFormData({
      name: '',
      id: '',
      deadstockNo: '',
      labId: labs[0]?.id || '',
      category: 'Measuring Instruments',
      manufacturer: '',
      model: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      purchaseOrder: '',
      cost: '',
      supplier: '',
      status: 'working',
      location: '',
      description: '',
      attachments: {},
    });
    setEqDialogOpen(true);
  };

  // Open Edit Equipment Form
  const handleOpenEditEquipment = (eq: EquipmentItem) => {
    setEditingEqId(eq.id);
    let parsedAttachments: any = {};
    if (eq.attachments) {
      try {
        parsedAttachments = typeof eq.attachments === 'string' ? JSON.parse(eq.attachments) : eq.attachments;
      } catch {
        parsedAttachments = {};
      }
    }

    setEqFormData({
      name: eq.name,
      id: eq.equipmentCode || '',
      deadstockNo: eq.deadstockNo || '',
      labId: eq.labId,
      category: eq.category || 'Measuring Instruments',
      manufacturer: eq.manufacturer || '',
      model: eq.model || '',
      purchaseDate: eq.purchaseDate ? eq.purchaseDate.split('T')[0] : '',
      purchaseOrder: eq.purchaseOrder || '',
      cost: eq.cost ?? '',
      supplier: eq.supplier || '',
      status: eq.status || 'working',
      location: eq.location || '',
      description: eq.description || '',
      attachments: parsedAttachments,
    });
    setEqDialogOpen(true);
  };

  // Handle Equipment File Upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, fileType: 'poFile' | 'image' | 'invoice' | 'manual') => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingFileType(fileType);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('/api/laboratories/upload', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      setEqFormData((prev) => ({
        ...prev,
        attachments: {
          ...prev.attachments,
          [fileType]: res.data.fileUrl,
        },
      }));
      setSnackbar({ open: true, message: `${file.name} uploaded successfully`, severity: 'success' });
    } catch (err) {
      console.error('Upload failed:', err);
      setSnackbar({ open: true, message: 'File upload failed. Ensure file is within size limits.', severity: 'error' });
    } finally {
      setUploadingFileType(null);
    }
  };

  const handleRemoveAttachment = (fileType: 'poFile' | 'image' | 'invoice' | 'manual') => {
    setEqFormData((prev) => {
      const updated = { ...prev.attachments };
      delete updated[fileType];
      return { ...prev, attachments: updated };
    });
  };

  // Save Equipment
  const handleSaveEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqFormData.name.trim()) {
      setSnackbar({ open: true, message: 'Equipment Name is required', severity: 'error' });
      return;
    }
    if (!eqFormData.labId) {
      setSnackbar({ open: true, message: 'Please select a Laboratory', severity: 'error' });
      return;
    }
    if (!eqFormData.deadstockNo.trim()) {
      setSnackbar({ open: true, message: 'Deadstock Register No. is required', severity: 'error' });
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const payload = {
        ...eqFormData,
        equipmentCode: eqFormData.id,
      };

      if (editingEqId) {
        await axios.put(`/api/laboratories/items/equipment/${editingEqId}`, payload, { headers });
        setSnackbar({ open: true, message: 'Equipment updated successfully!', severity: 'success' });
      } else {
        await axios.post('/api/laboratories/items/equipment', payload, { headers });
        setSnackbar({ open: true, message: 'Equipment added successfully!', severity: 'success' });
      }

      setEqDialogOpen(false);
      fetchData();
    } catch (err: any) {
      console.error('Error saving equipment:', err);
      setSnackbar({ open: true, message: err.response?.data?.message || 'Error saving equipment', severity: 'error' });
    }
  };

  // Delete Equipment
  const handleDeleteEquipment = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete equipment "${name}"?`)) return;
    try {
      await axios.delete(`/api/laboratories/items/equipment/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSnackbar({ open: true, message: 'Equipment deleted successfully', severity: 'success' });
      fetchData();
    } catch (err: any) {
      console.error('Error deleting equipment:', err);
      setSnackbar({ open: true, message: err.response?.data?.message || 'Error deleting equipment', severity: 'error' });
    }
  };

  // Open Add Maintenance Form
  const handleOpenAddMaintenance = (preselectedEquipmentId?: string) => {
    setMaintFormData({
      equipmentId: preselectedEquipmentId || (equipmentList[0]?.id || ''),
      type: 'Routine Maintenance',
      date: new Date().toISOString().split('T')[0],
      performedBy: '',
      nextDate: '',
      cost: '',
      notes: '',
    });
    setMaintDialogOpen(true);
  };

  // Save Maintenance Record
  const handleSaveMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintFormData.equipmentId) {
      setSnackbar({ open: true, message: 'Please select Equipment', severity: 'error' });
      return;
    }
    if (!maintFormData.notes.trim()) {
      setSnackbar({ open: true, message: 'Please enter notes or work performed', severity: 'error' });
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post('/api/laboratories/items/maintenance', maintFormData, { headers });
      setSnackbar({ open: true, message: 'Maintenance record added successfully!', severity: 'success' });
      setMaintDialogOpen(false);
      fetchData();
    } catch (err: any) {
      console.error('Error saving maintenance:', err);
      setSnackbar({ open: true, message: err.response?.data?.message || 'Error saving maintenance record', severity: 'error' });
    }
  };

  // Delete Maintenance Record
  const handleDeleteMaintenance = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this maintenance record?')) return;
    try {
      await axios.delete(`/api/laboratories/items/maintenance/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSnackbar({ open: true, message: 'Maintenance record deleted', severity: 'success' });
      fetchData();
    } catch (err: any) {
      console.error('Error deleting maintenance:', err);
      setSnackbar({ open: true, message: err.response?.data?.message || 'Error deleting record', severity: 'error' });
    }
  };

  // Filtered Equipment Table
  const filteredEquipment = useMemo(() => {
    return equipmentList.filter((item) => {
      const matchSearch = !equipmentSearch ||
        item.name.toLowerCase().includes(equipmentSearch.toLowerCase()) ||
        (item.equipmentCode && item.equipmentCode.toLowerCase().includes(equipmentSearch.toLowerCase())) ||
        (item.deadstockNo && item.deadstockNo.toLowerCase().includes(equipmentSearch.toLowerCase())) ||
        (item.manufacturer && item.manufacturer.toLowerCase().includes(equipmentSearch.toLowerCase()));

      const matchLab = !filterLabId || item.labId === filterLabId;
      const matchStatus = !filterStatus || item.status.toLowerCase() === filterStatus.toLowerCase();
      const matchCategory = !filterCategory || item.category === filterCategory;

      return matchSearch && matchLab && matchStatus && matchCategory;
    });
  }, [equipmentList, equipmentSearch, filterLabId, filterStatus, filterCategory]);

  // Filtered Laboratories for Reports (Requirement 3: Department & Sub-Branch filtering in reports)
  const reportFilteredLabs = useMemo(() => {
    return labs.filter((l) => {
      const matchDept = reportDepartment === 'ALL' || l.department === reportDepartment;
      const matchBranch = reportSubBranch === 'ALL' || (l.subBranches && l.subBranches.includes(reportSubBranch));
      const matchLabId = !reportLabFilter || l.id === reportLabFilter;
      return matchDept && matchBranch && matchLabId;
    });
  }, [labs, reportDepartment, reportSubBranch, reportLabFilter]);

  // Filtered Equipment for Reports
  const reportFilteredEquipment = useMemo(() => {
    const validLabIds = new Set(reportFilteredLabs.map((l) => l.id));
    return equipmentList.filter((eq) => {
      const matchLab = validLabIds.has(eq.labId);
      const matchYear = !reportYearFilter || (eq.purchaseDate && eq.purchaseDate.startsWith(reportYearFilter));
      return matchLab && matchYear;
    });
  }, [equipmentList, reportFilteredLabs, reportYearFilter]);

  // Export to Excel (Requirement 3: includes Department, Level, and Sub-Branches)
  const handleExportToExcel = () => {
    let data: any[] = [];
    let filename = `FIMS_Laboratory_Report_${new Date().toISOString().split('T')[0]}.xlsx`;

    switch (reportType) {
      case 'laboverview':
        filename = 'Laboratory_Overview_Report.xlsx';
        data = reportFilteredLabs.map((l) => ({
          'Lab Code': l.code || 'N/A',
          'Laboratory Name': l.name,
          'Department': l.department,
          'Academic Level': l.level || 'UG & PG',
          'Sub-Branches': (l.subBranches || []).join(', ') || 'N/A',
          'Academic Year': l.academicYear || 'N/A',
          'In-Charge': (l.incharge ? l.incharge.replace(/\s*\([^)]*\)\s*/g, '').trim() : 'Not Assigned'),
          'Assistant': (l.assistant ? l.assistant.replace(/\s*\([^)]*\)\s*/g, '').trim() : 'Not Assigned'),
          'Area (sq.ft)': l.floorArea || 0,
          'Capacity': l.capacity || 0,
          'Equipment Count': l.equipmentCount || 0,
          'Investment (₹)': l.investment || 0,
        }));
        break;

      case 'labwise':
        filename = 'Lab_Wise_Equipment_Report.xlsx';
        reportFilteredLabs.forEach((l) => {
          const labEq = reportFilteredEquipment.filter((e) => e.labId === l.id);
          labEq.forEach((eq) => {
            data.push({
              'Lab Name': l.name,
              'Lab Code': l.code || 'N/A',
              'Department': l.department,
              'Level': l.level || 'UG & PG',
              'Sub-Branches': (l.subBranches || []).join(', ') || 'N/A',
              'Equipment ID': eq.equipmentCode || eq.id,
              'Deadstock No': eq.deadstockNo || 'N/A',
              'Name': eq.name,
              'Category': eq.category || 'N/A',
              'Status': (eq.status || 'working').toUpperCase(),
              'Manufacturer': eq.manufacturer || 'N/A',
              'Model': eq.model || 'N/A',
              'Purchase Cost (₹)': eq.cost || 0,
            });
          });
        });
        break;

      case 'purchase':
        filename = 'Purchase_Order_Report.xlsx';
        data = reportFilteredEquipment.map((eq) => ({
          'PO Number': eq.purchaseOrder || 'N/A',
          'Purchase Date': eq.purchaseDate ? eq.purchaseDate.split('T')[0] : 'N/A',
          'Equipment Name': eq.name,
          'Equipment ID': eq.equipmentCode || eq.id,
          'Deadstock No': eq.deadstockNo || 'N/A',
          'Laboratory': eq.lab?.name || 'N/A',
          'Department': eq.lab?.department || 'N/A',
          'Supplier': eq.supplier || 'N/A',
          'Amount (₹)': eq.cost || 0,
        }));
        break;

      case 'maintenance':
        filename = 'Maintenance_Report.xlsx';
        const validLabIds = new Set(reportFilteredLabs.map((l) => l.id));
        const maintToExport = maintenanceList.filter((m) => {
          const eq = equipmentList.find((e) => e.id === m.equipmentId);
          return eq && validLabIds.has(eq.labId);
        });

        data = maintToExport.map((m) => ({
          'Equipment Name': m.equipment?.name || 'N/A',
          'Equipment ID': m.equipment?.equipmentCode || m.equipmentId,
          'Laboratory': m.equipment?.lab?.name || 'N/A',
          'Department': m.equipment?.lab?.department || 'N/A',
          'Date': m.date ? m.date.split('T')[0] : 'N/A',
          'Type': m.type,
          'Performed By': m.performedBy || 'N/A',
          'Next Due': m.nextDate ? m.nextDate.split('T')[0] : 'N/A',
          'Cost (₹)': m.cost || 0,
          'Notes': m.notes || '',
        }));
        break;

      case 'status':
        filename = 'Equipment_Status_Report.xlsx';
        data = reportFilteredEquipment.map((eq) => ({
          'Equipment Name': eq.name,
          'Equipment ID': eq.equipmentCode || eq.id,
          'Laboratory': eq.lab?.name || 'N/A',
          'Department': eq.lab?.department || 'N/A',
          'Category': eq.category || 'N/A',
          'Status': (eq.status || 'working').toUpperCase(),
          'Location': eq.location || 'N/A',
          'Manufacturer': eq.manufacturer || 'N/A',
        }));
        break;

      case 'category':
        filename = 'Category_Wise_Report.xlsx';
        data = reportFilteredEquipment.map((eq) => ({
          'Category': eq.category || 'Other',
          'Equipment Name': eq.name,
          'Equipment ID': eq.equipmentCode || eq.id,
          'Laboratory': eq.lab?.name || 'N/A',
          'Department': eq.lab?.department || 'N/A',
          'Manufacturer': eq.manufacturer || 'N/A',
          'Model': eq.model || 'N/A',
          'Status': (eq.status || 'working').toUpperCase(),
          'Cost (₹)': eq.cost || 0,
        }));
        data.sort((a, b) => (a.Category || '').localeCompare(b.Category || ''));
        break;

      case 'cost':
        filename = 'Cost_Analysis_Report.xlsx';
        data = reportFilteredEquipment.map((eq) => {
          const eqMaintCost = maintenanceList
            .filter((m) => m.equipmentId === eq.id)
            .reduce((sum, m) => sum + (m.cost || 0), 0);
          return {
            'Equipment Name': eq.name,
            'Equipment ID': eq.equipmentCode || eq.id,
            'Laboratory': eq.lab?.name || 'N/A',
            'Department': eq.lab?.department || 'N/A',
            'Purchase Cost (₹)': eq.cost || 0,
            'Maintenance Cost (₹)': eqMaintCost,
            'Total Cost (₹)': (eq.cost || 0) + eqMaintCost,
          };
        });
        break;
    }

    if (data.length === 0) {
      setSnackbar({ open: true, message: 'No records available to export for current filter.', severity: 'info' });
      return;
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, filename);
    setSnackbar({ open: true, message: `Report exported as ${filename}`, severity: 'success' });
  };

  // Helper for Status Badge styling
  const renderStatusBadge = (status: string) => {
    const s = (status || 'working').toLowerCase();
    if (s === 'working') {
      return (
        <Chip
          icon={<CheckCircleIcon sx={{ fontSize: '1rem !important' }} />}
          label="WORKING"
          size="small"
          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 'bold', border: '1px solid #81c784' }}
        />
      );
    }
    if (s === 'maintenance') {
      return (
        <Chip
          icon={<WarningIcon sx={{ fontSize: '1rem !important' }} />}
          label="MAINTENANCE"
          size="small"
          sx={{ bgcolor: '#fff3e0', color: '#e65100', fontWeight: 'bold', border: '1px solid #ffb74d' }}
        />
      );
    }
    return (
      <Chip
        icon={<ErrorIcon sx={{ fontSize: '1rem !important' }} />}
        label="FAULTY"
        size="small"
        sx={{ bgcolor: '#ffebee', color: '#c62828', fontWeight: 'bold', border: '1px solid #e57373' }}
      />
    );
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 3, mb: 6 }}>
      {/* ========================================================= */}
      {/* 1. Header Banner & Global Context Filter Bar              */}
      {/* ========================================================= */}
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2.5, md: 3.5 },
          mb: 3,
          borderRadius: 3,
          background: 'linear-gradient(135deg, #0a4d68 0%, #088395 100%)',
          color: 'white',
          boxShadow: '0 8px 32px rgba(8, 131, 149, 0.25)',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <ScienceIcon sx={{ fontSize: 36, color: '#05bfdb' }} />
              <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: 0.5, fontFamily: 'IBM Plex Sans, sans-serif' }}>
                Laboratory & Equipment Inventory
              </Typography>
            </Box>
            <Typography variant="subtitle1" sx={{ color: 'rgba(255,255,255,0.85)', mt: 0.5 }}>
              Equipment, Laboratories, Maintenance History, and Asset Reporting Management
            </Typography>
          </Box>

          {/* Context Dropdowns: Academic Year & Global Department (Requirement 2) */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ width: { xs: '100%', md: 'auto' } }}>
            {/* Academic Year Selector */}
            <FormControl size="small" sx={{ minWidth: 200, bgcolor: 'white', borderRadius: 1.5 }}>
              <InputLabel id="academic-year-select-label" sx={{ fontWeight: 600 }}>Academic Year</InputLabel>
              <Select
                labelId="academic-year-select-label"
                value={selectedAcademicYear}
                label="Academic Year"
                onChange={(e) => setSelectedAcademicYear(e.target.value)}
              >
                <MenuItem value="ALL">All Academic Years</MenuItem>
                {academicYears.map((yr) => {
                  const meta = getRelativeYearMeta(yr, activeYear);
                  return (
                    <MenuItem key={yr} value={yr}>
                      {yr} {meta.isCAY ? '★ (Current Active Year - CAY)' : meta.badge ? `(${meta.badge})` : ''}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>

            {/* Department Selector with "All Departments" Global View Support (Requirement 2) */}
            <FormControl size="small" sx={{ minWidth: 240, bgcolor: 'white', borderRadius: 1.5 }}>
              <InputLabel id="department-select-label" sx={{ fontWeight: 600 }}>Department</InputLabel>
              <Select
                labelId="department-select-label"
                value={selectedDepartment}
                label="Department"
                disabled={!isElevated}
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                {isElevated && <MenuItem value="ALL">All Departments</MenuItem>}
                {DEPARTMENTS.map((dept) => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Tooltip title="Refresh Data">
              <IconButton onClick={fetchData} sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'white', '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      </Paper>

      {/* ========================================================= */}
      {/* 2. Navigation Tabs                                        */}
      {/* ========================================================= */}
      <Paper elevation={1} sx={{ mb: 3, borderRadius: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(_e, val) => setActiveTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '1rem',
              py: 2,
              px: { xs: 2, md: 3 },
            },
          }}
        >
          <Tab value="dashboard" icon={<DashboardIcon />} iconPosition="start" label="📊 Dashboard" />
          <Tab value="equipment" icon={<EquipmentIcon />} iconPosition="start" label="🔧 Equipment" />
          <Tab value="labs" icon={<ScienceIcon />} iconPosition="start" label="🏭 Laboratories" />
          <Tab value="maintenance" icon={<MaintenanceIcon />} iconPosition="start" label="🔨 Maintenance" />
          <Tab value="reports" icon={<ReportsIcon />} iconPosition="start" label="📈 Reports" />
        </Tabs>
      </Paper>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 6 }}>
          <CircularProgress color="primary" />
          <Typography sx={{ ml: 2, color: 'text.secondary' }}>Loading laboratory records...</Typography>
        </Box>
      )}

      {/* ========================================================= */}
      {/* 3. Tab 1: DASHBOARD                                       */}
      {/* ========================================================= */}
      {!loading && activeTab === 'dashboard' && (
        <Box>
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <Card sx={{ bgcolor: '#0f172a', color: 'white', borderRadius: 2.5, p: 2 }}>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>TOTAL EQUIPMENT</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#38bdf8', mt: 1 }}>
                  {dashboardStats?.totalEquipment ?? equipmentList.length}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b' }}>Registered items</Typography>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <Card sx={{ bgcolor: '#0f172a', color: 'white', borderRadius: 2.5, p: 2 }}>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>LABORATORIES</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#38bdf8', mt: 1 }}>
                  {dashboardStats?.totalLabs ?? labs.length}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b' }}>Active facilities</Typography>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <Card sx={{ bgcolor: '#0f172a', color: 'white', borderRadius: 2.5, p: 2 }}>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>TOTAL INVESTMENT</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#34d399', mt: 1 }}>
                  ₹{((dashboardStats?.totalInvestment ?? 0) / 100000).toFixed(2)}L
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b' }}>Asset valuation</Typography>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <Card sx={{ bgcolor: '#0f172a', color: 'white', borderRadius: 2.5, p: 2 }}>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>TOTAL FLOOR AREA</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#fbbf24', mt: 1 }}>
                  {(dashboardStats?.totalFloorArea ?? 0).toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b' }}>sq.ft workspace</Typography>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <Card sx={{ bgcolor: '#0f172a', color: 'white', borderRadius: 2.5, p: 2 }}>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>WORKING EQUIPMENT</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#4ade80', mt: 1 }}>
                  {dashboardStats?.workingEquipment ?? 0}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b' }}>Operational</Typography>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <Card sx={{ bgcolor: '#0f172a', color: 'white', borderRadius: 2.5, p: 2 }}>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>MAINTENANCE DUE</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#f87171', mt: 1 }}>
                  {dashboardStats?.maintenanceDue ?? 0}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b' }}>Action needed</Typography>
              </Card>
            </Grid>
          </Grid>

          {/* Quick Actions & Recent Activities */}
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Card elevation={2} sx={{ borderRadius: 3, height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2 }}>
                    Recent Status & Insights
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {dashboardStats?.recentActivities?.map((act: string, idx: number) => (
                      <Paper key={idx} elevation={0} sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0', fontSize: '0.95rem' }}>
                        {act}
                      </Paper>
                    ))}
                    {(!dashboardStats?.recentActivities || dashboardStats.recentActivities.length === 0) && (
                      <Typography color="text.secondary">No activities recorded yet.</Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 5 }}>
              <Card elevation={2} sx={{ borderRadius: 3, height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2 }}>
                    Quick Management Actions
                  </Typography>
                  <Stack spacing={2}>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={handleOpenAddLab}
                      sx={{ bgcolor: '#088395', py: 1.5, fontWeight: 700, borderRadius: 2 }}
                    >
                      Add New Laboratory
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={handleOpenAddEquipment}
                      sx={{ bgcolor: '#0a4d68', py: 1.5, fontWeight: 700, borderRadius: 2 }}
                    >
                      Register New Equipment
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={() => handleOpenAddMaintenance()}
                      sx={{ py: 1.5, fontWeight: 700, borderRadius: 2, borderColor: '#088395', color: '#088395' }}
                    >
                      Log Maintenance Record
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<ExcelIcon />}
                      onClick={() => {
                        setActiveTab('reports');
                        setReportType('laboverview');
                      }}
                      sx={{ py: 1.5, fontWeight: 700, borderRadius: 2 }}
                    >
                      Generate Inventory Reports
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* ========================================================= */}
      {/* 4. Tab 2: EQUIPMENT INVENTORY                            */}
      {/* ========================================================= */}
      {!loading && activeTab === 'equipment' && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#0a4d68' }}>
              Equipment Master Directory ({filteredEquipment.length} items)
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenAddEquipment}
              sx={{ bgcolor: '#088395', fontWeight: 700, borderRadius: 2, px: 3, py: 1 }}
            >
              Add Equipment
            </Button>
          </Box>

          {/* Equipment Search & Filter Controls */}
          <Paper elevation={1} sx={{ p: 2.5, mb: 3, borderRadius: 2.5 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by name, ID, Deadstock No, make..."
                  value={equipmentSearch}
                  onChange={(e) => setEquipmentSearch(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Filter by Laboratory</InputLabel>
                  <Select
                    value={filterLabId}
                    label="Filter by Laboratory"
                    onChange={(e) => setFilterLabId(e.target.value)}
                  >
                    <MenuItem value="">All Laboratories</MenuItem>
                    {labs.map((l) => (
                      <MenuItem key={l.id} value={l.id}>{l.name} {l.code ? `(${l.code})` : ''}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Filter by Status</InputLabel>
                  <Select
                    value={filterStatus}
                    label="Filter by Status"
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <MenuItem value="">All Statuses</MenuItem>
                    <MenuItem value="working">Working</MenuItem>
                    <MenuItem value="maintenance">Under Maintenance</MenuItem>
                    <MenuItem value="faulty">Faulty</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Filter by Category</InputLabel>
                  <Select
                    value={filterCategory}
                    label="Filter by Category"
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <MenuItem value="">All Categories</MenuItem>
                    {CATEGORIES.map((cat) => (
                      <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Paper>

          {/* Equipment Table */}
          <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 3 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#0a4d68' }}>
                <TableRow>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>ID / Code</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Deadstock No.</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Name</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Laboratory</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Category</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Manufacturer & Model</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Purchase Date</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Cost (₹)</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Attachments</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700, textAlign: 'center' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredEquipment.map((eq) => {
                  let attachmentsObj: any = {};
                  try {
                    attachmentsObj = eq.attachments ? (typeof eq.attachments === 'string' ? JSON.parse(eq.attachments) : eq.attachments) : {};
                  } catch {
                    attachmentsObj = {};
                  }
                  const hasAttachments = Object.keys(attachmentsObj).length > 0;

                  return (
                    <TableRow key={eq.id} hover>
                      <TableCell>
                        <Chip size="small" label={eq.equipmentCode || '—'} variant="outlined" sx={{ fontWeight: 600 }} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#088395' }}>
                          {eq.deadstockNo || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{eq.name}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{eq.lab?.name || '—'}</Typography>
                        {eq.lab?.department && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {eq.lab.department}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{eq.category || 'Other'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{eq.manufacturer || '—'}</Typography>
                        <Typography variant="caption" color="text.secondary">{eq.model || ''}</Typography>
                      </TableCell>
                      <TableCell>
                        {eq.purchaseDate ? eq.purchaseDate.split('T')[0] : '—'}
                      </TableCell>
                      <TableCell>
                        ₹{(eq.cost || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>{renderStatusBadge(eq.status)}</TableCell>
                      <TableCell>
                        {hasAttachments ? (
                          <Chip
                            icon={<AttachFileIcon />}
                            label={`${Object.keys(attachmentsObj).length} file(s)`}
                            size="small"
                            color="info"
                            variant="outlined"
                          />
                        ) : (
                          <Typography variant="caption" color="text.secondary">None</Typography>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.5} justifyContent="center">
                          <Tooltip title="View Details">
                            <IconButton size="small" color="primary" onClick={() => setViewEquipment(eq)}>
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit Equipment">
                            <IconButton size="small" color="secondary" onClick={() => handleOpenEditEquipment(eq)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Log Maintenance">
                            <IconButton size="small" color="info" onClick={() => handleOpenAddMaintenance(eq.id)}>
                              <MaintenanceIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" color="error" onClick={() => handleDeleteEquipment(eq.id, eq.name)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {filteredEquipment.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 6 }}>
                      <EquipmentIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 1 }} />
                      <Typography variant="h6" color="text.secondary">No equipment items found</Typography>
                      <Typography variant="body2" color="text.disabled">
                        Adjust search filters or click "Add Equipment" to register new assets.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* ========================================================= */}
      {/* 5. Tab 3: LABORATORIES LIST & MANAGEMENT                  */}
      {/* ========================================================= */}
      {!loading && activeTab === 'labs' && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                Department Laboratories Directory ({labs.length} labs)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedDepartment === 'ALL'
                  ? 'Showing laboratories across all institutional departments.'
                  : `Showing laboratories for ${selectedDepartment}.`}
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenAddLab}
              sx={{ bgcolor: '#088395', fontWeight: 700, borderRadius: 2, px: 3, py: 1 }}
            >
              Add Laboratory
            </Button>
          </Box>

          <Grid container spacing={3}>
            {labs.map((lab) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={lab.id}>
                <Card
                  elevation={2}
                  sx={{
                    borderRadius: 3,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 28px rgba(8, 131, 149, 0.2)',
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                          {lab.name}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                          {lab.code && (
                            <Chip size="small" label={lab.code} sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 700 }} />
                          )}
                          <Chip size="small" label={lab.department} sx={{ bgcolor: '#f1f5f9', color: '#334155', fontWeight: 600 }} />
                          {lab.level && (
                            <Chip
                              size="small"
                              label={lab.level}
                              color={lab.level === 'UG' ? 'info' : lab.level === 'PG' ? 'secondary' : 'default'}
                              variant="outlined"
                              sx={{ fontWeight: 700 }}
                            />
                          )}
                        </Stack>
                      </Box>
                      {lab.academicYear && (
                        <Chip size="small" label={lab.academicYear} variant="outlined" color="primary" />
                      )}
                    </Box>

                    {/* Sub-Branches Badges (Requirement 1) */}
                    {Array.isArray(lab.subBranches) && lab.subBranches.length > 0 && (
                      <Box sx={{ mt: 1.5, mb: 1.5, display: 'flex', flexWrap: 'wrap', gap: 0.6, alignItems: 'center' }}>
                        <SubBranchIcon sx={{ fontSize: 16, color: '#088395', mr: 0.5 }} />
                        {lab.subBranches.map((b) => (
                          <Chip
                            key={b}
                            size="small"
                            label={b}
                            sx={{
                              bgcolor: 'rgba(8, 131, 149, 0.08)',
                              color: '#088395',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              height: 22,
                            }}
                          />
                        ))}
                      </Box>
                    )}

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 36 }}>
                      {lab.description || 'No description provided.'}
                    </Typography>

                    <Divider sx={{ my: 1.5 }} />

                    {/* Personnel Info */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon sx={{ fontSize: 18, color: '#088395' }} />
                        <Typography variant="body2">
                          <strong>In-Charge:</strong> {lab.incharge ? lab.incharge.replace(/\s*\([^)]*\)\s*/g, '').trim() : 'Not Assigned'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon sx={{ fontSize: 18, color: '#64748b' }} />
                        <Typography variant="body2">
                          <strong>Assistant:</strong> {lab.assistant ? lab.assistant.replace(/\s*\([^)]*\)\s*/g, '').trim() : 'Not Assigned'}
                        </Typography>
                      </Box>
                      {lab.location && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <LocationIcon sx={{ fontSize: 18, color: '#f59e0b' }} />
                          <Typography variant="body2">
                            <strong>Location:</strong> {lab.location}
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {/* Stats Box */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: '#f1f5f9',
                        border: '1px solid #cbd5e1',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, 1fr)',
                        gap: 1.5,
                      }}
                    >
                      <Box>
                        <Typography variant="caption" color="text.secondary">Floor Area</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {lab.floorArea ? `${lab.floorArea.toLocaleString()} sq.ft` : '—'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Capacity</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {lab.capacity ? `${lab.capacity} Students` : '—'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Equipment</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#0369a1' }}>
                          {lab.equipmentCount ?? 0} items
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Investment</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#059669' }}>
                          ₹{((lab.investment ?? 0) / 100000).toFixed(2)}L
                        </Typography>
                      </Box>
                    </Paper>

                    {/* Actions */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2.5 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<EditIcon />}
                        onClick={() => handleOpenEditLab(lab)}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => handleDeleteLab(lab.id, lab.name)}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}

            {labs.length === 0 && (
              <Grid size={{ xs: 12 }}>
                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3, bgcolor: '#f8fafc', border: '1px dashed #cbd5e1' }}>
                  <ScienceIcon sx={{ fontSize: 60, color: '#94a3b8', mb: 1.5 }} />
                  <Typography variant="h6" fontWeight="bold">No laboratories found</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {selectedDepartment === 'ALL'
                      ? 'No laboratories found across all departments. Click "Add Laboratory" above to create one.'
                      : `No laboratories found for ${selectedDepartment}. Switch department or create a new laboratory.`}
                  </Typography>
                  <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenAddLab} sx={{ bgcolor: '#088395' }}>
                    Add Laboratory
                  </Button>
                </Paper>
              </Grid>
            )}
          </Grid>
        </Box>
      )}

      {/* ========================================================= */}
      {/* 6. Tab 4: MAINTENANCE LOG                                 */}
      {/* ========================================================= */}
      {!loading && activeTab === 'maintenance' && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#0a4d68' }}>
              Equipment Maintenance & Calibration Log ({maintenanceList.length} records)
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenAddMaintenance()}
              sx={{ bgcolor: '#088395', fontWeight: 700, borderRadius: 2, px: 3, py: 1 }}
            >
              Log Maintenance
            </Button>
          </Box>

          <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 3 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#0a4d68' }}>
                <TableRow>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Date Performed</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Equipment</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Maintenance Type</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Performed By</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Next Due Date</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Cost (₹)</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700 }}>Notes / Remarks</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 700, textAlign: 'center' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {maintenanceList.map((m) => (
                  <TableRow key={m.id} hover>
                    <TableCell>{m.date ? m.date.split('T')[0] : '—'}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {m.equipment?.name || '—'}
                      </Typography>
                      {m.equipment?.equipmentCode && (
                        <Typography variant="caption" color="text.secondary">
                          ({m.equipment.equipmentCode})
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip label={m.type} size="small" sx={{ bgcolor: '#f1f5f9', fontWeight: 600 }} />
                    </TableCell>
                    <TableCell>{m.performedBy || '—'}</TableCell>
                    <TableCell>
                      {m.nextDate ? (
                        <Typography variant="body2" sx={{ color: new Date(m.nextDate) <= new Date() ? 'error.main' : 'text.primary', fontWeight: 600 }}>
                          {m.nextDate.split('T')[0]}
                        </Typography>
                      ) : '—'}
                    </TableCell>
                    <TableCell>₹{(m.cost || 0).toLocaleString()}</TableCell>
                    <TableCell sx={{ maxWidth: 300 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap title={m.notes || ''}>
                        {m.notes || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Tooltip title="View Record">
                          <IconButton size="small" color="primary" onClick={() => setViewMaintenance(m)}>
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton size="small" color="error" onClick={() => handleDeleteMaintenance(m.id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}

                {maintenanceList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                      <MaintenanceIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 1 }} />
                      <Typography variant="h6" color="text.secondary">No maintenance records logged</Typography>
                      <Typography variant="body2" color="text.disabled">
                        Click "Log Maintenance" to add service or repair history.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* ========================================================= */}
      {/* 7. Tab 5: REPORTS & EXCEL/PRINT                           */}
      {/* (Requirement 3: Department & Sub-Branch Filters in Reports) */}
      {/* ========================================================= */}
      {!loading && activeTab === 'reports' && (
        <Box>
          <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2 }}>
              Generate Departmental Inventory Reports
            </Typography>

            <Grid container spacing={2} sx={{ mb: 3 }}>
              {/* Report Type */}
              <Grid size={{ xs: 12, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Report Type</InputLabel>
                  <Select
                    value={reportType}
                    label="Report Type"
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <MenuItem value="laboverview">Laboratory Overview Report</MenuItem>
                    <MenuItem value="labwise">Lab-wise Equipment Report</MenuItem>
                    <MenuItem value="purchase">Purchase Order Report</MenuItem>
                    <MenuItem value="maintenance">Maintenance History Report</MenuItem>
                    <MenuItem value="status">Equipment Status Report</MenuItem>
                    <MenuItem value="category">Category-wise Report</MenuItem>
                    <MenuItem value="cost">Cost Analysis Report</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Requirement 3: Department Filter in Reports */}
              <Grid size={{ xs: 12, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Department Filter</InputLabel>
                  <Select
                    value={reportDepartment}
                    label="Department Filter"
                    onChange={(e) => {
                      setReportDepartment(e.target.value);
                      setReportSubBranch('ALL');
                    }}
                  >
                    <MenuItem value="ALL">All Departments</MenuItem>
                    {DEPARTMENTS.map((dept) => (
                      <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Requirement 3: Branch / Sub-Branch Filter in Reports */}
              <Grid size={{ xs: 12, md: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Branch / Sub-Branch</InputLabel>
                  <Select
                    value={reportSubBranch}
                    label="Branch / Sub-Branch"
                    onChange={(e) => setReportSubBranch(e.target.value)}
                  >
                    <MenuItem value="ALL">All Sub-Branches</MenuItem>
                    {reportSubBranchOptions.map((prog) => (
                      <MenuItem key={prog.code} value={prog.code}>
                        {prog.code} - {prog.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Filter by Lab */}
              <Grid size={{ xs: 12, md: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Filter by Laboratory</InputLabel>
                  <Select
                    value={reportLabFilter}
                    label="Filter by Laboratory"
                    onChange={(e) => setReportLabFilter(e.target.value)}
                  >
                    <MenuItem value="">All Laboratories</MenuItem>
                    {reportFilteredLabs.map((l) => (
                      <MenuItem key={l.id} value={l.id}>{l.name} {l.code ? `(${l.code})` : ''}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Year Filter */}
              <Grid size={{ xs: 12, md: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Year Filter</InputLabel>
                  <Select
                    value={reportYearFilter}
                    label="Year Filter"
                    onChange={(e) => setReportYearFilter(e.target.value)}
                  >
                    <MenuItem value="">All Years</MenuItem>
                    {['2027', '2026', '2025', '2024', '2023', '2022', '2021', '2020'].map((y) => (
                      <MenuItem key={y} value={y}>{y}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                startIcon={<ExcelIcon />}
                onClick={handleExportToExcel}
                sx={{ bgcolor: '#059669', '&:hover': { bgcolor: '#047857' }, fontWeight: 700, borderRadius: 2 }}
              >
                📊 Export to Excel
              </Button>
              <Button
                variant="outlined"
                startIcon={<PrintIcon />}
                onClick={() => window.print()}
                sx={{ fontWeight: 700, borderRadius: 2 }}
              >
                🖨️ Print Report
              </Button>
            </Box>
          </Paper>

          {/* Report Preview Surface */}
          <Paper elevation={1} sx={{ p: 4, borderRadius: 3, bgcolor: '#ffffff' }}>
            <Box sx={{ borderBottom: '2px solid #0a4d68', pb: 2, mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#0a4d68' }}>
                {reportType === 'laboverview' && 'Laboratory Overview Report'}
                {reportType === 'labwise' && 'Lab-Wise Equipment Inventory Report'}
                {reportType === 'purchase' && 'Purchase Orders & Asset Acquisition Report'}
                {reportType === 'maintenance' && 'Equipment Service & Maintenance Report'}
                {reportType === 'status' && 'Equipment Operational Status Report'}
                {reportType === 'category' && 'Category-Wise Asset Valuation Report'}
                {reportType === 'cost' && 'Total Equipment & Maintenance Cost Analysis'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Department: <strong>{reportDepartment === 'ALL' ? 'All Departments' : reportDepartment}</strong> | Sub-Branch: <strong>{reportSubBranch === 'ALL' ? 'All Sub-Branches' : reportSubBranch}</strong> | Academic Cycle: <strong>{selectedAcademicYear || 'All Cycles'}</strong> | Generated On: {new Date().toLocaleDateString()}
              </Typography>
            </Box>

            {/* Render Preview according to Report Type */}
            {reportType === 'laboverview' && (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Lab Code</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Laboratory Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Level</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Sub-Branches</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Faculty In-Charge</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Area (sq.ft)</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Equipment</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Investment (₹)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportFilteredLabs.map((l) => (
                      <TableRow key={l.id}>
                        <TableCell><Chip size="small" label={l.code || 'N/A'} /></TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{l.name}</TableCell>
                        <TableCell>{l.department}</TableCell>
                        <TableCell><Chip size="small" label={l.level || 'UG & PG'} variant="outlined" /></TableCell>
                        <TableCell>
                          {(l.subBranches && l.subBranches.length > 0)
                            ? l.subBranches.map((b) => <Chip key={b} size="small" label={b} sx={{ mr: 0.5 }} />)
                            : 'All'}
                        </TableCell>
                        <TableCell>{l.incharge ? l.incharge.replace(/\s*\([^)]*\)\s*/g, '').trim() : 'Not Assigned'}</TableCell>
                        <TableCell>{l.floorArea?.toLocaleString() || 0}</TableCell>
                        <TableCell>{l.equipmentCount || 0}</TableCell>
                        <TableCell>₹{((l.investment || 0) / 100000).toFixed(2)}L</TableCell>
                      </TableRow>
                    ))}
                    {reportFilteredLabs.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={9} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                          No laboratories found matching current report filters.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {reportType === 'labwise' && (
              <Box>
                {reportFilteredLabs.map((l) => {
                  const labEq = reportFilteredEquipment.filter((e) => e.labId === l.id);
                  const totalVal = labEq.reduce((sum, e) => sum + (e.cost || 0), 0);
                  return (
                    <Box key={l.id} sx={{ mb: 4 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f8fafc', p: 1.5, borderRadius: 2, mb: 1.5 }}>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                            {l.name} {l.code ? `(${l.code})` : ''} - {l.department}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Level: {l.level || 'UG & PG'} | Branches: {(l.subBranches || []).join(', ') || 'Core'}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#059669' }}>
                          Total Value: ₹{totalVal.toLocaleString()} ({labEq.length} items)
                        </Typography>
                      </Box>
                      <TableContainer>
                        <Table size="small">
                          <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Deadstock No.</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Purchase Cost</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {labEq.map((eq) => (
                              <TableRow key={eq.id}>
                                <TableCell>{eq.equipmentCode || eq.id}</TableCell>
                                <TableCell>{eq.deadstockNo || '—'}</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>{eq.name}</TableCell>
                                <TableCell>{eq.category || 'Other'}</TableCell>
                                <TableCell>{renderStatusBadge(eq.status)}</TableCell>
                                <TableCell>₹{(eq.cost || 0).toLocaleString()}</TableCell>
                              </TableRow>
                            ))}
                            {labEq.length === 0 && (
                              <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                                  No equipment registered for this laboratory.
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  );
                })}
              </Box>
            )}

            {reportType === 'purchase' && (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>PO Number</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Purchase Date</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Equipment Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Laboratory</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Supplier</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Amount (₹)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportFilteredEquipment.map((eq) => (
                      <TableRow key={eq.id}>
                        <TableCell sx={{ fontWeight: 700 }}>{eq.purchaseOrder || 'N/A'}</TableCell>
                        <TableCell>{eq.purchaseDate ? eq.purchaseDate.split('T')[0] : 'N/A'}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{eq.name}</TableCell>
                        <TableCell>{eq.lab?.name || 'N/A'}</TableCell>
                        <TableCell>{eq.lab?.department || 'N/A'}</TableCell>
                        <TableCell>{eq.supplier || 'N/A'}</TableCell>
                        <TableCell>₹{(eq.cost || 0).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                    {reportFilteredEquipment.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                          No purchase order records found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {reportType === 'maintenance' && (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Equipment</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Laboratory</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Performed By</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Next Due</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Cost (₹)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {maintenanceList.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell>{m.date ? m.date.split('T')[0] : 'N/A'}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{m.equipment?.name || 'N/A'}</TableCell>
                        <TableCell>{m.equipment?.lab?.name || 'N/A'}</TableCell>
                        <TableCell><Chip label={m.type} size="small" /></TableCell>
                        <TableCell>{m.performedBy || 'N/A'}</TableCell>
                        <TableCell>{m.nextDate ? m.nextDate.split('T')[0] : 'N/A'}</TableCell>
                        <TableCell>₹{(m.cost || 0).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                    {maintenanceList.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                          No maintenance records found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {reportType === 'status' && (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Equipment</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>ID / Deadstock</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Laboratory</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportFilteredEquipment.map((eq) => (
                      <TableRow key={eq.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{eq.name}</TableCell>
                        <TableCell>{eq.equipmentCode || eq.deadstockNo || '—'}</TableCell>
                        <TableCell>{eq.lab?.name || '—'}</TableCell>
                        <TableCell>{eq.category || 'Other'}</TableCell>
                        <TableCell>{eq.location || '—'}</TableCell>
                        <TableCell>{renderStatusBadge(eq.status)}</TableCell>
                      </TableRow>
                    ))}
                    {reportFilteredEquipment.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                          No equipment records found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {reportType === 'category' && (
              <Box>
                {CATEGORIES.map((cat) => {
                  const catEq = reportFilteredEquipment.filter((e) => e.category === cat);
                  if (catEq.length === 0) return null;
                  return (
                    <Box key={cat} sx={{ mb: 3 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0a4d68', mb: 1 }}>
                        📂 {cat} ({catEq.length} items)
                      </Typography>
                      <TableContainer>
                        <Table size="small">
                          <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 700 }}>Equipment</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Laboratory</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Manufacturer</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Cost</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {catEq.map((eq) => (
                              <TableRow key={eq.id}>
                                <TableCell sx={{ fontWeight: 600 }}>{eq.name}</TableCell>
                                <TableCell>{eq.lab?.name || '—'}</TableCell>
                                <TableCell>{eq.manufacturer || '—'}</TableCell>
                                <TableCell>₹{(eq.cost || 0).toLocaleString()}</TableCell>
                                <TableCell>{renderStatusBadge(eq.status)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  );
                })}
              </Box>
            )}

            {reportType === 'cost' && (
              <TableContainer>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Equipment Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Laboratory</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Purchase Cost (₹)</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Maintenance Cost (₹)</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Total Cost (₹)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportFilteredEquipment.map((eq) => {
                      const eqMaintCost = maintenanceList
                        .filter((m) => m.equipmentId === eq.id)
                        .reduce((sum, m) => sum + (m.cost || 0), 0);
                      return (
                        <TableRow key={eq.id}>
                          <TableCell sx={{ fontWeight: 600 }}>{eq.name}</TableCell>
                          <TableCell>{eq.lab?.name || '—'}</TableCell>
                          <TableCell>{eq.lab?.department || '—'}</TableCell>
                          <TableCell>₹{(eq.cost || 0).toLocaleString()}</TableCell>
                          <TableCell>₹{eqMaintCost.toLocaleString()}</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#059669' }}>
                            ₹{((eq.cost || 0) + eqMaintCost).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {reportFilteredEquipment.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                          No equipment cost data found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Box>
      )}

      {/* ========================================================= */}
      {/* 8. DIALOG: ADD / EDIT LABORATORY                          */}
      {/* (Requirement 1: Level + Custom Sub-Branches Multi-Select) */}
      {/* ========================================================= */}
      <Dialog open={labDialogOpen} onClose={() => setLabDialogOpen(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleSaveLab}>
          <DialogTitle sx={{ bgcolor: '#0a4d68', color: 'white', fontWeight: 700 }}>
            {editingLabId ? 'Edit Laboratory Record' : 'Add New Laboratory'}
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 1 }}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Laboratory Name"
                  placeholder="e.g. Thermodynamics Laboratory"
                  value={labFormData.name}
                  onChange={(e) => setLabFormData({ ...labFormData, name: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Laboratory Code"
                  placeholder="e.g. ME-LAB-01"
                  value={labFormData.code}
                  onChange={(e) => setLabFormData({ ...labFormData, code: e.target.value })}
                />
              </Grid>

              {/* Requirement 2: Academic Year dropdown */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Academic Year</InputLabel>
                  <Select
                    value={labFormData.academicYear}
                    label="Academic Year"
                    onChange={(e) => setLabFormData({ ...labFormData, academicYear: e.target.value })}
                  >
                    {academicYears.map((yr) => {
                      const meta = getRelativeYearMeta(yr, activeYear);
                      return (
                        <MenuItem key={yr} value={yr}>
                          {yr} {meta.isCAY ? '★ (Current Active Year - CAY)' : ''}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              </Grid>

              {/* Requirement 3: Department selector */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={labFormData.department}
                    label="Department"
                    onChange={(e) => handleLabDepartmentChange(e.target.value)}
                  >
                    {DEPARTMENTS.map((dept) => (
                      <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Requirement 1: UG/PG Level Classification */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Academic Level / Program Type</InputLabel>
                  <Select
                    value={labFormData.level || 'UG & PG'}
                    label="Academic Level / Program Type"
                    onChange={(e) => setLabFormData({ ...labFormData, level: e.target.value })}
                  >
                    {LAB_LEVELS.map((lvl) => (
                      <MenuItem key={lvl} value={lvl}>{lvl}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Requirement 1, 2 & 3: Searchable Combobox for Faculty In-Charge (Teaching Faculty strictly, name-only display) */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  id="faculty-incharge-select"
                  options={deptFacultyList}
                  loading={fetchingDeptFaculty}
                  disabled={fetchingDeptFaculty}
                  value={
                    deptFacultyList.find(
                      (item) => item.id === labFormData.inchargeFacultyId || item.fullName.toLowerCase() === (labFormData.incharge || '').replace(/\s*\([^)]*\)\s*/g, '').trim().toLowerCase()
                    ) || (labFormData.incharge ? {
                      id: labFormData.inchargeFacultyId || 'custom',
                      fullName: labFormData.incharge.replace(/\s*\([^)]*\)\s*/g, '').trim(),
                      displayText: labFormData.incharge.replace(/\s*\([^)]*\)\s*/g, '').trim(),
                      firstName: '',
                      lastName: '',
                      designation: '',
                      department: labFormData.department,
                    } : null)
                  }
                  onChange={(_, newValue) => {
                    const clean = newValue ? (newValue.fullName || newValue.displayText || '').replace(/\s*\([^)]*\)\s*/g, '').trim() : '';
                    setLabFormData({
                      ...labFormData,
                      inchargeFacultyId: newValue ? newValue.id : '',
                      incharge: clean,
                    });
                  }}
                  getOptionLabel={(option: any) => {
                    if (!option) return '';
                    if (typeof option === 'string') return option.replace(/\s*\([^)]*\)\s*/g, '').trim();
                    return (option.fullName || option.displayText || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
                  }}
                  isOptionEqualToValue={(option, val) => option.id === val.id || option.fullName === val.fullName}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Faculty In-Charge *"
                      placeholder={fetchingDeptFaculty ? `Loading ${labFormData.department} faculty...` : "Type to search teaching faculty..."}
                      helperText={
                        fetchingDeptFaculty
                          ? 'Loading faculty members...'
                          : deptFacultyList.length === 0
                          ? `No teaching faculty found for ${labFormData.department}`
                          : 'Teaching faculty in selected department'
                      }
                      slotProps={{
                        input: {
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {fetchingDeptFaculty ? <CircularProgress color="inherit" size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        },
                      }}
                    />
                  )}
                  noOptionsText={fetchingDeptFaculty ? 'Loading...' : `No teaching faculty found in ${labFormData.department}`}
                />
              </Grid>

              {/* Requirement 1, 2 & 3: Searchable Combobox for Laboratory Assistant (Non-Teaching/Technical Staff strictly, name-only display) */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  id="laboratory-assistant-select"
                  options={assistantList}
                  value={
                    assistantList.find(
                      (item) => item.id === labFormData.assistantFacultyId || item.fullName.toLowerCase() === (labFormData.assistant || '').replace(/\s*\([^)]*\)\s*/g, '').trim().toLowerCase()
                    ) || (labFormData.assistant ? {
                      id: labFormData.assistantFacultyId || 'custom',
                      fullName: labFormData.assistant.replace(/\s*\([^)]*\)\s*/g, '').trim(),
                      displayText: labFormData.assistant.replace(/\s*\([^)]*\)\s*/g, '').trim(),
                      firstName: '',
                      lastName: '',
                      designation: '',
                      department: '',
                    } : null)
                  }
                  onChange={(_, newValue) => {
                    const clean = newValue ? (newValue.fullName || newValue.displayText || '').replace(/\s*\([^)]*\)\s*/g, '').trim() : '';
                    setLabFormData({
                      ...labFormData,
                      assistantFacultyId: newValue ? newValue.id : '',
                      assistant: clean,
                    });
                  }}
                  getOptionLabel={(option: any) => {
                    if (!option) return '';
                    if (typeof option === 'string') return option.replace(/\s*\([^)]*\)\s*/g, '').trim();
                    return (option.fullName || option.displayText || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
                  }}
                  isOptionEqualToValue={(option, val) => option.id === val.id || option.fullName === val.fullName}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Laboratory Assistant *"
                      placeholder="Type to search assistant..."
                      helperText="Non-teaching technical & lab assistant staff"
                      slotProps={{
                        input: {
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {assistantList.length === 0 ? <CircularProgress color="inherit" size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        },
                      }}
                    />
                  )}
                  noOptionsText={assistantList.length === 0 ? 'Loading staff directory...' : 'No non-teaching assistants found'}
                />
              </Grid>

              {/* Requirement 1: Custom Multi-Selector for Branch Sub-Branches */}
              <Grid size={{ xs: 12 }}>
                <Box sx={{ border: '1px solid #cbd5e1', borderRadius: 2.5, p: 2, bgcolor: '#f8fafc' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SubBranchIcon sx={{ color: '#088395', fontSize: 20 }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                          Branch Sub-Branches (Associated Degree Programs) *
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        Select all degree programs that utilize this laboratory facility. Primary department branch is included by default.
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <Button size="small" variant="text" onClick={handleSelectAllSubBranches} sx={{ fontSize: '0.75rem', py: 0.2 }}>
                        Select All
                      </Button>
                      <Button size="small" variant="text" color="inherit" onClick={handleClearAllSubBranches} sx={{ fontSize: '0.75rem', py: 0.2 }}>
                        Clear
                      </Button>
                      <Button size="small" variant="text" color="primary" onClick={handleResetToPrimarySubBranch} sx={{ fontSize: '0.75rem', py: 0.2 }}>
                        Primary Only
                      </Button>
                    </Stack>
                  </Box>

                  {/* Sub-branch search field */}
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Search sub-branches by code, title, degree..."
                    value={subBranchSearch}
                    onChange={(e) => setSubBranchSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mb: 1.5, bgcolor: 'white' }}
                  />

                  {/* Selected Chips View */}
                  {labFormData.subBranches.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mb: 1.5 }}>
                      {labFormData.subBranches.map((code) => {
                        const prog = deptSubBranches.find((p) => p.code === code);
                        const label = prog ? `${prog.code} (${prog.level})` : code;
                        return (
                          <Chip
                            key={code}
                            size="small"
                            label={label}
                            color="primary"
                            onDelete={() => handleToggleSubBranch(code)}
                            sx={{ fontWeight: 600 }}
                          />
                        );
                      })}
                    </Box>
                  )}

                  {/* Checkbox List */}
                  <Paper
                    variant="outlined"
                    sx={{
                      maxHeight: 180,
                      overflowY: 'auto',
                      bgcolor: 'white',
                      borderRadius: 1.5,
                      p: 0.5,
                    }}
                  >
                    {fetchingSubBranches ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
                        <CircularProgress size={18} sx={{ mr: 1 }} />
                        <Typography variant="body2" color="text.secondary">Loading sub-branches for {labFormData.department}...</Typography>
                      </Box>
                    ) : filteredSubBranches.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                        No sub-branches found.
                      </Typography>
                    ) : (
                      filteredSubBranches.map((prog) => {
                        const isChecked = labFormData.subBranches.includes(prog.code);
                        const isPrimary = primarySubBranch?.code === prog.code;

                        return (
                          <Box
                            key={prog.id}
                            onClick={() => handleToggleSubBranch(prog.code)}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              p: 1,
                              borderRadius: 1,
                              cursor: 'pointer',
                              bgcolor: isChecked ? 'rgba(8, 131, 149, 0.08)' : 'transparent',
                              '&:hover': { bgcolor: 'rgba(8, 131, 149, 0.14)' },
                              transition: 'background-color 0.15s',
                              borderBottom: '1px solid #f1f5f9',
                            }}
                          >
                            <Checkbox checked={isChecked} size="small" sx={{ p: 0.5, mr: 1 }} />
                            <Box sx={{ flexGrow: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip
                                  size="small"
                                  label={prog.code}
                                  sx={{
                                    bgcolor: prog.level === 'UG' ? '#e0f2fe' : '#fef3c7',
                                    color: prog.level === 'UG' ? '#0369a1' : '#b45309',
                                    fontWeight: 700,
                                    fontSize: '0.7rem',
                                    height: 20,
                                  }}
                                />
                                <Typography variant="body2" sx={{ fontWeight: isChecked ? 700 : 500 }}>
                                  {prog.name}
                                </Typography>
                                {isPrimary && (
                                  <Chip
                                    size="small"
                                    label="Primary"
                                    color="success"
                                    variant="outlined"
                                    sx={{ fontSize: '0.65rem', height: 18, fontWeight: 700 }}
                                  />
                                )}
                              </Box>
                              {prog.specialization && (
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', ml: 0.5 }}>
                                  Specialization: {prog.specialization}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        );
                      })
                    )}
                  </Paper>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Floor Area (sq.ft)"
                  type="number"
                  placeholder="e.g. 1200"
                  value={labFormData.floorArea}
                  onChange={(e) => setLabFormData({ ...labFormData, floorArea: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Student Capacity"
                  type="number"
                  placeholder="e.g. 30"
                  value={labFormData.capacity}
                  onChange={(e) => setLabFormData({ ...labFormData, capacity: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Building / Floor Location"
                  placeholder="e.g. Ground Floor, Mechanical Sciences Block"
                  value={labFormData.location}
                  onChange={(e) => setLabFormData({ ...labFormData, location: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Laboratory Description & Objectives"
                  placeholder="Enter details of lab equipment, curriculum focus, and practical coursework..."
                  value={labFormData.description}
                  onChange={(e) => setLabFormData({ ...labFormData, description: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, bgcolor: '#f8fafc' }}>
            <Button onClick={() => setLabDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: '#088395', px: 3, fontWeight: 700 }}>
              {editingLabId ? 'Save Changes' : 'Create Laboratory'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ========================================================= */}
      {/* 9. DIALOG: ADD / EDIT EQUIPMENT                           */}
      {/* ========================================================= */}
      <Dialog open={eqDialogOpen} onClose={() => setEqDialogOpen(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleSaveEquipment}>
          <DialogTitle sx={{ bgcolor: '#0a4d68', color: 'white', fontWeight: 700 }}>
            {editingEqId ? 'Edit Equipment Details' : 'Register New Equipment'}
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 1 }}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Equipment Name"
                  value={eqFormData.name}
                  onChange={(e) => setEqFormData({ ...eqFormData, name: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Deadstock Register No."
                  placeholder="e.g. DS/2024/001"
                  value={eqFormData.deadstockNo}
                  onChange={(e) => setEqFormData({ ...eqFormData, deadstockNo: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Equipment ID / Code"
                  placeholder="e.g. EQ/ME/01"
                  value={eqFormData.id}
                  onChange={(e) => setEqFormData({ ...eqFormData, id: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Laboratory</InputLabel>
                  <Select
                    value={eqFormData.labId}
                    label="Laboratory"
                    onChange={(e) => setEqFormData({ ...eqFormData, labId: e.target.value })}
                  >
                    {labs.map((l) => (
                      <MenuItem key={l.id} value={l.id}>{l.name} {l.code ? `(${l.code})` : ''}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={eqFormData.category}
                    label="Category"
                    onChange={(e) => setEqFormData({ ...eqFormData, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <MenuItem key={c} value={c}>{c}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={eqFormData.status}
                    label="Status"
                    onChange={(e) => setEqFormData({ ...eqFormData, status: e.target.value })}
                  >
                    <MenuItem value="working">Working</MenuItem>
                    <MenuItem value="maintenance">Under Maintenance</MenuItem>
                    <MenuItem value="faulty">Faulty</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Manufacturer / Brand"
                  value={eqFormData.manufacturer}
                  onChange={(e) => setEqFormData({ ...eqFormData, manufacturer: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Model Number"
                  value={eqFormData.model}
                  onChange={(e) => setEqFormData({ ...eqFormData, model: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Purchase Date"
                  InputLabelProps={{ shrink: true }}
                  value={eqFormData.purchaseDate}
                  onChange={(e) => setEqFormData({ ...eqFormData, purchaseDate: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Purchase Order No."
                  placeholder="e.g. PO/2024/001"
                  value={eqFormData.purchaseOrder}
                  onChange={(e) => setEqFormData({ ...eqFormData, purchaseOrder: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Purchase Cost (₹)"
                  value={eqFormData.cost}
                  onChange={(e) => setEqFormData({ ...eqFormData, cost: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Supplier / Vendor"
                  value={eqFormData.supplier}
                  onChange={(e) => setEqFormData({ ...eqFormData, supplier: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Location in Lab"
                  placeholder="e.g. Rack 3, Bay B"
                  value={eqFormData.location}
                  onChange={(e) => setEqFormData({ ...eqFormData, location: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Description & Specifications"
                  value={eqFormData.description}
                  onChange={(e) => setEqFormData({ ...eqFormData, description: e.target.value })}
                />
              </Grid>

              {/* Document Attachments Section */}
              <Grid size={{ xs: 12 }}>
                <Paper sx={{ p: 2.5, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68', mb: 2 }}>
                    📎 Document Attachments
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>Purchase Order (PO PDF)</Typography>
                      <Button
                        variant="outlined"
                        component="label"
                        size="small"
                        fullWidth
                        startIcon={<UploadIcon />}
                        sx={{ mt: 0.5 }}
                      >
                        {uploadingFileType === 'poFile' ? 'Uploading...' : 'Upload PO'}
                        <input type="file" accept=".pdf" hidden onChange={(e) => handleFileUpload(e, 'poFile')} />
                      </Button>
                      {eqFormData.attachments?.poFile && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                          <Typography variant="caption" color="primary" noWrap>✓ PO Document Attached</Typography>
                          <IconButton size="small" color="error" onClick={() => handleRemoveAttachment('poFile')}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>Equipment Photo (JPG/PNG)</Typography>
                      <Button
                        variant="outlined"
                        component="label"
                        size="small"
                        fullWidth
                        startIcon={<UploadIcon />}
                        sx={{ mt: 0.5 }}
                      >
                        {uploadingFileType === 'image' ? 'Uploading...' : 'Upload Image'}
                        <input type="file" accept="image/*" hidden onChange={(e) => handleFileUpload(e, 'image')} />
                      </Button>
                      {eqFormData.attachments?.image && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                          <Typography variant="caption" color="primary" noWrap>✓ Photo Attached</Typography>
                          <IconButton size="small" color="error" onClick={() => handleRemoveAttachment('image')}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>Invoice / Bill PDF</Typography>
                      <Button
                        variant="outlined"
                        component="label"
                        size="small"
                        fullWidth
                        startIcon={<UploadIcon />}
                        sx={{ mt: 0.5 }}
                      >
                        {uploadingFileType === 'invoice' ? 'Uploading...' : 'Upload Invoice'}
                        <input type="file" accept=".pdf" hidden onChange={(e) => handleFileUpload(e, 'invoice')} />
                      </Button>
                      {eqFormData.attachments?.invoice && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                          <Typography variant="caption" color="primary" noWrap>✓ Invoice Attached</Typography>
                          <IconButton size="small" color="error" onClick={() => handleRemoveAttachment('invoice')}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>User Manual PDF</Typography>
                      <Button
                        variant="outlined"
                        component="label"
                        size="small"
                        fullWidth
                        startIcon={<UploadIcon />}
                        sx={{ mt: 0.5 }}
                      >
                        {uploadingFileType === 'manual' ? 'Uploading...' : 'Upload Manual'}
                        <input type="file" accept=".pdf" hidden onChange={(e) => handleFileUpload(e, 'manual')} />
                      </Button>
                      {eqFormData.attachments?.manual && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                          <Typography variant="caption" color="primary" noWrap>✓ Manual Attached</Typography>
                          <IconButton size="small" color="error" onClick={() => handleRemoveAttachment('manual')}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, bgcolor: '#f8fafc' }}>
            <Button onClick={() => setEqDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: '#088395', px: 3, fontWeight: 700 }}>
              {editingEqId ? 'Save Changes' : 'Register Equipment'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ========================================================= */}
      {/* 10. DIALOG: VIEW EQUIPMENT DETAILS                        */}
      {/* ========================================================= */}
      <Dialog open={Boolean(viewEquipment)} onClose={() => setViewEquipment(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#0a4d68', color: 'white', fontWeight: 700 }}>
          Equipment Details & Technical Specifications
        </DialogTitle>
        <DialogContent sx={{ p: 3, mt: 1 }}>
          {viewEquipment && (() => {
            let attachmentsObj: any = {};
            try {
              attachmentsObj = viewEquipment.attachments ? (typeof viewEquipment.attachments === 'string' ? JSON.parse(viewEquipment.attachments) : viewEquipment.attachments) : {};
            } catch {
              attachmentsObj = {};
            }

            return (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: '#0a4d68' }}>
                      {viewEquipment.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Laboratory: {viewEquipment.lab?.name || '—'} ({viewEquipment.lab?.department || '—'})
                    </Typography>
                  </Box>
                  <Box>{renderStatusBadge(viewEquipment.status)}</Box>
                </Box>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Deadstock Register No.</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#088395' }}>
                      {viewEquipment.deadstockNo || 'N/A'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Equipment Code / ID</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {viewEquipment.equipmentCode || 'N/A'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Category</Typography>
                    <Typography variant="body1">{viewEquipment.category || 'Other'}</Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Purchase Cost</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#059669' }}>
                      ₹{(viewEquipment.cost || 0).toLocaleString()}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Purchase Date</Typography>
                    <Typography variant="body1">
                      {viewEquipment.purchaseDate ? viewEquipment.purchaseDate.split('T')[0] : 'N/A'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Purchase Order (PO)</Typography>
                    <Typography variant="body1">{viewEquipment.purchaseOrder || 'N/A'}</Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Manufacturer</Typography>
                    <Typography variant="body1">{viewEquipment.manufacturer || 'N/A'}</Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Model</Typography>
                    <Typography variant="body1">{viewEquipment.model || 'N/A'}</Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">Location in Lab</Typography>
                    <Typography variant="body1">{viewEquipment.location || 'N/A'}</Typography>
                  </Grid>
                </Grid>

                {viewEquipment.description && (
                  <Paper sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#0a4d68' }}>SPECIFICATIONS & DESCRIPTION</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>{viewEquipment.description}</Typography>
                  </Paper>
                )}

                {/* Attachments Section */}
                {Object.keys(attachmentsObj).length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Attached Documents:</Typography>
                    <Stack direction="row" spacing={1.5} flexWrap="wrap">
                      {attachmentsObj.poFile && (
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<AttachFileIcon />}
                          href={attachmentsObj.poFile}
                          target="_blank"
                        >
                          PO Document
                        </Button>
                      )}
                      {attachmentsObj.image && (
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<AttachFileIcon />}
                          href={attachmentsObj.image}
                          target="_blank"
                        >
                          Photo
                        </Button>
                      )}
                      {attachmentsObj.invoice && (
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<AttachFileIcon />}
                          href={attachmentsObj.invoice}
                          target="_blank"
                        >
                          Invoice / Bill
                        </Button>
                      )}
                      {attachmentsObj.manual && (
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<AttachFileIcon />}
                          href={attachmentsObj.manual}
                          target="_blank"
                        >
                          User Manual
                        </Button>
                      )}
                    </Stack>
                  </Box>
                )}
              </Box>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, bgcolor: '#f8fafc' }}>
          <Button onClick={() => setViewEquipment(null)} color="primary" variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* ========================================================= */}
      {/* 11. DIALOG: ADD MAINTENANCE RECORD                         */}
      {/* ========================================================= */}
      <Dialog open={maintDialogOpen} onClose={() => setMaintDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSaveMaintenance}>
          <DialogTitle sx={{ bgcolor: '#0a4d68', color: 'white', fontWeight: 700 }}>
            Log Equipment Maintenance / Service
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 1 }}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth required>
                  <InputLabel>Equipment</InputLabel>
                  <Select
                    value={maintFormData.equipmentId}
                    label="Equipment"
                    onChange={(e) => setMaintFormData({ ...maintFormData, equipmentId: e.target.value })}
                  >
                    {equipmentList.map((eq) => (
                      <MenuItem key={eq.id} value={eq.id}>
                        {eq.name} {eq.equipmentCode ? `(${eq.equipmentCode})` : ''} - {eq.lab?.name || ''}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Maintenance Type</InputLabel>
                  <Select
                    value={maintFormData.type}
                    label="Maintenance Type"
                    onChange={(e) => setMaintFormData({ ...maintFormData, type: e.target.value })}
                  >
                    {MAINTENANCE_TYPES.map((t) => (
                      <MenuItem key={t} value={t}>{t}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Date Performed"
                  InputLabelProps={{ shrink: true }}
                  value={maintFormData.date}
                  onChange={(e) => setMaintFormData({ ...maintFormData, date: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Performed By (Engineer/Vendor)"
                  placeholder="e.g. Service Tech / John Doe"
                  value={maintFormData.performedBy}
                  onChange={(e) => setMaintFormData({ ...maintFormData, performedBy: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="date"
                  label="Next Due Date"
                  InputLabelProps={{ shrink: true }}
                  value={maintFormData.nextDate}
                  onChange={(e) => setMaintFormData({ ...maintFormData, nextDate: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Cost (₹)"
                  value={maintFormData.cost}
                  onChange={(e) => setMaintFormData({ ...maintFormData, cost: e.target.value })}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={3}
                  label="Work Performed / Service Notes"
                  placeholder="Details of calibration, parts replaced, or inspection findings..."
                  value={maintFormData.notes}
                  onChange={(e) => setMaintFormData({ ...maintFormData, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5, bgcolor: '#f8fafc' }}>
            <Button onClick={() => setMaintDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: '#088395', px: 3, fontWeight: 700 }}>
              Save Record
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ========================================================= */}
      {/* 12. DIALOG: VIEW MAINTENANCE DETAILS                      */}
      {/* ========================================================= */}
      <Dialog open={Boolean(viewMaintenance)} onClose={() => setViewMaintenance(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#0a4d68', color: 'white', fontWeight: 700 }}>
          Maintenance Record Details
        </DialogTitle>
        <DialogContent sx={{ p: 3, mt: 1 }}>
          {viewMaintenance && (
            <Stack spacing={2}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                {viewMaintenance.equipment?.name || 'Equipment'}
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Type</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{viewMaintenance.type}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Date Performed</Typography>
                  <Typography variant="body2">{viewMaintenance.date ? viewMaintenance.date.split('T')[0] : 'N/A'}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Performed By</Typography>
                  <Typography variant="body2">{viewMaintenance.performedBy || 'N/A'}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Next Due Date</Typography>
                  <Typography variant="body2">{viewMaintenance.nextDate ? viewMaintenance.nextDate.split('T')[0] : 'N/A'}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" color="text.secondary">Cost</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#059669' }}>₹{(viewMaintenance.cost || 0).toLocaleString()}</Typography>
                </Grid>
              </Grid>
              <Paper sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#0a4d68' }}>NOTES / WORK PERFORMED</Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>{viewMaintenance.notes || 'No notes provided.'}</Typography>
              </Paper>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, bgcolor: '#f8fafc' }}>
          <Button onClick={() => setViewMaintenance(null)} color="primary" variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Global Snackbar notification */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default DepartmentLaboratories;
