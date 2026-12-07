// client/src/pages/admin/IDCardManagement.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Container, Box, Typography, Paper, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Checkbox, Chip, Avatar, Tooltip, CircularProgress,
  ToggleButtonGroup, ToggleButton, Alert, Card, Menu, ListItemIcon, ListItemText
} from '@mui/material';
import {
  Badge as BadgeIcon,
  Search as SearchIcon,
  Print as PrintIcon,
  School as StudentIcon,
  Person as FacultyIcon,
  Engineering as StaffIcon,
  RestartAlt as ResetIcon,
  FilterAlt as FilterIcon,
  CheckCircle as SelectedIcon,
  Layers as DualSideIcon,
  Description as A4Icon,
  Visibility as PreviewIcon,
  ArrowDropDown as ArrowDropDownIcon,
  FlipToFront as FrontIcon,
  FlipToBack as BackIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear, getAcademicYears } from '../../utils/academicYear';
import IDCardModal, { type PrintLayoutMode } from '../../components/idcard/IDCardModal';
import { normalizePerson, type IDCardPersonData, type IDCardRole } from '../../components/idcard/types';

const DEPARTMENTS = [
  "All Departments",
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control",
  "Metallurgy & Materials Science", "Manufacturing Engineering", "Applied Science",
  "Establishment", "Hostel Administration", "Library Services", "Estate Office", "Administration"
];

const YEAR_LEVELS = ["All Years", "First Year", "Second Year", "Third Year", "Final Year"];

export const IDCardManagement: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.token);

  // Role Category State
  const [roleCategory, setRoleCategory] = useState<IDCardRole>('student');

  // Filter States
  const [department, setDepartment] = useState('All Departments');
  const [academicYear, setAcademicYear] = useState(getCurrentAcademicYear());
  const [yearLevel, setYearLevel] = useState('All Years');
  const [searchTerm, setSearchTerm] = useState('');

  // Data States
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);

  // Selection & Modal States
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [modalOpen, setModalOpen] = useState(false);
  const [activePerson, setActivePerson] = useState<any | null>(null);
  const [activePersons, setActivePersons] = useState<any[]>([]);
  const [initialPrintMode, setInitialPrintMode] = useState<PrintLayoutMode>('dual');
  const [bulkMenuAnchor, setBulkMenuAnchor] = useState<null | HTMLElement>(null);

  // Fetch Data on category or key filter change
  const fetchData = async () => {
    setLoading(true);
    setSelectedIds(new Set());
    try {
      const headers = { Authorization: `Bearer ${token}` };

      if (roleCategory === 'student') {
        const params: any = { query: searchTerm, academicYear };
        if (department !== 'All Departments') params.department = department;
        if (yearLevel !== 'All Years') params.currentYear = yearLevel;

        const res = await axios.get('/api/students', { headers, params });
        setStudents(res.data?.students || (Array.isArray(res.data) ? res.data : []));
      } else {
        // Faculty & Staff
        const res = await axios.get(
          `/api/profile/search?query=${encodeURIComponent(searchTerm)}&academicYear=${encodeURIComponent(academicYear)}`,
          { headers }
        );
        const allProfiles: any[] = res.data || [];

        if (roleCategory === 'faculty') {
          // Filter teaching faculty
          const teaching = allProfiles.filter((p) => {
            const des = (p.designation || '').toLowerCase();
            return !des.includes('lab assistant') && !des.includes('clerk') && !des.includes('storekeeper') && !des.includes('peon') && !des.includes('non-teaching');
          });
          setFaculty(teaching);
        } else {
          // Non-teaching & Technical staff
          const nonTeaching = allProfiles.filter((p) => {
            const des = (p.designation || '').toLowerCase();
            const dept = (p.department || '').toLowerCase();
            return des.includes('lab assistant') || des.includes('clerk') || des.includes('assistant') ||
                   des.includes('storekeeper') || des.includes('peon') || des.includes('non-teaching') || dept.includes('establishment') ||
                   dept.includes('library') || dept.includes('estate') || dept.includes('hostel');
          });

          // If no non-teaching staff in profiles search, provide default/all profiles matching department
          setStaff(nonTeaching.length > 0 ? nonTeaching : allProfiles);
        }
      }
    } catch (err) {
      console.error('Failed to load personnel records for ID card generation:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [roleCategory, department, academicYear, yearLevel]);

  // Active records based on category
  const activeRecords = useMemo(() => {
    let list: any[] = [];
    if (roleCategory === 'student') list = students;
    else if (roleCategory === 'faculty') list = faculty;
    else list = staff;

    if (!searchTerm.trim()) return list;

    const q = searchTerm.toLowerCase();
    return list.filter((item) => {
      const name = `${item.firstName || ''} ${item.lastName || ''}`.toLowerCase();
      const idNum = (item.prn || item.empId || item.misNo || '').toLowerCase();
      const dept = (item.department || '').toLowerCase();
      const email = (item.user?.email || item.email || '').toLowerCase();
      return name.includes(q) || idNum.includes(q) || dept.includes(q) || email.includes(q);
    });
  }, [roleCategory, students, faculty, staff, searchTerm]);

  // Checkbox handlers
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size >= activeRecords.length && activeRecords.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(activeRecords.map((r) => r.id)));
    }
  };

  // Preview & Print Triggers
  const handlePreviewSingle = (person: any) => {
    setActivePerson(person);
    setActivePersons([]);
    setInitialPrintMode('dual');
    setModalOpen(true);
  };

  const handlePrintSelected = (mode: PrintLayoutMode = 'dual') => {
    const selectedList = activeRecords.filter((r) => selectedIds.has(r.id));
    if (selectedList.length === 0) {
      // If none selected, default to all filtered records
      setActivePersons(activeRecords);
    } else {
      setActivePersons(selectedList);
    }
    setActivePerson(null);
    setInitialPrintMode(mode);
    setModalOpen(true);
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 3.5, mb: 6 }}>
      {/* ─── PAGE HEADER ─── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                bgcolor: '#14295e',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(20,41,94,0.25)'
              }}
            >
              <BadgeIcon fontSize="medium" />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#14295e', lineHeight: 1.2 }}>
                ID Card Generator
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
                Centralized CR80 Plastic Card (85.6mm × 53.98mm) Engine • COEP Technological University
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Chip
            label={`${activeRecords.length} Records Found`}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700, height: 36, px: 1 }}
          />

          <Button
            variant="contained"
            startIcon={<BadgeIcon />}
            onClick={() => handlePrintSelected('dual')}
            disabled={activeRecords.length === 0}
            sx={{
              bgcolor: '#14295e',
              color: '#ffffff',
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 1.5,
              height: 40,
              boxShadow: '0 4px 12px rgba(20,41,94,0.25)',
              '&:hover': { bgcolor: '#0a4d68' }
            }}
          >
            {selectedIds.size > 0
              ? `Generate Selected ID Cards (${selectedIds.size})`
              : 'Generate ID Cards'}
          </Button>

          <Button
            variant="outlined"
            startIcon={<PrintIcon />}
            endIcon={<ArrowDropDownIcon />}
            onClick={(e) => setBulkMenuAnchor(e.currentTarget)}
            disabled={activeRecords.length === 0}
            sx={{
              borderColor: '#14295e',
              color: '#14295e',
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 1.5,
              height: 40,
              '&:hover': { bgcolor: 'rgba(20,41,94,0.06)', borderColor: '#0a4d68' }
            }}
          >
            Bulk Print ID Cards
          </Button>

          <Menu
            anchorEl={bulkMenuAnchor}
            open={Boolean(bulkMenuAnchor)}
            onClose={() => setBulkMenuAnchor(null)}
            PaperProps={{
              sx: {
                borderRadius: 2,
                boxShadow: '0 10px 28px rgba(0,0,0,0.15)',
                minWidth: 260,
                mt: 1
              }
            }}
          >
            <MenuItem
              onClick={() => {
                setBulkMenuAnchor(null);
                handlePrintSelected('dual');
              }}
            >
              <ListItemIcon>
                <DualSideIcon fontSize="small" sx={{ color: '#14295e' }} />
              </ListItemIcon>
              <ListItemText
                primary="Bulk Print Dual-Sided (PVC)"
                secondary="Front & back sequence for PVC printers"
              />
            </MenuItem>

            <MenuItem
              onClick={() => {
                setBulkMenuAnchor(null);
                handlePrintSelected('front');
              }}
            >
              <ListItemIcon>
                <FrontIcon fontSize="small" sx={{ color: '#0284c7' }} />
              </ListItemIcon>
              <ListItemText
                primary="Bulk Print Front Side Only"
                secondary="CR80 card front faces only"
              />
            </MenuItem>

            <MenuItem
              onClick={() => {
                setBulkMenuAnchor(null);
                handlePrintSelected('back');
              }}
            >
              <ListItemIcon>
                <BackIcon fontSize="small" sx={{ color: '#64748b' }} />
              </ListItemIcon>
              <ListItemText
                primary="Bulk Print Back Side Only"
                secondary="CR80 card back faces only"
              />
            </MenuItem>

            <MenuItem
              onClick={() => {
                setBulkMenuAnchor(null);
                handlePrintSelected('a4');
              }}
            >
              <ListItemIcon>
                <A4Icon fontSize="small" sx={{ color: '#16a34a' }} />
              </ListItemIcon>
              <ListItemText
                primary="Bulk Print on A4 Sheets"
                secondary="9 cards formatted per A4 page"
              />
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* ─── ROLE SELECTOR TABS ─── */}
      <Paper elevation={0} sx={{ p: 1.5, mb: 3, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
        <ToggleButtonGroup
          value={roleCategory}
          exclusive
          onChange={(_, val) => val && setRoleCategory(val)}
          sx={{
            width: '100%',
            display: 'flex',
            gap: 1.5,
            '& .MuiToggleButtonGroup-grouped': {
              border: '1px solid #cbd5e1 !important',
              borderRadius: '10px !important',
              flex: 1,
              py: 1.25,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.95rem',
              color: '#475569',
              bgcolor: '#ffffff',
              transition: 'all 0.2s ease',
              '&.Mui-selected': {
                bgcolor: '#14295e !important',
                color: '#ffffff !important',
                boxShadow: '0 4px 14px rgba(20,41,94,0.2)'
              }
            }
          }}
        >
          <ToggleButton value="student">
            <StudentIcon sx={{ mr: 1, fontSize: 20 }} />
            Students (UG, PG, PhD, Diploma)
          </ToggleButton>
          <ToggleButton value="faculty">
            <FacultyIcon sx={{ mr: 1, fontSize: 20 }} />
            Faculty Members (Teaching Staff)
          </ToggleButton>
          <ToggleButton value="staff">
            <StaffIcon sx={{ mr: 1, fontSize: 20 }} />
            Non-Teaching & Technical Staff
          </ToggleButton>
        </ToggleButtonGroup>
      </Paper>

      {/* ─── FILTER CONTROLS ─── */}
      <Card elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 2.5, border: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <FilterIcon color="primary" fontSize="small" />
          <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
            Target Scoping & Search Filters
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search Box */}
          <TextField
            size="small"
            placeholder={
              roleCategory === 'student'
                ? 'Search by Name, PRN, Roll No...'
                : 'Search by Name, Employee ID...'
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flexGrow: 1, minWidth: 260, bgcolor: '#f8fafc' }}
            InputProps={{
              startAdornment: <SearchIcon fontSize="small" sx={{ color: '#94a3b8', mr: 1 }} />
            }}
          />

          {/* Department Filter */}
          <TextField
            select
            size="small"
            label="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            sx={{ width: 220, bgcolor: '#f8fafc' }}
          >
            {DEPARTMENTS.map((d) => (
              <MenuItem key={d} value={d}>{d}</MenuItem>
            ))}
          </TextField>

          {/* Academic Year Filter */}
          <TextField
            select
            size="small"
            label="Academic Year"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            sx={{ width: 170, bgcolor: '#f8fafc' }}
          >
            {getAcademicYears(8).map((y) => (
              <MenuItem key={y} value={y}>{y}</MenuItem>
            ))}
          </TextField>

          {/* Year Level (Students Only) */}
          {roleCategory === 'student' && (
            <TextField
              select
              size="small"
              label="Year Level"
              value={yearLevel}
              onChange={(e) => setYearLevel(e.target.value)}
              sx={{ width: 160, bgcolor: '#f8fafc' }}
            >
              {YEAR_LEVELS.map((y) => (
                <MenuItem key={y} value={y}>{y}</MenuItem>
              ))}
            </TextField>
          )}

          <Button
            variant="outlined"
            onClick={fetchData}
            startIcon={<ResetIcon />}
            sx={{ textTransform: 'none', fontWeight: 600, height: 40, borderRadius: 1.5 }}
          >
            Refresh
          </Button>
        </Box>
      </Card>

      {/* ─── SELECTION ACTION STATUS BANNER ─── */}
      {selectedIds.size > 0 && (
        <Alert
          severity="info"
          icon={<SelectedIcon />}
          sx={{ mb: 2.5, borderRadius: 2, alignItems: 'center' }}
          action={
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="contained"
                startIcon={<PrintIcon />}
                onClick={() => handlePrintSelected('dual')}
                sx={{ bgcolor: '#14295e', textTransform: 'none', fontWeight: 700 }}
              >
                Print Selected ({selectedIds.size})
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                onClick={() => setSelectedIds(new Set())}
                sx={{ textTransform: 'none' }}
              >
                Deselect All
              </Button>
            </Box>
          }
        >
          <strong>{selectedIds.size}</strong> person(s) selected for ID Card printing.
        </Alert>
      )}

      {/* ─── DATA TABLE ─── */}
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: '#f1f5f9' }}>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  checked={activeRecords.length > 0 && selectedIds.size === activeRecords.length}
                  indeterminate={selectedIds.size > 0 && selectedIds.size < activeRecords.length}
                  onChange={handleSelectAll}
                  size="small"
                />
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Photo</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>
                {roleCategory === 'student' ? 'PRN / Roll No' : 'Emp ID / MIS'}
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Department</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>
                {roleCategory === 'student' ? 'Program / Year' : 'Post / Designation'}
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Contact / Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Blood Group</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={32} sx={{ color: '#14295e' }} />
                  <Typography variant="body2" sx={{ mt: 1.5 }} color="text.secondary">
                    Loading records for ID card generation...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : activeRecords.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                  <BadgeIcon sx={{ fontSize: 44, color: '#94a3b8', mb: 1 }} />
                  <Typography variant="body1" fontWeight={700} color="text.secondary">
                    No records found matching the selected filters.
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Adjust the role, department, or search query to find personnel.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              activeRecords.map((item) => {
                const norm: IDCardPersonData = normalizePerson(item, roleCategory);
                const isSelected = selectedIds.has(item.id);

                return (
                  <TableRow
                    key={item.id}
                    hover
                    selected={isSelected}
                    sx={{
                      '&.Mui-selected': { bgcolor: 'rgba(20,41,94,0.06)' }
                    }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleToggleSelect(item.id)}
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <Avatar
                        src={norm.photoUrl}
                        alt={norm.name}
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: 1.5,
                          border: '1.5px solid #14295e',
                          bgcolor: '#14295e',
                          fontWeight: 700,
                          fontSize: '0.9rem'
                        }}
                      >
                        {norm.name.charAt(0)}
                      </Avatar>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                        {norm.name}
                      </Typography>
                      {item.nameDevnagari && (
                        <Typography variant="caption" sx={{ color: '#088395', fontWeight: 600, display: 'block' }}>
                          {item.nameDevnagari}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace', color: '#14295e' }}>
                        {norm.idNumber}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{norm.department}</Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={norm.roleLabel}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.72rem',
                          height: 24,
                          bgcolor: roleCategory === 'student' ? '#e0f2fe' : '#f1f5f9',
                          color: roleCategory === 'student' ? '#0369a1' : '#334155'
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography variant="caption" display="block" noWrap>
                        {norm.email || '—'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {norm.contactNo || '—'}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={norm.bloodGroup || '—'}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 700, height: 22, fontSize: '0.72rem' }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Tooltip title="Preview & Print Official ID Card">
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<PreviewIcon sx={{ fontSize: 16 }} />}
                          onClick={() => handlePreviewSingle(item)}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            bgcolor: '#14295e',
                            color: '#ffffff',
                            borderRadius: 1.25,
                            py: 0.35,
                            px: 1.5,
                            '&:hover': { bgcolor: '#0a4d68' }
                          }}
                        >
                          Print ID Card
                        </Button>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ─── ID CARD PREVIEW & BATCH PRINT MODAL ─── */}
      {modalOpen && (
        <IDCardModal
          open={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setActivePerson(null);
            setActivePersons([]);
          }}
          person={activePerson}
          persons={activePersons.length > 0 ? activePersons : undefined}
          role={roleCategory}
          initialPrintMode={initialPrintMode}
        />
      )}
    </Container>
  );
};

export default IDCardManagement;
