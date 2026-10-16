// client/src/pages/profile/sections/Mou.tsx
// Section 14: Memorandum of Understanding (MoU) Details
import React, { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Typography, Divider, Tooltip, Chip, Autocomplete, InputAdornment,
  Card
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseIcon from '@mui/icons-material/Close';
import HandshakeIcon from '@mui/icons-material/Handshake';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';
import { useProfile } from '../ProfileContext';

// ---------------- Dropdown Constants ----------------
const ORGANIZATION_TYPES = [
  "Industry",
  "Research Organization",
  "University",
  "Academic Institute",
  "Government Agency",
  "Trust/NGO",
  "CSR Partner",
  "Other"
];

const MOU_STATUSES = [
  "Under Process",
  "Active",
  "Under Renewal",
  "Expired",
  "Terminated"
];

const getAcademicYears = () => {
  const years: string[] = [];
  const current = new Date().getFullYear();
  for (let i = -2; i <= 8; i++) {
    const y = current - i;
    years.push(`${y}-${y + 1}`);
  }
  return years;
};

const getStatusColor = (status?: string) => {
  switch (status) {
    case 'Active':
      return 'success';
    case 'Under Process':
      return 'warning';
    case 'Under Renewal':
      return 'info';
    case 'Expired':
    case 'Terminated':
      return 'error';
    default:
      return 'default';
  }
};

const getFileUrl = (path?: string) => {
  if (!path) return '';
  const clean = path.replace(/\\/g, '/');
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
  return clean.startsWith('/') ? clean : `/${clean}`;
};

export const Mou = () => {
  const { facultyId, profile, getApiUrl } = useProfile();
  const token = useSelector((state: RootState) => state.auth.token);

  const [mous, setMous] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Faculty coordinator options
  const [facultyOptions, setFacultyOptions] = useState<{ label: string; name: string }[]>([]);

  // Attachments modal
  const [attachmentModalOpen, setAttachmentModalOpen] = useState(false);
  const [activeMouForAttachments, setActiveMouForAttachments] = useState<any | null>(null);

  // Form State
  const initialForm = {
    academicYear: getAcademicYears()[2] || '2026-2027',
    facultyCoordinator: '',
    coFacultyCoordinator: '',
    organizationType: 'Industry',
    collaboratingOrg: '',
    signingDate: '',
    validityDuration: '',
    expiryDate: '',
    description: '',
    scope: '',
    financialCommitment: '',
    actualFundsReceived: '',
    contactPerson: '',
    contactPersonDesignation: '',
    contactEmail: '',
    contactPhone: '',
    status: 'Active',
    studentsBenefited: '0',
    facultyBenefited: '0',
    reportUrlsText: ''
  };

  const [formData, setFormData] = useState(initialForm);
  const [emailError, setEmailError] = useState('');

  // File Upload State
  const [signedMouFile, setSignedMouFile] = useState<File | null>(null);
  const [reportFiles, setReportFiles] = useState<File[]>([]);

  // Retained files on edit
  const [existingSignedMouUrl, setExistingSignedMouUrl] = useState<string | null>(null);
  const [existingReports, setExistingReports] = useState<string[]>([]);

  // 1. Fetch MoUs
  const fetchMous = async () => {
    try {
      setLoading(true);
      const url = getApiUrl('/api/profile/mou');
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMous(res.data || []);
    } catch (err) {
      console.error("Error fetching MoUs:", err);
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch Faculty List for Coordinator Dropdowns
  const fetchFacultyList = async () => {
    try {
      const res = await axios.get('/api/profile/search', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (Array.isArray(res.data)) {
        const options = res.data.map((f: any) => {
          const name = `${f.firstName || ''} ${f.lastName || ''}`.trim();
          const dept = f.department ? ` (${f.department})` : '';
          return {
            name: name,
            label: `${name}${dept}`
          };
        });
        setFacultyOptions(options);
      }
    } catch (err) {
      console.error("Error loading faculty list:", err);
    }
  };

  useEffect(() => {
    fetchMous();
  }, [facultyId]);

  useEffect(() => {
    if (token) {
      fetchFacultyList();
    }
  }, [token]);

  // Handle standard input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'contactEmail') {
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setEmailError('Please enter a valid email address');
      } else {
        setEmailError('');
      }
    }
  };

  // Open modal for new entry
  const handleOpenAdd = () => {
    const defaultCoordinator = profile
      ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim()
      : '';
    setFormData({
      ...initialForm,
      facultyCoordinator: defaultCoordinator
    });
    setEditingId(null);
    setSignedMouFile(null);
    setReportFiles([]);
    setExistingSignedMouUrl(null);
    setExistingReports([]);
    setEmailError('');
    setOpen(true);
  };

  // Open modal for editing
  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      academicYear: row.academicYear || getAcademicYears()[2],
      facultyCoordinator: row.facultyCoordinator || '',
      coFacultyCoordinator: row.coFacultyCoordinator || '',
      organizationType: row.organizationType || 'Industry',
      collaboratingOrg: row.collaboratingOrg || '',
      signingDate: row.signingDate ? row.signingDate.split('T')[0] : '',
      validityDuration: row.validityDuration || '',
      expiryDate: row.expiryDate ? row.expiryDate.split('T')[0] : '',
      description: row.description || '',
      scope: row.scope || '',
      financialCommitment: row.financialCommitment != null ? String(row.financialCommitment) : '',
      actualFundsReceived: row.actualFundsReceived != null ? String(row.actualFundsReceived) : '',
      contactPerson: row.contactPerson || '',
      contactPersonDesignation: row.contactPersonDesignation || '',
      contactEmail: row.contactEmail || '',
      contactPhone: row.contactPhone || '',
      status: row.status || 'Active',
      studentsBenefited: row.studentsBenefited != null ? String(row.studentsBenefited) : '0',
      facultyBenefited: row.facultyBenefited != null ? String(row.facultyBenefited) : '0',
      reportUrlsText: ''
    });

    setExistingSignedMouUrl(row.signedMouUrl || null);
    setExistingReports(row.activityReportUrls || []);

    setSignedMouFile(null);
    setReportFiles([]);
    setEmailError('');
    setOpen(true);
  };

  // Save (Create / Update)
  const handleSave = async () => {
    if (!formData.collaboratingOrg || formData.collaboratingOrg.trim() === '') {
      alert("Name of Collaborating Organization is required.");
      return;
    }

    if (formData.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      alert("Please provide a valid official email address.");
      return;
    }

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          data.append(k, String(v));
        }
      });

      if (facultyId) {
        data.append('facultyId', facultyId);
      }

      // Signed MoU file
      if (signedMouFile) {
        data.append('signedMou', signedMouFile);
      } else if (existingSignedMouUrl) {
        data.append('signedMouUrl', existingSignedMouUrl);
      } else {
        data.append('signedMouUrl', '');
        data.append('removeSignedMou', 'true');
      }

      // Activity reports
      if (reportFiles.length > 0) {
        reportFiles.forEach(f => data.append('activityReports', f));
      }
      data.append('retainedActivityReports', JSON.stringify(existingReports));

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      };

      if (editingId) {
        await axios.put(`/api/profile/mou/${editingId}`, data, { headers });
      } else {
        await axios.post('/api/profile/mou', data, { headers });
      }

      setOpen(false);
      fetchMous();
    } catch (err: any) {
      console.error("Error saving MoU:", err);
      alert(err.response?.data?.message || "Failed to save MoU record.");
    }
  };

  // Delete MoU
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this MoU record?")) return;
    try {
      await axios.delete(`/api/profile/mou/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMous();
    } catch (err: any) {
      console.error("Error deleting MoU:", err);
      alert(err.response?.data?.message || "Failed to delete MoU.");
    }
  };

  // View Attachments
  const handleOpenAttachments = (row: any) => {
    setActiveMouForAttachments(row);
    setAttachmentModalOpen(true);
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
      {/* Header Banner */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <HandshakeIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          <Box>
            <Typography variant="h6" fontWeight="bold" color="#1a237e">
              14. Memorandums of Understanding (MoU)
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Manage institutional MoUs, collaborations, coordinator details, beneficiary records and agreements.
            </Typography>
          </Box>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAdd}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
        >
          Add MoU Details
        </Button>
      </Box>

      {/* Responsive Table View */}
      <TableContainer component={Paper} elevation={1} sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table sx={{ minWidth: 800 }}>
          <TableHead sx={{ bgcolor: '#f4f6f8' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Academic Year</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Collaborating Organization</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Organization Type</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Coordinator(s)</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Signing & Expiry</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Financial Commitment (₹)</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Beneficiaries</TableCell>
              <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Attachments</TableCell>
              <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {mous.map((row) => {
              const hasSignedDoc = Boolean(row.signedMouUrl);
              const reportsCount = row.activityReportUrls?.length || 0;
              const totalAttachments = (hasSignedDoc ? 1 : 0) + reportsCount;

              return (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Chip label={row.academicYear || 'N/A'} size="small" variant="outlined" color="primary" />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 220 }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {row.collaboratingOrg}
                    </Typography>
                    {row.contactPerson && (
                      <Typography variant="caption" color="textSecondary" display="block">
                        Contact: {row.contactPerson} {row.contactPersonDesignation ? `(${row.contactPersonDesignation})` : ''}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.organizationType || 'Industry'}
                      size="small"
                      variant="outlined"
                      color="secondary"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {row.facultyCoordinator || 'N/A'}
                    </Typography>
                    {row.coFacultyCoordinator && (
                      <Typography variant="caption" color="textSecondary" display="block">
                        Co-Coord: {row.coFacultyCoordinator}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" display="block">
                      <strong>Signed:</strong> {row.signingDate ? row.signingDate.split('T')[0] : 'N/A'}
                    </Typography>
                    <Typography variant="caption" display="block">
                      <strong>Expiry:</strong> {row.expiryDate ? row.expiryDate.split('T')[0] : 'N/A'}
                    </Typography>
                    {row.validityDuration && (
                      <Typography variant="caption" color="textSecondary" display="block">
                        Duration: {row.validityDuration}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.status || 'Active'}
                      size="small"
                      color={getStatusColor(row.status)}
                      variant="filled"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>
                    {row.financialCommitment != null && Number(row.financialCommitment) > 0 ? (
                      <Box>
                        <Typography variant="body2" fontWeight={600} color="primary.main">
                          ₹ {Number(row.financialCommitment).toLocaleString('en-IN')}
                        </Typography>
                        {row.actualFundsReceived != null && Number(row.actualFundsReceived) > 0 && (
                          <Typography variant="caption" color="textSecondary" display="block">
                            Received: ₹ {Number(row.actualFundsReceived).toLocaleString('en-IN')}
                          </Typography>
                        )}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="textSecondary">
                        —
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" display="block">
                      Students: <strong>{row.studentsBenefited ?? 0}</strong>
                    </Typography>
                    <Typography variant="caption" display="block">
                      Faculty: <strong>{row.facultyBenefited ?? 0}</strong>
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="View Attachments (Signed MoU, Supporting Evidence & Reports)">
                      <Button
                        size="small"
                        variant={totalAttachments > 0 ? "outlined" : "text"}
                        color={totalAttachments > 0 ? "primary" : "inherit"}
                        startIcon={<AttachFileIcon fontSize="small" />}
                        onClick={() => handleOpenAttachments(row)}
                        sx={{ textTransform: 'none', fontSize: '0.78rem' }}
                      >
                        {totalAttachments > 0 ? `Files (${totalAttachments})` : 'None'}
                      </Button>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <Tooltip title="View Attachments">
                        <IconButton
                          color="info"
                          size="small"
                          onClick={() => handleOpenAttachments(row)}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit MoU">
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => handleEdit(row)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete MoU">
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleDelete(row.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}

            {mous.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                  <Typography variant="body1" color="textSecondary">
                    No MoU records found. Click <strong>"Add MoU Details"</strong> above to register an MoU.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ============================================================== */}
      {/* ADD / EDIT MODAL FORM                                         */}
      {/* ============================================================== */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ bgcolor: '#f4f6f8', borderBottom: '1px solid #e0e0e0', py: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <HandshakeIcon color="primary" />
              <Typography variant="h6" fontWeight="bold">
                {editingId ? "Edit MoU Details" : "Add MoU Details"}
              </Typography>
            </Box>
            <IconButton onClick={() => setOpen(false)} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
          <Grid container spacing={2.5}>
            {/* Section 1: Basic Information */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" color="primary" fontWeight="bold">
                1. Basic Collaboration Details
              </Typography>
              <Divider sx={{ my: 1 }} />
            </Grid>

            {/* Academic Year */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="1. Academic Year"
                name="academicYear"
                value={formData.academicYear}
                onChange={handleChange}
              >
                {getAcademicYears().map((y) => (
                  <MenuItem key={y} value={y}>{y}</MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Organization Type */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="2. Organization Type"
                name="organizationType"
                value={formData.organizationType}
                onChange={handleChange}
              >
                {ORGANIZATION_TYPES.map((ot) => (
                  <MenuItem key={ot} value={ot}>{ot}</MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Faculty Coordinator Name */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Autocomplete
                freeSolo
                size="small"
                options={facultyOptions.map((o) => o.name)}
                value={formData.facultyCoordinator}
                onInputChange={(_e, newInputValue) => {
                  setFormData(prev => ({ ...prev, facultyCoordinator: newInputValue }));
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="3. Faculty Coordinator Name"
                    helperText="Select or type lead faculty coordinator"
                  />
                )}
              />
            </Grid>

            {/* Co-Coordinator / Other Faculty Coordinator Name */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Autocomplete
                freeSolo
                size="small"
                options={facultyOptions.map((o) => o.name)}
                value={formData.coFacultyCoordinator}
                onInputChange={(_e, newInputValue) => {
                  setFormData(prev => ({ ...prev, coFacultyCoordinator: newInputValue }));
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="4. Co-Coordinator / Other Faculty Coordinator Name"
                    helperText="Select or type co-coordinator (if any)"
                  />
                )}
              />
            </Grid>

            {/* Name of Collaborating Organization (Required) */}
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                required
                fullWidth
                size="small"
                label="5. Name of Collaborating Organization"
                name="collaboratingOrg"
                value={formData.collaboratingOrg}
                onChange={handleChange}
                placeholder="e.g. Tata Consultancy Services / IIT Bombay"
              />
            </Grid>

            {/* MoU Status */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="6. MoU Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                {MOU_STATUSES.map((st) => (
                  <MenuItem key={st} value={st}>{st}</MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Section 2: Timeline & Validity */}
            <Grid size={{ xs: 12 }} sx={{ mt: 1 }}>
              <Typography variant="subtitle2" color="primary" fontWeight="bold">
                2. Timeline & Validity
              </Typography>
              <Divider sx={{ my: 1 }} />
            </Grid>

            {/* MoU Signing Date */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                type="date"
                size="small"
                label="7. MoU Signing Date"
                name="signingDate"
                value={formData.signingDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* MoU Duration / Validity */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                label="8. MoU Duration / Validity"
                name="validityDuration"
                value={formData.validityDuration}
                onChange={handleChange}
                placeholder="e.g. 3 Years or 36 Months"
              />
            </Grid>

            {/* MoU Expiry Date */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                type="date"
                size="small"
                label="9. MoU Expiry Date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Section 3: Scope & Description */}
            <Grid size={{ xs: 12 }} sx={{ mt: 1 }}>
              <Typography variant="subtitle2" color="primary" fontWeight="bold">
                3. Scope & Description
              </Typography>
              <Divider sx={{ my: 1 }} />
            </Grid>

            {/* Description of Collaboration */}
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                size="small"
                label="10. Description of Collaboration"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief summary of collaborative intent and objectives"
              />
            </Grid>

            {/* Scope of MoU */}
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                size="small"
                label="11. Scope of MoU"
                name="scope"
                value={formData.scope}
                onChange={handleChange}
                placeholder="Joint research, student internships, faculty exchange, training programs, etc."
              />
            </Grid>

            {/* Section 4: Financials & Beneficiaries */}
            <Grid size={{ xs: 12 }} sx={{ mt: 1 }}>
              <Typography variant="subtitle2" color="primary" fontWeight="bold">
                4. Financial Commitment & Beneficiaries
              </Typography>
              <Divider sx={{ my: 1 }} />
            </Grid>

            {/* Financial Commitment */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                size="small"
                label="12. Financial Commitment (₹)"
                name="financialCommitment"
                value={formData.financialCommitment}
                onChange={handleChange}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>
                }}
                inputProps={{ min: 0, step: "any" }}
              />
            </Grid>

            {/* Actual Funds Received */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                size="small"
                label="13. Actual Funds Received (₹)"
                name="actualFundsReceived"
                value={formData.actualFundsReceived}
                onChange={handleChange}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>
                }}
                inputProps={{ min: 0, step: "any" }}
              />
            </Grid>

            {/* Number of Students Benefited */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                size="small"
                label="14. Number of Students Benefited"
                name="studentsBenefited"
                value={formData.studentsBenefited}
                onChange={handleChange}
                inputProps={{ min: 0 }}
              />
            </Grid>

            {/* Number of Faculty Benefited */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                size="small"
                label="15. Number of Faculty Benefited"
                name="facultyBenefited"
                value={formData.facultyBenefited}
                onChange={handleChange}
                inputProps={{ min: 0 }}
              />
            </Grid>

            {/* Section 5: Contact Person */}
            <Grid size={{ xs: 12 }} sx={{ mt: 1 }}>
              <Typography variant="subtitle2" color="primary" fontWeight="bold">
                5. Collaborating Organization Contact Details
              </Typography>
              <Divider sx={{ my: 1 }} />
            </Grid>

            {/* Organization Contact Person */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="16. Organization Contact Person"
                name="contactPerson"
                value={formData.contactPerson}
                onChange={handleChange}
                placeholder="Full Name"
              />
            </Grid>

            {/* Contact Person Designation */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="17. Contact Person Designation"
                name="contactPersonDesignation"
                value={formData.contactPersonDesignation}
                onChange={handleChange}
                placeholder="e.g. Director, HR Head, Principal Scientist"
              />
            </Grid>

            {/* Official Email ID */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="email"
                size="small"
                label="18. Official Email ID"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                error={Boolean(emailError)}
                helperText={emailError || "Official contact email"}
              />
            </Grid>

            {/* Contact Number */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="tel"
                size="small"
                label="19. Contact Number"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                placeholder="+91 9876543210"
              />
            </Grid>

            {/* Section 6: Documents & Attachments */}
            <Grid size={{ xs: 12 }} sx={{ mt: 1 }}>
              <Typography variant="subtitle2" color="primary" fontWeight="bold">
                6. Documents & File Attachments
              </Typography>
              <Divider sx={{ my: 1 }} />
            </Grid>

            {/* Signed MoU Copy */}
            <Grid size={{ xs: 12 }}>
              <Box sx={{ border: '1px dashed #b0bec5', borderRadius: 2, p: 2, bgcolor: '#fafafa' }}>
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 1, color: '#37474f' }}>
                  20. Signed MoU Copy (PDF / Document)
                </Typography>

                <input
                  type="file"
                  id="signed-mou-upload"
                  accept=".pdf,.doc,.docx"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setSignedMouFile(e.target.files[0]);
                    }
                  }}
                />

                {/* Case 1: Newly selected file to upload */}
                {signedMouFile ? (
                  <Card variant="outlined" sx={{ p: 1.5, bgcolor: '#e3f2fd', borderColor: '#90caf9', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, overflow: 'hidden' }}>
                      <PictureAsPdfIcon color="primary" />
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" fontWeight="bold" noWrap sx={{ maxWidth: { xs: 200, sm: 350 } }}>
                            {signedMouFile.name}
                          </Typography>
                          <Chip label="New Selection" color="primary" size="small" sx={{ height: 20, fontSize: '0.7rem' }} />
                        </Box>
                        <Typography variant="caption" color="textSecondary">
                          {(signedMouFile.size / 1024).toFixed(1)} KB {existingSignedMouUrl ? "• (Will replace previously uploaded file upon saving)" : ""}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <label htmlFor="signed-mou-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          size="small"
                          sx={{ textTransform: 'none', bgcolor: '#fff' }}
                        >
                          Change File
                        </Button>
                      </label>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<DeleteIcon />}
                        onClick={() => setSignedMouFile(null)}
                        sx={{ textTransform: 'none', bgcolor: '#fff' }}
                      >
                        Cancel
                      </Button>
                    </Box>
                  </Card>
                ) : existingSignedMouUrl ? (
                  /* Case 2: Currently uploaded file exists on record */
                  <Card variant="outlined" sx={{ p: 1.5, bgcolor: '#f1f8e9', borderColor: '#c5e1a5', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, overflow: 'hidden' }}>
                      <PictureAsPdfIcon color="success" />
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" fontWeight="bold" noWrap sx={{ maxWidth: { xs: 200, sm: 350 } }}>
                            {existingSignedMouUrl.split('/').pop() || "Signed_MoU_Document.pdf"}
                          </Typography>
                          <Chip label="Current Upload" color="success" size="small" sx={{ height: 20, fontSize: '0.7rem' }} />
                        </Box>
                        <Typography variant="caption" color="textSecondary">
                          Currently attached to this MoU
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                      <Button
                        variant="outlined"
                        color="info"
                        size="small"
                        startIcon={<OpenInNewIcon />}
                        href={getFileUrl(existingSignedMouUrl)}
                        target="_blank"
                        sx={{ textTransform: 'none', bgcolor: '#fff' }}
                      >
                        View / Preview
                      </Button>
                      <label htmlFor="signed-mou-upload">
                        <Button
                          variant="outlined"
                          component="span"
                          size="small"
                          sx={{ textTransform: 'none', bgcolor: '#fff' }}
                        >
                          Replace File
                        </Button>
                      </label>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<DeleteIcon />}
                        onClick={() => setExistingSignedMouUrl(null)}
                        sx={{ textTransform: 'none', bgcolor: '#fff' }}
                      >
                        Remove / Delete
                      </Button>
                    </Box>
                  </Card>
                ) : (
                  /* Case 3: No file attached */
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="caption" color="textSecondary">
                      No signed MoU document attached.
                    </Typography>
                    <label htmlFor="signed-mou-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        size="small"
                        startIcon={<PictureAsPdfIcon />}
                        sx={{ textTransform: 'none' }}
                      >
                        Select Signed MoU File
                      </Button>
                    </label>
                  </Box>
                )}
              </Box>
            </Grid>

            {/* Supporting Evidence / Activity Report */}
            <Grid size={{ xs: 12 }}>
              <Box sx={{ border: '1px dashed #b0bec5', borderRadius: 2, p: 2, bgcolor: '#fafafa' }}>
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 1, color: '#37474f' }}>
                  21. Supporting Evidence / Activity Report (File Upload or Document URLs)
                </Typography>

                {/* Existing Evidence Documents */}
                {existingReports.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="caption" fontWeight="bold" color="textSecondary">
                        Existing Attached Documents ({existingReports.length}):
                      </Typography>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => setExistingReports([])}
                        sx={{ textTransform: 'none', fontSize: '0.72rem', py: 0 }}
                      >
                        Remove All Existing
                      </Button>
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {existingReports.map((rep, idx) => {
                        const fileName = rep.split('/').pop() || `Report ${idx + 1}`;
                        const isExt = rep.startsWith('http://') || rep.startsWith('https://');
                        return (
                          <Card
                            key={idx}
                            variant="outlined"
                            sx={{
                              p: 1,
                              px: 1.5,
                              bgcolor: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              borderRadius: 1.5,
                              flexWrap: 'wrap',
                              gap: 1
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, overflow: 'hidden' }}>
                              <DescriptionIcon fontSize="small" color="action" />
                              <Typography variant="body2" noWrap sx={{ maxWidth: { xs: 200, sm: 380 } }}>
                                {isExt ? rep : fileName}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <IconButton
                                size="small"
                                color="primary"
                                href={getFileUrl(rep)}
                                target="_blank"
                                title="View document"
                              >
                                <OpenInNewIcon fontSize="small" />
                              </IconButton>
                              <Button
                                size="small"
                                color="error"
                                startIcon={<DeleteIcon fontSize="small" />}
                                onClick={() => setExistingReports(existingReports.filter((_, i) => i !== idx))}
                                sx={{ textTransform: 'none', fontSize: '0.75rem' }}
                              >
                                Remove
                              </Button>
                            </Box>
                          </Card>
                        );
                      })}
                    </Box>
                  </Box>
                )}

                {/* Newly Selected Files to Upload */}
                {reportFiles.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" fontWeight="bold" color="primary" sx={{ display: 'block', mb: 0.5 }}>
                      New Files Selected for Upload ({reportFiles.length}):
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                      {reportFiles.map((file, idx) => (
                        <Card
                          key={idx}
                          variant="outlined"
                          sx={{
                            p: 0.75,
                            px: 1.5,
                            bgcolor: '#e3f2fd',
                            borderColor: '#90caf9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            borderRadius: 1.5,
                            flexWrap: 'wrap',
                            gap: 1
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, overflow: 'hidden' }}>
                            <DescriptionIcon fontSize="small" color="primary" />
                            <Typography variant="body2" noWrap sx={{ maxWidth: { xs: 200, sm: 380 } }}>
                              {file.name} ({(file.size / 1024).toFixed(1)} KB)
                            </Typography>
                          </Box>
                          <Button
                            size="small"
                            color="error"
                            startIcon={<CloseIcon fontSize="small" />}
                            onClick={() => setReportFiles(reportFiles.filter((_, i) => i !== idx))}
                            sx={{ textTransform: 'none', fontSize: '0.75rem' }}
                          >
                            Cancel
                          </Button>
                        </Card>
                      ))}
                    </Box>
                  </Box>
                )}

                {/* Upload Button */}
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1.5 }}>
                  <input
                    type="file"
                    id="mou-reports-upload"
                    accept=".pdf,.doc,.docx"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if (e.target.files) {
                        const newFiles = Array.from(e.target.files);
                        setReportFiles(prev => [...prev, ...newFiles]);
                      }
                    }}
                  />
                  <label htmlFor="mou-reports-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      size="small"
                      startIcon={<DescriptionIcon />}
                      sx={{ textTransform: 'none' }}
                    >
                      {reportFiles.length > 0 || existingReports.length > 0 ? "Add More Reports / Evidence" : "Upload Evidence / Reports"}
                    </Button>
                  </label>
                </Box>

                {/* Additional URL Text Field */}
                <TextField
                  fullWidth
                  size="small"
                  label="Document Links / External URLs (Optional)"
                  name="reportUrlsText"
                  value={formData.reportUrlsText}
                  onChange={handleChange}
                  placeholder="Paste URL(s) to cloud documents/reports separated by comma or new line"
                />
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, bgcolor: '#f4f6f8' }}>
          <Button onClick={() => setOpen(false)} sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            sx={{ textTransform: 'none', px: 3, fontWeight: 'bold' }}
          >
            {editingId ? "Update MoU" : "Save MoU"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ============================================================== */}
      {/* VIEW ATTACHMENTS MODAL                                         */}
      {/* ============================================================== */}
      <Dialog
        open={attachmentModalOpen}
        onClose={() => setAttachmentModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ bgcolor: '#f4f6f8', borderBottom: '1px solid #e0e0e0', py: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" fontWeight="bold">
                MoU Attachments & Evidence
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {activeMouForAttachments?.collaboratingOrg} ({activeMouForAttachments?.academicYear})
              </Typography>
            </Box>
            <IconButton onClick={() => setAttachmentModalOpen(false)} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 3 }}>
          {activeMouForAttachments && (
            <Grid container spacing={3}>
              {/* 1. Signed MoU Document */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" fontWeight="bold" color="primary" gutterBottom>
                  1. Signed MoU Copy
                </Typography>
                {activeMouForAttachments.signedMouUrl ? (
                  <Card variant="outlined" sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <PictureAsPdfIcon color="error" sx={{ fontSize: 36 }} />
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          Official Signed MoU Document
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {activeMouForAttachments.signedMouUrl.split('/').pop()}
                        </Typography>
                      </Box>
                    </Box>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<OpenInNewIcon />}
                      href={getFileUrl(activeMouForAttachments.signedMouUrl)}
                      target="_blank"
                      sx={{ textTransform: 'none' }}
                    >
                      View Document
                    </Button>
                  </Card>
                ) : (
                  <Typography variant="body2" color="textSecondary" sx={{ fontStyle: 'italic' }}>
                    No signed MoU document uploaded for this record.
                  </Typography>
                )}
              </Grid>

              {/* 2. Supporting Evidence / Reports */}
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" fontWeight="bold" color="primary" gutterBottom>
                  2. Supporting Evidence & Activity Reports ({activeMouForAttachments.activityReportUrls?.length || 0})
                </Typography>
                {activeMouForAttachments.activityReportUrls && activeMouForAttachments.activityReportUrls.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {activeMouForAttachments.activityReportUrls.map((rep: string, index: number) => {
                      const fullUrl = getFileUrl(rep);
                      const isExternal = rep.startsWith('http://') || rep.startsWith('https://');
                      return (
                        <Card key={index} variant="outlined" sx={{ p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <DescriptionIcon color="primary" />
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                {isExternal ? "External Document Link" : `Report Document ${index + 1}`}
                              </Typography>
                              <Typography variant="caption" color="textSecondary" sx={{ wordBreak: 'break-all' }}>
                                {rep.split('/').pop()}
                              </Typography>
                            </Box>
                          </Box>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<OpenInNewIcon />}
                            href={fullUrl}
                            target="_blank"
                            sx={{ textTransform: 'none' }}
                          >
                            Open
                          </Button>
                        </Card>
                      );
                    })}
                  </Box>
                ) : (
                  <Typography variant="body2" color="textSecondary" sx={{ fontStyle: 'italic' }}>
                    No supporting evidence documents or reports linked for this record.
                  </Typography>
                )}
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, bgcolor: '#f4f6f8' }}>
          <Button onClick={() => setAttachmentModalOpen(false)} sx={{ textTransform: 'none' }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Mou;
