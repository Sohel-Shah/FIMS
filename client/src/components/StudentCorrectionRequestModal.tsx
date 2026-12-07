// client/src/components/StudentCorrectionRequestModal.tsx
import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Box, Typography, TextField, MenuItem, Alert, CircularProgress,
  IconButton, Paper
} from '@mui/material';
import {
  Close as CloseIcon,
  Send as SendIcon,
  Security as SecurityIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

export interface StudentCorrectionRequestModalProps {
  open: boolean;
  onClose: () => void;
  studentProfile: any;
  onSuccess?: () => void;
}

const FIELD_OPTIONS = [
  { value: 'contactNo', label: 'Contact Number / Mobile' },
  { value: 'personalEmail', label: 'Personal Email ID' },
  { value: 'address', label: 'Permanent Address' },
  { value: 'addressTaluka', label: 'Address Taluka' },
  { value: 'addressDistrict', label: 'Address District' },
  { value: 'addressState', label: 'Address State' },
  { value: 'addressPin', label: 'Address PIN Code' },
  { value: 'bloodGroup', label: 'Blood Group' },
  { value: 'guardianName', label: 'Parent / Guardian Name' },
  { value: 'guardianContact', label: 'Parent / Guardian Contact Number' },
  { value: 'nameDevnagari', label: 'Full Name in Devnagari (Marathi)' },
  { value: 'motherName', label: "Mother's Name" },
  { value: 'caste', label: 'Caste' },
  { value: 'religion', label: 'Religion' },
  { value: 'annualIncome', label: 'Annual Family Income (₹)' },
  { value: 'abcId', label: 'ABC ID / APAAR ID' },
  { value: 'antiRaggingRefNo', label: 'Anti-Ragging Reference Number' },
  { value: 'identificationMark', label: 'Identification Mark' },
  { value: 'dob', label: 'Date of Birth (YYYY-MM-DD)' }
];

export const StudentCorrectionRequestModal: React.FC<StudentCorrectionRequestModalProps> = ({
  open,
  onClose,
  studentProfile,
  onSuccess
}) => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [selectedField, setSelectedField] = useState('contactNo');
  const [newValue, setNewValue] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedFieldOption = FIELD_OPTIONS.find((f) => f.value === selectedField);
  const existingVal = studentProfile ? studentProfile[selectedField] : '';
  const existingDisplay = existingVal instanceof Date
    ? new Date(existingVal).toISOString().split('T')[0]
    : (existingVal !== null && existingVal !== undefined && existingVal !== '' ? String(existingVal) : '(Empty / Unrecorded)');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValue.trim()) {
      setError('Please provide the requested new value.');
      return;
    }
    if (!reason.trim()) {
      setError('Please provide a reason or justification for this change.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await axios.post(
        '/api/students/me/change-requests',
        {
          fieldName: selectedField,
          fieldLabel: selectedFieldOption?.label || selectedField,
          newValue: newValue.trim(),
          reason: reason.trim()
        },
        { headers }
      );

      setNewValue('');
      setReason('');
      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Error submitting change request:', err);
      setError(err.response?.data?.message || 'Failed to submit correction request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: '0 24px 48px rgba(0,0,0,0.2)'
        }
      }}
    >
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
          <SecurityIcon />
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Submit Information Correction Request
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)' }}>
              Official records require approval by Faculty Advisor or Admin
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'white' }} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: 3, bgcolor: '#f8fafc' }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

          <Box sx={{ p: 2, mb: 2.5, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #bbf7d0', display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
            <InfoIcon sx={{ color: '#166534', mt: 0.3 }} />
            <Typography variant="caption" sx={{ color: '#14532d', lineHeight: 1.4 }}>
              <strong>Notice:</strong> To maintain academic record integrity, students cannot directly modify official institutional records. When submitted, this request is queued for review by your assigned Faculty Advisor and Academic Administration.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Select Information Field to Correct"
              value={selectedField}
              onChange={(e) => {
                setSelectedField(e.target.value);
                setNewValue('');
              }}
              sx={{ bgcolor: '#ffffff' }}
            >
              {FIELD_OPTIONS.map((f) => (
                <MenuItem key={f.value} value={f.value}>
                  {f.label}
                </MenuItem>
              ))}
            </TextField>

            <Paper elevation={0} sx={{ p: 2, bgcolor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold" display="block">
                CURRENT VERIFIED VALUE IN SYSTEM
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 700, color: '#0a4d68', mt: 0.5 }}>
                {existingDisplay}
              </Typography>
            </Paper>

            <TextField
              fullWidth
              size="small"
              required
              label="Requested New Value"
              placeholder={`Enter updated ${selectedFieldOption?.label}...`}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              sx={{ bgcolor: '#ffffff' }}
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              required
              label="Reason for Correction / Change"
              placeholder="State the reason for this change (e.g. mobile number changed, relocated permanent address, misspelling in previous record)..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              sx={{ bgcolor: '#ffffff' }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, bgcolor: '#f1f5f9', borderTop: '1px solid #e2e8f0' }}>
          <Button onClick={onClose} sx={{ color: '#64748b', textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
            sx={{
              bgcolor: '#0a4d68',
              fontWeight: 700,
              textTransform: 'none',
              px: 3,
              '&:hover': { bgcolor: '#088395' }
            }}
          >
            {loading ? 'Submitting...' : 'Submit Request for Approval'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default StudentCorrectionRequestModal;

