// client/src/pages/admin/DepartmentPrograms.tsx
import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Tabs, Tab, Chip,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, FormControl, InputLabel, Select, MenuItem, Switch,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress, Alert, Tooltip, Grid, Card, CardContent,
  Accordion, AccordionSummary, AccordionDetails, FormControlLabel
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  AccountTree as BranchIcon,
  School as DegreeIcon,
  People as IntakeIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface ProgramItem {
  id: string;
  department: string;
  level: string;
  code: string;
  name: string;
  specialization: string | null;
  degree: string;
  intakeCapacity: number;
  durationYears: number;
  divisions?: string[];
  status: string;
  description: string | null;
  createdAt?: string;
  updatedAt?: string;
}

const DEPARTMENTS = [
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

const DEGREE_SUGGESTIONS: Record<string, string[]> = {
  UG: ['BTech', 'BE', 'BSc', 'BVoc'],
  PG: ['MTech', 'ME', 'MSc', 'MS', 'MBA'],
  PHD: ['PhD', 'Direct PhD'],
  DIPLOMA: ['Diploma', 'Post-Graduate Diploma']
};

const DepartmentPrograms: React.FC = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [levelTab, setLevelTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<ProgramItem | null>(null);

  // Form Fields
  const [formDept, setFormDept] = useState(DEPARTMENTS[0]);
  const [formLevel, setFormLevel] = useState<'UG' | 'PG' | 'PHD' | 'DIPLOMA'>('UG');
  const [formDegree, setFormDegree] = useState('BTech');
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formSpecialization, setFormSpecialization] = useState('');
  const [formIntake, setFormIntake] = useState(60);
  const [formDuration, setFormDuration] = useState(4);
  const [formDivisionsText, setFormDivisionsText] = useState('Div I, Div II');
  const [formStatus, setFormStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [formDescription, setFormDescription] = useState('');

  const fetchPrograms = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('/api/programs', {
        headers,
        params: {
          department: selectedDept !== 'ALL' ? selectedDept : undefined,
          level: levelTab !== 'ALL' ? levelTab : undefined
        }
      });
      const list = res.data?.data || res.data?.programs || (Array.isArray(res.data) ? res.data : []);
      setPrograms(list);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch academic programs & sub-branches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, [selectedDept, levelTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOpenAdd = () => {
    setEditingProgram(null);
    setFormDept(selectedDept !== 'ALL' ? selectedDept : DEPARTMENTS[0]);
    setFormLevel('UG');
    setFormDegree('BTech');
    setFormName('');
    setFormCode('');
    setFormSpecialization('');
    setFormIntake(60);
    setFormDuration(4);
    setFormDivisionsText('Div I, Div II');
    setFormStatus('ACTIVE');
    setFormDescription('');
    setModalOpen(true);
  };

  const handleOpenEdit = (prog: ProgramItem) => {
    setEditingProgram(prog);
    setFormDept(prog.department);
    setFormLevel((prog.level?.toUpperCase() || 'UG') as any);
    setFormDegree(prog.degree);
    setFormName(prog.name);
    setFormCode(prog.code);
    setFormSpecialization(prog.specialization || '');
    setFormIntake(prog.intakeCapacity);
    setFormDuration(prog.durationYears);
    setFormDivisionsText(
      prog.divisions && prog.divisions.length > 0
        ? prog.divisions.join(', ')
        : (prog.intakeCapacity > 60 ? 'Div I, Div II' : 'Div I')
    );
    setFormStatus((prog.status?.toUpperCase() || 'ACTIVE') as any);
    setFormDescription(prog.description || '');
    setModalOpen(true);
  };

  const handleLevelChange = (newLevel: 'UG' | 'PG' | 'PHD' | 'DIPLOMA') => {
    setFormLevel(newLevel);
    if (newLevel === 'UG') {
      setFormDegree('BTech');
      setFormDuration(4);
    } else if (newLevel === 'PG') {
      setFormDegree('MTech');
      setFormDuration(2);
    } else if (newLevel === 'PHD') {
      setFormDegree('PhD');
      setFormDuration(3);
    } else if (newLevel === 'DIPLOMA') {
      setFormDegree('Diploma');
      setFormDuration(1);
    }
  };

  const handleSaveProgram = async () => {
    if (!formName.trim() || !formCode.trim()) {
      setError('Program Name and Program Code are required.');
      return;
    }

    const parsedDivisions = formDivisionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingProgram) {
        await axios.put(`/api/programs/${editingProgram.id}`, {
          department: formDept,
          level: formLevel,
          degree: formDegree,
          name: formName.trim(),
          code: formCode.trim().toUpperCase(),
          specialization: formSpecialization.trim() || null,
          intakeCapacity: Number(formIntake) || 0,
          durationYears: Number(formDuration) || 1,
          divisions: parsedDivisions,
          status: formStatus === 'ACTIVE' ? 'Active' : 'Disabled',
          description: formDescription.trim() || null
        }, { headers });
        setSuccessMsg(`Program "${formName}" updated successfully.`);
      } else {
        await axios.post('/api/programs', {
          department: formDept,
          level: formLevel,
          degree: formDegree,
          name: formName.trim(),
          code: formCode.trim().toUpperCase(),
          specialization: formSpecialization.trim() || null,
          intakeCapacity: Number(formIntake) || 0,
          durationYears: Number(formDuration) || 1,
          divisions: parsedDivisions,
          status: formStatus === 'ACTIVE' ? 'Active' : 'Disabled',
          description: formDescription.trim() || null
        }, { headers });
        setSuccessMsg(`Academic Program / Sub-Branch "${formName}" added successfully.`);
      }

      setModalOpen(false);
      fetchPrograms();
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to save academic program.');
    }
  };

  const handleToggleStatus = async (prog: ProgramItem) => {
    try {
      await axios.patch(`/api/programs/${prog.id}/toggle-status`, {}, { headers });
      setSuccessMsg(`Status updated for "${prog.name}".`);
      fetchPrograms();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to toggle program status.');
    }
  };

  const handleDeleteProgram = async (prog: ProgramItem) => {
    if (!window.confirm(`Are you sure you want to delete the program "${prog.name}" (${prog.code})?`)) return;
    try {
      await axios.delete(`/api/programs/${prog.id}`, { headers });
      setSuccessMsg(`Program "${prog.name}" deleted.`);
      fetchPrograms();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete program.');
    }
  };

  // Filtered in memory for instant search
  const filteredPrograms = programs.filter(p => {
    const q = searchQuery.toLowerCase();
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.code || '').toLowerCase().includes(q) ||
      (p.specialization && p.specialization.toLowerCase().includes(q)) ||
      (p.department || '').toLowerCase().includes(q)
    );
  });

  // Group by Department
  const groupedByDept: Record<string, ProgramItem[]> = {};
  filteredPrograms.forEach(prog => {
    if (!groupedByDept[prog.department]) {
      groupedByDept[prog.department] = [];
    }
    groupedByDept[prog.department].push(prog);
  });

  // Calculate Metrics
  const totalPrograms = programs.length;
  const ugCount = programs.filter(p => (p.level || '').toUpperCase() === 'UG').length;
  const pgCount = programs.filter(p => (p.level || '').toUpperCase() === 'PG').length;
  const totalIntake = programs.reduce((sum, p) => sum + (p.intakeCapacity || 0), 0);

  const getLevelBadge = (level: string) => {
    const lvl = (level || '').toUpperCase();
    switch (lvl) {
      case 'UG':
        return <Chip label="Undergraduate (UG)" size="small" color="primary" sx={{ fontWeight: 'bold' }} />;
      case 'PG':
        return <Chip label="Postgraduate (PG)" size="small" color="secondary" sx={{ fontWeight: 'bold' }} />;
      case 'PHD':
        return <Chip label="Doctoral (PhD)" size="small" color="success" sx={{ fontWeight: 'bold' }} />;
      default:
        return <Chip label="Diploma" size="small" color="warning" sx={{ fontWeight: 'bold' }} />;
    }
  };

  return (
    <Box sx={{ pb: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" fontWeight="bold" color="primary">
              Department Sub-Branches & Academic Programs
            </Typography>
            <Chip label="Academic Architecture" size="small" sx={{ bgcolor: '#0d1b4c', color: 'white', fontWeight: 'bold' }} />
          </Box>
          <Typography variant="body2" color="text.secondary">
            Configure degree programs, sub-branches (e.g. Robotics & AI, Thermal, Design), duration, and intake capacity per department.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAdd}
          sx={{ bgcolor: '#0d1b4c', '&:hover': { bgcolor: '#1a2e73' } }}
        >
          Add Program / Sub-Branch
        </Button>
      </Box>

      {/* Alerts */}
      {successMsg && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Metrics */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card elevation={1} sx={{ borderLeft: '4px solid #0d1b4c', bgcolor: '#f8fafc' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold">TOTAL PROGRAMS</Typography>
              <Typography variant="h4" fontWeight="bold" color="#0d1b4c" sx={{ mt: 0.5 }}>
                {totalPrograms}
              </Typography>
              <Typography variant="caption" color="text.secondary">Configured Sub-Branches</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card elevation={1} sx={{ borderLeft: '4px solid #1976d2', bgcolor: '#f8fafc' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold">UNDERGRADUATE (UG)</Typography>
              <Typography variant="h4" fontWeight="bold" color="#1976d2" sx={{ mt: 0.5 }}>
                {ugCount}
              </Typography>
              <Typography variant="caption" color="text.secondary">BTech / BE Specializations</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card elevation={1} sx={{ borderLeft: '4px solid #9c27b0', bgcolor: '#f8fafc' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold">POSTGRADUATE (PG)</Typography>
              <Typography variant="h4" fontWeight="bold" color="#9c27b0" sx={{ mt: 0.5 }}>
                {pgCount}
              </Typography>
              <Typography variant="caption" color="text.secondary">MTech / MS Domains</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card elevation={1} sx={{ borderLeft: '4px solid #2e7d32', bgcolor: '#f8fafc' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold">TOTAL INTAKE CAPACITY</Typography>
              <Typography variant="h4" fontWeight="bold" color="#2e7d32" sx={{ mt: 0.5 }}>
                {totalIntake}
              </Typography>
              <Typography variant="caption" color="text.secondary">Approved Annual Seats</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Filter Toolbar */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 260 }}>
            <InputLabel>Department</InputLabel>
            <Select
              value={selectedDept}
              label="Department"
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <MenuItem value="ALL">All Departments</MenuItem>
              {DEPARTMENTS.map(d => (
                <MenuItem key={d} value={d}>{d}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ borderBottom: 1, borderColor: 'divider', flexGrow: 1 }}>
            <Tabs
              value={levelTab}
              onChange={(_, v) => setLevelTab(v)}
              textColor="primary"
              indicatorColor="primary"
              variant="scrollable"
            >
              <Tab label="All Levels" value="ALL" sx={{ fontWeight: 'bold' }} />
              <Tab label="Undergraduate (UG)" value="UG" sx={{ fontWeight: 'bold' }} />
              <Tab label="Postgraduate (PG)" value="PG" sx={{ fontWeight: 'bold' }} />
              <Tab label="Doctoral (PhD)" value="PHD" sx={{ fontWeight: 'bold' }} />
              <Tab label="Diploma" value="DIPLOMA" sx={{ fontWeight: 'bold' }} />
            </Tabs>
          </Box>

          <TextField
            size="small"
            placeholder="Search branch name, code, specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ minWidth: 240 }}
          />
        </Box>
      </Paper>

      {/* Content: Grouped by Department */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : Object.keys(groupedByDept).length > 0 ? (
        Object.keys(groupedByDept).map((dept) => {
          const deptProgs = groupedByDept[dept];
          return (
            <Accordion key={dept} defaultExpanded sx={{ mb: 2, borderRadius: '8px !important', overflow: 'hidden' }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{ bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', width: '100%' }}>
                  <BranchIcon color="primary" />
                  <Typography variant="h6" fontWeight="bold" color="primary" sx={{ flexGrow: 1 }}>
                    {dept}
                  </Typography>
                  <Chip
                    label={`${deptProgs.length} Program${deptProgs.length > 1 ? 's' : ''}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 'bold', mr: 2 }}
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 0 }}>
                <TableContainer>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Level & Degree</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Program / Sub-Branch Name</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Program Code</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Specialization / Track</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Divisions</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Duration</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Intake</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {deptProgs.map((prog) => (
                        <TableRow key={prog.id} hover>
                          {/* Level & Degree */}
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {getLevelBadge(prog.level)}
                              <Typography variant="body2" fontWeight="bold" color="text.secondary">
                                {prog.degree}
                              </Typography>
                            </Box>
                          </TableCell>

                          {/* Name */}
                          <TableCell>
                            <Typography variant="subtitle2" fontWeight="bold">
                              {prog.name}
                            </Typography>
                            {prog.description && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                {prog.description}
                              </Typography>
                            )}
                          </TableCell>

                          {/* Code */}
                          <TableCell>
                            <Chip label={prog.code} size="small" variant="filled" sx={{ bgcolor: '#f1f5f9', fontWeight: 'bold', fontFamily: 'monospace' }} />
                          </TableCell>

                          {/* Specialization */}
                          <TableCell>
                            {prog.specialization ? (
                              <Chip label={prog.specialization} size="small" color="info" variant="outlined" />
                            ) : (
                              <Typography variant="caption" color="text.disabled">Core Discipline</Typography>
                            )}
                          </TableCell>

                          {/* Configured Divisions */}
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', maxWidth: 160 }}>
                              {prog.divisions && prog.divisions.length > 0 ? (
                                prog.divisions.map((div: string) => (
                                  <Chip
                                    key={div}
                                    label={div}
                                    size="small"
                                    variant="outlined"
                                    color="primary"
                                    sx={{ fontSize: '0.7rem', height: 20, fontWeight: 600 }}
                                  />
                                ))
                              ) : (
                                <Chip
                                  label="Div I"
                                  size="small"
                                  variant="outlined"
                                  sx={{ fontSize: '0.7rem', height: 20, color: 'text.secondary', borderColor: '#e2e8f0' }}
                                />
                              )}
                            </Box>
                          </TableCell>

                          {/* Duration */}
                          <TableCell align="center">
                            <Typography variant="body2">{prog.durationYears} {prog.durationYears === 1 ? 'Year' : 'Years'}</Typography>
                          </TableCell>

                          {/* Intake */}
                          <TableCell align="center">
                            <Chip
                              icon={<IntakeIcon fontSize="small" />}
                              label={`${prog.intakeCapacity} Seats`}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>

                          {/* Status */}
                          <TableCell align="center">
                            <FormControlLabel
                              control={
                                <Switch
                                  size="small"
                                  checked={prog.status?.toUpperCase() === 'ACTIVE' || prog.status === 'Active'}
                                  onChange={() => handleToggleStatus(prog)}
                                  color="success"
                                />
                              }
                              label={
                                <Typography variant="caption" color={(prog.status?.toUpperCase() === 'ACTIVE' || prog.status === 'Active') ? 'success.main' : 'text.disabled'} fontWeight="bold">
                                  {(prog.status?.toUpperCase() === 'ACTIVE' || prog.status === 'Active') ? 'Active' : 'Disabled'}
                                </Typography>
                              }
                            />
                          </TableCell>

                          {/* Actions */}
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                              <Tooltip title="Edit Sub-Branch">
                                <IconButton size="small" color="primary" onClick={() => handleOpenEdit(prog)}>
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Program">
                                <IconButton size="small" color="error" onClick={() => handleDeleteProgram(prog)}>
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </AccordionDetails>
            </Accordion>
          );
        })
      ) : (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 2 }}>
          <Typography variant="h6" color="text.secondary">
            No academic programs found.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Click &quot;Add Program / Sub-Branch&quot; to configure degrees and branches under departments.
          </Typography>
        </Paper>
      )}

      {/* ================= MODAL: ADD / EDIT PROGRAM ================= */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#0d1b4c', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <DegreeIcon />
          {editingProgram ? `Edit Program: ${editingProgram.name}` : 'Add New Department Program / Sub-Branch'}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            Configure nested degree programs, departmental sub-branches, and division structures (e.g., Div I, Div II).
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Parent Department</InputLabel>
                  <Select
                    value={formDept}
                    label="Parent Department"
                    onChange={(e) => setFormDept(e.target.value)}
                  >
                    {DEPARTMENTS.map(d => (
                      <MenuItem key={d} value={d}>{d}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <FormControl fullWidth required>
                  <InputLabel>Academic Level</InputLabel>
                  <Select
                    value={formLevel}
                    label="Academic Level"
                    onChange={(e) => handleLevelChange(e.target.value as any)}
                  >
                    <MenuItem value="UG">Undergraduate (UG)</MenuItem>
                    <MenuItem value="PG">Postgraduate (PG)</MenuItem>
                    <MenuItem value="PHD">Doctoral (PhD)</MenuItem>
                    <MenuItem value="DIPLOMA">Diploma</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <FormControl fullWidth required>
                  <InputLabel>Degree Awarded</InputLabel>
                  <Select
                    value={formDegree}
                    label="Degree Awarded"
                    onChange={(e) => setFormDegree(e.target.value)}
                  >
                    {(DEGREE_SUGGESTIONS[formLevel] || ['BTech', 'MTech', 'PhD', 'Diploma']).map(deg => (
                      <MenuItem key={deg} value={deg}>{deg}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField
                  label="Program / Branch Name"
                  required
                  fullWidth
                  placeholder="e.g. BTech Robotics & AI (R&AI), MTech - Design Engineering"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Program Code"
                  required
                  fullWidth
                  placeholder="e.g. UG-MECH-RAI"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  helperText="Unique identifier"
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Specialization / Sub-Branch Domain (Optional)"
                  fullWidth
                  placeholder="e.g. Autonomous Systems, Thermal Sciences, Embedded AI"
                  value={formSpecialization}
                  onChange={(e) => setFormSpecialization(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Intake Capacity (Seats)"
                  type="number"
                  fullWidth
                  value={formIntake}
                  onChange={(e) => setFormIntake(Number(e.target.value))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Duration (Years)"
                  type="number"
                  fullWidth
                  value={formDuration}
                  onChange={(e) => setFormDuration(Number(e.target.value))}
                />
              </Grid>
            </Grid>

            {/* Division Configuration Block */}
            <Box sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="subtitle2" fontWeight="bold" color="primary">
                  Configured Program Divisions / Batches
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  <Button size="small" variant="outlined" onClick={() => setFormDivisionsText('Div I')} sx={{ textTransform: 'none', py: 0.2, px: 1, fontSize: '0.75rem' }}>
                    1 Div (Div I)
                  </Button>
                  <Button size="small" variant="outlined" onClick={() => setFormDivisionsText('Div I, Div II')} sx={{ textTransform: 'none', py: 0.2, px: 1, fontSize: '0.75rem' }}>
                    2 Divs (Div I, Div II)
                  </Button>
                  <Button size="small" variant="outlined" onClick={() => setFormDivisionsText('Div I, Div II, Div III')} sx={{ textTransform: 'none', py: 0.2, px: 1, fontSize: '0.75rem' }}>
                    3 Divs (Div I, Div II, Div III)
                  </Button>
                  <Button size="small" variant="outlined" onClick={() => setFormDivisionsText('Div A, Div B')} sx={{ textTransform: 'none', py: 0.2, px: 1, fontSize: '0.75rem' }}>
                    Letters (Div A, Div B)
                  </Button>
                </Box>
              </Box>

              <TextField
                label="Division Labels (Comma-separated)"
                fullWidth
                size="small"
                value={formDivisionsText}
                onChange={(e) => setFormDivisionsText(e.target.value)}
                placeholder="e.g. Div I, Div II or Div A, Div B, Div C"
                helperText="Enter division names separated by commas. These dynamically link to student directories and division filters."
              />

              {/* Live preview chips */}
              <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
                <Typography variant="caption" color="text.secondary" fontWeight="bold">
                  Configured Preview:
                </Typography>
                {formDivisionsText
                  .split(',')
                  .map(s => s.trim())
                  .filter(Boolean)
                  .map(div => (
                    <Chip key={div} label={div} size="small" color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
                  ))}
                {formDivisionsText.split(',').map(s => s.trim()).filter(Boolean).length === 0 && (
                  <Typography variant="caption" color="error">
                    No divisions specified. At least one division is recommended.
                  </Typography>
                )}
              </Box>
            </Box>

            <TextField
              label="Description & Curriculum Notes"
              fullWidth
              multiline
              rows={2}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Brief description of the program structure, NBA accreditation alignment..."
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formStatus === 'ACTIVE'}
                  onChange={(e) => setFormStatus(e.target.checked ? 'ACTIVE' : 'INACTIVE')}
                  color="success"
                />
              }
              label={
                <Typography variant="body2" fontWeight="bold">
                  Program Status: {formStatus === 'ACTIVE' ? 'Active / Admitting' : 'Inactive / Suspended'}
                </Typography>
              }
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#f8fafc' }}>
          <Button onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveProgram}
            sx={{ bgcolor: '#0d1b4c', '&:hover': { bgcolor: '#1a2e73' } }}
          >
            {editingProgram ? 'Save Changes' : 'Create Program'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DepartmentPrograms;
