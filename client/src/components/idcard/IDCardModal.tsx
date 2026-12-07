// client/src/components/idcard/IDCardModal.tsx
import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Box, Typography, IconButton, Chip, ToggleButtonGroup, ToggleButton,
  Tooltip
} from '@mui/material';
import {
  Close as CloseIcon,
  Print as PrintIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  NavigateBefore as PrevIcon,
  NavigateNext as NextIcon,
  Layers as DualSideIcon,
  Description as A4Icon,
  Badge as BadgeIcon,
  EditNote as EditNoteIcon,
  CheckCircle as VerifiedIcon,
  InfoOutlined as InfoIcon
} from '@mui/icons-material';
import { TextField, Grid } from '@mui/material';
import { IDCardFront } from './IDCardFront';
import { IDCardBack } from './IDCardBack';
import { normalizePerson, type IDCardPersonData, type IDCardRole } from './types';

export type PrintLayoutMode = 'dual' | 'front' | 'back' | 'a4';

export interface IDCardModalProps {
  open: boolean;
  onClose: () => void;
  person?: any;
  persons?: any[]; // for batch printing
  role?: IDCardRole;
  initialPrintMode?: PrintLayoutMode;
}

export const IDCardModal: React.FC<IDCardModalProps> = ({
  open,
  onClose,
  person,
  persons,
  role = 'student',
  initialPrintMode = 'dual'
}) => {
  const [printMode, setPrintMode] = useState<PrintLayoutMode>(initialPrintMode);

  React.useEffect(() => {
    if (initialPrintMode) setPrintMode(initialPrintMode);
  }, [initialPrintMode]);

  const [previewSide, setPreviewSide] = useState<'both' | 'front' | 'back'>('both');
  const [zoom, setZoom] = useState<number>(1.25);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);
  const [customCardData, setCustomCardData] = useState<Record<string, Partial<IDCardPersonData>>>({});

  // Normalize person or list of persons
  const normalizedList: IDCardPersonData[] = React.useMemo(() => {
    if (persons && persons.length > 0) {
      return persons.map((p) => normalizePerson(p, role));
    }
    if (person) {
      return [normalizePerson(person, role)];
    }
    return [];
  }, [person, persons, role]);

  const basePerson = normalizedList[currentIndex] || normalizedList[0];
  const currentPerson: IDCardPersonData = React.useMemo(() => {
    if (!basePerson) return basePerson;
    const personKey = basePerson.id || basePerson.idNumber;
    const overrides = customCardData[personKey] || {};
    return { ...basePerson, ...overrides };
  }, [basePerson, customCardData]);

  const handleUpdateActiveField = (field: keyof IDCardPersonData, value: string) => {
    if (!basePerson) return;
    const personKey = basePerson.id || basePerson.idNumber;
    setCustomCardData((prev) => ({
      ...prev,
      [personKey]: {
        ...(prev[personKey] || {}),
        [field]: value
      }
    }));
  };

  const isBatch = normalizedList.length > 1;

  const handlePrint = () => {
    window.print();
  };

  if (!open || normalizedList.length === 0) return null;

  return (
    <>
      {/* ─── PRINT MEDIA STYLESHEET ─── */}
      <style>{`
        @media print {
          /* Hide all non-printable elements */
          body * {
            visibility: hidden;
          }
          .id-card-print-area, .id-card-print-area * {
            visibility: visible;
          }
          .id-card-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            background: transparent !important;
          }
          .no-print {
            display: none !important;
          }

          ${
            printMode === 'a4'
              ? `
                @page {
                  size: A4 portrait;
                  margin: 12mm;
                }
                .a4-sheet-container {
                  display: flex !important;
                  flex-wrap: wrap !important;
                  gap: 8mm !important;
                  justify-content: flex-start !important;
                  page-break-after: always;
                  break-after: page;
                }
                .id-card-cut-container {
                  page-break-inside: avoid;
                  break-inside: avoid;
                  margin-bottom: 6mm;
                }
              `
              : `
                @page {
                  size: 85.6mm 53.98mm;
                  margin: 0mm;
                }
                html, body {
                  width: 85.6mm;
                  height: 53.98mm;
                  margin: 0 !important;
                  padding: 0 !important;
                }
                .id-card-page {
                  width: 85.6mm !important;
                  height: 53.98mm !important;
                  page-break-after: always !important;
                  break-after: page !important;
                  box-sizing: border-box !important;
                  box-shadow: none !important;
                  border: none !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  top: 0 !important;
                  left: 0 !important;
                }
                .id-card-page:last-child {
                  page-break-after: auto !important;
                  break-after: auto !important;
                }
              `
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* ─── INTERACTIVE PREVIEW MODAL (SCREEN ONLY) ─── */}
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        className="no-print"
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
            bgcolor: '#0f172a',
            color: '#f8fafc',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          }
        }}
      >
        {/* Header */}
        <DialogTitle
          sx={{
            background: 'linear-gradient(135deg, #14295e 0%, #0a4d68 100%)',
            color: '#ffffff',
            p: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(255,255,255,0.2)'
              }}
            >
              <BadgeIcon sx={{ color: '#fef08a', fontSize: 24 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                COEP Tech University ID Card Engine
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                Standard CR80 Plastic Card Format (85.6mm × 53.98mm) • Direct Printer Ready
              </Typography>
            </Box>
          </Box>

          <IconButton onClick={onClose} sx={{ color: 'white' }} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        {/* Toolbar & Controls */}
        <Box
          sx={{
            p: 2,
            bgcolor: '#1e293b',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2
          }}
        >
          {/* Print Target Configuration */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 700 }}>
              PRINT MODE:
            </Typography>
            <ToggleButtonGroup
              size="small"
              value={printMode}
              exclusive
              onChange={(_, v) => v && setPrintMode(v)}
              sx={{
                bgcolor: '#0f172a',
                '& .MuiToggleButton-root': {
                  color: '#94a3b8',
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  px: 1.5,
                  py: 0.5,
                  border: '1px solid #334155',
                  '&.Mui-selected': {
                    bgcolor: '#0284c7',
                    color: '#ffffff',
                    fontWeight: 700
                  }
                }
              }}
            >
              <ToggleButton value="dual">
                <DualSideIcon sx={{ fontSize: 16, mr: 0.75 }} />
                Dual-Sided (PVC Printer)
              </ToggleButton>
              <ToggleButton value="front">Front Only</ToggleButton>
              <ToggleButton value="back">Back Only</ToggleButton>
              <ToggleButton value="a4">
                <A4Icon sx={{ fontSize: 16, mr: 0.75 }} />
                A4 Paper Sheet
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Preview Side & Zoom Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Side Filter */}
            <ToggleButtonGroup
              size="small"
              value={previewSide}
              exclusive
              onChange={(_, v) => v && setPreviewSide(v)}
              sx={{
                bgcolor: '#0f172a',
                '& .MuiToggleButton-root': {
                  color: '#94a3b8',
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  py: 0.5,
                  px: 1.2,
                  border: '1px solid #334155',
                  '&.Mui-selected': {
                    bgcolor: '#088395',
                    color: '#ffffff',
                    fontWeight: 700
                  }
                }
              }}
            >
              <ToggleButton value="both">Both Sides</ToggleButton>
              <ToggleButton value="front">Front</ToggleButton>
              <ToggleButton value="back">Back</ToggleButton>
            </ToggleButtonGroup>

            {/* Zoom Controls */}
            <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: '#0f172a', borderRadius: 1.5, border: '1px solid #334155', p: 0.25 }}>
              <Tooltip title="Zoom Out">
                <IconButton
                  size="small"
                  onClick={() => setZoom(Math.max(0.8, zoom - 0.15))}
                  sx={{ color: '#94a3b8' }}
                  disabled={zoom <= 0.8}
                >
                  <ZoomOutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Typography variant="caption" sx={{ px: 1, fontWeight: 700, color: '#e2e8f0', minWidth: 42, textAlign: 'center' }}>
                {Math.round(zoom * 100)}%
              </Typography>
              <Tooltip title="Zoom In">
                <IconButton
                  size="small"
                  onClick={() => setZoom(Math.min(2.0, zoom + 0.15))}
                  sx={{ color: '#94a3b8' }}
                  disabled={zoom >= 2.0}
                >
                  <ZoomInIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Box>

        {/* Batch Navigator (when multiple selected) */}
        {isBatch && (
          <Box
            sx={{
              px: 3,
              py: 1.25,
              bgcolor: '#0a101f',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Chip
                label={`Batch: Record ${currentIndex + 1} of ${normalizedList.length}`}
                color="primary"
                size="small"
                sx={{ fontWeight: 700 }}
              />
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#f8fafc' }}>
                {currentPerson.name} ({currentPerson.idNumber}) • {currentPerson.department}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<PrevIcon />}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                sx={{ color: '#cbd5e1', borderColor: '#475569', textTransform: 'none', py: 0.25 }}
              >
                Previous
              </Button>
              <Button
                size="small"
                variant="outlined"
                endIcon={<NextIcon />}
                onClick={() => setCurrentIndex((prev) => Math.min(normalizedList.length - 1, prev + 1))}
                disabled={currentIndex === normalizedList.length - 1}
                sx={{ color: '#cbd5e1', borderColor: '#475569', textTransform: 'none', py: 0.25 }}
              >
                Next
              </Button>
            </Box>
          </Box>
        )}

        {/* Content Preview Stage */}
        <DialogContent
          sx={{
            p: 4,
            bgcolor: '#090d16',
            minHeight: '440px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            overflowX: 'auto'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              flexWrap: 'wrap',
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.15s ease'
            }}
          >
            {/* Front Side Card Preview */}
            {(previewSide === 'both' || previewSide === 'front') && (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 700, letterSpacing: '0.5px' }}>
                  FRONT SIDE (CR80)
                </Typography>
                <IDCardFront person={currentPerson} />
              </Box>
            )}

            {/* Back Side Card Preview */}
            {(previewSide === 'both' || previewSide === 'back') && (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 700, letterSpacing: '0.5px' }}>
                  BACK SIDE (CR80)
                </Typography>
                <IDCardBack person={currentPerson} />
              </Box>
            )}
          </Box>
        </DialogContent>

        {/* Footer Actions */}
        <DialogActions
          sx={{
            p: 2.5,
            bgcolor: '#1e293b',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="caption" sx={{ color: '#94a3b8' }}>
              Target: <strong>CR80 Plastic Card (PVC)</strong> • 300+ DPI Vector Output
            </Typography>
            <Chip
              icon={<VerifiedIcon sx={{ fontSize: '14px !important', color: '#10b981 !important' }} />}
              label="Verified Records Only"
              size="small"
              sx={{ bgcolor: 'rgba(16,185,129,0.12)', color: '#34d399', fontWeight: 600, fontSize: '0.72rem' }}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Button
              variant="outlined"
              startIcon={<EditNoteIcon />}
              onClick={() => setIsReviewOpen(true)}
              sx={{
                color: '#38bdf8',
                borderColor: '#0284c7',
                fontWeight: 700,
                textTransform: 'none',
                '&:hover': { bgcolor: 'rgba(2,132,199,0.12)', borderColor: '#38bdf8' }
              }}
            >
              Review &amp; Verify Details
            </Button>
            <Button onClick={onClose} sx={{ color: '#cbd5e1', fontWeight: 600, textTransform: 'none' }}>
              Close
            </Button>
            <Button
              variant="contained"
              onClick={handlePrint}
              startIcon={<PrintIcon />}
              sx={{
                bgcolor: '#0284c7',
                color: '#ffffff',
                fontWeight: 800,
                px: 3,
                py: 1,
                borderRadius: 1.5,
                textTransform: 'none',
                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)',
                '&:hover': { bgcolor: '#0369a1' }
              }}
            >
              {isBatch
                ? `Print All ${normalizedList.length} Cards`
                : printMode === 'dual'
                ? 'Print Dual-Sided Card'
                : printMode === 'front'
                ? 'Print Front Side'
                : printMode === 'back'
                ? 'Print Back Side'
                : 'Print on A4 Sheet'}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* ─── REVIEW & VERIFY ID CARD DETAILS MODAL ─── */}
      <Dialog
        open={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#1e293b',
            color: '#f8fafc',
            borderRadius: 3,
            boxShadow: '0 24px 48px rgba(0,0,0,0.5)'
          }
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #334155',
            pb: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <BadgeIcon sx={{ color: '#38bdf8' }} />
            <Box>
              <Typography variant="h6" fontWeight="bold">
                Review &amp; Verify ID Card Information
              </Typography>
              <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                Strict Rule: Use only verified records. Leave fields blank if unavailable or unverified. Never invent fake data.
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setIsReviewOpen(false)} sx={{ color: '#94a3b8' }} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ py: 3 }}>
          <Box sx={{ mb: 2.5, p: 2, bgcolor: '#0f172a', borderRadius: 2, border: '1px solid #334155' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <InfoIcon sx={{ color: '#38bdf8', fontSize: 18 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#38bdf8' }}>
                Official Verification Policy
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: '#cbd5e1', fontSize: '0.82rem' }}>
              Only verified student details from the institute directory are printed. If a field like blood group, identification mark, or contact number is unverified, it is automatically kept blank. Admins may review and update details below prior to card generation.
            </Typography>
          </Box>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Student Full Name"
                value={currentPerson.name || ''}
                onChange={(e) => handleUpdateActiveField('name', e.target.value)}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="PRN / Roll Number"
                value={currentPerson.idNumber || ''}
                onChange={(e) => handleUpdateActiveField('idNumber', e.target.value)}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Department"
                value={currentPerson.department || ''}
                onChange={(e) => handleUpdateActiveField('department', e.target.value)}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Programme & Year"
                value={currentPerson.roleLabel || ''}
                onChange={(e) => handleUpdateActiveField('roleLabel', e.target.value)}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Date of Birth (YYYY/MM/DD)"
                value={currentPerson.dob || ''}
                onChange={(e) => handleUpdateActiveField('dob', e.target.value)}
                helperText="Leave blank if unverified"
                FormHelperTextProps={{ sx: { color: '#64748b' } }}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Blood Group"
                value={currentPerson.bloodGroup || ''}
                onChange={(e) => handleUpdateActiveField('bloodGroup', e.target.value)}
                helperText="Leave blank if unverified"
                FormHelperTextProps={{ sx: { color: '#64748b' } }}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Contact Number"
                value={currentPerson.contactNo || ''}
                onChange={(e) => handleUpdateActiveField('contactNo', e.target.value)}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Emergency Contact"
                value={currentPerson.emergencyContact || ''}
                onChange={(e) => handleUpdateActiveField('emergencyContact', e.target.value)}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="Identification Mark"
                value={currentPerson.identificationMark || ''}
                onChange={(e) => handleUpdateActiveField('identificationMark', e.target.value)}
                helperText="Leave blank if none verified"
                FormHelperTextProps={{ sx: { color: '#64748b' } }}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Permanent Address"
                value={currentPerson.address || ''}
                onChange={(e) => handleUpdateActiveField('address', e.target.value)}
                helperText="Leave blank if unverified"
                FormHelperTextProps={{ sx: { color: '#64748b' } }}
                sx={{
                  '& .MuiInputBase-root': { color: 'white', bgcolor: '#0f172a' },
                  '& .MuiInputLabel-root': { color: '#94a3b8' }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, borderTop: '1px solid #334155' }}>
          <Button
            variant="contained"
            onClick={() => setIsReviewOpen(false)}
            sx={{ bgcolor: '#0284c7', color: 'white', fontWeight: 700, px: 3 }}
          >
            Done &amp; Update Card Preview
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── DEDICATED PRINT DOM CONTAINER (SHOWN ONLY DURING WINDOW.PRINT) ─── */}
      <Box className="id-card-print-area" sx={{ display: 'none' }}>
        {printMode === 'a4' ? (
          // A4 Paper Sheet Layout
          <Box className="a4-sheet-container">
            {normalizedList.map((p, idx) => (
              <Box key={`a4-${p.id || idx}`} className="id-card-cut-container" sx={{ display: 'flex', gap: '8mm' }}>
                <Box sx={{ border: '1px dashed #94a3b8', borderRadius: '3mm', p: '0.5mm' }}>
                  <IDCardFront person={p} />
                </Box>
                <Box sx={{ border: '1px dashed #94a3b8', borderRadius: '3mm', p: '0.5mm' }}>
                  <IDCardBack person={p} />
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          // Standard Dual / Front / Back PVC Card Pages
          normalizedList.map((p, idx) => (
            <React.Fragment key={`pvc-${p.id || idx}`}>
              {(printMode === 'dual' || printMode === 'front') && (
                <IDCardFront person={p} />
              )}
              {(printMode === 'dual' || printMode === 'back') && (
                <IDCardBack person={p} />
              )}
            </React.Fragment>
          ))
        )}
      </Box>
    </>
  );
};

export default IDCardModal;
