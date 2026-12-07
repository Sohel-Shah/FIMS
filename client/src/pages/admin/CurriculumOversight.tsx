// client/src/pages/admin/CurriculumOversight.tsx
import { useState, useEffect } from 'react';
import {
  Typography, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box, Tabs, Tab, Tooltip
} from '@mui/material';
import {
  Star as StarIcon,
  CheckCircle as CheckCircleIcon,
  AutoStories as CurriculumIcon,
  PlaylistAddCheck as ApprovalIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
// @ts-ignore
import AcademicPlanner from '../faculty/copo/studio/components/AcademicPlanner';
// @ts-ignore
import { ToastProvider } from '../faculty/copo/studio/context/ToastContext';
// @ts-ignore
import { AcademicYearProvider } from '../faculty/copo/studio/context/AcademicYearContext';
// @ts-ignore
import ErrorBoundary from '../faculty/copo/studio/components/ErrorBoundary';
import '../faculty/copo/studio/index.css';

interface Plan {
  id: string; department: string; academicYear: string; status: string;
  _count: { courseEntries: number };
}

const CurriculumOversight = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const headers = { Authorization: `Bearer ${token}` };

  const [topTab, setTopTab] = useState<'planner' | 'plans'>('planner');
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [activeCayYear, setActiveCayYear] = useState<string>('2026-27');

  const loadActiveYear = async () => {
    try {
      const res = await axios.get('/api/academic-years/active', { headers });
      if (res.data?.year) {
        setActiveCayYear(res.data.year);
      }
    } catch {
      setActiveCayYear('2026-27');
    }
  };

  const loadPlans = async () => {
    try {
      setLoadingPlans(true);
      const res = await axios.get('/api/curriculum/plans', { headers });
      setPlans(res.data);
    } catch {
      setPlans([]);
    } finally {
      setLoadingPlans(false);
    }
  };

  useEffect(() => {
    loadActiveYear();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (topTab === 'plans') {
      loadPlans();
    }
  }, [topTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const approve = async (id: string) => {
    if (!confirm('Approve this curriculum plan? It cannot be edited afterward.')) return;
    try {
      await axios.put(`/api/curriculum/plans/${id}/approve`, {}, { headers });
      loadPlans();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error approving plan.');
    }
  };

  return (
    <Box sx={{ width: '100%', minHeight: 'calc(100vh - 64px)', bgcolor: '#f8fafc', py: 3.5, px: { xs: 2, md: 3.5 } }}>
      <Box sx={{ maxWidth: 1440, mx: 'auto' }}>
        
        {/* Top Header Executive Summary Banner */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75, flexWrap: 'wrap' }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#1e3a8a', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Curriculum Oversight &amp; Academic Planner</span>
              </Typography>
              <Chip
                label="Academics Oversight"
                size="small"
                sx={{
                  bgcolor: '#ede9fe',
                  color: '#6d28d9',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  border: '1px solid #ddd6fe',
                  height: 24
                }}
              />
              <Tooltip title="Currently active institutional academic year across FIMS">
                <Chip
                  icon={<StarIcon sx={{ color: '#f59e0b !important', fontSize: 16 }} />}
                  label={`Active CAY: ${activeCayYear}`}
                  size="small"
                  sx={{
                    bgcolor: '#ecfdf5',
                    color: '#047857',
                    fontWeight: 700,
                    border: '1px solid #a7f3d0',
                    fontSize: '0.75rem',
                    height: 24
                  }}
                />
              </Tooltip>
            </Box>
            <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.875rem' }}>
              Centralized autonomous curriculum builder, AICTE/UGC credit compliance, version control &amp; institutional HOD plan oversight.
            </Typography>
          </Box>

          {/* Module Switcher Tabs - Platform Pill Design */}
          <Box sx={{ bgcolor: '#f1f5f9', p: 0.75, borderRadius: 3, border: '1px solid #e2e8f0' }}>
            <Tabs
              value={topTab}
              onChange={(_, val) => setTopTab(val)}
              textColor="primary"
              indicatorColor="primary"
              sx={{
                minHeight: 38,
                '& .MuiTab-root': {
                  minHeight: 36,
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  px: 2.2,
                  py: 0.5,
                  borderRadius: 2,
                  color: '#475569',
                  transition: 'all 0.15s ease-in-out',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  '&:hover': {
                    bgcolor: '#e2e8f0',
                    color: '#0f172a'
                  },
                  '&.Mui-selected': {
                    bgcolor: '#2563eb',
                    color: '#ffffff !important',
                    fontWeight: 700,
                    boxShadow: '0 1px 3px rgba(37, 99, 235, 0.3)'
                  }
                },
                '& .MuiTabs-indicator': { display: 'none' }
              }}
            >
              <Tab value="planner" icon={<CurriculumIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Master Curriculum & Academic Planner" />
              <Tab value="plans" icon={<ApprovalIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Institutional Curriculum Plans & Approvals" />
            </Tabs>
          </Box>
        </Box>

        {/* Tab 1: Master Curriculum & Academic Planner */}
        {topTab === 'planner' && (
          <Box sx={{ bgcolor: '#ffffff', borderRadius: 3, border: '1px solid #e2e8f0', p: { xs: 2, md: 3 }, boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
            <ErrorBoundary>
              <ToastProvider>
                <AcademicYearProvider token={token || undefined}>
                  <AcademicPlanner token={token || undefined} user={user} basePath="/admin/curriculum-oversight" />
                </AcademicYearProvider>
              </ToastProvider>
            </ErrorBoundary>
          </Box>
        )}

        {/* Tab 2: Department Curriculum Plans & Approvals */}
        {topTab === 'plans' && (
          <Box sx={{ bgcolor: '#ffffff', borderRadius: 3, border: '1px solid #e2e8f0', p: { xs: 2.5, md: 3.5 }, boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: '1.1rem', letterSpacing: '-0.01em' }}>
                Department Curriculum Submissions &amp; Formal Approvals
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.875rem', mt: 0.5 }}>
                Review and formally authorize semester curriculum packages submitted by individual department HODs across the institution.
              </Typography>
            </Box>

            {/* Approval Metric Ribbon */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
              <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2.5, border: '1px solid #e2e8f0', borderLeft: '4px solid #2563eb' }}>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Submissions</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a', mt: 0.5 }}>{plans.length}</Typography>
              </Box>
              <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2.5, border: '1px solid #e2e8f0', borderLeft: '4px solid #059669' }}>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Approved Packages</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#059669', mt: 0.5 }}>{plans.filter(p => p.status === 'Approved').length}</Typography>
              </Box>
              <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2.5, border: '1px solid #e2e8f0', borderLeft: '4px solid #d97706' }}>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Pending Review</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#d97706', mt: 0.5 }}>{plans.filter(p => p.status !== 'Approved').length}</Typography>
              </Box>
            </Box>

            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2.5, borderColor: '#e2e8f0', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.02)' }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.5, px: 2, borderBottom: '1px solid #e2e8f0' }}>Department</TableCell>
                    <TableCell sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.5, px: 2, borderBottom: '1px solid #e2e8f0' }}>Academic Year</TableCell>
                    <TableCell sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.5, px: 2, borderBottom: '1px solid #e2e8f0' }}>Courses Count</TableCell>
                    <TableCell sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.5, px: 2, borderBottom: '1px solid #e2e8f0' }}>Review Status</TableCell>
                    <TableCell align="right" sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', py: 1.5, px: 2, borderBottom: '1px solid #e2e8f0' }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {plans.map((p) => (
                    <TableRow key={p.id} hover sx={{ '&:hover': { bgcolor: '#f8fafc' } }}>
                      <TableCell sx={{ fontWeight: 600, color: '#1e293b', py: 1.5, px: 2, borderBottom: '1px solid #f1f5f9' }}>{p.department}</TableCell>
                      <TableCell sx={{ color: '#475569', py: 1.5, px: 2, borderBottom: '1px solid #f1f5f9' }}>{p.academicYear}</TableCell>
                      <TableCell sx={{ color: '#475569', py: 1.5, px: 2, borderBottom: '1px solid #f1f5f9' }}>{p._count?.courseEntries ?? 0} courses</TableCell>
                      <TableCell sx={{ py: 1.5, px: 2, borderBottom: '1px solid #f1f5f9' }}>
                        <Chip
                          size="small"
                          label={p.status}
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            borderRadius: '9999px',
                            bgcolor: p.status === 'Approved' ? '#ecfdf5' : '#f1f5f9',
                            color: p.status === 'Approved' ? '#047857' : '#475569',
                            border: `1px solid ${p.status === 'Approved' ? '#a7f3d0' : '#e2e8f0'}`
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ py: 1.5, px: 2, borderBottom: '1px solid #f1f5f9' }}>
                        {p.status !== 'Approved' ? (
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => approve(p.id)}
                            sx={{
                              bgcolor: '#2563eb',
                              '&:hover': { bgcolor: '#1d4ed8' },
                              textTransform: 'none',
                              fontWeight: 600,
                              borderRadius: 1.5,
                              px: 2,
                              py: 0.5,
                              fontSize: '0.8rem',
                              boxShadow: '0 1px 2px rgba(37,99,235,0.2)'
                            }}
                          >
                            Approve Plan
                          </Button>
                        ) : (
                          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: '#16a34a', fontWeight: 600, fontSize: '0.8rem' }}>
                            <CheckCircleIcon sx={{ fontSize: 16 }} />
                            <span>Approved</span>
                          </Box>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {plans.length === 0 && !loadingPlans && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5, color: '#64748b', fontSize: '0.875rem' }}>
                        No drafted curriculum plans currently awaiting approval. Use the Master Curriculum Planner tab to design and publish curricula.
                      </TableCell>
                    </TableRow>
                  )}
                  {loadingPlans && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5, color: '#64748b' }}>
                        Loading curriculum plans…
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

      </Box>
    </Box>
  );
};

export default CurriculumOversight;
