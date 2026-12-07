// client/src/components/StudentChangeRequestsDialog.tsx
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, IconButton, TextField, MenuItem,
  Alert, CircularProgress, Stack, Tooltip
} from '@mui/material';
import {
  Close as CloseIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Refresh as RefreshIcon,
  RateReview as ReviewIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

export interface StudentChangeRequestsDialogProps {
  open: boolean;
  onClose: () => void;
  onUpdate?: () => void;
  studentId?: string; // Optional: filter for specific student
}

export const StudentChangeRequestsDialog: React.FC<StudentChangeRequestsDialogProps> = ({
  open,
  onClose,
  onUpdate,
  studentId
}) => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [search, setSearch] = useState('');

  // Review modal state
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewerComments, setReviewerComments] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Success alert
  const [toast, setToast] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      if (studentId) {
        // Fetch specific student audit history
        const res = await axios.get(`/api/students/${studentId}/audit-history`, { headers });
        setRequests(res.data.history || []);
      } else {
        const res = await axios.get('/api/students/change-requests', {
          headers,
          params: { status: statusFilter }
        });
        setRequests(res.data || []);
      }
    } catch (err: any) {
      console.error('Error fetching student change requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchRequests();
    }
  }, [open, statusFilter, studentId]);

  const handleOpenReview = (req: any, action: 'approve' | 'reject') => {
    setSelectedRequest(req);
    setReviewAction(action);
    setReviewerComments(action === 'approve' ? 'Verified against official proof and approved.' : 'Correction request rejected.');
  };

  const handleConfirmReview = async () => {
    if (!selectedRequest) return;
    setSubmittingReview(true);
    try {
      const res = await axios.put(
        `/api/students/change-requests/${selectedRequest.id}/review`,
        {
          action: reviewAction,
          comments: reviewerComments.trim()
        },
        { headers }
      );

      setToast(res.data.message);
      setSelectedRequest(null);
      fetchRequests();
      if (onUpdate) onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error processing review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const studentName = r.student ? `${r.student.firstName} ${r.student.lastName}`.toLowerCase() : '';
    const prn = r.student?.prn?.toLowerCase() || '';
    const field = r.fieldLabel?.toLowerCase() || '';
    return studentName.includes(q) || prn.includes(q) || field.includes(q);
  });

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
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
            <ReviewIcon />
            <Box>
              <Typography variant="h6" fontWeight="bold">
                Student Information Update &amp; Approval Requests
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                Review requested corrections, approve revisions into official records, and maintain audit trails
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} sx={{ color: 'white' }} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3, bgcolor: '#f8fafc' }}>
          {toast && (
            <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setToast(null)}>
              {toast}
            </Alert>
          )}

          {/* Filter Bar */}
          {!studentId && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2.5, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search by student name, PRN, or field..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ width: { xs: '100%', sm: 340 }, bgcolor: '#ffffff' }}
              />

              <Stack direction="row" spacing={1.5} alignItems="center">
                <TextField
                  select
                  size="small"
                  label="Status Filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{ width: 160, bgcolor: '#ffffff' }}
                >
                  <MenuItem value="Pending">Pending Review</MenuItem>
                  <MenuItem value="Approved">Approved</MenuItem>
                  <MenuItem value="Rejected">Rejected</MenuItem>
                  <MenuItem value="All">All Requests</MenuItem>
                </TextField>

                <IconButton onClick={fetchRequests} sx={{ bgcolor: '#ffffff' }} size="small">
                  <RefreshIcon />
                </IconButton>
              </Stack>
            </Box>
          )}

          {/* Requests Table */}
          {loading ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <CircularProgress sx={{ color: '#088395' }} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                Loading change requests...
              </Typography>
            </Box>
          ) : filteredRequests.length === 0 ? (
            <Paper elevation={0} sx={{ p: 5, textAlign: 'center', border: '1px solid #e2e8f0', borderRadius: 2, bgcolor: '#ffffff' }}>
              <Typography variant="subtitle1" fontWeight="bold" color="#64748b">
                No change requests found.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Students submit correction requests from their student dashboard.
              </Typography>
            </Paper>
          ) : (
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e2e8f0', borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f1f5f9' }}>
                    <TableCell sx={{ fontWeight: 700 }}>Submission Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Student (PRN)</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Field to Change</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Existing Value</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Requested New Value</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Reason for Change</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, textAlign: 'right' }}>Actions / Approver</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredRequests.map((req) => (
                    <TableRow key={req.id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {new Date(req.submittedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold" color="#0a4d68">
                          {req.student ? `${req.student.firstName} ${req.student.lastName}` : 'Student'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          PRN: {req.student?.prn || '-'} • {req.student?.department || ''}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={req.fieldLabel || req.fieldName}
                          size="small"
                          sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: '#64748b', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {req.oldValue || <em style={{ color: '#94a3b8' }}>Empty</em>}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#0f172a', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {req.newValue}
                      </TableCell>
                      <TableCell sx={{ maxWidth: 180 }}>
                        <Typography variant="caption" sx={{ display: 'block', color: '#475569' }}>
                          {req.reason}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {req.status === 'Pending' && (
                          <Chip label="Pending" color="warning" size="small" sx={{ fontWeight: 700, height: 22 }} />
                        )}
                        {req.status === 'Approved' && (
                          <Chip label="Approved" color="success" size="small" sx={{ fontWeight: 700, height: 22 }} />
                        )}
                        {req.status === 'Rejected' && (
                          <Chip label="Rejected" color="error" size="small" sx={{ fontWeight: 700, height: 22 }} />
                        )}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {req.status === 'Pending' ? (
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Tooltip title="Approve Revision (Updates Official Record)">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleOpenReview(req, 'approve')}
                                sx={{ bgcolor: '#f0fdf4' }}
                              >
                                <ApproveIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject Request">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleOpenReview(req, 'reject')}
                                sx={{ bgcolor: '#fef2f2' }}
                              >
                                <RejectIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        ) : (
                          <Box>
                            <Typography variant="caption" sx={{ fontWeight: 600, display: 'block' }}>
                              {req.reviewedByName || 'Reviewer'}
                            </Typography>
                            {req.reviewerComments && (
                              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontStyle: 'italic' }}>
                                &quot;{req.reviewerComments}&quot;
                              </Typography>
                            )}
                          </Box>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, bgcolor: '#f1f5f9' }}>
          <Button onClick={onClose} sx={{ color: '#64748b', textTransform: 'none', fontWeight: 600 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── CONFIRM APPROVE / REJECT MODAL ─── */}
      <Dialog
        open={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: reviewAction === 'approve' ? '#15803d' : '#b91c1c' }}>
          {reviewAction === 'approve' ? 'Approve Student Change Request' : 'Reject Student Change Request'}
        </DialogTitle>
        <DialogContent dividers>
          {selectedRequest && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Paper elevation={0} sx={{ p: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold">
                  Student: {selectedRequest.student?.firstName} {selectedRequest.student?.lastName} (PRN: {selectedRequest.student?.prn})
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Field: <strong>{selectedRequest.fieldLabel}</strong>
                </Typography>
                <Typography variant="body2">
                  Existing Value: <strong style={{ color: '#64748b' }}>{selectedRequest.oldValue || '(Empty)'}</strong>
                </Typography>
                <Typography variant="body2">
                  Requested Value: <strong style={{ color: '#0284c7' }}>{selectedRequest.newValue}</strong>
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic', color: '#475569' }}>
                  Student&apos;s Reason: &quot;{selectedRequest.reason}&quot;
                </Typography>
              </Paper>

              {reviewAction === 'approve' ? (
                <Alert severity="info" sx={{ borderRadius: 1.5 }}>
                  Approving this request will immediately overwrite the official student record with the new value and record your audit trail permanently.
                </Alert>
              ) : (
                <Alert severity="warning" sx={{ borderRadius: 1.5 }}>
                  Rejecting this request will keep the official student record unchanged and inform the student with your comments.
                </Alert>
              )}

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Reviewer Comments / Justification"
                value={reviewerComments}
                onChange={(e) => setReviewerComments(e.target.value)}
                placeholder="Enter justification or remarks for this decision..."
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSelectedRequest(null)} sx={{ color: '#64748b', textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color={reviewAction === 'approve' ? 'success' : 'error'}
            onClick={handleConfirmReview}
            disabled={submittingReview}
            sx={{ fontWeight: 700, textTransform: 'none', px: 3 }}
          >
            {submittingReview
              ? 'Processing...'
              : reviewAction === 'approve'
              ? 'Confirm & Update Official Record'
              : 'Confirm Rejection'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default StudentChangeRequestsDialog;

