// client/src/pages/faculty/PortfolioDirectory.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Tabs, Tab, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Alert, Button
} from '@mui/material';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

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

interface Assignment {
  id: string;
  role: 'INCHARGE' | 'SUPPORT';
  nameText: string | null;
  faculty: AssignedFaculty | null;
}

interface Portfolio {
  id: string;
  category: 'ACADEMIC' | 'ADMINISTRATIVE' | 'STUDENT_DEVELOPMENT' | 'DEPARTMENT_COORDINATOR';
  name: string;
  responsibilities: string | null;
  assignments: Assignment[];
}

interface ClassAdvisor {
  id: string;
  className: string;
  division: string | null;
  mobileNo: string | null;
  email: string | null;
  faculty: AssignedFaculty;
}

const CATEGORY_TABS: { key: Portfolio['category']; label: string }[] = [
  { key: 'ACADEMIC', label: 'Academic Portfolios' },
  { key: 'ADMINISTRATIVE', label: 'Administrative Portfolios' },
  { key: 'STUDENT_DEVELOPMENT', label: 'Student Development & Support' },
  { key: 'DEPARTMENT_COORDINATOR', label: 'Department Coordinators' },
];

const displayName = (a: Assignment) =>
  a.faculty ? `${a.faculty.firstName} ${a.faculty.lastName}` : a.nameText || '—';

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

const isPortfolioAssignedToUser = (
  p: Portfolio,
  currentUser: { id?: string; email?: string } | null
) => {
  if (!currentUser) return false;
  return p.assignments.some((a) => isUserAssigned(a.faculty, a.nameText, currentUser));
};

const isClassAdvisorAssignedToUser = (
  ca: ClassAdvisor,
  currentUser: { id?: string; email?: string } | null
) => {
  if (!currentUser) return false;
  return isUserAssigned(ca.faculty, null, currentUser);
};

const PortfolioDirectory = () => {
  const [activeTab, setActiveTab] = useState<'mine' | 'all'>('mine');
  const [categoryTab, setCategoryTab] = useState(0);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [classAdvisors, setClassAdvisors] = useState<ClassAdvisor[]>([]);
  const [loading, setLoading] = useState(true);
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const headers = { Authorization: `Bearer ${token}` };
        const [portfoliosRes, classAdvisorsRes] = await Promise.all([
          axios.get('/api/faculty-roles/portfolios', { headers }),
          axios.get('/api/faculty-roles/class-advisors', { headers }),
        ]);
        setPortfolios(portfoliosRes.data);
        setClassAdvisors(classAdvisorsRes.data);
      } catch (err) {
        console.error('Failed to load portfolios or advisors', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const displayedPortfolios = activeTab === 'mine'
    ? portfolios.filter((p) => isPortfolioAssignedToUser(p, user))
    : portfolios;

  const displayedClassAdvisors = activeTab === 'mine'
    ? classAdvisors.filter((ca) => isClassAdvisorAssignedToUser(ca, user))
    : classAdvisors;

  const activeCategory = CATEGORY_TABS[categoryTab]?.key;
  const rows = displayedPortfolios.filter((p) => p.category === activeCategory);
  const totalMyRoles = displayedPortfolios.length + displayedClassAdvisors.length;

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          Portfolios & Roles
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Departmental and institutional portfolio assignments and responsibilities.
        </Typography>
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
          <Tab value="mine" label="My Portfolios & Roles" />
          <Tab value="all" label="Department Portfolios & Roles" />
        </Tabs>
      </Box>

      {/* Global Empty State for "My View" when user holds no assignments at all */}
      {activeTab === 'mine' && !loading && totalMyRoles === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: 'center',
            bgcolor: '#f8fafc',
            borderRadius: 3,
            border: '1px dashed #cbd5e1',
          }}
        >
          <AssignmentIndIcon sx={{ fontSize: 56, color: '#94a3b8', mb: 2 }} />
          <Typography variant="h6" fontWeight="bold" sx={{ color: '#1e293b', mb: 1 }}>
            You currently have no assigned portfolios or roles.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 480, mx: 'auto' }}>
            Browse the Department Portfolios & Roles tab to view all departmental committees, coordinators, and advisors.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => setActiveTab('all')}
            sx={{ textTransform: 'none', fontWeight: 600, px: 3, py: 1, borderRadius: 2 }}
          >
            View All Department Portfolios
          </Button>
        </Paper>
      ) : (
        <>
          {/* Secondary Sub-Category Tabs */}
          <Paper variant="outlined" sx={{ mb: 3 }}>
            <Tabs
              value={categoryTab}
              onChange={(_e, v) => setCategoryTab(v)}
              variant="scrollable"
              scrollButtons="auto"
            >
              {CATEGORY_TABS.map((t) => (
                <Tab key={t.key} label={t.label} />
              ))}
              <Tab label="Class / Batch Advisors" />
            </Tabs>
          </Paper>

          {categoryTab < CATEGORY_TABS.length ? (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ bgcolor: 'grey.100' }}>
                  <TableRow>
                    <TableCell><strong>Portfolio</strong></TableCell>
                    <TableCell><strong>Incharge</strong></TableCell>
                    <TableCell><strong>Supporting Faculty / Staff</strong></TableCell>
                    <TableCell><strong>Responsibilities</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((p) => {
                    const incharge = p.assignments.filter((a) => a.role === 'INCHARGE');
                    const support = p.assignments.filter((a) => a.role === 'SUPPORT');
                    return (
                      <TableRow key={p.id} hover>
                        <TableCell>{p.name}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                            {incharge.length === 0 && '—'}
                            {incharge.map((a) => (
                              <Chip key={a.id} size="small" color="primary" label={displayName(a)} />
                            ))}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                            {support.length === 0 && '—'}
                            {support.map((a) => (
                              <Chip key={a.id} size="small" variant="outlined" label={displayName(a)} />
                            ))}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 320 }}>{p.responsibilities || '—'}</TableCell>
                      </TableRow>
                    );
                  })}
                  {!loading && rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: activeTab === 'mine' ? 1.5 : 0 }}>
                          {activeTab === 'mine'
                            ? 'You have no assigned portfolios in this category.'
                            : 'No portfolios in this category.'}
                        </Typography>
                        {activeTab === 'mine' && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="primary"
                            onClick={() => setActiveTab('all')}
                            sx={{ textTransform: 'none' }}
                          >
                            View All Department Portfolios
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                Class/Batch Advisors mentor students of their assigned class and division on academic
                performance, attendance, and general well-being, and serve as the first point of
                contact between students and the department.
              </Alert>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead sx={{ bgcolor: 'grey.100' }}>
                    <TableRow>
                      <TableCell><strong>Class</strong></TableCell>
                      <TableCell><strong>Division</strong></TableCell>
                      <TableCell><strong>Faculty Advisor</strong></TableCell>
                      <TableCell><strong>Mobile</strong></TableCell>
                      <TableCell><strong>Email</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {displayedClassAdvisors.map((ca) => (
                      <TableRow key={ca.id} hover>
                        <TableCell>{ca.className}</TableCell>
                        <TableCell>{ca.division || '—'}</TableCell>
                        <TableCell>{ca.faculty.firstName} {ca.faculty.lastName}</TableCell>
                        <TableCell>{ca.mobileNo || '—'}</TableCell>
                        <TableCell>{ca.email || '—'}</TableCell>
                      </TableRow>
                    ))}
                    {!loading && displayedClassAdvisors.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: activeTab === 'mine' ? 1.5 : 0 }}>
                            {activeTab === 'mine'
                              ? 'You are not currently assigned as a Class or Batch Advisor.'
                              : 'No class advisor assignments found.'}
                          </Typography>
                          {activeTab === 'mine' && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="primary"
                              onClick={() => setActiveTab('all')}
                              sx={{ textTransform: 'none' }}
                            >
                              View All Department Portfolios
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </>
      )}
    </Container>
  );
};

export default PortfolioDirectory;
