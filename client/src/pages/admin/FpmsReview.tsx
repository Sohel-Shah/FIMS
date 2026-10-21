// client/src/pages/admin/FpmsReview.tsx
// FPMS review console: RptO tab (HOD/admin, department-scoped review of
// self-appraised faculty) and RevO tab (ADMIN/SUPERADMIN, institute-wide
// finalization). Server-side gates (checkHodOrAdminAccess for RptO,
// authorize("ADMIN","SUPERADMIN") for RevO) are the real access control -
// this page just reflects what the caller is actually entitled to do.
import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Tabs, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, MenuItem, Button, Chip, Alert, Accordion,
  AccordionSummary, AccordionDetails, Grid, Card, CardContent
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DownloadIcon from '@mui/icons-material/Download';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getAcademicYears, formatAcademicYearRelative } from '../../utils/academicYear';

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];
const BANDS = [0, 25, 50, 75, 100];

const TabPanel = ({ value, index, children }: { value: number; index: number; children: React.ReactNode }) =>
  value === index ? <Box sx={{ pt: 2 }}>{children}</Box> : null;

const FpmsReview = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const headers = { Authorization: `Bearer ${token}` };
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

  const [tab, setTab] = useState(0);
  const [kpis, setKpis] = useState<any[]>([]);
  const [qualParams, setQualParams] = useState<any[]>([]);

  // RptO
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [queue, setQueue] = useState<any[]>([]);
  const [queueError, setQueueError] = useState('');

  // RevO
  const [revoQueue, setRevoQueue] = useState<any[]>([]);

  // Cycle creation (admin only)
  const [newPeriod, setNewPeriod] = useState('');

  const loadConfig = async () => {
    const res = await axios.get('/api/fpms/config', { headers });
    setKpis(res.data.kpis);
    setQualParams(res.data.qualitativeParams);
  };

  // Downloads the faculty's Annexure 2 workbook in the official Excel template.
  const exportExcel = async (a: any) => {
    try {
      const res = await axios.get(`/api/fpms/appraisals/${a.id}/export`, { headers, responseType: 'blob' });
      const name = (res.headers['content-disposition'] || '').match(/filename="([^"]+)"/)?.[1] || `Faculty_Appraisal_${a.faculty.lastName}.xlsx`;
      const url = URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Error generating the Excel report.');
    }
  };

  const loadQueue = async () => {
    try {
      const res = await axios.get('/api/fpms/review-queue', { headers, params: { department } });
      setQueue(res.data);
      setQueueError('');
    } catch (err: any) {
      setQueue([]);
      setQueueError(err.response?.data?.message || 'Error loading review queue.');
    }
  };

  const loadRevoQueue = async () => {
    if (!isAdmin) return;
    try {
      const res = await axios.get('/api/fpms/revo-queue', { headers });
      setRevoQueue(res.data);
    } catch {
      setRevoQueue([]);
    }
  };

  useEffect(() => { loadConfig(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { loadQueue(); }, [department]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (tab === 1) loadRevoQueue(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const awardKpi = async (appraisalId: string, kpiId: string, pct: number) => {
    try {
      await axios.put(`/api/fpms/review-queue/${appraisalId}/kpi/${kpiId}`, { rptoAwardedPct: pct }, { headers });
      await loadQueue();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving award.');
    }
  };

  const submitRpto = async (appraisalId: string) => {
    if (!confirm('Submit your RptO review for this faculty member?')) return;
    try {
      await axios.post(`/api/fpms/review-queue/${appraisalId}/submit`, {}, { headers });
      await loadQueue();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting review.');
    }
  };

  const awardQualitative = async (appraisalId: string, parameterId: string, score: number, stage: 'rpto' | 'revo') => {
    try {
      if (stage === 'rpto') {
        await axios.put(`/api/fpms/review-queue/${appraisalId}/qualitative/${parameterId}`, { rptoScore: score }, { headers });
        await loadQueue();
      } else {
        await axios.put(`/api/fpms/revo-queue/${appraisalId}/qualitative/${parameterId}`, { revoScore: score }, { headers });
        await loadRevoQueue();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving qualitative score.');
    }
  };

  const finalize = async (appraisalId: string) => {
    if (!confirm('Finalize this appraisal? This computes the final grade.')) return;
    try {
      await axios.post(`/api/fpms/revo-queue/${appraisalId}/finalize`, {}, { headers });
      await loadRevoQueue();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error finalizing appraisal.');
    }
  };

  const communicate = async (appraisalId: string) => {
    try {
      await axios.post(`/api/fpms/revo-queue/${appraisalId}/communicate`, {}, { headers });
      await loadRevoQueue();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error communicating result.');
    }
  };

  const createCycle = async () => {
    if (!newPeriod.trim()) { alert('Enter an appraisal period, e.g. 2025-2026.'); return; }
    try {
      const res = await axios.post('/api/fpms/cycles', { appraisalPeriod: newPeriod }, { headers });
      alert(`Cycle created. ${res.data.appraisalsCreated} appraisals initialized.`);
      setNewPeriod('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error creating cycle.');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" color="primary" sx={{ mb: 2 }}>FPMS Review</Typography>

      {isAdmin && (
        <Card variant="outlined" sx={{ mb: 3 }}>
          <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              select
              size="small"
              label="New Appraisal Period"
              value={newPeriod}
              onChange={(e) => setNewPeriod(e.target.value)}
              sx={{ minWidth: 240 }}
            >
              {getAcademicYears().map((y) => (
                <MenuItem key={y} value={y}>{formatAcademicYearRelative(y)}</MenuItem>
              ))}
            </TextField>
            <Button variant="contained" onClick={createCycle}>Open New Cycle</Button>
          </CardContent>
        </Card>
      )}

      <Paper sx={{ mb: 2 }}>
        <Tabs value={tab} onChange={(_e, v) => setTab(v)}>
          <Tab label="RptO Review (by Department)" value={0} />
          {isAdmin && <Tab label="RevO Finalization (Institute-wide)" value={1} />}
        </Tabs>
      </Paper>

      <TabPanel value={tab} index={0}>
        <TextField select label="Department" size="small" sx={{ minWidth: 260, mb: 2 }} value={department} onChange={(e) => setDepartment(e.target.value)}>
          {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
        </TextField>

        {queueError && <Alert severity="warning" sx={{ mb: 2 }}>{queueError}</Alert>}

        {queue.map((a) => (
          <Accordion key={a.id}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ flexGrow: 1 }}>
                {a.faculty.firstName} {a.faculty.lastName} ({a.faculty.empId}) &middot; {a.faculty.designation} &middot; Cadre: {a.cadre}
              </Typography>
              <Chip label={a.status} size="small" />
            </AccordionSummary>
            <AccordionDetails>
              <Button size="small" variant="outlined" color="success" startIcon={<DownloadIcon />} sx={{ mb: 1 }} onClick={() => exportExcel(a)}>
                Export Self-Appraisal (Excel)
              </Button>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>KPI</TableCell>
                      <TableCell>Self-Claimed %</TableCell>
                      <TableCell>Awarded %</TableCell>
                      <TableCell>Awarded Score</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {a.kpiScores.map((k: any) => {
                      const kpiDef = kpis.find((x) => x.id === k.kpiId);
                      return (
                        <TableRow key={k.id}>
                          <TableCell>{k.kpiId} - {kpiDef?.name}</TableCell>
                          <TableCell>{k.selfClaimedPct}%</TableCell>
                          <TableCell sx={{ minWidth: 140 }}>
                            <TextField
                              select size="small" value={k.rptoAwardedPct ?? k.selfClaimedPct ?? 0}
                              onChange={(e) => awardKpi(a.id, k.kpiId, Number(e.target.value))}
                            >
                              {[...BANDS.filter((b) => b <= (k.selfClaimedPct ?? 100)), ...(k.selfClaimedPct != null && !BANDS.includes(k.selfClaimedPct) ? [k.selfClaimedPct] : [])]
                                .sort((x, y) => x - y)
                                .map((b) => <MenuItem key={b} value={b}>{b}%</MenuItem>)}
                            </TextField>
                          </TableCell>
                          <TableCell>{k.rptoScore != null ? k.rptoScore.toFixed(2) : '-'}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Qualitative</Typography>
              <Grid container spacing={2}>
                {qualParams.map((p) => {
                  const q = a.qualitativeScores.find((x: any) => x.parameterId === p.id);
                  return (
                    <Grid size={{ xs: 6, sm: 3 }} key={p.id}>
                      <TextField
                        label={p.name} type="number" size="small" fullWidth
                        inputProps={{ min: 0, max: p.maxMarks }}
                        defaultValue={q?.rptoScore ?? ''}
                        onBlur={(e) => awardQualitative(a.id, p.id, Number(e.target.value), 'rpto')}
                        helperText={`/ ${p.maxMarks}`}
                      />
                    </Grid>
                  );
                })}
              </Grid>

              <Button variant="contained" sx={{ mt: 2 }} onClick={() => submitRpto(a.id)}>Submit RptO Review</Button>
            </AccordionDetails>
          </Accordion>
        ))}
        {queue.length === 0 && !queueError && <Typography color="text.secondary" sx={{ mt: 2 }}>No self-appraised submissions pending review in this department.</Typography>}
      </TabPanel>

      {isAdmin && (
        <TabPanel value={tab} index={1}>
          {revoQueue.map((a) => (
            <Accordion key={a.id}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ flexGrow: 1 }}>
                  {a.faculty.firstName} {a.faculty.lastName} ({a.faculty.department}) &middot; Cadre: {a.cadre} &middot; Quant: {a.finalQuantScore?.toFixed(1)}
                </Typography>
                <Chip label={a.status} size="small" />
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  {qualParams.map((p) => {
                    const q = a.qualitativeScores.find((x: any) => x.parameterId === p.id);
                    return (
                      <Grid size={{ xs: 6, sm: 3 }} key={p.id}>
                        <TextField
                          label={p.name} type="number" size="small" fullWidth
                          inputProps={{ min: 0, max: p.maxMarks }}
                          defaultValue={q?.revoScore ?? ''}
                          onBlur={(e) => awardQualitative(a.id, p.id, Number(e.target.value), 'revo')}
                          helperText={`RptO: ${q?.rptoScore ?? '-'} / ${p.maxMarks}`}
                        />
                      </Grid>
                    );
                  })}
                </Grid>
                <Button variant="contained" onClick={() => finalize(a.id)}>Finalize</Button>
                {a.status === 'RevOFinalized' && (
                  <Button variant="outlined" sx={{ ml: 2 }} onClick={() => communicate(a.id)}>Communicate to Faculty</Button>
                )}
                {a.finalScore != null && (
                  <Typography sx={{ mt: 2 }}>Final Score: {a.finalScore.toFixed(1)} &middot; Grade: {a.finalGrade} &middot; {a.performanceStanding}</Typography>
                )}
              </AccordionDetails>
            </Accordion>
          ))}
          {revoQueue.length === 0 && <Typography color="text.secondary" sx={{ mt: 2 }}>No appraisals awaiting RevO finalization.</Typography>}
        </TabPanel>
      )}
    </Box>
  );
};

export default FpmsReview;
