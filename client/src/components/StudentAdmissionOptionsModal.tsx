// client/src/components/StudentAdmissionOptionsModal.tsx
import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Box, Typography, Paper, IconButton, Chip, Snackbar
} from '@mui/material';
import {
  Close as CloseIcon,
  AppRegistration as IntakeIcon,
  PersonAdd as QuickAddIcon,
  QrCode2 as QrCodeIcon,
  ContentCopy as CopyIcon,
  OpenInNew as OpenInNewIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  School as SchoolIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export interface StudentAdmissionOptionsModalProps {
  open: boolean;
  onClose: () => void;
  onQuickAdd: () => void;
}

export const StudentAdmissionOptionsModal: React.FC<StudentAdmissionOptionsModalProps> = ({
  open,
  onClose,
  onQuickAdd
}) => {
  const navigate = useNavigate();
  const [showQr, setShowQr] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Compute live absolute public intake URL
  const intakePath = '/admissions/apply';
  const intakeUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${intakePath}`
    : `https://fims.coeptech.ac.in${intakePath}`;

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(intakeUrl)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(intakeUrl);
      setToastMessage('Public Admission Intake link copied to clipboard!');
    } catch {
      setToastMessage('Link copied: ' + intakeUrl);
    }
  };

  const handleCopyInvitationText = async () => {
    const inviteText = `COEP Technological University — Student Online Admission & Intake Portal\n\nDear Candidate,\nPlease complete your official university admission registration, entrance score submissions, and document uploads via the link below:\n\n${intakeUrl}\n\nPlease keep your Entrance Exam (CET/JEE/GATE) details and academic certificates ready.`;
    try {
      await navigator.clipboard.writeText(inviteText);
      setToastMessage('Admission invitation message copied to clipboard!');
    } catch {
      setToastMessage('Invitation text ready to share.');
    }
  };

  const handleOpenIntakeForm = (newTab = false) => {
    onClose();
    if (newTab) {
      window.open(intakePath, '_blank');
    } else {
      navigate(intakePath);
    }
  };

  const handleQuickAddClick = () => {
    onClose();
    onQuickAdd();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
            boxShadow: '0 20px 40px rgba(0,0,0,0.18)'
          }
        }}
      >
        {/* Header */}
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
                width: 42,
                height: 42,
                borderRadius: 2,
                bgcolor: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <SchoolIcon sx={{ color: '#fef08a', fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                Student Admission & Intake Hub
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                Select how you would like to enroll students into the institute database
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} sx={{ color: 'white' }} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3, bgcolor: '#f8fafc' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 0.5 }}>
            {/* OPTION 1: OFFICIAL ADMISSION INTAKE PORTAL */}
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2.5,
                border: '1.5px solid #088395',
                bgcolor: '#ffffff',
                transition: 'all 0.2s ease',
                '&:hover': {
                  boxShadow: '0 8px 24px rgba(8,131,149,0.12)',
                  borderColor: '#0a4d68'
                }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1.5, mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      bgcolor: '#e0f2fe',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#0369a1'
                    }}
                  >
                    <IntakeIcon fontSize="medium" />
                  </Box>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0a4d68' }}>
                      Official Admission & Intake Form
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Multi-step admission portal with academic credentials, quotas & documents
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label="Recommended for Admissions"
                  color="primary"
                  size="small"
                  sx={{ fontWeight: 700, bgcolor: '#088395', color: '#ffffff' }}
                />
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, pl: 0.5 }}>
                Fill out the official student admission application on behalf of the student. Covers CET/JEE/GATE scores, category reservation, APAAR/ABC ID, anti-ragging number, marksheets, document uploads, and conditional undertakings.
              </Typography>

              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  onClick={() => handleOpenIntakeForm(false)}
                  startIcon={<IntakeIcon />}
                  sx={{
                    bgcolor: '#0a4d68',
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 1.5,
                    px: 2.5,
                    '&:hover': { bgcolor: '#088395' }
                  }}
                >
                  Fill Intake Form Directly
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => handleOpenIntakeForm(true)}
                  startIcon={<OpenInNewIcon />}
                  sx={{
                    borderColor: '#0a4d68',
                    color: '#0a4d68',
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 1.5
                  }}
                >
                  Open in New Tab
                </Button>
              </Box>
            </Paper>

            {/* OPTION 2: SHAREABLE STUDENT INTAKE LINK & QR CODE */}
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2.5,
                border: '1px solid #cbd5e1',
                bgcolor: '#ffffff',
                transition: 'all 0.2s ease',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
                  borderColor: '#94a3b8'
                }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1.5, mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      bgcolor: '#fef3c7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#b45309'
                    }}
                  >
                    <ShareIcon fontSize="medium" />
                  </Box>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1e293b' }}>
                      Shareable Public Intake Link & QR Code
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Send to prospective students to let them self-register
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label="Candidate Self-Service"
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 700, borderColor: '#f59e0b', color: '#b45309' }}
                />
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, pl: 0.5 }}>
                Share the public admission portal link or print the QR code for student admission orientation counters. Students can directly submit their application and upload documents from any mobile device or PC.
              </Typography>

              {/* URL Box */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  bgcolor: '#f1f5f9',
                  p: 1.25,
                  borderRadius: 1.5,
                  border: '1px solid #e2e8f0',
                  mb: 2,
                  gap: 1
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: 'monospace',
                    fontWeight: 600,
                    color: '#0369a1',
                    flexGrow: 1,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    px: 1
                  }}
                >
                  {intakeUrl}
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleCopyLink}
                  startIcon={<CopyIcon />}
                  sx={{
                    bgcolor: '#0284c7',
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 1,
                    flexShrink: 0
                  }}
                >
                  Copy Link
                </Button>
              </Box>

              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  onClick={() => setShowQr(!showQr)}
                  startIcon={<QrCodeIcon />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 1.5
                  }}
                >
                  {showQr ? 'Hide QR Code' : 'Generate / Show QR Code'}
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleCopyInvitationText}
                  startIcon={<CopyIcon />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 1.5
                  }}
                >
                  Copy WhatsApp / Email Invitation
                </Button>
              </Box>

              {/* QR Code Expansion Panel */}
              {showQr && (
                <Paper
                  variant="outlined"
                  sx={{
                    mt: 2.5,
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: '#f8fafc',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1.5
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0a4d68' }}>
                    Scan to Open Admission Intake Portal
                  </Typography>
                  <Box
                    component="img"
                    src={qrImageUrl}
                    alt="Admission Portal QR Code"
                    sx={{
                      width: 190,
                      height: 190,
                      p: 1.5,
                      bgcolor: '#ffffff',
                      borderRadius: 2,
                      border: '2px solid #088395',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Display at Admission Verification Desks or share in Orientation Guides
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<PrintIcon />}
                    onClick={() => {
                      const win = window.open('', '_blank');
                      if (win) {
                        win.document.write(`
                          <html>
                            <head><title>Print Admission QR Code</title></head>
                            <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:90vh;font-family:sans-serif;">
                              <h2 style="color:#0a4d68;margin-bottom:8px;">COEP Technological University</h2>
                              <h3 style="margin-top:0;color:#555;">Student Admission & Intake Portal</h3>
                              <img src="${qrImageUrl}" style="width:280px;height:280px;border:3px solid #088395;padding:12px;border-radius:12px;" />
                              <p style="font-family:monospace;font-size:16px;color:#0284c7;margin-top:16px;">${intakeUrl}</p>
                              <p style="color:#777;font-size:14px;">Scan with smartphone camera to apply for admission</p>
                              <script>window.print();</script>
                            </body>
                          </html>
                        `);
                        win.document.close();
                      }
                    }}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                  >
                    Print Printable QR Sheet
                  </Button>
                </Paper>
              )}
            </Paper>

            {/* OPTION 3: QUICK ADMIN DIRECT RECORD ENTRY */}
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 2.5,
                border: '1px solid #cbd5e1',
                bgcolor: '#ffffff',
                transition: 'all 0.2s ease',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
                  borderColor: '#94a3b8'
                }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1.5, mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      bgcolor: '#f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#475569'
                    }}
                  >
                    <QuickAddIcon fontSize="medium" />
                  </Box>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1e293b' }}>
                      Quick Student Record Creation
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Fast admin account provisioning without full application form
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label="Administrative Bypass"
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, pl: 0.5 }}>
                Directly provision an enrolled student account with PRN, Email, Name, Department, Class, and auto-generated login credentials.
              </Typography>

              <Button
                variant="outlined"
                color="secondary"
                onClick={handleQuickAddClick}
                startIcon={<QuickAddIcon />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 1.5,
                  px: 2.5
                }}
              >
                Open Direct Entry Form
              </Button>
            </Paper>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2, bgcolor: '#f1f5f9', borderTop: '1px solid #e2e8f0' }}>
          <Button onClick={onClose} sx={{ fontWeight: 600, textTransform: 'none' }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage(null)}
        message={toastMessage}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
};

export default StudentAdmissionOptionsModal;
