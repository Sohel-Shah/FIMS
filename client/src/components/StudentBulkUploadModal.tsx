// client/src/components/StudentBulkUploadModal.tsx
import React, { useState, useRef } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Box, Typography, Paper, Alert, LinearProgress, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Chip, IconButton,
  Card, CardContent, Stack, TextField, InputAdornment
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  CloudUpload as UploadIcon,
  Download as DownloadIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  Key as KeyIcon,
  Check as CheckIcon,
  ArrowBack as BackIcon,
  FileDownload as FileDownloadIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import * as XLSX from 'xlsx';

export interface StudentBulkUploadModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const StudentBulkUploadModal: React.FC<StudentBulkUploadModalProps> = ({
  open,
  onClose,
  onSuccess
}) => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [activeStep, setActiveStep] = useState<number>(0); // 0: Select File, 1: Preview & Validation, 2: Import Report
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validating, setValidating] = useState<boolean>(false);
  const [importing, setImporting] = useState<boolean>(false);

  // Validation state
  const [validationSummary, setValidationSummary] = useState<{
    totalRecords: number;
    validCount: number;
    warningCount: number;
    errorCount: number;
    canImport: boolean;
  } | null>(null);
  const [validatedRows, setValidatedRows] = useState<any[]>([]);
  const [previewFilter, setPreviewFilter] = useState<'all' | 'valid' | 'warning' | 'error'>('all');
  const [previewSearch, setPreviewSearch] = useState('');

  // Import report state
  const [importReport, setImportReport] = useState<{
    summary: { total: number; successful: number; skipped: number; failed: number; initialPassword: string };
    successful: any[];
    skipped: any[];
    failed: any[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleReset = () => {
    setActiveStep(0);
    setSelectedFile(null);
    setValidationSummary(null);
    setValidatedRows([]);
    setImportReport(null);
    setPreviewFilter('all');
    setPreviewSearch('');
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  // 1. Download Official Demo Excel Template
  const handleDownloadTemplate = async () => {
    try {
      const response = await axios.get('/api/students/template/excel', {
        headers,
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'COEP_Official_Student_Admission_Template.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      console.error('Error downloading template:', err);
      alert('Failed to download demo template. Please try again.');
    }
  };

  // 2. File Selection & Validation
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    await runValidation(file);
  };

  const runValidation = async (file: File) => {
    setValidating(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await axios.post('/api/students/bulk-validate', formData, {
        headers: {
          ...headers,
          'Content-Type': 'multipart/form-data'
        }
      });

      setValidationSummary(res.data.summary);
      setValidatedRows(res.data.rows);
      setActiveStep(1); // Proceed to preview
    } catch (err: any) {
      console.error('Validation error:', err);
      alert(err.response?.data?.message || 'Failed to parse and validate Excel file.');
    } finally {
      setValidating(false);
    }
  };

  // 3. Confirm and Bulk Import
  const handleConfirmImport = async () => {
    if (!validationSummary || !validationSummary.canImport) {
      alert('No valid records found to import.');
      return;
    }

    setImporting(true);
    try {
      // Import only rows that don't have blocking errors
      const validRowsToImport = validatedRows
        .filter((r) => r.status === 'valid' || r.status === 'warning')
        .map((r) => r.data);

      const res = await axios.post(
        '/api/students/bulk-import',
        { rows: validRowsToImport },
        { headers }
      );

      setImportReport(res.data);
      setActiveStep(2); // Proceed to report
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Import error:', err);
      alert(err.response?.data?.message || 'Failed to import student records.');
    } finally {
      setImporting(false);
    }
  };

  // 4. Download Error / Skipped Report
  const handleDownloadErrorReport = () => {
    if (!importReport) return;
    try {
      const skippedData = importReport.skipped.map((s) => ({
        "Row #": s.rowNumber,
        "PRN": s.prn,
        "Student Name": s.name,
        "Department": s.department || "",
        "Status": "SKIPPED",
        "Reason": s.reason
      }));

      const failedData = importReport.failed.map((f) => ({
        "Row #": f.rowNumber,
        "PRN": f.prn,
        "Student Name": f.name,
        "Department": "",
        "Status": "FAILED",
        "Reason": f.reason
      }));

      const errorRows = [...skippedData, ...failedData];
      if (errorRows.length === 0) {
        alert('All records were successfully imported with no errors or skips!');
        return;
      }

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(errorRows);
      XLSX.utils.book_append_sheet(wb, ws, "Import_Errors_and_Skips");
      XLSX.writeFile(wb, `Student_Import_Error_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (err) {
      console.error('Error generating error report:', err);
      alert('Failed to generate error report.');
    }
  };

  // Filtered rows for preview table
  const filteredPreviewRows = validatedRows.filter((r) => {
    if (previewFilter !== 'all' && r.status !== previewFilter) return false;
    if (previewSearch.trim()) {
      const q = previewSearch.toLowerCase();
      return (
        String(r.prn).toLowerCase().includes(q) ||
        String(r.name).toLowerCase().includes(q) ||
        String(r.department).toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: '0 24px 48px rgba(0,0,0,0.2)'
        }
      }}
    >
      {/* ─── MODAL HEADER ─── */}
      <DialogTitle
        sx={{
          background: 'linear-gradient(135deg, #0a4d68 0%, #088395 100%)',
          color: 'white',
          p: 2.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              bgcolor: 'rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            <UploadIcon fontSize="medium" />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Bulk Student Admission &amp; Excel Intake
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)' }}>
              Validate fields, prevent PRN duplicates, auto-create credentials &amp; save permanently
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={handleClose} sx={{ color: 'white' }} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* Progress Bar when working */}
      {(validating || importing) && <LinearProgress sx={{ bgcolor: '#e0f2fe' }} />}

      <DialogContent sx={{ p: 3, bgcolor: '#f8fafc' }}>
        {/* ========================================================================= */}
        {/* STEP 0: FILE SELECTION & DOWNLOAD TEMPLATE                                */}
        {/* ========================================================================= */}
        {activeStep === 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Instruction Card */}
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, bgcolor: '#ffffff', border: '1px solid #e2e8f0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <KeyIcon sx={{ color: '#088395' }} />
                <Typography variant="subtitle1" fontWeight="bold" color="#0a4d68">
                  Official Admission Form Structure &amp; Login Provisioning
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Upload students using the standardized university admission Excel format. Each admitted student will automatically receive:
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Card variant="outlined" sx={{ bgcolor: '#f0fdf4', borderColor: '#86efac' }}>
                    <CardContent sx={{ py: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#166534', fontWeight: 700 }}>
                        USERNAME
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 800, color: '#15803d' }}>
                        Student PRN Number (e.g. 612410001)
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Card variant="outlined" sx={{ bgcolor: '#eff6ff', borderColor: '#93c5fd' }}>
                    <CardContent sx={{ py: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#1e40af', fontWeight: 700 }}>
                        INITIAL PASSWORD
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 800, color: '#1d4ed8' }}>
                        coep@123 (Encrypted via bcrypt)
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Paper>

            {/* Template Download Box */}
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: '#ffffff',
                border: '1.5px dashed #088395',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2
              }}
            >
              <Box>
                <Typography variant="subtitle1" fontWeight="bold" color="#0a4d68">
                  1. Download Demo Excel Template
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pre-formatted workbook with mandatory headers, data types &amp; authentic sample student rows.
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={handleDownloadTemplate}
                sx={{
                  color: '#088395',
                  borderColor: '#088395',
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 2.5,
                  py: 1,
                  borderRadius: 2,
                  '&:hover': { bgcolor: '#e0f2fe' }
                }}
              >
                Download Demo Excel Template
              </Button>
            </Paper>

            {/* File Upload Drop Area */}
            <Paper
              elevation={0}
              sx={{
                p: 4,
                borderRadius: 2.5,
                bgcolor: '#ffffff',
                border: '2px dashed #cbd5e1',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: '#088395',
                  bgcolor: '#f8fafc'
                }
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls"
                style={{ display: 'none' }}
              />
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  bgcolor: '#e0f2fe',
                  color: '#0284c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1.5
                }}
              >
                <UploadIcon sx={{ fontSize: 32 }} />
              </Box>
              <Typography variant="h6" fontWeight="bold" color="#1e293b" gutterBottom>
                2. Click to Select Completed Excel File
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460, mx: 'auto' }}>
                Supports official format (.xlsx or .xls). Data formats and PRN duplicates will be verified immediately upon selection.
              </Typography>
            </Paper>
          </Box>
        )}

        {/* ========================================================================= */}
        {/* STEP 1: VALIDATION SUMMARY & PREVIEW TABLE                                */}
        {/* ========================================================================= */}
        {activeStep === 1 && validationSummary && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {selectedFile && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#ffffff', p: 1.5, borderRadius: 2, border: '1px solid #e2e8f0' }}>
                <Typography variant="body2" color="text.secondary">
                  Uploaded File: <strong style={{ color: '#0f172a' }}>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(1)} KB)
                </Typography>
                <Chip label="Validation Completed" size="small" color="success" variant="outlined" />
              </Box>
            )}
            {/* Summary Counters */}
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Card variant="outlined" sx={{ bgcolor: '#ffffff' }}>
                  <CardContent sx={{ py: 1.5, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight="bold">
                      TOTAL ROWS
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" color="#0a4d68">
                      {validationSummary.totalRecords}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Card
                  variant="outlined"
                  sx={{
                    bgcolor: previewFilter === 'valid' ? '#f0fdf4' : '#ffffff',
                    borderColor: '#86efac',
                    cursor: 'pointer'
                  }}
                  onClick={() => setPreviewFilter(previewFilter === 'valid' ? 'all' : 'valid')}
                >
                  <CardContent sx={{ py: 1.5, textAlign: 'center' }}>
                    <Typography variant="caption" color="#166534" fontWeight="bold">
                      READY TO IMPORT
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" color="#15803d">
                      {validationSummary.validCount}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Card
                  variant="outlined"
                  sx={{
                    bgcolor: previewFilter === 'warning' ? '#fffbeb' : '#ffffff',
                    borderColor: '#fde68a',
                    cursor: 'pointer'
                  }}
                  onClick={() => setPreviewFilter(previewFilter === 'warning' ? 'all' : 'warning')}
                >
                  <CardContent sx={{ py: 1.5, textAlign: 'center' }}>
                    <Typography variant="caption" color="#92400e" fontWeight="bold">
                      DUPLICATE / SKIPPED
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" color="#b45309">
                      {validationSummary.warningCount}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Card
                  variant="outlined"
                  sx={{
                    bgcolor: previewFilter === 'error' ? '#fef2f2' : '#ffffff',
                    borderColor: '#fca5a5',
                    cursor: 'pointer'
                  }}
                  onClick={() => setPreviewFilter(previewFilter === 'error' ? 'all' : 'error')}
                >
                  <CardContent sx={{ py: 1.5, textAlign: 'center' }}>
                    <Typography variant="caption" color="#991b1b" fontWeight="bold">
                      INVALID / ERRORS
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" color="#dc2626">
                      {validationSummary.errorCount}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Notification Alert */}
            {validationSummary.errorCount > 0 ? (
              <Alert severity="warning" sx={{ borderRadius: 2 }}>
                Found <strong>{validationSummary.errorCount}</strong> row(s) with missing mandatory fields or duplicate PRNs in the file. These invalid rows will not be imported.
              </Alert>
            ) : (
              <Alert severity="success" sx={{ borderRadius: 2 }}>
                Validation successful! All required fields and PRN formats passed verification.
              </Alert>
            )}

            {/* Filter and Search Bar */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search PRN, student name, department..."
                value={previewSearch}
                onChange={(e) => setPreviewSearch(e.target.value)}
                sx={{ width: { xs: '100%', sm: 320 }, bgcolor: '#ffffff' }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>
                }}
              />

              <Stack direction="row" spacing={1}>
                <Chip
                  label="All Records"
                  color={previewFilter === 'all' ? 'primary' : 'default'}
                  onClick={() => setPreviewFilter('all')}
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  label={`Ready (${validationSummary.validCount})`}
                  color={previewFilter === 'valid' ? 'success' : 'default'}
                  onClick={() => setPreviewFilter('valid')}
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  label={`Duplicates (${validationSummary.warningCount})`}
                  color={previewFilter === 'warning' ? 'warning' : 'default'}
                  onClick={() => setPreviewFilter('warning')}
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  label={`Errors (${validationSummary.errorCount})`}
                  color={previewFilter === 'error' ? 'error' : 'default'}
                  onClick={() => setPreviewFilter('error')}
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
              </Stack>
            </Box>

            {/* Records Preview Table */}
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0', borderRadius: 2, maxHeight: 360 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Row #</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>PRN</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Student Name</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Department</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Year &amp; Div</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Validation Notes</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPreviewRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4, color: '#64748b' }}>
                        No records match the current filter.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPreviewRows.map((row) => (
                      <TableRow key={row.rowNumber} hover sx={{ bgcolor: row.status === 'error' ? 'rgba(239,68,68,0.04)' : undefined }}>
                        <TableCell sx={{ fontWeight: 600 }}>{row.rowNumber}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: '#0a4d68' }}>{row.prn}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{row.name}</TableCell>
                        <TableCell>{row.department}</TableCell>
                        <TableCell>{row.currentYear} ({row.division})</TableCell>
                        <TableCell>
                          {row.status === 'valid' && (
                            <Chip size="small" label="Valid" color="success" sx={{ fontWeight: 700, height: 22 }} />
                          )}
                          {row.status === 'warning' && (
                            <Chip size="small" label="Duplicate PRN" color="warning" sx={{ fontWeight: 700, height: 22 }} />
                          )}
                          {row.status === 'error' && (
                            <Chip size="small" label="Invalid" color="error" sx={{ fontWeight: 700, height: 22 }} />
                          )}
                        </TableCell>
                        <TableCell>
                          {row.errors.length > 0 && (
                            <Typography variant="caption" sx={{ color: '#dc2626', display: 'block', fontWeight: 600 }}>
                              {row.errors.join('; ')}
                            </Typography>
                          )}
                          {row.warnings.length > 0 && (
                            <Typography variant="caption" sx={{ color: '#b45309', display: 'block' }}>
                              {row.warnings.join('; ')}
                            </Typography>
                          )}
                          {row.status === 'valid' && (
                            <Typography variant="caption" color="text.secondary">
                              All checks passed.
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: IMPORT REPORT                                                     */}
        {/* ========================================================================= */}
        {activeStep === 2 && importReport && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Alert severity="success" sx={{ borderRadius: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                🎉 Student Records Saved Successfully!
              </Typography>
              <Typography variant="body2">
                All admitted students are now persistent in the institutional student database. Student login accounts have been initialized with PRN as username and password <strong>{importReport.summary.initialPassword}</strong>.
              </Typography>
            </Alert>

            {/* Results Grid */}
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ bgcolor: '#f0fdf4', borderColor: '#86efac' }}>
                  <CardContent sx={{ py: 2, textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: '#166534', fontWeight: 700 }}>
                      ACCOUNTS CREATED
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="#15803d">
                      {importReport.summary.successful}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ bgcolor: '#fffbeb', borderColor: '#fde68a' }}>
                  <CardContent sx={{ py: 2, textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: '#92400e', fontWeight: 700 }}>
                      SKIPPED (DUPLICATE PRN)
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="#b45309">
                      {importReport.summary.skipped}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Card variant="outlined" sx={{ bgcolor: '#fef2f2', borderColor: '#fca5a5' }}>
                  <CardContent sx={{ py: 2, textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: '#991b1b', fontWeight: 700 }}>
                      FAILED
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="#dc2626">
                      {importReport.summary.failed}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Successful Admissions Sample */}
            <Typography variant="subtitle2" fontWeight="bold" color="#0a4d68">
              Sample Admitted Student Accounts:
            </Typography>
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0', borderRadius: 2, maxHeight: 220 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>PRN / Username</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Student Name</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Login Email</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Initial Password</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}>Department</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {importReport.successful.slice(0, 15).map((s) => (
                    <TableRow key={s.prn} hover>
                      <TableCell sx={{ fontWeight: 700, color: '#0a4d68' }}>{s.prn}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{s.name}</TableCell>
                      <TableCell>{s.email}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#0284c7' }}>
                        {s.initialPassword}
                      </TableCell>
                      <TableCell>{s.department}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Error or Skipped Rows Notice */}
            {(importReport.summary.skipped > 0 || importReport.summary.failed > 0) && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, bgcolor: '#fff7ed', borderRadius: 2, border: '1px solid #ffedd5' }}>
                <Box>
                  <Typography variant="subtitle2" fontWeight="bold" color="#9a3412">
                    Duplicate or Failed Records Available
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Download the error report to review duplicate PRNs and failed rows with detailed reasons.
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<FileDownloadIcon />}
                  onClick={handleDownloadErrorReport}
                  sx={{ textTransform: 'none', fontWeight: 700 }}
                >
                  Download Error Report
                </Button>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>

      {/* ─── MODAL ACTIONS ─── */}
      <DialogActions sx={{ p: 2.5, bgcolor: '#f1f5f9', borderTop: '1px solid #e2e8f0', justifyContent: 'space-between' }}>
        <Box>
          {activeStep === 1 && (
            <Button
              startIcon={<BackIcon />}
              onClick={handleReset}
              sx={{ textTransform: 'none', color: '#64748b' }}
              disabled={importing}
            >
              Upload Different File
            </Button>
          )}
        </Box>

        <Stack direction="row" spacing={1.5}>
          {activeStep < 2 ? (
            <>
              <Button onClick={handleClose} sx={{ color: '#64748b', textTransform: 'none' }}>
                Cancel
              </Button>
              {activeStep === 1 && (
                <Button
                  variant="contained"
                  onClick={handleConfirmImport}
                  disabled={importing || !validationSummary?.canImport}
                  startIcon={<CheckIcon />}
                  sx={{
                    bgcolor: '#0a4d68',
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 3,
                    '&:hover': { bgcolor: '#088395' }
                  }}
                >
                  {importing ? 'Importing Records...' : `Confirm & Save ${validationSummary?.validCount || 0} Students`}
                </Button>
              )}
            </>
          ) : (
            <Button
              variant="contained"
              onClick={handleClose}
              sx={{
                bgcolor: '#0a4d68',
                fontWeight: 700,
                textTransform: 'none',
                px: 3,
                '&:hover': { bgcolor: '#088395' }
              }}
            >
              Done &amp; View Student Directory
            </Button>
          )}
        </Stack>
      </DialogActions>
    </Dialog>
  );
};

export default StudentBulkUploadModal;

