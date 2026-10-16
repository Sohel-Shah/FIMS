// client/src/pages/profile/sections/Training.tsx
import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Typography, Tooltip, Chip, Divider
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

import { useProfile } from '../ProfileContext';

const EVENT_TYPES = [
  "FDP",
  "Workshop",
  "Seminar",
  "Conferences",
  "Short Term Course",
  "STTP",
  "Organized by Self/Department",
  "Other"
];

// NBA Criterion 6.1.5 (Organizer, department-run) vs 6.1.2 (Resource Person / Participant, elsewhere)
const ROLE_OPTIONS = [
  "Organizer",
  "Organized by Self/Department",
  "Resource Person",
  "Participant"
];

const BENEFICIARY_OPTIONS = [
  "Students",
  "Faculty",
  "Industry Professionals",
  "Faculty & Students",
  "Research Scholars",
  "Other"
];

const computeDuration = (startStr: string, endStr: string): string => {
  if (!startStr) return '';
  if (!endStr) return '1'; // Single-Day Fallback: If only start date is provided, duration is 1 day
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return '';
  if (end < start) return 'Invalid';
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return diffDays > 0 ? diffDays.toString() : '1';
};

const Training = () => {
  const { facultyId } = useProfile();
  const [events, setEvents] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    name: '',
    type: 'FDP',
    otherType: '',
    role: 'Organizer',
    location: '',
    organizer: '',
    startDate: '',
    endDate: '',
    durationDays: '',
    noOfParticipants: '',
    sponsoredBy: '',
    expertName: '',
    expertDesignation: '',
    beneficiaries: 'Faculty'
  };

  const [formData, setFormData] = useState(initialForm);
  const [proofFile, setProofFile] = useState<File | null>(null);

  const isOtherType = formData.type === 'Other';
  const isOrganizer =
    formData.role === 'Organizer' ||
    formData.role === 'Organized by Self/Department' ||
    formData.type === 'Organizer' ||
    formData.type === 'Organized by Self/Department';

  const isDateInvalid = Boolean(
    formData.startDate &&
    formData.endDate &&
    new Date(formData.endDate) < new Date(formData.startDate)
  );

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.events) setEvents(res.data.events);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const dur = computeDuration(val, formData.endDate);
    setFormData({
      ...formData,
      startDate: val,
      durationDays: dur === 'Invalid' ? '' : dur
    });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const dur = computeDuration(formData.startDate, val);
    setFormData({
      ...formData,
      endDate: val,
      durationDays: dur === 'Invalid' ? '' : dur
    });
  };

  const handleSave = async () => {
    if (!formData.name) return alert("Event Name is required");
    if (isOtherType && !formData.otherType.trim()) {
      return alert("Please specify the other type");
    }
    if (isDateInvalid) {
      return alert("End Date cannot be earlier than Start Date.");
    }

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value || '');
      });

      if (facultyId) {
        data.append('facultyId', facultyId);
      }
      if (proofFile) {
        data.append('proof', proofFile);
      }

      if (editingId) {
        await axios.put(`/api/profile/event/${editingId}`, data, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await axios.post('/api/profile/event', data, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error saving event");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this event?")) return;
    try {
      await axios.delete(`/api/profile/event/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) { alert("Delete failed"); }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    const sDate = row.startDate ? row.startDate.split('T')[0] : '';
    const eDate = row.endDate ? row.endDate.split('T')[0] : '';
    const dur = row.durationDays
      ? row.durationDays.toString()
      : computeDuration(sDate, eDate);

    setFormData({
      name: row.name || '',
      type: row.type || 'FDP',
      otherType: row.otherType || '',
      role: row.role || 'Organizer',
      location: row.location || '',
      organizer: row.organizer || '',
      startDate: sDate,
      endDate: eDate,
      durationDays: dur,
      noOfParticipants: row.noOfParticipants != null ? row.noOfParticipants.toString() : '',
      sponsoredBy: row.sponsoredBy || '',
      expertName: row.expertName || '',
      expertDesignation: row.expertDesignation || '',
      beneficiaries: row.beneficiaries || 'Faculty'
    });
    setProofFile(null);
    setOpen(true);
  };

  const resetForm = () => {
    setFormData(initialForm);
    setProofFile(null);
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">Training / FDPs / STTPs</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { resetForm(); setOpen(true); }}>
          Add Event
        </Button>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        Use &quot;Organizer&quot; or &quot;Organized by Self/Department&quot; for FDP/STTP your department ran (NBA 6.1.5). Use &quot;Resource Person&quot; or &quot;Participant&quot; for events held elsewhere (NBA 6.1.2).
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>Event Name</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Your Role</strong></TableCell>
              <TableCell><strong>Location</strong></TableCell>
              <TableCell><strong>Organizer</strong></TableCell>
              <TableCell><strong>Dates</strong></TableCell>
              <TableCell><strong>Duration</strong></TableCell>
              <TableCell><strong>Proof</strong></TableCell>
              <TableCell><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell sx={{ maxWidth: 220 }}>
                  <Typography variant="body2" fontWeight="bold">
                    {row.name}
                  </Typography>
                  {row.expertName && (
                    <Typography variant="caption" color="textSecondary" display="block">
                      Expert: {row.expertName} {row.expertDesignation ? `(${row.expertDesignation})` : ''}
                    </Typography>
                  )}
                  {row.noOfParticipants && (
                    <Typography variant="caption" color="primary" display="block">
                      Participants: {row.noOfParticipants} ({row.beneficiaries || 'All'})
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    label={row.type === 'Other' && row.otherType ? row.otherType : row.type}
                    size="small"
                    variant="outlined"
                    color="primary"
                  />
                </TableCell>
                <TableCell>{row.role || 'Organizer'}</TableCell>
                <TableCell>{row.location || '-'}</TableCell>
                <TableCell>{row.organizer || '-'}</TableCell>
                <TableCell>
                  {row.startDate && row.startDate.split('T')[0]}
                  {row.endDate && row.endDate !== row.startDate ? ` to ${row.endDate.split('T')[0]}` : ''}
                </TableCell>
                <TableCell>{row.durationDays || 1} {Number(row.durationDays) === 1 ? 'Day' : 'Days'}</TableCell>
                <TableCell>
                  {row.proofUrl ? (
                    <Tooltip title="View Proof Document">
                      <IconButton href={`/${row.proofUrl.replace(/^\/+/, '')}`} target="_blank" size="small" color="primary">
                        <AttachFileIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <Typography variant="caption" color="textSecondary">—</Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton color="primary" size="small" onClick={() => handleEdit(row)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton color="error" size="small" onClick={() => handleDelete(row.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {events.length === 0 && <TableRow><TableCell colSpan={9} align="center" sx={{ py: 3 }}>No events found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ADD / EDIT DIALOG */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? "Edit Event Details" : "Add Event Details"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>

            {/* Event Name */}
            <Grid size={{ xs: 12 }}>
              <TextField label="Event Name" fullWidth required name="name" value={formData.name} onChange={handleChange} />
            </Grid>

            {/* Type Dropdown */}
            <Grid size={{ xs: 12, sm: isOtherType ? 6 : 6 }}>
              <TextField select label="Type" fullWidth name="type" value={formData.type} onChange={handleChange}>
                {EVENT_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>

            {/* Specify Other Type (Conditional on "Other") */}
            {isOtherType && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Specify Other Type"
                  fullWidth
                  required
                  name="otherType"
                  value={formData.otherType}
                  onChange={handleChange}
                  placeholder="e.g. Hackathon, Panel Discussion"
                />
              </Grid>
            )}

            {/* Organizer */}
            <Grid size={{ xs: 12, sm: isOtherType ? 12 : 6 }}>
              <TextField label="Organizer / Organizing Body" fullWidth name="organizer" value={formData.organizer} onChange={handleChange} />
            </Grid>

            {/* Role Dropdown */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Your Role" fullWidth name="role" value={formData.role} onChange={handleChange}>
                {ROLE_OPTIONS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
              </TextField>
            </Grid>

            {/* Location */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Location" fullWidth name="location" value={formData.location} onChange={handleChange} />
            </Grid>

            {/* Dates & Automatic Duration Calculation */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Start Date"
                type="date"
                fullWidth
                name="startDate"
                value={formData.startDate}
                onChange={handleStartDateChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="End Date"
                type="date"
                fullWidth
                name="endDate"
                value={formData.endDate}
                onChange={handleEndDateChange}
                InputLabelProps={{ shrink: true }}
                slotProps={{
                  htmlInput: {
                    min: formData.startDate || undefined
                  }
                }}
                error={isDateInvalid}
                helperText={isDateInvalid ? "End Date cannot be earlier than Start Date" : "Optional (leave blank for 1-day event)"}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Duration (Days)"
                type="text"
                fullWidth
                name="durationDays"
                value={formData.durationDays ? `${formData.durationDays} ${Number(formData.durationDays) === 1 ? 'Day' : 'Days'}` : ''}
                InputProps={{ readOnly: true }}
                InputLabelProps={{ shrink: true }}
                helperText="Calculated automatically from dates"
              />
            </Grid>

            {/* Conditional Fields for Organizer / Organized by Self/Department */}
            {isOrganizer && (
              <>
                <Grid size={{ xs: 12 }}><Divider sx={{ my: 1 }}><Typography variant="caption" color="text.secondary">Organizer Details</Typography></Divider></Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Number of Participants"
                    type="number"
                    fullWidth
                    name="noOfParticipants"
                    value={formData.noOfParticipants}
                    onChange={handleChange}
                    placeholder="e.g. 50"
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Sponsored By"
                    fullWidth
                    name="sponsoredBy"
                    value={formData.sponsoredBy}
                    onChange={handleChange}
                    placeholder="e.g. AICTE, TEQIP, Self-Financed"
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Name of Expert"
                    fullWidth
                    name="expertName"
                    value={formData.expertName}
                    onChange={handleChange}
                    placeholder="e.g. Dr. John Doe"
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Designation of Expert"
                    fullWidth
                    name="expertDesignation"
                    value={formData.expertDesignation}
                    onChange={handleChange}
                    placeholder="e.g. Professor, IIT Bombay"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    select
                    label="Beneficiaries"
                    fullWidth
                    name="beneficiaries"
                    value={formData.beneficiaries}
                    onChange={handleChange}
                  >
                    {BENEFICIARY_OPTIONS.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                  </TextField>
                </Grid>
              </>
            )}

            {/* Proof Attachment Field */}
            <Grid size={{ xs: 12 }}><Divider sx={{ my: 1 }}><Typography variant="caption" color="text.secondary">Attachment</Typography></Divider></Grid>

            <Grid size={{ xs: 12 }}>
              <Button component="label" variant="outlined" startIcon={<AttachFileIcon />} fullWidth sx={{ py: 1.6 }}>
                Upload Proof (Program Report, Certificates, Brochure/Flyer - PDF, PNG, JPG)
                <input
                  type="file"
                  hidden
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setProofFile(e.target.files[0]);
                    }
                  }}
                />
              </Button>
              {proofFile && (
                <Typography variant="caption" color="primary" display="block" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                  Selected: {proofFile.name}
                </Typography>
              )}
            </Grid>

          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={isDateInvalid}>Save Event</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Training;