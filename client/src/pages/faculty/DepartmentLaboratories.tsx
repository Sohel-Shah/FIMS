// client/src/pages/faculty/DepartmentLaboratories.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, Chip, Avatar, AvatarGroup,
  Tooltip, TextField, MenuItem, Tabs, Tab, Button, Paper
} from '@mui/material';
import Grid from '@mui/material/Grid';
import ScienceIcon from '@mui/icons-material/Science';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

const DEPARTMENTS = [
  "Mechanical Engineering", "Computer Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];

interface AssignedFaculty {
  id: string;
  userId?: string;
  firstName: string;
  lastName: string;
  designation?: string;
  user?: {
    id: string;
    email: string;
  };
}

interface LabAssignment {
  id: string;
  role: 'INCHARGE' | 'SUPPORT';
  nameText: string | null;
  faculty: AssignedFaculty | null;
}

interface Laboratory {
  id: string;
  name: string;
  department: string;
  assignments: LabAssignment[];
}

const displayName = (a: LabAssignment) =>
  a.faculty ? `${a.faculty.firstName} ${a.faculty.lastName}` : a.nameText || 'Unassigned';

const isUserAssigned = (
  faculty: AssignedFaculty | null | undefined,
  _nameText: string | null | undefined,
  currentUser: { id?: string; email?: string } | null
) => {
  if (!currentUser) return false;
  if (faculty) {
    if (faculty.id && (faculty.id === currentUser.id || faculty.id === (currentUser as any).facultyId)) return true;
    if (faculty.userId && faculty.userId === currentUser.id) return true;
    if (faculty.user?.id && faculty.user.id === currentUser.id) return true;
    if (
      faculty.user?.email &&
      currentUser.email &&
      faculty.user.email.toLowerCase() === currentUser.email.toLowerCase()
    ) return true;
  }
  return false;
};

const isLabAssignedToUser = (
  lab: Laboratory,
  currentUser: { id?: string; email?: string } | null
) => {
  if (!currentUser) return false;
  return lab.assignments.some((a) => isUserAssigned(a.faculty, a.nameText, currentUser));
};

const DepartmentLaboratories = () => {
  const [activeTab, setActiveTab] = useState<'mine' | 'all'>('mine');
  const [labs, setLabs] = useState<Laboratory[]>([]);
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(true);
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    const fetchLabs = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/faculty-roles/laboratories', {
          headers: { Authorization: `Bearer ${token}` },
          params: department ? { department } : {},
        });
        setLabs(res.data);
      } catch (err) {
        console.error('Failed to load laboratories', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLabs();
  }, [token, department]);

  const canSwitchDepartment = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

  const displayedLabs = activeTab === 'mine'
    ? labs.filter((lab) => isLabAssignedToUser(lab, user))
    : labs;

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
            Department Laboratories
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Labs in your department, with the lab incharge and supporting staff.
          </Typography>
        </Box>

        {canSwitchDepartment && (
          <TextField
            select
            size="small"
            label="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            sx={{ width: 240, bgcolor: 'white' }}
          >
            <MenuItem value="">My Department</MenuItem>
            {DEPARTMENTS.map((d) => (
              <MenuItem key={d} value={d}>{d}</MenuItem>
            ))}
          </TextField>
        )}
      </Box>

      {/* Primary Tab Navigation */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_e, val) => setActiveTab(val)}
          textColor="primary"
          indicatorColor="primary"
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '1rem',
              py: 1.5,
              px: 3,
            },
          }}
        >
          <Tab value="mine" label="My Laboratories" />
          <Tab value="all" label="Department Laboratories" />
        </Tabs>
      </Box>

      <Grid container spacing={3}>
        {displayedLabs.map((lab) => {
          const incharge = lab.assignments.filter((a) => a.role === 'INCHARGE');
          const support = lab.assignments.filter((a) => a.role === 'SUPPORT');
          return (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={lab.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <ScienceIcon color="primary" />
                    <Typography variant="h6" fontWeight="bold">{lab.name}</Typography>
                  </Box>

                  <Typography variant="caption" color="text.secondary">INCHARGE</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 0.5, mb: 2 }}>
                    {incharge.length === 0 && <Chip size="small" label="Not assigned" variant="outlined" />}
                    {incharge.map((a) => (
                      <Chip key={a.id} label={displayName(a)} color="primary" size="small" />
                    ))}
                  </Box>

                  <Typography variant="caption" color="text.secondary">SUPPORTING STAFF</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    {support.length === 0 && (
                      <Typography variant="body2" color="text.secondary">None listed</Typography>
                    )}
                    {support.length > 0 && (
                      <AvatarGroup max={6} sx={{ '& .MuiAvatar-root': { width: 30, height: 30, fontSize: 13 } }}>
                        {support.map((a) => (
                          <Tooltip key={a.id} title={displayName(a)}>
                            <Avatar>{displayName(a)[0]}</Avatar>
                          </Tooltip>
                        ))}
                      </AvatarGroup>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}

        {!loading && displayedLabs.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Paper
              elevation={0}
              sx={{
                p: 6,
                textAlign: 'center',
                bgcolor: '#f8fafc',
                borderRadius: 3,
                border: '1px dashed #cbd5e1',
                mt: 1,
              }}
            >
              <ScienceIcon sx={{ fontSize: 56, color: '#94a3b8', mb: 2 }} />
              <Typography variant="h6" fontWeight="bold" sx={{ color: '#1e293b', mb: 1 }}>
                {activeTab === 'mine'
                  ? 'You are not currently assigned to any laboratory as Incharge or Supporting Staff.'
                  : 'No laboratories found.'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 480, mx: 'auto' }}>
                {activeTab === 'mine'
                  ? 'Switch to the Department Laboratories view to explore all departmental labs and staff.'
                  : 'There are currently no laboratories listed for this department.'}
              </Typography>
              {activeTab === 'mine' && (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => setActiveTab('all')}
                  sx={{ textTransform: 'none', fontWeight: 600, px: 3, py: 1, borderRadius: 2 }}
                >
                  View All Department Laboratories
                </Button>
              )}
            </Paper>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default DepartmentLaboratories;
