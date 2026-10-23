// client/src/pages/profile/sections/Memberships.tsx
import { useState, useEffect, useMemo } from 'react';
import {
  Box, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Typography, Tooltip, Chip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';
import { useProfile } from '../ProfileContext';
import FilterableDataTable, { type FilterableColumn } from '../../../components/FilterableDataTable';

const MEMBERSHIP_TYPES = ["Professional Society", "Academic Body", "Editorial Board", "Other"];

const getFileUrl = (path?: string | null) => {
  if (!path) return '';
  const clean = path.replace(/\\/g, '/');
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
  return clean.startsWith('/') ? clean : `/${clean}`;
};

interface MembershipRecord {
  id: string;
  societyName: string;
  membershipId?: string;
  type: string;
  grade?: string;
  proofUrl?: string | null;
}

const Memberships = () => {
  const { facultyId } = useProfile();
  const [memberships, setMemberships] = useState<MembershipRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  const initialForm = {
    societyName: '',
    membershipId: '',
    type: 'Professional Society',
    grade: ''
  };

  const [formData, setFormData] = useState(initialForm);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [existingProofUrl, setExistingProofUrl] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const url = facultyId ? `/api/profile/${facultyId}` : '/api/profile/me';
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.memberships) setMemberships(res.data.memberships);
    } catch (err) {
      console.error("Error fetching memberships:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [facultyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.societyName) {
      alert("Society Name is required");
      return;
    }

    try {
      const data = new FormData();
      data.append('societyName', formData.societyName);
      if (formData.membershipId) data.append('membershipId', formData.membershipId);
      data.append('type', formData.type);
      if (formData.grade) data.append('grade', formData.grade);

      if (facultyId) {
        data.append('facultyId', facultyId);
      }

      if (proofFile) {
        data.append('proof', proofFile);
      } else if (existingProofUrl) {
        data.append('proofUrl', existingProofUrl);
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      };

      if (editingId) {
        await axios.put(`/api/profile/membership/${editingId}`, data, { headers });
      } else {
        await axios.post('/api/profile/membership', data, { headers });
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error saving membership");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this membership?")) return;
    try {
      await axios.delete(`/api/profile/membership/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleEdit = (row: any) => {
    setEditingId(row.id);
    setFormData({
      societyName: row.societyName || '',
      membershipId: row.membershipId || '',
      type: row.type || 'Professional Society',
      grade: row.grade || ''
    });
    setExistingProofUrl(row.proofUrl || null);
    setProofFile(null);
    setOpen(true);
  };

  const resetForm = () => {
    setFormData(initialForm);
    setProofFile(null);
    setExistingProofUrl(null);
    setEditingId(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const membershipColumns: FilterableColumn<MembershipRecord>[] = useMemo(() => [
    {
      id: 'societyName',
      label: 'Society / Body',
      getValue: (row: MembershipRecord) => row.societyName,
      renderCell: (row: MembershipRecord) => <Typography sx={{ fontWeight: 500 }}>{row.societyName}</Typography>,
    },
    {
      id: 'membershipId',
      label: 'Membership ID',
      getValue: (row: MembershipRecord) => row.membershipId || '-',
    },
    {
      id: 'type',
      label: 'Type',
      getValue: (row: MembershipRecord) => row.type,
      renderCell: (row: MembershipRecord) => <Chip label={row.type} size="small" variant="outlined" color="primary" />,
    },
    {
      id: 'grade',
      label: 'Grade',
      getValue: (row: MembershipRecord) => row.grade || '-',
    },
    {
      id: 'proofUrl',
      label: 'Attachment',
      align: 'center',
      filterDisabled: true,
      sortable: false,
      renderCell: (row: MembershipRecord) => row.proofUrl ? (
        <Tooltip title="View / Download Membership Certificate">
          <IconButton
            component="a"
            href={getFileUrl(row.proofUrl)}
            target="_blank"
            rel="noopener noreferrer"
            color="primary"
            size="small"
          >
            <AttachFileIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : (
        <Typography variant="caption" color="textSecondary">—</Typography>
      ),
    },
  ], []);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">
          10. Professional Memberships
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => { resetForm(); setOpen(true); }}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Add Membership
        </Button>
      </Box>

      <FilterableDataTable
        data={memberships}
        columns={membershipColumns}
        rowKey="id"
        emptyMessage="No memberships found."
        rowActions={(row) => (
          <>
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
          </>
        )}
      />

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
          {editingId ? "Edit Membership" : "Add Membership"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Society Name (e.g. IEEE)"
                fullWidth
                required
                name="societyName"
                value={formData.societyName}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Membership ID"
                fullWidth
                name="membershipId"
                value={formData.membershipId}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label="Type"
                fullWidth
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                {MEMBERSHIP_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Grade (e.g. Senior Member / Life Member)"
                fullWidth
                name="grade"
                value={formData.grade}
                onChange={handleChange}
              />
            </Grid>

            {/* Proof Attachment */}
            <Grid size={{ xs: 12 }}>
              <Box sx={{ border: '1px dashed #b0bec5', borderRadius: 2, p: 2, bgcolor: '#fafafa' }}>
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>
                  Upload Proof / Membership Certificate (Optional, accepting PDF, PNG, JPG)
                </Typography>
                <input
                  type="file"
                  id="membership-proof-upload"
                  accept=".pdf,.png,.jpg,.jpeg"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setProofFile(e.target.files[0]);
                    }
                  }}
                />
                <label htmlFor="membership-proof-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    size="small"
                    startIcon={<AttachFileIcon />}
                    sx={{ textTransform: 'none' }}
                  >
                    Select File
                  </Button>
                </label>

                {proofFile && (
                  <Chip
                    label={proofFile.name}
                    onDelete={() => setProofFile(null)}
                    color="primary"
                    size="small"
                    sx={{ ml: 1.5 }}
                  />
                )}

                {!proofFile && existingProofUrl && (
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', ml: 1.5 }}>
                    <Chip
                      label="Current Attachment"
                      color="success"
                      size="small"
                      onDelete={() => setExistingProofUrl(null)}
                    />
                    <IconButton
                      size="small"
                      href={getFileUrl(existingProofUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      color="primary"
                      sx={{ ml: 0.5 }}
                    >
                      <OpenInNewIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" sx={{ textTransform: 'none', px: 3 }}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Memberships;