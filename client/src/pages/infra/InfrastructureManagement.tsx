// client/src/pages/infra/InfrastructureManagement.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, Button, Chip, MenuItem, Tabs, Tab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];
const ASSET_STATUSES = ["Available", "In Use", "Under Maintenance", "Decommissioned"];
const EQUIPMENT_STATUSES = ["Working", "Under Repair", "Decommissioned"];

interface Asset {
  id: string; name: string; type: string | null; building: string | null; floor: string | null;
  capacity: number | null; department: string | null; status: string; remarks: string | null;
}
interface Lab { id: string; name: string; department: string; }
interface Equipment {
  id: string; labId: string; name: string; category: string | null; quantity: number;
  status: string; remarks: string | null; lab: { name: string; department: string };
}

const initialAssetForm = { name: '', type: '', building: '', floor: '', capacity: '', department: '', status: 'Available', remarks: '' };
const initialEquipmentForm = { labId: '', name: '', category: '', quantity: '1', status: 'Working', remarks: '' };

const TabPanel = ({ value, index, children }: { value: number; index: number; children: React.ReactNode }) =>
  value === index ? <Box sx={{ pt: 2 }}>{children}</Box> : null;

const InfrastructureManagement = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [tab, setTab] = useState(0);

  const [assets, setAssets] = useState<Asset[]>([]);
  const [assetOpen, setAssetOpen] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [assetForm, setAssetForm] = useState(initialAssetForm);

  const [labs, setLabs] = useState<Lab[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [editingEquipmentId, setEditingEquipmentId] = useState<string | null>(null);
  const [equipmentForm, setEquipmentForm] = useState(initialEquipmentForm);

  const loadAssets = async () => {
    const res = await axios.get('/api/infrastructure/assets', { headers });
    setAssets(res.data);
  };
  const loadLabs = async () => {
    const res = await axios.get('/api/faculty-roles/laboratories', { headers });
    setLabs(res.data);
  };
  const loadEquipment = async () => {
    const res = await axios.get('/api/infrastructure/equipment', { headers });
    setEquipment(res.data);
  };

  useEffect(() => { loadAssets(); loadLabs(); loadEquipment(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openAddAsset = () => { setEditingAssetId(null); setAssetForm(initialAssetForm); setAssetOpen(true); };
  const openEditAsset = (a: Asset) => {
    setEditingAssetId(a.id);
    setAssetForm({
      name: a.name, type: a.type || '', building: a.building || '', floor: a.floor || '',
      capacity: a.capacity !== null ? String(a.capacity) : '', department: a.department || '',
      status: a.status, remarks: a.remarks || ''
    });
    setAssetOpen(true);
  };
  const saveAsset = async () => {
    if (!assetForm.name) { alert('Name is required.'); return; }
    try {
      if (editingAssetId) await axios.put(`/api/infrastructure/assets/${editingAssetId}`, assetForm, { headers });
      else await axios.post('/api/infrastructure/assets', assetForm, { headers });
      setAssetOpen(false);
      loadAssets();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving asset.');
    }
  };
  const deleteAsset = async (id: string) => {
    if (!confirm('Delete this asset?')) return;
    try {
      await axios.delete(`/api/infrastructure/assets/${id}`, { headers });
      loadAssets();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting asset.');
    }
  };

  const openAddEquipment = () => { setEditingEquipmentId(null); setEquipmentForm(initialEquipmentForm); setEquipmentOpen(true); };
  const openEditEquipment = (e: Equipment) => {
    setEditingEquipmentId(e.id);
    setEquipmentForm({ labId: e.labId, name: e.name, category: e.category || '', quantity: String(e.quantity), status: e.status, remarks: e.remarks || '' });
    setEquipmentOpen(true);
  };
  const saveEquipment = async () => {
    if (!equipmentForm.labId || !equipmentForm.name) { alert('Lab and name are required.'); return; }
    try {
      if (editingEquipmentId) await axios.put(`/api/infrastructure/equipment/${editingEquipmentId}`, equipmentForm, { headers });
      else await axios.post('/api/infrastructure/equipment', equipmentForm, { headers });
      setEquipmentOpen(false);
      loadEquipment();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving equipment.');
    }
  };
  const deleteEquipment = async (id: string) => {
    if (!confirm('Delete this equipment?')) return;
    try {
      await axios.delete(`/api/infrastructure/equipment/${id}`, { headers });
      loadEquipment();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting equipment.');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 1 }}>Asset & Equipment Inventory</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Classrooms, halls, and standalone assets, plus per-lab equipment.</Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Institute Assets" />
        <Tab label="Lab Equipment" />
      </Tabs>

      <TabPanel value={tab} index={0}>
        <Box sx={{ mb: 2, textAlign: 'right' }}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAddAsset}>Add Asset</Button>
        </Box>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Name</strong></TableCell>
                <TableCell><strong>Type</strong></TableCell>
                <TableCell><strong>Building / Floor</strong></TableCell>
                <TableCell><strong>Capacity</strong></TableCell>
                <TableCell><strong>Department</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Action</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assets.map((a) => (
                <TableRow key={a.id} hover>
                  <TableCell>{a.name}</TableCell>
                  <TableCell>{a.type || '-'}</TableCell>
                  <TableCell>{[a.building, a.floor].filter(Boolean).join(' / ') || '-'}</TableCell>
                  <TableCell>{a.capacity ?? '-'}</TableCell>
                  <TableCell>{a.department || '-'}</TableCell>
                  <TableCell><Chip size="small" label={a.status} color={a.status === 'Available' ? 'success' : a.status === 'Under Maintenance' ? 'warning' : 'default'} /></TableCell>
                  <TableCell>
                    <IconButton size="small" color="primary" onClick={() => openEditAsset(a)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => deleteAsset(a.id)}><DeleteIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {assets.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}>No assets found.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tab} index={1}>
        <Box sx={{ mb: 2, textAlign: 'right' }}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAddEquipment}>Add Equipment</Button>
        </Box>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Name</strong></TableCell>
                <TableCell><strong>Lab</strong></TableCell>
                <TableCell><strong>Category</strong></TableCell>
                <TableCell><strong>Quantity</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Action</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {equipment.map((e) => (
                <TableRow key={e.id} hover>
                  <TableCell>{e.name}</TableCell>
                  <TableCell>{e.lab?.name} ({e.lab?.department})</TableCell>
                  <TableCell>{e.category || '-'}</TableCell>
                  <TableCell>{e.quantity}</TableCell>
                  <TableCell><Chip size="small" label={e.status} color={e.status === 'Working' ? 'success' : e.status === 'Under Repair' ? 'warning' : 'default'} /></TableCell>
                  <TableCell>
                    <IconButton size="small" color="primary" onClick={() => openEditEquipment(e)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => deleteEquipment(e.id)}><DeleteIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {equipment.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No equipment found.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <Dialog open={assetOpen} onClose={() => setAssetOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>{editingAssetId ? 'Edit Asset' : 'Add Asset'}</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Name" fullWidth required value={assetForm.name} onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })} />
          <TextField label="Type" fullWidth value={assetForm.type} onChange={(e) => setAssetForm({ ...assetForm, type: e.target.value })} />
          <TextField label="Building" fullWidth value={assetForm.building} onChange={(e) => setAssetForm({ ...assetForm, building: e.target.value })} />
          <TextField label="Floor" fullWidth value={assetForm.floor} onChange={(e) => setAssetForm({ ...assetForm, floor: e.target.value })} />
          <TextField label="Capacity" type="number" fullWidth value={assetForm.capacity} onChange={(e) => setAssetForm({ ...assetForm, capacity: e.target.value })} />
          <TextField select label="Department" fullWidth value={assetForm.department} onChange={(e) => setAssetForm({ ...assetForm, department: e.target.value })}>
            <MenuItem value="">-</MenuItem>
            {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
          <TextField select label="Status" fullWidth value={assetForm.status} onChange={(e) => setAssetForm({ ...assetForm, status: e.target.value })}>
            {ASSET_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField label="Remarks" fullWidth multiline rows={2} value={assetForm.remarks} onChange={(e) => setAssetForm({ ...assetForm, remarks: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAssetOpen(false)}>Cancel</Button>
          <Button onClick={saveAsset} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={equipmentOpen} onClose={() => setEquipmentOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>{editingEquipmentId ? 'Edit Equipment' : 'Add Equipment'}</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField select label="Laboratory" fullWidth required value={equipmentForm.labId} onChange={(e) => setEquipmentForm({ ...equipmentForm, labId: e.target.value })}>
            {labs.map((l) => <MenuItem key={l.id} value={l.id}>{l.name} ({l.department})</MenuItem>)}
          </TextField>
          <TextField label="Name" fullWidth required value={equipmentForm.name} onChange={(e) => setEquipmentForm({ ...equipmentForm, name: e.target.value })} />
          <TextField label="Category" fullWidth value={equipmentForm.category} onChange={(e) => setEquipmentForm({ ...equipmentForm, category: e.target.value })} />
          <TextField label="Quantity" type="number" fullWidth value={equipmentForm.quantity} onChange={(e) => setEquipmentForm({ ...equipmentForm, quantity: e.target.value })} />
          <TextField select label="Status" fullWidth value={equipmentForm.status} onChange={(e) => setEquipmentForm({ ...equipmentForm, status: e.target.value })}>
            {EQUIPMENT_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField label="Remarks" fullWidth multiline rows={2} value={equipmentForm.remarks} onChange={(e) => setEquipmentForm({ ...equipmentForm, remarks: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEquipmentOpen(false)}>Cancel</Button>
          <Button onClick={saveEquipment} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default InfrastructureManagement;
