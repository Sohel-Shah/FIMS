// client/src/components/ChangePasswordDialog.tsx
import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Avatar,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress
} from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

interface ChangePasswordDialogProps {
  open: boolean;
  onClose: () => void;
  targetUser?: {
    id?: string;
    userId?: string;
    facultyId?: string;
    studentId?: string;
    prn?: string;
    name?: string;
    email?: string;
    department?: string;
    empId?: string;
    photoUrl?: string;
    role?: string;
  } | null;
  onSuccess?: () => void;
}

export const ChangePasswordDialog: React.FC<ChangePasswordDialogProps> = ({
  open,
  onClose,
  targetUser,
  onSuccess
}) => {
  const token = useSelector((state: RootState) => state.auth.token);
  const currentUser = useSelector((state: RootState) => state.auth.user);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Is Admin/SuperAdmin changing someone else's password?
  const isSuperAdminReset = Boolean(
    targetUser &&
    (currentUser?.role === 'SUPERADMIN' || currentUser?.role === 'ADMIN') &&
    targetUser.userId !== currentUser?.id
  );

  const handleGeneratePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let pw = '';
    for (let i = 0; i < 8; i++) {
      pw += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const specialChars = ['@', '#', '$', '!', '&'];
    const special = specialChars[Math.floor(Math.random() * specialChars.length)];
    const num = Math.floor(100 + Math.random() * 900);
    const strongPassword = `${pw}${special}${num}`;

    setNewPassword(strongPassword);
    setConfirmPassword(strongPassword);
    setShowPassword(true);
  };

  const handleClose = () => {
    if (loading) return;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setErrorMsg('');
    setSuccessMsg('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!newPassword) {
      setErrorMsg('Please enter a new password.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (!isSuperAdminReset && !currentPassword) {
      setErrorMsg('Current password is required.');
      return;
    }

    try {
      setLoading(true);

      const payload: any = {
        newPassword
      };

      if (!isSuperAdminReset) {
        payload.currentPassword = currentPassword;
      }

      if (targetUser?.userId) {
        payload.targetUserId = targetUser.userId;
      }
      if (targetUser?.studentId || targetUser?.prn) {
        payload.studentId = targetUser.studentId || targetUser.id;
        payload.prn = targetUser.prn;
      } else if (targetUser?.facultyId || targetUser?.id) {
        payload.facultyId = targetUser.facultyId || targetUser.id;
      }

      const res = await axios.put('/api/user/change-password', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccessMsg(res.data?.message || 'Password changed successfully!');

      setTimeout(() => {
        handleClose();
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (err: any) {
      console.error('Password change error:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to update password. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
          <LockIcon fontSize="small" />
        </Avatar>
        <Typography variant="h6" fontWeight="bold">
          {isSuperAdminReset ? "Change Faculty Account Password" : "Change Your Password"}
        </Typography>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ pt: 2 }}>
          {/* Target User Info Banner */}
          {targetUser && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
                mb: 2.5,
                bgcolor: 'grey.50',
                borderRadius: 2,
                border: '1px solid #e0e0e0'
              }}
            >
              <Avatar
                src={targetUser.photoUrl}
                sx={{ width: 48, height: 48, bgcolor: 'primary.light' }}
              >
                {targetUser.name?.[0] || 'F'}
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold" noWrap>
                  {targetUser.name || 'Faculty Member'}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {targetUser.email || 'No email provided'}
                </Typography>
                {targetUser.department && (
                  <Typography variant="caption" color="primary.main" fontWeight="medium">
                    {targetUser.department} {targetUser.empId ? `• ID: ${targetUser.empId}` : ''}
                  </Typography>
                )}
              </Box>
            </Box>
          )}

          {errorMsg && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMsg}
            </Alert>
          )}

          {successMsg && (
            <Alert
              icon={<CheckCircleIcon fontSize="inherit" />}
              severity="success"
              sx={{ mb: 2 }}
            >
              {successMsg}
            </Alert>
          )}

          {!isSuperAdminReset && (
            <TextField
              label="Current Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              size="small"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              sx={{ mb: 2 }}
              required
            />
          )}

          <Box sx={{ position: 'relative', mb: 2 }}>
            <TextField
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              size="small"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              helperText="Minimum 6 characters"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          </Box>

          <TextField
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            fullWidth
            size="small"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            sx={{ mb: 2 }}
          />

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-start' }}>
            <Button
              type="button"
              variant="outlined"
              size="small"
              color="secondary"
              startIcon={<AutoFixHighIcon />}
              onClick={handleGeneratePassword}
            >
              Generate Strong Password
            </Button>
            {isSuperAdminReset && (
              <Button
                type="button"
                variant="outlined"
                size="small"
                color="info"
                onClick={() => {
                  setNewPassword('coep@123');
                  setConfirmPassword('coep@123');
                  setShowPassword(true);
                }}
              >
                Set Default (coep@123)
              </Button>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={loading} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <LockIcon />}
          >
            {loading ? 'Updating...' : 'Update Password'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ChangePasswordDialog;
