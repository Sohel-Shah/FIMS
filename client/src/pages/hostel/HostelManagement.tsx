// client/src/pages/hostel/HostelManagement.tsx
// COEP Tech Hostel — Admission, Merit List & Room Allotment System
// Styled to match FIMS Theme (Navy #0d1b4c, Maroon #a91d3a, Slate & Crisp MUI components)
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import type { RootState } from '../../store/store';
import {
  Box, Typography, Paper, Chip, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Select, MenuItem,
  FormControl, InputLabel, Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, LinearProgress, Avatar, Stack, Card, CardContent, CardHeader,
  Switch, FormControlLabel, Tabs, Tab, Autocomplete, CircularProgress, Alert
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Dashboard as DashboardIcon, Apartment as InfraIcon,
  AssignmentTurnedIn as AdmissionsIcon, Autorenew as PromotionIcon,
  MeetingRoom as RoomsIcon, PeopleAlt as StudentsIcon,
  Payment as FeesIcon, Restaurant as MessIcon,
  LocalLaundryService as LaundryIcon, Build as AssetsIcon,
  Badge as VisitorsIcon, ReportProblem as ComplaintsIcon,
  Assessment as ReportsIcon, Add as AddIcon, Bed as BedIcon,
  Print as PrintIcon, Visibility,
  Hotel as HotelIcon, Search as SearchIcon
} from '@mui/icons-material';

// ─── Types ───────────────────────────────────────────────────────────────────
type StudentStatus = 'Active' | 'Applied' | 'Waiting List' | 'Rejected' | 'Alumni';
type BedStatus = 'vacant' | 'occupied' | 'reserved' | 'maintenance';
type ComplaintStatus = 'Open' | 'In Progress' | 'Resolved';
type LaundryStatus = 'Issued' | 'Washing' | 'Ready' | 'Collected';

interface Student {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  category: 'OPEN' | 'SC' | 'ST' | 'OBC' | 'EWS' | 'VJNT';
  branch: string;
  year: string;
  cgpa: number;
  backlogs: string;
  familyIncome: number;
  address: string;
  guardianName: string;
  guardianContact: string;
  status: StudentStatus;
  room: string | null;
  bed: number | null;
  admNo: string | null;
  feesPaid: number;
  phone?: string;
  renewalStatus?: string;
}

interface RoomBed {
  no: number;
  studentId: string | null;
  status: BedStatus;
}

interface Room {
  id: string;
  hostelId: string;
  floorLabel: string;
  roomNumber: string;
  capacity: number;
  condition: 'Good' | 'Fair' | 'Under Repair';
  beds: RoomBed[];
}

interface Hostel {
  id: string;
  name: string;
  code: string;
  location: string;
  inCharge: string;
  phone: string;
  email: string;
  capacity: number;
}

interface MessStockItem {
  id: string;
  item: string;
  category: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
  supplier: string;
}

interface Visitor {
  id: string;
  visitorName: string;
  relation: string;
  studentName: string;
  room: string;
  date: string;
  timeIn: string;
  timeOut: string;
}

interface Asset {
  id: string;
  name: string;
  hostelId: string;
  location: string;
  condition: 'Good' | 'Fair' | 'Maintenance Required';
  lastServiced: string;
}

interface Complaint {
  id: string;
  studentName: string;
  room: string;
  type: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  status: ComplaintStatus;
  date: string;
}

interface LaundryToken {
  id: string;
  studentName: string;
  room: string;
  items: number;
  issuedDate: string;
  status: LaundryStatus;
}

// ─── Initial Seed Data ────────────────────────────────────────────────────────
const HOSTELS: Hostel[] = [
  { id: 'HST-BOYS', name: "Boys' Hostel Complex", code: 'B', location: 'North Campus, Near COEP Boat Club', inCharge: 'Dr. P. R. Dhamangaonkar (Chief Rector)', phone: '020-25507661', email: 'boyshostel@coeptech.ac.in', capacity: 750 },
  { id: 'HST-GIRLS', name: "Girls' Hostel Complex", code: 'G', location: 'South Campus, Near Metallurgy Dept', inCharge: 'Dr. Mrs. A. A. Agashe (Rector)', phone: '020-25507662', email: 'girlshostel@coeptech.ac.in', capacity: 490 },
];

const BRANCHES = [
  { code: 'CS', name: 'Computer Engineering' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'ENTC', name: 'Electronics & Telecommunication' },
  { code: 'MECH', name: 'Mechanical Engineering' },
  { code: 'CIVIL', name: 'Civil Engineering' },
  { code: 'ELEC', name: 'Electrical Engineering' },
  { code: 'META', name: 'Metallurgy & Materials Science' },
  { code: 'PROD', name: 'Production Engineering' },
  { code: 'AI_DS', name: 'AI & Data Science' },
];

const INIT_STUDENTS: Student[] = [
  { id: 'STU-001', name: 'Aditya S. Kulkarni', gender: 'Male', category: 'OPEN', branch: 'CS', year: 'Third Year', cgpa: 9.42, backlogs: '', familyIncome: 450000, address: 'Kothrud, Pune', guardianName: 'Shashikant Kulkarni', guardianContact: '9822100001', status: 'Active', room: 'B-G01', bed: 1, admNo: 'COEP/2627/CS/001', feesPaid: 42000, renewalStatus: 'Renewal Approved' },
  { id: 'STU-002', name: 'Pranav M. Deshmukh', gender: 'Male', category: 'OBC', branch: 'CS', year: 'Third Year', cgpa: 9.15, backlogs: '', familyIncome: 180000, address: 'Nashik, Maharashtra', guardianName: 'Madhukar Deshmukh', guardianContact: '9822100002', status: 'Active', room: 'B-G01', bed: 2, admNo: 'COEP/2627/CS/002', feesPaid: 42000, renewalStatus: 'Renewal Approved' },
  { id: 'STU-003', name: 'Siddharth R. Kamble', gender: 'Male', category: 'SC', branch: 'ENTC', year: 'Second Year', cgpa: 8.85, backlogs: '', familyIncome: 85000, address: 'Solapur, Maharashtra', guardianName: 'Rajendra Kamble', guardianContact: '9822100003', status: 'Active', room: 'B-101', bed: 1, admNo: 'COEP/2627/ENTC/001', feesPaid: 32000, renewalStatus: 'Renewal Pending' },
  { id: 'STU-004', name: 'Tanmay V. Pawar', gender: 'Male', category: 'ST', branch: 'MECH', year: 'Second Year', cgpa: 8.40, backlogs: '', familyIncome: 65000, address: 'Nandurbar, Maharashtra', guardianName: 'Vilas Pawar', guardianContact: '9822100004', status: 'Active', room: 'B-101', bed: 2, admNo: 'COEP/2627/MECH/001', feesPaid: 42000, renewalStatus: 'Renewal Approved' },
  { id: 'STU-005', name: 'Rohan D. Shinde', gender: 'Male', category: 'EWS', branch: 'CIVIL', year: 'Final Year', cgpa: 7.90, backlogs: '', familyIncome: 120000, address: 'Satara, Maharashtra', guardianName: 'Dilip Shinde', guardianContact: '9822100005', status: 'Active', room: 'B-G02', bed: 1, admNo: 'COEP/2627/CIVIL/001', feesPaid: 42000, renewalStatus: 'Seat Released' },
  { id: 'STU-006', name: 'Shruti A. Joshi', gender: 'Female', category: 'OPEN', branch: 'IT', year: 'Third Year', cgpa: 9.60, backlogs: '', familyIncome: 500000, address: 'Dombivli, Thane', guardianName: 'Anand Joshi', guardianContact: '9822100006', status: 'Active', room: 'G-G01', bed: 1, admNo: 'COEP/2627/IT/001', feesPaid: 42000, renewalStatus: 'Renewal Approved' },
  { id: 'STU-007', name: 'Ananya R. Gaikwad', gender: 'Female', category: 'SC', branch: 'CS', year: 'Third Year', cgpa: 9.20, backlogs: '', familyIncome: 90000, address: 'Kolhapur, Maharashtra', guardianName: 'Ramesh Gaikwad', guardianContact: '9822100007', status: 'Active', room: 'G-G01', bed: 2, admNo: 'COEP/2627/CS/003', feesPaid: 42000, renewalStatus: 'Renewal Approved' },
  { id: 'STU-008', name: 'Neha S. Patil', gender: 'Female', category: 'OBC', branch: 'ENTC', year: 'Second Year', cgpa: 8.90, backlogs: '', familyIncome: 150000, address: 'Sangli, Maharashtra', guardianName: 'Sanjay Patil', guardianContact: '9822100008', status: 'Active', room: 'G-101', bed: 1, admNo: 'COEP/2627/ENTC/002', feesPaid: 35000, renewalStatus: 'Renewal Pending' },
  { id: 'STU-009', name: 'Pooja V. Jadhav', gender: 'Female', category: 'VJNT', branch: 'AI_DS', year: 'First Year', cgpa: 8.75, backlogs: '', familyIncome: 95000, address: 'Aurangabad, Maharashtra', guardianName: 'Vijay Jadhav', guardianContact: '9822100009', status: 'Active', room: 'G-101', bed: 2, admNo: 'COEP/2627/AI_DS/001', feesPaid: 42000, renewalStatus: 'Renewal Approved' },
  { id: 'STU-010', name: 'Omkar N. Bhosale', gender: 'Male', category: 'OPEN', branch: 'CS', year: 'First Year', cgpa: 9.30, backlogs: '', familyIncome: 380000, address: 'Nagpur, Maharashtra', guardianName: 'Nitin Bhosale', guardianContact: '9822100010', status: 'Applied', room: null, bed: null, admNo: null, feesPaid: 0, renewalStatus: 'Awaiting Results' },
  { id: 'STU-011', name: 'Saurabh B. More', gender: 'Male', category: 'OBC', branch: 'CS', year: 'First Year', cgpa: 8.95, backlogs: '', familyIncome: 110000, address: 'Ahmednagar, Maharashtra', guardianName: 'Baban More', guardianContact: '9822100011', status: 'Applied', room: null, bed: null, admNo: null, feesPaid: 0, renewalStatus: 'Renewal Pending' },
  { id: 'STU-012', name: 'Mayur K. Salve', gender: 'Male', category: 'SC', branch: 'CS', year: 'First Year', cgpa: 8.60, backlogs: '', familyIncome: 75000, address: 'Beed, Maharashtra', guardianName: 'Kishor Salve', guardianContact: '9822100012', status: 'Applied', room: null, bed: null, admNo: null, feesPaid: 0, renewalStatus: 'Renewal Pending' },
  { id: 'STU-013', name: 'Kavita M. Valvi', gender: 'Female', category: 'ST', branch: 'IT', year: 'First Year', cgpa: 8.50, backlogs: '', familyIncome: 55000, address: 'Dhule, Maharashtra', guardianName: 'Mansaram Valvi', guardianContact: '9822100013', status: 'Applied', room: null, bed: null, admNo: null, feesPaid: 0, renewalStatus: 'Renewal Pending' },
  { id: 'STU-014', name: 'Akshay T. Gholap', gender: 'Male', category: 'OPEN', branch: 'MECH', year: 'Second Year', cgpa: 5.75, backlogs: 'Fluid Mechanics', familyIncome: 250000, address: 'Jalgaon, Maharashtra', guardianName: 'Tukaram Gholap', guardianContact: '9822100014', status: 'Waiting List', room: null, bed: null, admNo: null, feesPaid: 0, renewalStatus: 'Renewal Pending' },
];

const INIT_ROOMS: Room[] = [
  { id: 'B-G01', hostelId: 'HST-BOYS', floorLabel: 'Ground Floor', roomNumber: 'B-G01', capacity: 3, condition: 'Good', beds: [{ no: 1, studentId: 'STU-001', status: 'occupied' }, { no: 2, studentId: 'STU-002', status: 'occupied' }, { no: 3, studentId: null, status: 'vacant' }] },
  { id: 'B-G02', hostelId: 'HST-BOYS', floorLabel: 'Ground Floor', roomNumber: 'B-G02', capacity: 3, condition: 'Good', beds: [{ no: 1, studentId: 'STU-005', status: 'occupied' }, { no: 2, studentId: null, status: 'vacant' }, { no: 3, studentId: null, status: 'vacant' }] },
  { id: 'B-101', hostelId: 'HST-BOYS', floorLabel: 'First Floor', roomNumber: 'B-101', capacity: 2, condition: 'Good', beds: [{ no: 1, studentId: 'STU-003', status: 'occupied' }, { no: 2, studentId: 'STU-004', status: 'occupied' }] },
  { id: 'B-102', hostelId: 'HST-BOYS', floorLabel: 'First Floor', roomNumber: 'B-102', capacity: 2, condition: 'Fair', beds: [{ no: 1, studentId: null, status: 'vacant' }, { no: 2, studentId: null, status: 'reserved' }] },
  { id: 'B-201', hostelId: 'HST-BOYS', floorLabel: 'Second Floor', roomNumber: 'B-201', capacity: 3, condition: 'Good', beds: [{ no: 1, studentId: null, status: 'vacant' }, { no: 2, studentId: null, status: 'vacant' }, { no: 3, studentId: null, status: 'vacant' }] },
  { id: 'G-G01', hostelId: 'HST-GIRLS', floorLabel: 'Ground Floor', roomNumber: 'G-G01', capacity: 3, condition: 'Good', beds: [{ no: 1, studentId: 'STU-006', status: 'occupied' }, { no: 2, studentId: 'STU-007', status: 'occupied' }, { no: 3, studentId: null, status: 'vacant' }] },
  { id: 'G-101', hostelId: 'HST-GIRLS', floorLabel: 'First Floor', roomNumber: 'G-101', capacity: 2, condition: 'Good', beds: [{ no: 1, studentId: 'STU-008', status: 'occupied' }, { no: 2, studentId: 'STU-009', status: 'occupied' }] },
  { id: 'G-201', hostelId: 'HST-GIRLS', floorLabel: 'Second Floor', roomNumber: 'G-201', capacity: 3, condition: 'Under Repair', beds: [{ no: 1, studentId: null, status: 'maintenance' }, { no: 2, studentId: null, status: 'maintenance' }, { no: 3, studentId: null, status: 'maintenance' }] },
];

const INIT_MESS_STOCK: MessStockItem[] = [
  { id: 'MS-01', item: 'Kolam Rice Grade-A', category: 'Grains', quantity: 450, unit: 'kg', reorderLevel: 100, supplier: 'Maharashtra Agro Coop' },
  { id: 'MS-02', item: 'Wheat Flour (Atta)', category: 'Grains', quantity: 380, unit: 'kg', reorderLevel: 80, supplier: 'Shree Ganesh Mills' },
  { id: 'MS-03', item: 'Toor Dal Polished', category: 'Pulses', quantity: 120, unit: 'kg', reorderLevel: 50, supplier: 'Latur Agro' },
  { id: 'MS-04', item: 'Refined Sunflower Oil', category: 'Oils', quantity: 65, unit: 'Liters', reorderLevel: 40, supplier: 'Fortune Foods' },
  { id: 'MS-05', item: 'Pasteurized Cow Milk', category: 'Dairy', quantity: 90, unit: 'Liters', reorderLevel: 30, supplier: 'Katraj Dairy Pune' },
];

const INIT_LAUNDRY: LaundryToken[] = [
  { id: 'LDY-001', studentName: 'Aditya S. Kulkarni', room: 'B-G01', items: 8, issuedDate: '2026-09-26', status: 'Issued' },
  { id: 'LDY-002', studentName: 'Shruti A. Joshi', room: 'G-G01', items: 6, issuedDate: '2026-09-25', status: 'Washing' },
  { id: 'LDY-003', studentName: 'Neha S. Patil', room: 'G-101', items: 10, issuedDate: '2026-09-24', status: 'Ready' },
  { id: 'LDY-004', studentName: 'Tanmay V. Pawar', room: 'B-101', items: 7, issuedDate: '2026-09-22', status: 'Collected' },
];

const INIT_ASSETS: Asset[] = [
  { id: 'AST-01', name: 'Commercial Water Purifier & Cooler (RO 100 LPH)', hostelId: 'HST-BOYS', location: 'Ground Floor Dining Hall', condition: 'Good', lastServiced: '2026-09-10' },
  { id: 'AST-02', name: 'Solar Water Heating System (5000 LPD)', hostelId: 'HST-BOYS', location: 'Terrace Block B', condition: 'Good', lastServiced: '2026-08-15' },
  { id: 'AST-03', name: 'Heavy Duty Washing Machine (15 kg)', hostelId: 'HST-GIRLS', location: 'Laundry Wing G-1', condition: 'Fair', lastServiced: '2026-09-02' },
  { id: 'AST-04', name: 'High Speed Wi-Fi Access Point (Wi-Fi 6)', hostelId: 'HST-GIRLS', location: 'First Floor Corridor', condition: 'Good', lastServiced: '2026-09-18' },
];

const INIT_VISITORS: Visitor[] = [
  { id: 'VIS-01', visitorName: 'Shashikant Kulkarni', relation: 'Father', studentName: 'Aditya S. Kulkarni', room: 'B-G01', date: '2026-09-27', timeIn: '10:30 AM', timeOut: '01:15 PM' },
  { id: 'VIS-02', visitorName: 'Anand Joshi', relation: 'Father', studentName: 'Shruti A. Joshi', room: 'G-G01', date: '2026-09-26', timeIn: '03:00 PM', timeOut: '05:30 PM' },
  { id: 'VIS-03', visitorName: 'Madhukar Deshmukh', relation: 'Father', studentName: 'Pranav M. Deshmukh', room: 'B-G01', date: '2026-09-25', timeIn: '11:00 AM', timeOut: '02:00 PM' },
];

const INIT_COMPLAINTS: Complaint[] = [
  { id: 'CMP-001', studentName: 'Aditya S. Kulkarni', room: 'B-G01', type: 'Electrical', description: 'Ceiling fan regulator sparking on speed 4', priority: 'High', status: 'Open', date: '2026-09-20' },
  { id: 'CMP-002', studentName: 'Shruti A. Joshi', room: 'G-G01', type: 'Plumbing', description: 'Water tap leaking in washroom basin', priority: 'Medium', status: 'In Progress', date: '2026-09-18' },
  { id: 'CMP-003', studentName: 'Siddharth R. Kamble', room: 'B-101', type: 'Housekeeping', description: 'Corridor lights replacement on first floor', priority: 'Low', status: 'Resolved', date: '2026-09-15' },
];

// ─── Component Views Definition (Exact 13 Sections from HTML) ─────────────────
const VIEWS = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon fontSize="small" /> },
  { id: 'infra', label: 'Hostel Infrastructure', icon: <InfraIcon fontSize="small" /> },
  { id: 'admissions', label: 'Admissions & Merit List', icon: <AdmissionsIcon fontSize="small" /> },
  { id: 'promotion', label: 'Promotion & Renewal', icon: <PromotionIcon fontSize="small" /> },
  { id: 'rooms', label: 'Room Allotment', icon: <RoomsIcon fontSize="small" /> },
  { id: 'students', label: 'Student Records', icon: <StudentsIcon fontSize="small" /> },
  { id: 'fees', label: 'Fees & Billing', icon: <FeesIcon fontSize="small" /> },
  { id: 'mess', label: 'Kitchen & Mess', icon: <MessIcon fontSize="small" /> },
  { id: 'laundry', label: 'Laundry', icon: <LaundryIcon fontSize="small" /> },
  { id: 'assets', label: 'Assets & Maintenance', icon: <AssetsIcon fontSize="small" /> },
  { id: 'visitors', label: 'Visitors', icon: <VisitorsIcon fontSize="small" /> },
  { id: 'complaints', label: 'Complaints & Messages', icon: <ComplaintsIcon fontSize="small" /> },
  { id: 'reports', label: 'Reports', icon: <ReportsIcon fontSize="small" /> },
];

const VIEW_DESCRIPTIONS: Record<string, string> = {
  dashboard: 'Occupancy, admissions, renewals, mess stock, laundry and maintenance at a glance.',
  infra: 'Register hostels, staff, floors, rooms and furniture before allotment begins.',
  admissions: 'Register applications, then approve branch-wise, CGPA-based merit lists.',
  promotion: 'Manage annual student progression, seat renewals, academic year close and course advancement.',
  rooms: 'Floor-wise, room-wise bed allocation, bed reservation and maintenance tracking.',
  students: 'Search residents and review personal, academic, fees, mess and multi-year stay history.',
  fees: 'Course-wise fee structure, invoices, payments, dues and receipts.',
  mess: 'Weekly meal menu, pantry stock inventory, daily meal service logs and mess cards.',
  laundry: 'Issue laundry tokens, track garment washing and collection status.',
  assets: 'Hostel equipment inventory, service logs, repair tracking and breakdown maintenance.',
  visitors: 'Log and search visitors against each resident.',
  complaints: 'Residents maintenance requests, queries and resolution workflow.',
  reports: 'Generate official university letterhead reports for merit lists, rosters, allocations and fee statements.',
};

export default function HostelManagement() {
  const [activeView, setActiveView] = useState('dashboard');
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [students, setStudents] = useState<Student[]>(INIT_STUDENTS);
  const [rooms, setRooms] = useState<Room[]>(INIT_ROOMS);
  const [messStock] = useState<MessStockItem[]>(INIT_MESS_STOCK);
  const [laundry, setLaundry] = useState<LaundryToken[]>(INIT_LAUNDRY);
  const [assets] = useState<Asset[]>(INIT_ASSETS);
  const [visitors, setVisitors] = useState<Visitor[]>(INIT_VISITORS);
  const [complaints, setComplaints] = useState<Complaint[]>(INIT_COMPLAINTS);

  // Modals & Selection States
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [newAppOpen, setNewAppOpen] = useState(false);
  const [admitCardStudent, setAdmitCardStudent] = useState<Student | null>(null);
  const [assignBedModalOpen, setAssignBedModalOpen] = useState(false);
  const [targetBed, setTargetBed] = useState<{ roomId: string; bedNo: number } | null>(null);
  const [newComplaintOpen, setNewComplaintOpen] = useState(false);
  const [newLaundryOpen, setNewLaundryOpen] = useState(false);
  const [newVisitorOpen, setNewVisitorOpen] = useState(false);

  // Forms
  const [appForm, setAppForm] = useState({
    name: '', gender: 'Male' as 'Male' | 'Female', category: 'OPEN' as any,
    branch: 'CS', year: 'First Year', cgpa: 9.0, familyIncome: 200000,
    guardianName: '', guardianContact: '', address: ''
  });
  const [complaintForm, setComplaintForm] = useState({ studentName: '', room: '', type: 'Electrical', description: '', priority: 'Medium' as any });
  const [laundryForm, setLaundryForm] = useState({ studentName: '', room: '', items: 6 });
  const [visitorForm, setVisitorForm] = useState({ visitorName: '', relation: 'Parent', studentName: '', room: '', timeIn: '10:00 AM', timeOut: '12:00 PM' });

  // Filter States
  const [studentSearch, setStudentSearch] = useState('');
  const [studentBranch, setStudentBranch] = useState('All');
  const [studentCategory, setStudentCategory] = useState('All');
  const [studentStatus, setStudentStatus] = useState('All');
  const [reportType, setReportType] = useState('merit-list');
  const [reportHostel, setReportHostel] = useState('all');

  // Tie Breaker Config
  const [tieBreakers, setTieBreakers] = useState({
    noBacklogs: true,
    categoryPriority: true,
    incomePriority: true,
  });

  const mapDeptToBranchCode = (dept?: string) => {
    if (!dept) return 'CS';
    const d = dept.toLowerCase();
    if (d.includes('comp')) return 'CS';
    if (d.includes('info') || d.includes('it')) return 'IT';
    if (d.includes('tele') || d.includes('e&tc') || d.includes('entc') || d.includes('electronics')) return 'ENTC';
    if (d.includes('mech')) return 'MECH';
    if (d.includes('civil')) return 'CIVIL';
    if (d.includes('elect')) return 'ELEC';
    if (d.includes('meta')) return 'META';
    if (d.includes('prod')) return 'PROD';
    if (d.includes('ai') || d.includes('data')) return 'AI_DS';
    return 'CS';
  };

  const token = useSelector((state: RootState) => state.auth.token);
  const [dbStudents, setDbStudents] = useState<any[]>([]);
  const [loadingDbStudents, setLoadingDbStudents] = useState(false);
  const [selectedDbStudent, setSelectedDbStudent] = useState<any | null>(null);
  const [autoFetchMsg, setAutoFetchMsg] = useState('');

  // Fetch student database for auto-complete on hostel admission
  useEffect(() => {
    if (newAppOpen && token) {
      setLoadingDbStudents(true);
      axios.get('/api/student', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          setDbStudents(Array.isArray(res.data) ? res.data : []);
        })
        .catch(err => {
          console.error("Error fetching students for hostel admission:", err);
        })
        .finally(() => setLoadingDbStudents(false));
    }
  }, [newAppOpen, token]);

  const handleSelectDbStudent = (student: any | null) => {
    setSelectedDbStudent(student);
    if (student) {
      const fullName = `${student.firstName || ''} ${student.middleName ? student.middleName + ' ' : ''}${student.lastName || ''}`.trim();
      const branchCode = mapDeptToBranchCode(student.department);
      const genderVal = (student.gender && student.gender.toLowerCase().startsWith('f')) ? 'Female' : 'Male';
      const yearVal = student.currentYear || 'First Year';
      const guardianPhone = student.guardianContact || student.contactNo || '';
      const addressVal = student.address || '';
      const guardianNameVal = student.guardianName || '';

      setAppForm(prev => ({
        ...prev,
        name: fullName,
        gender: genderVal,
        branch: branchCode,
        year: yearVal,
        guardianName: guardianNameVal,
        guardianContact: guardianPhone,
        address: addressVal,
      }));
      setAutoFetchMsg(`Auto-fetched details for ${fullName} (PRN: ${student.prn || '—'}, Dept: ${student.department || '—'})`);
    } else {
      setAutoFetchMsg('');
    }
  };

  // Calculate Metrics
  const activeCount = students.filter(s => s.status === 'Active').length;
  const appliedCount = students.filter(s => s.status === 'Applied').length;
  const totalBeds = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const occupiedBeds = rooms.reduce((acc, r) => acc + r.beds.filter(b => b.status === 'occupied').length, 0);
  const openComplaintsCount = complaints.filter(c => c.status === 'Open').length;
  const totalFeesCollected = students.reduce((acc, s) => acc + s.feesPaid, 0);

  // Handlers
  const handleApprove = (id: string) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status: 'Active', admNo: `COEP/2627/${s.branch}/${Math.floor(Math.random() * 900) + 100}`, renewalStatus: 'Renewal Approved' } : s));
  };

  const handleReject = (id: string) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status: 'Rejected', renewalStatus: 'Rejected' } : s));
  };

  const handleWaitlist = (id: string) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status: 'Waiting List', renewalStatus: 'Renewal Pending' } : s));
  };

  const handleAssignBed = (studentId: string) => {
    if (!targetBed) return;
    setRooms(prev => prev.map(r => {
      if (r.id === targetBed.roomId) {
        const newBeds = r.beds.map(b => b.no === targetBed.bedNo ? { ...b, studentId, status: 'occupied' as BedStatus } : b);
        return { ...r, beds: newBeds };
      }
      return r;
    }));
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, room: targetBed.roomId, bed: targetBed.bedNo, status: 'Active' } : s));
    setAssignBedModalOpen(false);
    setTargetBed(null);
  };

  const handleVacateBed = (roomId: string, bedNo: number, studentId: string | null) => {
    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        const newBeds = r.beds.map(b => b.no === bedNo ? { ...b, studentId: null, status: 'vacant' as BedStatus } : b);
        return { ...r, beds: newBeds };
      }
      return r;
    }));
    if (studentId) {
      setStudents(prev => prev.map(s => s.id === studentId ? { ...s, room: null, bed: null } : s));
    }
  };

  const handleCreateApplication = () => {
    if (!appForm.name) return;
    const newStudent: Student = {
      id: `STU-0${students.length + 1}`,
      name: appForm.name,
      gender: appForm.gender,
      category: appForm.category,
      branch: appForm.branch,
      year: appForm.year,
      cgpa: Number(appForm.cgpa),
      backlogs: '',
      familyIncome: Number(appForm.familyIncome),
      address: appForm.address,
      guardianName: appForm.guardianName,
      guardianContact: appForm.guardianContact,
      status: 'Applied',
      room: null,
      bed: null,
      admNo: null,
      feesPaid: 0,
      renewalStatus: 'Renewal Pending'
    };
    setStudents(prev => [newStudent, ...prev]);
    setNewAppOpen(false);
  };

  const handleCreateComplaint = () => {
    if (!complaintForm.studentName || !complaintForm.description) return;
    const newC: Complaint = {
      id: `CMP-00${complaints.length + 1}`,
      studentName: complaintForm.studentName,
      room: complaintForm.room || '—',
      type: complaintForm.type,
      description: complaintForm.description,
      priority: complaintForm.priority,
      status: 'Open',
      date: new Date().toISOString().split('T')[0]
    };
    setComplaints(prev => [newC, ...prev]);
    setNewComplaintOpen(false);
  };

  const handleCreateLaundry = () => {
    if (!laundryForm.studentName) return;
    const newL: LaundryToken = {
      id: `LDY-00${laundry.length + 1}`,
      studentName: laundryForm.studentName,
      room: laundryForm.room || '—',
      items: Number(laundryForm.items),
      issuedDate: new Date().toISOString().split('T')[0],
      status: 'Issued'
    };
    setLaundry(prev => [newL, ...prev]);
    setNewLaundryOpen(false);
  };

  const handleCreateVisitor = () => {
    if (!visitorForm.visitorName) return;
    const newV: Visitor = {
      id: `VIS-0${visitors.length + 1}`,
      visitorName: visitorForm.visitorName,
      relation: visitorForm.relation,
      studentName: visitorForm.studentName,
      room: visitorForm.room || '—',
      date: new Date().toISOString().split('T')[0],
      timeIn: visitorForm.timeIn,
      timeOut: visitorForm.timeOut
    };
    setVisitors(prev => [newV, ...prev]);
    setNewVisitorOpen(false);
  };

  // Helper Chips
  const CategoryChip = ({ cat }: { cat: string }) => {
    const map: Record<string, string> = { OPEN: '#0d1b4c', SC: '#8a2a2a', ST: '#2e7d32', OBC: '#1f3350', EWS: '#b8863b', VJNT: '#d97706' };
    return <Chip label={cat} size="small" sx={{ bgcolor: map[cat] || '#475569', color: '#fff', fontWeight: 700, fontSize: '0.7rem' }} />;
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const colorMap: Record<string, 'success' | 'warning' | 'error' | 'info' | 'default'> = {
      Active: 'success', Applied: 'info', 'Waiting List': 'warning', Rejected: 'error', Alumni: 'default',
      'Renewal Approved': 'success', 'Renewal Pending': 'warning', 'Seat Released': 'default',
      Open: 'error', 'In Progress': 'warning', Resolved: 'success',
      Issued: 'info', Washing: 'warning', Ready: 'success', Collected: 'default'
    };
    return <Chip label={status} size="small" color={colorMap[status] || 'default'} sx={{ fontWeight: 600 }} />;
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: '#f8fafc', minHeight: '100%' }}>
      {/* ─── FIMS HOSTEL HEADER BANNER ─── */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
          borderRadius: 2.5,
          background: 'linear-gradient(135deg, #0d1b4c 0%, #1e3a8a 100%)',
          color: '#ffffff',
          boxShadow: '0 4px 20px rgba(13, 27, 76, 0.15)'
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: '#fff', width: 44, height: 44 }}>
                <HotelIcon fontSize="medium" />
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight="bold" sx={{ color: '#fff', letterSpacing: '-0.02em' }}>
                  Hostel Management
                </Typography>
                <Typography variant="body2" sx={{ color: '#cbd5e1', mt: 0.3 }}>
                  COEP Tech Hostel System · Occupancy, Admissions, Merit Lists, Allotments &amp; Facilities
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
            {/* Quick Section Selector */}
            <FormControl size="small" sx={{ minWidth: 220, bgcolor: 'rgba(255,255,255,0.12)', borderRadius: 1.5 }}>
              <InputLabel sx={{ color: '#e2e8f0', '&.Mui-focused': { color: '#fff' } }}>Jump to Section</InputLabel>
              <Select
                value={activeView}
                label="Jump to Section"
                onChange={(e) => setActiveView(e.target.value)}
                sx={{
                  color: '#fff',
                  '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#fff' },
                  '.MuiSvgIcon-root': { color: '#fff' }
                }}
              >
                {VIEWS.map((v) => (
                  <MenuItem key={v.id} value={v.id}>
                    {v.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Academic Year Selector */}
            <FormControl size="small" sx={{ minWidth: 150, bgcolor: 'rgba(255,255,255,0.12)', borderRadius: 1.5 }}>
              <InputLabel sx={{ color: '#e2e8f0', '&.Mui-focused': { color: '#fff' } }}>Academic Year</InputLabel>
              <Select
                value={academicYear}
                label="Academic Year"
                onChange={e => setAcademicYear(e.target.value)}
                sx={{
                  color: '#fff',
                  '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#fff' },
                  '.MuiSvgIcon-root': { color: '#fff' }
                }}
              >
                <MenuItem value="2026-27">2026–27 (Current)</MenuItem>
                <MenuItem value="2025-26">2025–26</MenuItem>
                <MenuItem value="2024-25">2024–25</MenuItem>
              </Select>
            </FormControl>

            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              onClick={() => setActiveView('reports')}
              sx={{
                bgcolor: '#a91d3a',
                color: '#fff',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#8b182f' }
              }}
            >
              Reports
            </Button>
          </Stack>
        </Box>
      </Paper>

      {/* ─── HORIZONTAL TABS NAVIGATION ─── */}
      <Paper
        elevation={0}
        sx={{
          mb: 3,
          borderRadius: 2,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          overflow: 'hidden'
        }}
      >
        <Tabs
          value={activeView}
          onChange={(_, val) => setActiveView(val)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            px: 1,
            bgcolor: '#ffffff',
            '& .MuiTabs-indicator': {
              height: 3,
              bgcolor: '#0d1b4c',
              borderRadius: '3px 3px 0 0'
            },
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.85rem',
              minHeight: 52,
              px: 2,
              color: '#64748b',
              '&.Mui-selected': {
                color: '#0d1b4c',
                fontWeight: 700
              }
            }
          }}
        >
          {VIEWS.map((v) => (
            <Tab
              key={v.id}
              value={v.id}
              icon={v.icon}
              iconPosition="start"
              label={
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <span>{v.label}</span>
                  {v.id === 'admissions' && appliedCount > 0 && (
                    <Chip label={appliedCount} size="small" sx={{ height: 18, fontSize: '0.65rem', bgcolor: '#f59e0b', color: '#000', fontWeight: 'bold' }} />
                  )}
                  {v.id === 'complaints' && openComplaintsCount > 0 && (
                    <Chip label={openComplaintsCount} size="small" sx={{ height: 18, fontSize: '0.65rem', bgcolor: '#ef4444', color: '#fff', fontWeight: 'bold' }} />
                  )}
                </Stack>
              }
            />
          ))}
        </Tabs>
        <Divider />
        <Box sx={{ px: 2.5, py: 1.2, bgcolor: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.84rem' }}>
            {VIEW_DESCRIPTIONS[activeView]}
          </Typography>
          <Chip label={`AY ${academicYear}`} size="small" variant="outlined" sx={{ fontSize: '0.72rem', height: 22, fontWeight: 'bold' }} />
        </Box>
      </Paper>

      {/* ─── ACTIVE VIEW CONTENT AREA ─── */}
      <Box sx={{ minHeight: 450 }}>
        {/* ─── 1. VIEW: DASHBOARD ─── */}
        {activeView === 'dashboard' && (
          <Box>
            <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper elevation={2} sx={{ p: 2.5, borderLeft: '4px solid #0d1b4c', borderRadius: 2 }}>
                  <Typography variant="h4" fontWeight="bold" color="primary">{activeCount}</Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">Active Residents</Typography>
                  <Typography variant="caption" color="text.disabled">{appliedCount} applications pending</Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper elevation={2} sx={{ p: 2.5, borderLeft: '4px solid #10b981', borderRadius: 2 }}>
                  <Typography variant="h4" fontWeight="bold" sx={{ color: '#10b981' }}>{occupiedBeds}/{totalBeds}</Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">Beds Occupied</Typography>
                  <Typography variant="caption" color="text.disabled">{totalBeds - occupiedBeds} beds available</Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper elevation={2} sx={{ p: 2.5, borderLeft: '4px solid #f59e0b', borderRadius: 2 }}>
                  <Typography variant="h4" fontWeight="bold" sx={{ color: '#d97706' }}>{appliedCount}</Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">Merit Applications</Typography>
                  <Typography variant="caption" color="text.disabled">Ready for allotment run</Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper elevation={2} sx={{ p: 2.5, borderLeft: '4px solid #a91d3a', borderRadius: 2 }}>
                  <Typography variant="h4" fontWeight="bold" sx={{ color: '#a91d3a' }}>₹{(totalFeesCollected / 100000).toFixed(1)}L</Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">Fees Collected</Typography>
                  <Typography variant="caption" color="text.disabled">AY {academicYear}</Typography>
                </Paper>
              </Grid>
            </Grid>

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 7 }}>
                <Paper elevation={2} sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Hostel Block Occupancy</Typography>
                  {HOSTELS.map(h => {
                    const hRooms = rooms.filter(r => r.hostelId === h.id);
                    const cap = hRooms.reduce((a, b) => a + b.capacity, 0);
                    const occ = hRooms.reduce((a, b) => a + b.beds.filter(x => x.status === 'occupied').length, 0);
                    const pct = cap > 0 ? Math.round((occ / cap) * 100) : 0;
                    return (
                      <Box key={h.id} sx={{ mb: 2.5 }}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography variant="body2" fontWeight="bold">{h.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{occ} / {cap} Beds ({pct}%)</Typography>
                        </Stack>
                        <LinearProgress variant="determinate" value={pct} sx={{ height: 10, borderRadius: 5, bgcolor: '#e2e8f0', '& .MuiLinearProgress-bar': { bgcolor: pct > 85 ? '#dc2626' : '#0d1b4c' } }} />
                      </Box>
                    );
                  })}
                </Paper>
              </Grid>

              <Grid size={{ xs: 12, md: 5 }}>
                <Paper elevation={2} sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Quick Actions</Typography>
                  <Stack spacing={1.5}>
                    <Button variant="contained" fullWidth onClick={() => setActiveView('admissions')} sx={{ bgcolor: '#0d1b4c', textTransform: 'none', justifyContent: 'flex-start' }} startIcon={<AdmissionsIcon />}>
                      Process Admissions &amp; Generate Merit List
                    </Button>
                    <Button variant="contained" fullWidth onClick={() => setActiveView('rooms')} sx={{ bgcolor: '#a91d3a', textTransform: 'none', justifyContent: 'flex-start' }} startIcon={<RoomsIcon />}>
                      Interactive Room &amp; Bed Allotment
                    </Button>
                    <Button variant="outlined" fullWidth onClick={() => setActiveView('promotion')} sx={{ textTransform: 'none', justifyContent: 'flex-start' }} startIcon={<PromotionIcon />}>
                      Annual Student Progression &amp; Renewal
                    </Button>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* ─── 2. VIEW: HOSTEL INFRASTRUCTURE ─── */}
        {activeView === 'infra' && (
          <Box>
            <Grid container spacing={3} sx={{ mb: 3 }}>
              {HOSTELS.map(h => (
                <Grid size={{ xs: 12, md: 6 }} key={h.id}>
                  <Card elevation={2} sx={{ borderRadius: 2 }}>
                    <CardHeader
                      avatar={<Avatar sx={{ bgcolor: h.id === 'HST-BOYS' ? '#0d1b4c' : '#a91d3a', fontWeight: 'bold' }}>{h.code}</Avatar>}
                      title={<Typography variant="h6" fontWeight="bold">{h.name}</Typography>}
                      subheader={h.location}
                    />
                    <CardContent>
                      <Stack spacing={1.5}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" color="text.secondary">Chief In-Charge:</Typography>
                          <Typography variant="body2" fontWeight={600}>{h.inCharge}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" color="text.secondary">Direct Phone:</Typography>
                          <Typography variant="body2">{h.phone}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" color="text.secondary">Hostel Email:</Typography>
                          <Typography variant="body2">{h.email}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" color="text.secondary">Total Capacity:</Typography>
                          <Chip label={`${h.capacity} Residents`} size="small" color="primary" sx={{ height: 22, fontWeight: 'bold' }} />
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Hostel Administration &amp; Campus Registry</Typography>
              <Grid container spacing={2}>
                {[
                  ['Institute', 'COEP Technological University, Pune'],
                  ['Classification', 'Unitary State Public University of Maharashtra'],
                  ['Hostel Division', 'Chief Rector Office & Allotment Authority'],
                  ['Official Address', 'Wellesley Road, Shivajinagar, Pune 411005'],
                  ['Central Office Phone', '+91-20-25507660 / 25507661'],
                  ['Security Gatepass Helpline', '+91-20-25507670 (24x7 Active)'],
                ].map(([lbl, val]) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={lbl}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{lbl}</Typography>
                    <Typography variant="body2" fontWeight="bold" sx={{ color: '#1e293b' }}>{val}</Typography>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Box>
        )}

        {/* ─── 3. VIEW: ADMISSIONS & MERIT LIST ─── */}
        {activeView === 'admissions' && (
          <Box>
            <Paper elevation={2} sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1.5 }}>Tie-Breaker Ranking Criteria Configuration</Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid size={{ xs: 12, md: 4 }}>
                  <FormControlLabel
                    control={<Switch checked={tieBreakers.noBacklogs} onChange={e => setTieBreakers(p => ({ ...p, noBacklogs: e.target.checked }))} />}
                    label={<Typography variant="body2" fontWeight={600}>1. No Backlogs (Clean Record)</Typography>}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <FormControlLabel
                    control={<Switch checked={tieBreakers.categoryPriority} onChange={e => setTieBreakers(p => ({ ...p, categoryPriority: e.target.checked }))} />}
                    label={<Typography variant="body2" fontWeight={600}>2. Category Quota Priority (ST &gt; SC &gt; OBC)</Typography>}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <FormControlLabel
                    control={<Switch checked={tieBreakers.incomePriority} onChange={e => setTieBreakers(p => ({ ...p, incomePriority: e.target.checked }))} />}
                    label={<Typography variant="body2" fontWeight={600}>3. Lower Family Income Precedence</Typography>}
                  />
                </Grid>
              </Grid>
            </Paper>

            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">Hostel Admission &amp; Merit Applications</Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setNewAppOpen(true)} sx={{ bgcolor: '#0d1b4c', textTransform: 'none' }}>
                New Student Application
              </Button>
            </Stack>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#0d1b4c' }}>
                    {['Rank / ID', 'Student Name', 'Category', 'Branch', 'Year', 'CGPA', 'Income', 'Status', 'Actions'].map(h => (
                      <TableCell key={h} sx={{ color: '#fff', fontWeight: 'bold' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.slice().sort((a, b) => b.cgpa - a.cgpa).map((s, idx) => (
                    <TableRow key={s.id} hover>
                      <TableCell><Typography variant="body2" fontWeight="bold">{idx + 1}. <span style={{ color: '#64748b' }}>{s.id}</span></Typography></TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{s.name}</TableCell>
                      <TableCell><CategoryChip cat={s.category} /></TableCell>
                      <TableCell>{s.branch}</TableCell>
                      <TableCell>{s.year}</TableCell>
                      <TableCell><Chip label={s.cgpa.toFixed(2)} size="small" color={s.cgpa >= 9 ? 'success' : 'primary'} sx={{ fontWeight: 'bold' }} /></TableCell>
                      <TableCell>₹{(s.familyIncome / 1000).toFixed(0)}k</TableCell>
                      <TableCell><StatusBadge status={s.status} /></TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          {s.status === 'Applied' && (
                            <>
                              <Button size="small" variant="contained" color="success" onClick={() => handleApprove(s.id)}>Approve</Button>
                              <Button size="small" variant="outlined" color="warning" onClick={() => handleWaitlist(s.id)}>Waitlist</Button>
                              <Button size="small" variant="outlined" color="error" onClick={() => handleReject(s.id)}>Reject</Button>
                            </>
                          )}
                          {s.status === 'Active' && (
                            <Button size="small" variant="outlined" onClick={() => setAdmitCardStudent(s)}>Admit Slip</Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ─── 4. VIEW: PROMOTION & RENEWAL ─── */}
        {activeView === 'promotion' && (
          <Box>
            <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>Annual Student Progression &amp; Seat Renewal</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Review renewal status for residents advancing to the next academic year ({academicYear}). Students with backlogs can be flagged for review.
              </Typography>
            </Paper>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#0d1b4c' }}>
                    {['Student ID', 'Resident Name', 'Current Year', 'Branch', 'Backlogs', 'Renewal Status', 'Action'].map(h => (
                      <TableCell key={h} sx={{ color: '#fff', fontWeight: 'bold' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map(s => (
                    <TableRow key={s.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{s.id}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>{s.name}</TableCell>
                      <TableCell>{s.year}</TableCell>
                      <TableCell>{s.branch}</TableCell>
                      <TableCell>{s.backlogs ? <Chip label={s.backlogs} size="small" color="error" /> : <Chip label="0 (Clean)" size="small" color="success" />}</TableCell>
                      <TableCell><StatusBadge status={s.renewalStatus || 'Renewal Pending'} /></TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <Button size="small" variant="contained" color="success" onClick={() => setStudents(p => p.map(x => x.id === s.id ? { ...x, renewalStatus: 'Renewal Approved' } : x))}>Approve</Button>
                          <Button size="small" variant="outlined" color="error" onClick={() => setStudents(p => p.map(x => x.id === s.id ? { ...x, renewalStatus: 'Seat Released', room: null, bed: null } : x))}>Release Seat</Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ─── 5. VIEW: ROOM ALLOTMENT ─── */}
        {activeView === 'rooms' && (
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Hostel Room &amp; Bed Matrix</Typography>
            <Grid container spacing={3}>
              {rooms.map(r => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={r.id}>
                  <Card elevation={2} sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}>
                    <CardHeader
                      title={<Typography variant="h6" fontWeight="bold">{r.roomNumber}</Typography>}
                      subheader={`${r.floorLabel} · Capacity: ${r.capacity} Beds`}
                      action={<Chip label={r.condition} size="small" color={r.condition === 'Good' ? 'success' : r.condition === 'Fair' ? 'warning' : 'error'} />}
                    />
                    <Divider />
                    <CardContent>
                      <Stack spacing={1.5}>
                        {r.beds.map(b => {
                          const occupant = students.find(s => s.id === b.studentId);
                          return (
                            <Paper key={b.no} variant="outlined" sx={{ p: 1.5, borderRadius: 1.5, bgcolor: b.status === 'occupied' ? '#f0fdf4' : b.status === 'reserved' ? '#fefce8' : '#f8fafc' }}>
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <BedIcon sx={{ color: b.status === 'occupied' ? '#16a34a' : '#94a3b8' }} />
                                  <Typography variant="body2" fontWeight="bold">Bed #{b.no}</Typography>
                                </Stack>
                                <Chip label={b.status} size="small" color={b.status === 'occupied' ? 'success' : b.status === 'reserved' ? 'warning' : 'default'} sx={{ height: 20, fontSize: '0.65rem' }} />
                              </Stack>
                              {occupant ? (
                                <Box sx={{ mt: 1 }}>
                                  <Typography variant="body2" fontWeight="bold" sx={{ color: '#0f172a' }}>{occupant.name}</Typography>
                                  <Typography variant="caption" color="text.secondary">{occupant.branch} · {occupant.year}</Typography>
                                  <Box sx={{ mt: 0.5 }}>
                                    <Button size="small" variant="text" color="error" onClick={() => handleVacateBed(r.id, b.no, occupant.id)} sx={{ fontSize: '0.7rem', p: 0 }}>
                                      Vacate Bed
                                    </Button>
                                  </Box>
                                </Box>
                              ) : (
                                <Box sx={{ mt: 1 }}>
                                  <Button size="small" variant="outlined" onClick={() => { setTargetBed({ roomId: r.id, bedNo: b.no }); setAssignBedModalOpen(true); }} sx={{ textTransform: 'none', fontSize: '0.75rem' }}>
                                    Assign Student
                                  </Button>
                                </Box>
                              )}
                            </Paper>
                          );
                        })}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* ─── 6. VIEW: STUDENT RECORDS ─── */}
        {activeView === 'students' && (
          <Box>
            <Paper elevation={2} sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField fullWidth size="small" label="Search Student Name / Reg No." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} />
                </Grid>
                <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Branch</InputLabel>
                    <Select value={studentBranch} label="Branch" onChange={e => setStudentBranch(e.target.value)}>
                      <MenuItem value="All">All Branches</MenuItem>
                      {BRANCHES.map(b => <MenuItem key={b.code} value={b.code}>{b.code} - {b.name}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Category</InputLabel>
                    <Select value={studentCategory} label="Category" onChange={e => setStudentCategory(e.target.value)}>
                      <MenuItem value="All">All Categories</MenuItem>
                      {['OPEN', 'SC', 'ST', 'OBC', 'EWS', 'VJNT'].map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 4, md: 3 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select value={studentStatus} label="Status" onChange={e => setStudentStatus(e.target.value)}>
                      <MenuItem value="All">All Statuses</MenuItem>
                      {['Active', 'Applied', 'Waiting List', 'Rejected'].map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Paper>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#0d1b4c' }}>
                    {['Admission No', 'Name', 'Category', 'Branch & Year', 'Room / Bed', 'Guardian Phone', 'Status', 'Profile'].map(h => (
                      <TableCell key={h} sx={{ color: '#fff', fontWeight: 'bold' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.filter(s =>
                    (s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.id.toLowerCase().includes(studentSearch.toLowerCase())) &&
                    (studentBranch === 'All' || s.branch === studentBranch) &&
                    (studentCategory === 'All' || s.category === studentCategory) &&
                    (studentStatus === 'All' || s.status === studentStatus)
                  ).map(s => (
                    <TableRow key={s.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{s.admNo || '—'}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>{s.name}</TableCell>
                      <TableCell><CategoryChip cat={s.category} /></TableCell>
                      <TableCell>{s.branch} · {s.year}</TableCell>
                      <TableCell>{s.room ? <Chip label={`${s.room} (Bed #${s.bed})`} size="small" color="primary" /> : '—'}</TableCell>
                      <TableCell>{s.guardianContact}</TableCell>
                      <TableCell><StatusBadge status={s.status} /></TableCell>
                      <TableCell>
                        <Button size="small" variant="outlined" onClick={() => { setSelectedStudent(s); setStudentModalOpen(true); }} startIcon={<Visibility />}>
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ─── 7. VIEW: FEES & BILLING ─── */}
        {activeView === 'fees' && (
          <Box>
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper elevation={2} sx={{ p: 2.5, borderRadius: 2 }}>
                  <Typography variant="body2" color="text.secondary">Total Invoiced</Typography>
                  <Typography variant="h4" fontWeight="bold" color="primary">₹{(students.length * 42000 / 100000).toFixed(2)}L</Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper elevation={2} sx={{ p: 2.5, borderRadius: 2 }}>
                  <Typography variant="body2" color="text.secondary">Total Collected</Typography>
                  <Typography variant="h4" fontWeight="bold" sx={{ color: '#10b981' }}>₹{(totalFeesCollected / 100000).toFixed(2)}L</Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper elevation={2} sx={{ p: 2.5, borderRadius: 2 }}>
                  <Typography variant="body2" color="text.secondary">Outstanding Dues</Typography>
                  <Typography variant="h4" fontWeight="bold" sx={{ color: '#dc2626' }}>₹{((students.length * 42000 - totalFeesCollected) / 100000).toFixed(2)}L</Typography>
                </Paper>
              </Grid>
            </Grid>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#0d1b4c' }}>
                    {['Student ID', 'Resident Name', 'Room', 'Applicable Fee', 'Paid Amount', 'Due Balance', 'Receipt'].map(h => (
                      <TableCell key={h} sx={{ color: '#fff', fontWeight: 'bold' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map(s => {
                    const fee = 42000;
                    const due = fee - s.feesPaid;
                    return (
                      <TableRow key={s.id} hover>
                        <TableCell sx={{ fontFamily: 'monospace' }}>{s.id}</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>{s.name}</TableCell>
                        <TableCell>{s.room || '—'}</TableCell>
                        <TableCell>₹{fee.toLocaleString()}</TableCell>
                        <TableCell sx={{ color: '#16a34a', fontWeight: 'bold' }}>₹{s.feesPaid.toLocaleString()}</TableCell>
                        <TableCell sx={{ color: due > 0 ? '#dc2626' : '#64748b', fontWeight: 'bold' }}>₹{due.toLocaleString()}</TableCell>
                        <TableCell>
                          <Button size="small" variant="outlined" onClick={() => alert(`Receipt Generated for ${s.name} - Paid: ₹${s.feesPaid}`)}>
                            Receipt
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ─── 8. VIEW: KITCHEN & MESS ─── */}
        {activeView === 'mess' && (
          <Box>
            <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>Mess Provisions &amp; Pantry Inventory Audit</Typography>
              <Typography variant="body2" color="text.secondary">Daily stock levels, consumption logs and re-order threshold tracking.</Typography>
            </Paper>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#0d1b4c' }}>
                    {['Item ID', 'Provisions Name', 'Category', 'Available Stock', 'Reorder Level', 'Supplier Name', 'Status'].map(h => (
                      <TableCell key={h} sx={{ color: '#fff', fontWeight: 'bold' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {messStock.map(m => (
                    <TableRow key={m.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{m.id}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>{m.item}</TableCell>
                      <TableCell>{m.category}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>{m.quantity} {m.unit}</TableCell>
                      <TableCell>{m.reorderLevel} {m.unit}</TableCell>
                      <TableCell>{m.supplier}</TableCell>
                      <TableCell>
                        {m.quantity <= m.reorderLevel ? (
                          <Chip label="Re-Order Needed" size="small" color="error" />
                        ) : (
                          <Chip label="Sufficient" size="small" color="success" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ─── 9. VIEW: LAUNDRY ─── */}
        {activeView === 'laundry' && (
          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">Hostel Laundry Management</Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setNewLaundryOpen(true)} sx={{ bgcolor: '#0d1b4c', textTransform: 'none' }}>
                Issue Laundry Token
              </Button>
            </Stack>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#0d1b4c' }}>
                    {['Token ID', 'Student Name', 'Room', 'Garment Items', 'Issued Date', 'Status', 'Actions'].map(h => (
                      <TableCell key={h} sx={{ color: '#fff', fontWeight: 'bold' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {laundry.map(t => (
                    <TableRow key={t.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{t.id}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>{t.studentName}</TableCell>
                      <TableCell>{t.room}</TableCell>
                      <TableCell>{t.items} Items</TableCell>
                      <TableCell>{t.issuedDate}</TableCell>
                      <TableCell><StatusBadge status={t.status} /></TableCell>
                      <TableCell>
                        {t.status !== 'Collected' && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => {
                              const nextStatus = t.status === 'Issued' ? 'Washing' : t.status === 'Washing' ? 'Ready' : 'Collected';
                              setLaundry(p => p.map(x => x.id === t.id ? { ...x, status: nextStatus as LaundryStatus } : x));
                            }}
                          >
                            Advance: {t.status === 'Issued' ? 'Start Wash' : t.status === 'Washing' ? 'Mark Ready' : 'Collect'}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ─── 10. VIEW: ASSETS & MAINTENANCE ─── */}
        {activeView === 'assets' && (
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Hostel Assets &amp; Equipment Register</Typography>
            <Grid container spacing={2.5}>
              {assets.map(a => (
                <Grid size={{ xs: 12, md: 6 }} key={a.id}>
                  <Card elevation={2} sx={{ borderRadius: 2 }}>
                    <CardHeader
                      title={<Typography variant="subtitle1" fontWeight="bold">{a.name}</Typography>}
                      subheader={`Location: ${a.location}`}
                      action={<Chip label={a.condition} size="small" color={a.condition === 'Good' ? 'success' : 'warning'} />}
                    />
                    <CardContent>
                      <Typography variant="caption" color="text.secondary">Asset ID: {a.id} · Last Serviced: {a.lastServiced}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* ─── 11. VIEW: VISITORS ─── */}
        {activeView === 'visitors' && (
          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">Security Gate Visitor Register</Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setNewVisitorOpen(true)} sx={{ bgcolor: '#0d1b4c', textTransform: 'none' }}>
                Log New Visitor
              </Button>
            </Stack>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#0d1b4c' }}>
                    {['Visitor Pass', 'Visitor Name', 'Relation', 'Resident Visited', 'Room', 'Date', 'Time In', 'Time Out'].map(h => (
                      <TableCell key={h} sx={{ color: '#fff', fontWeight: 'bold' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visitors.map(v => (
                    <TableRow key={v.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{v.id}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>{v.visitorName}</TableCell>
                      <TableCell>{v.relation}</TableCell>
                      <TableCell>{v.studentName}</TableCell>
                      <TableCell>{v.room}</TableCell>
                      <TableCell>{v.date}</TableCell>
                      <TableCell>{v.timeIn}</TableCell>
                      <TableCell>{v.timeOut}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ─── 12. VIEW: COMPLAINTS & MESSAGES ─── */}
        {activeView === 'complaints' && (
          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">Resident Complaints &amp; Maintenance Tickets</Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setNewComplaintOpen(true)} sx={{ bgcolor: '#0d1b4c', textTransform: 'none' }}>
                New Ticket
              </Button>
            </Stack>

            <Grid container spacing={2}>
              {complaints.map(c => (
                <Grid size={{ xs: 12, md: 6 }} key={c.id}>
                  <Card elevation={2} sx={{ borderRadius: 2, borderLeft: `4px solid ${c.status === 'Open' ? '#ef4444' : c.status === 'In Progress' ? '#f59e0b' : '#10b981'}` }}>
                    <CardHeader
                      title={<Typography variant="subtitle1" fontWeight="bold">{c.studentName} (Room {c.room})</Typography>}
                      subheader={`Category: ${c.type} · Filed on: ${c.date}`}
                      action={<StatusBadge status={c.status} />}
                    />
                    <CardContent>
                      <Typography variant="body2" sx={{ color: '#475569', mb: 1.5 }}>{c.description}</Typography>
                      {c.status !== 'Resolved' && (
                        <Button size="small" variant="contained" color="success" onClick={() => setComplaints(p => p.map(x => x.id === c.id ? { ...x, status: 'Resolved' } : x))}>
                          Mark Resolved
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* ─── 13. VIEW: REPORTS (Letterhead Formats) ─── */}
        {activeView === 'reports' && (
          <Box>
            <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1.5 }}>University Official Letterhead Reports</Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Report Type</InputLabel>
                    <Select value={reportType} label="Report Type" onChange={e => setReportType(e.target.value)}>
                      <MenuItem value="merit-list">Merit List (Branch-wise Rankings)</MenuItem>
                      <MenuItem value="student-roster">Active Resident Student Roster</MenuItem>
                      <MenuItem value="room-allotment">Room Allotment &amp; Bed Register</MenuItem>
                      <MenuItem value="fee-dues">Fee Collection &amp; Outstanding Dues Statement</MenuItem>
                      <MenuItem value="mess-stock">Mess Pantry Stock &amp; Provisions Audit</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Hostel Filter</InputLabel>
                    <Select value={reportHostel} label="Hostel Filter" onChange={e => setReportHostel(e.target.value)}>
                      <MenuItem value="all">All Hostels</MenuItem>
                      <MenuItem value="HST-BOYS">Boys Hostel Complex</MenuItem>
                      <MenuItem value="HST-GIRLS">Girls Hostel Complex</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 2 }}>
                  <Button variant="contained" fullWidth startIcon={<PrintIcon />} onClick={() => window.print()} sx={{ bgcolor: '#0d1b4c', textTransform: 'none' }}>
                    Print
                  </Button>
                </Grid>
              </Grid>
            </Paper>

            {/* Printable Sheet */}
            <Paper elevation={3} sx={{ p: 4, borderRadius: 2, bgcolor: '#fff', border: '1px solid #cbd5e1' }}>
              <Box sx={{ textAlign: 'center', borderBottom: '2px solid #0d1b4c', pb: 2, mb: 3 }}>
                <Typography variant="h5" fontWeight="bold" sx={{ color: '#0d1b4c', fontFamily: 'serif' }}>
                  COEP TECHNOLOGICAL UNIVERSITY
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b' }}>
                  (A Unitary Public University of Govt. of Maharashtra) · Shivajinagar, Pune - 411005
                </Typography>
                <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#a91d3a', mt: 1 }}>
                  HOSTEL ADMINISTRATION DIVISION — OFFICIAL REPORT
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Academic Year: {academicYear} · Generated on: {new Date().toLocaleDateString('en-IN')}
                </Typography>
              </Box>

              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f1f5f9' }}>
                    {['#', 'Student Name', 'Branch', 'Category', 'CGPA', 'Room', 'Status'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 'bold' }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((s, idx) => (
                    <TableRow key={s.id}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>{s.name}</TableCell>
                      <TableCell>{s.branch}</TableCell>
                      <TableCell>{s.category}</TableCell>
                      <TableCell>{s.cgpa.toFixed(2)}</TableCell>
                      <TableCell>{s.room || 'Unallotted'}</TableCell>
                      <TableCell>{s.status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </Box>
        )}

        {/* ─── MODALS ─── */}
        {/* Student Profile Modal */}
        <Dialog open={studentModalOpen} onClose={() => setStudentModalOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: '#0d1b4c', color: '#fff', fontWeight: 'bold' }}>Resident Profile Details</DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            {selectedStudent && (
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ width: 56, height: 56, bgcolor: '#0d1b4c', fontSize: '1.2rem', fontWeight: 'bold' }}>
                    {selectedStudent.name.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight="bold">{selectedStudent.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{selectedStudent.id} · {selectedStudent.branch} ({selectedStudent.year})</Typography>
                  </Box>
                </Box>
                <Divider />
                <Grid container spacing={2}>
                  {[
                    ['Gender', selectedStudent.gender],
                    ['Category', selectedStudent.category],
                    ['CGPA', selectedStudent.cgpa.toFixed(2)],
                    ['Annual Family Income', `₹${selectedStudent.familyIncome.toLocaleString()}`],
                    ['Assigned Room & Bed', selectedStudent.room ? `${selectedStudent.room} (Bed #${selectedStudent.bed})` : 'None'],
                    ['Fees Paid', `₹${selectedStudent.feesPaid.toLocaleString()}`],
                    ['Guardian Name', selectedStudent.guardianName],
                    ['Guardian Phone', selectedStudent.guardianContact],
                    ['Permanent Address', selectedStudent.address],
                  ].map(([k, v]) => (
                    <Grid size={{ xs: 6 }} key={k}>
                      <Typography variant="caption" color="text.secondary">{k}</Typography>
                      <Typography variant="body2" fontWeight="bold">{v}</Typography>
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setStudentModalOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Admit Slip Modal */}
        <Dialog open={Boolean(admitCardStudent)} onClose={() => setAdmitCardStudent(null)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: '#0d1b4c', color: '#fff', fontWeight: 'bold' }}>Hostel Admission Slip</DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            {admitCardStudent && (
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight="bold" textAlign="center" color="primary">COEP Tech Hostel Allotment Pass</Typography>
                <Typography variant="caption" display="block" textAlign="center" color="text.secondary" sx={{ mb: 2 }}>Academic Year {academicYear}</Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Admission No:</Typography><Typography variant="body2" fontWeight="bold">{admitCardStudent.admNo}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Student Name:</Typography><Typography variant="body2" fontWeight="bold">{admitCardStudent.name}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Branch &amp; Year:</Typography><Typography variant="body2">{admitCardStudent.branch} ({admitCardStudent.year})</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Category:</Typography><Typography variant="body2">{admitCardStudent.category}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Allotted Room:</Typography><Typography variant="body2" fontWeight="bold" color="primary">{admitCardStudent.room || 'Pending Bed Selection'}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography variant="caption" color="text.secondary">Fee Status:</Typography><Typography variant="body2" color="success.main" fontWeight="bold">Paid (₹{admitCardStudent.feesPaid})</Typography></Grid>
                </Grid>
              </Paper>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAdmitCardStudent(null)}>Close</Button>
            <Button variant="contained" onClick={() => window.print()} startIcon={<PrintIcon />}>Print Slip</Button>
          </DialogActions>
        </Dialog>

        {/* New Application Modal with Student DB Auto-Fetch */}
        <Dialog
          open={newAppOpen}
          onClose={() => {
            setNewAppOpen(false);
            setSelectedDbStudent(null);
            setAutoFetchMsg('');
          }}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ bgcolor: '#0d1b4c', color: '#fff', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <AdmissionsIcon />
            <span>New Hostel Admission Application</span>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              {/* Auto-Fetch from Database Search */}
              <Grid size={{ xs: 12 }}>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: '#f1f5f9', borderColor: '#cbd5e1', borderRadius: 2 }}>
                  <Typography variant="subtitle2" fontWeight="bold" color="primary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SearchIcon fontSize="small" />
                    <span>Auto-Fill from Student Database (FIMS Records)</span>
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
                    Select a student name or PRN to automatically populate department, gender, guardian contact, address &amp; year of study:
                  </Typography>
                  <Autocomplete
                    options={dbStudents}
                    loading={loadingDbStudents}
                    getOptionLabel={(option) => {
                      if (typeof option === 'string') return option;
                      const fullName = `${option.firstName || ''} ${option.middleName ? option.middleName + ' ' : ''}${option.lastName || ''}`.trim();
                      return `${fullName} (${option.prn || 'PRN N/A'}) - ${option.department || 'Dept N/A'}`;
                    }}
                    value={selectedDbStudent}
                    onChange={(_, newValue) => handleSelectDbStudent(newValue)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        size="small"
                        label="Search Student from Database (Name or PRN)"
                        placeholder="Type to search student in FIMS database..."
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingDbStudents ? <CircularProgress color="inherit" size={18} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />
                  {autoFetchMsg && (
                    <Alert severity="success" sx={{ mt: 1.5, py: 0.5, fontSize: '0.82rem' }}>
                      {autoFetchMsg}
                    </Alert>
                  )}
                </Paper>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Full Student Name"
                  required
                  value={appForm.name}
                  onChange={e => setAppForm(p => ({ ...p, name: e.target.value }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Gender</InputLabel>
                  <Select value={appForm.gender} label="Gender" onChange={e => setAppForm(p => ({ ...p, gender: e.target.value as any }))}>
                    <MenuItem value="Male">Male (Boys Complex)</MenuItem>
                    <MenuItem value="Female">Female (Girls Complex)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Category</InputLabel>
                  <Select value={appForm.category} label="Category" onChange={e => setAppForm(p => ({ ...p, category: e.target.value as any }))}>
                    {['OPEN', 'SC', 'ST', 'OBC', 'EWS', 'VJNT'].map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Branch</InputLabel>
                  <Select value={appForm.branch} label="Branch" onChange={e => setAppForm(p => ({ ...p, branch: e.target.value }))}>
                    {BRANCHES.map(b => <MenuItem key={b.code} value={b.code}>{b.code} - {b.name}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Year of Study</InputLabel>
                  <Select value={appForm.year} label="Year of Study" onChange={e => setAppForm(p => ({ ...p, year: e.target.value }))}>
                    {['First Year', 'Second Year', 'Third Year', 'Final Year'].map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" type="number" label="CGPA" value={appForm.cgpa} onChange={e => setAppForm(p => ({ ...p, cgpa: parseFloat(e.target.value) || 0 }))} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" type="number" label="Family Annual Income (₹)" value={appForm.familyIncome} onChange={e => setAppForm(p => ({ ...p, familyIncome: parseInt(e.target.value) || 0 }))} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" label="Guardian Name" value={appForm.guardianName} onChange={e => setAppForm(p => ({ ...p, guardianName: e.target.value }))} />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField fullWidth size="small" label="Guardian Phone" value={appForm.guardianContact} onChange={e => setAppForm(p => ({ ...p, guardianContact: e.target.value }))} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField fullWidth size="small" label="Permanent Residential Address" multiline rows={2} value={appForm.address} onChange={e => setAppForm(p => ({ ...p, address: e.target.value }))} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => {
                setNewAppOpen(false);
                setSelectedDbStudent(null);
                setAutoFetchMsg('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={() => {
                handleCreateApplication();
                setSelectedDbStudent(null);
                setAutoFetchMsg('');
              }}
              disabled={!appForm.name}
              sx={{ bgcolor: '#0d1b4c' }}
            >
              Submit Application
            </Button>
          </DialogActions>
        </Dialog>

        {/* New Ticket Modal */}
        <Dialog open={newComplaintOpen} onClose={() => setNewComplaintOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>New Maintenance Complaint</DialogTitle>
          <DialogContent sx={{ mt: 1 }}>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField fullWidth size="small" label="Student Name" value={complaintForm.studentName} onChange={e => setComplaintForm(p => ({ ...p, studentName: e.target.value }))} />
              <TextField fullWidth size="small" label="Room Number" value={complaintForm.room} onChange={e => setComplaintForm(p => ({ ...p, room: e.target.value }))} />
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select value={complaintForm.type} label="Type" onChange={e => setComplaintForm(p => ({ ...p, type: e.target.value }))}>
                  <MenuItem value="Electrical">Electrical (Fan / Light / Switch)</MenuItem>
                  <MenuItem value="Plumbing">Plumbing (Tap / Washroom)</MenuItem>
                  <MenuItem value="Carpentry">Carpentry (Bed / Door / Lock)</MenuItem>
                  <MenuItem value="Wi-Fi">Wi-Fi / Network Issue</MenuItem>
                </Select>
              </FormControl>
              <TextField fullWidth size="small" label="Issue Description" multiline rows={3} value={complaintForm.description} onChange={e => setComplaintForm(p => ({ ...p, description: e.target.value }))} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNewComplaintOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateComplaint} disabled={!complaintForm.studentName || !complaintForm.description}>Submit Ticket</Button>
          </DialogActions>
        </Dialog>

        {/* New Laundry Modal */}
        <Dialog open={newLaundryOpen} onClose={() => setNewLaundryOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Issue Laundry Token</DialogTitle>
          <DialogContent sx={{ mt: 1 }}>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField fullWidth size="small" label="Student Name" value={laundryForm.studentName} onChange={e => setLaundryForm(p => ({ ...p, studentName: e.target.value }))} />
              <TextField fullWidth size="small" label="Room Number" value={laundryForm.room} onChange={e => setLaundryForm(p => ({ ...p, room: e.target.value }))} />
              <TextField fullWidth size="small" type="number" label="Number of Garment Items" value={laundryForm.items} onChange={e => setLaundryForm(p => ({ ...p, items: parseInt(e.target.value) || 0 }))} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNewLaundryOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateLaundry} disabled={!laundryForm.studentName}>Issue Token</Button>
          </DialogActions>
        </Dialog>

        {/* New Visitor Modal */}
        <Dialog open={newVisitorOpen} onClose={() => setNewVisitorOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Log Security Gate Visitor</DialogTitle>
          <DialogContent sx={{ mt: 1 }}>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField fullWidth size="small" label="Visitor Name" value={visitorForm.visitorName} onChange={e => setVisitorForm(p => ({ ...p, visitorName: e.target.value }))} />
              <TextField fullWidth size="small" label="Relationship with Student" value={visitorForm.relation} onChange={e => setVisitorForm(p => ({ ...p, relation: e.target.value }))} />
              <TextField fullWidth size="small" label="Student Being Visited" value={visitorForm.studentName} onChange={e => setVisitorForm(p => ({ ...p, studentName: e.target.value }))} />
              <TextField fullWidth size="small" label="Student Room" value={visitorForm.room} onChange={e => setVisitorForm(p => ({ ...p, room: e.target.value }))} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNewVisitorOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateVisitor} disabled={!visitorForm.visitorName}>Save Visitor Pass</Button>
          </DialogActions>
        </Dialog>

        {/* Assign Bed Modal */}
        <Dialog open={assignBedModalOpen} onClose={() => setAssignBedModalOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Assign Resident to Bed</DialogTitle>
          <DialogContent sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Select an unallotted student to place in Room {targetBed?.roomId} (Bed #{targetBed?.bedNo}):
            </Typography>
            <Stack spacing={1}>
              {students.filter(s => !s.room && s.status === 'Active').map(s => (
                <Button key={s.id} variant="outlined" fullWidth onClick={() => handleAssignBed(s.id)} sx={{ justifyContent: 'space-between', textTransform: 'none' }}>
                  <span>{s.name} ({s.branch})</span>
                  <Chip label={`CGPA: ${s.cgpa}`} size="small" />
                </Button>
              ))}
              {students.filter(s => !s.room && s.status === 'Active').length === 0 && (
                <Typography variant="caption" color="text.secondary">No approved active students without a bed.</Typography>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAssignBedModalOpen(false)}>Cancel</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}
