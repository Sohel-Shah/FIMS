// client/src/pages/faculty/fpms/FpmsSelfAppraisal.tsx
import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Paper, Tabs, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, MenuItem, Button, Chip, CircularProgress, Alert,
  Grid, Card, CardContent
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

const BANDS = [0, 25, 50, 75, 100];

interface KpiDef { id: string; category: string; name: string; description: string; scoringBands: { pct: number; label: string }[]; maxMarksByCadre: Record<string, number>; }
interface QualParamDef { id: string; name: string; maxMarks: number; }
interface CategoryDef { id: string; name: string; maxMarksByCadre: Record<string, number>; }

const TabPanel = ({ value, index, children }: { value: number; index: number; children: React.ReactNode }) =>
  value === index ? <Box sx={{ pt: 2 }}>{children}</Box> : null;

const FpmsSelfAppraisal = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [tab, setTab] = useState(0);
  const [categories, setCategories] = useState<CategoryDef[]>([]);
  const [kpis, setKpis] = useState<KpiDef[]>([]);
  const [qualParams, setQualParams] = useState<QualParamDef[]>([]);
  const [cycle, setCycle] = useState<any>(null);
  const [appraisal, setAppraisal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [grievanceReason, setGrievanceReason] = useState('');
  const [grievanceSubmitted, setGrievanceSubmitted] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [configRes, appraisalRes] = await Promise.all([
        axios.get('/api/fpms/config', { headers }),
        axios.get('/api/fpms/my-appraisal', { headers }).catch((err) => ({ data: null, __error: err }))
      ]);
      setCategories(configRes.data.categories);
      setKpis(configRes.data.kpis);
      setQualParams(configRes.data.qualitativeParams);
      if ((appraisalRes as any).__error) {
        setError((appraisalRes as any).__error.response?.data?.message || 'No appraisal found for you.');
      } else {
        setCycle(appraisalRes.data.cycle);
        setAppraisal(appraisalRes.data.appraisal);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error loading FPMS data.');
    } finally {
      setLoading(false);
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const isEditable = appraisal?.status === 'Draft';
  const cadre = appraisal?.cadre;

  const scoreFor = (kpiId: string) => appraisal?.kpiScores?.find((k: any) => k.kpiId === kpiId);
  const qualScoreFor = (parameterId: string) => appraisal?.qualitativeScores?.find((q: any) => q.parameterId === parameterId);

  const saveKpi = async (kpiId: string, selfClaimedPct: number, evidenceNote?: string) => {
    try {
      await axios.put(`/api/fpms/my-appraisal/${appraisal.id}/kpi/${kpiId}`, { selfClaimedPct, evidenceNote }, { headers });
      await load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving KPI score.');
    }
  };

  const saveQualitative = async (parameterId: string, selfScore: number, selfNarrative?: string) => {
    try {
      await axios.put(`/api/fpms/my-appraisal/${appraisal.id}/qualitative/${parameterId}`, { selfScore, selfNarrative }, { headers });
      await load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving qualitative score.');
    }
  };

  const handleSubmit = async () => {
    if (!confirm('Submit your self-appraisal? You will not be able to edit it after submission.')) return;
    try {
      await axios.post(`/api/fpms/my-appraisal/${appraisal.id}/submit`, {}, { headers });
      await load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting appraisal.');
    }
  };

  const handleGrievance = async () => {
    if (!grievanceReason.trim()) { alert('Please describe your grievance.'); return; }
    try {
      await axios.post('/api/fpms/grievances', { appraisalId: appraisal.id, reason: grievanceReason }, { headers });
      setGrievanceSubmitted(true);
      setGrievanceReason('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting grievance.');
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;
  if (error || !appraisal) return <Alert severity="info">{error || 'No FPMS appraisal cycle is currently open for you.'}</Alert>;

  const categoryKpis = (catId: string) => kpis.filter((k) => k.category === catId);
  const quantTotal = (appraisal.kpiScores || []).reduce((s: number, k: any) => s + (k.selfScore || 0), 0);
  const quantMax = categories.reduce((s, c) => s + (cadre ? c.maxMarksByCadre[cadre] || 0 : 0), 0);

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" color="primary" sx={{ mb: 1 }}>My Performance Appraisal</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Cycle: {cycle?.appraisalPeriod} &middot; Cadre: {cadre} &middot; Status: <Chip label={appraisal.status} size="small" color={appraisal.status === 'Communicated' ? 'success' : 'default'} />
      </Typography>

      {appraisal.status === 'Communicated' && (
        <Card sx={{ mb: 3, bgcolor: 'primary.50' }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 3 }}><Typography variant="caption">Quantitative</Typography><Typography variant="h6">{appraisal.finalQuantScore?.toFixed(1)}</Typography></Grid>
              <Grid size={{ xs: 6, sm: 3 }}><Typography variant="caption">Qualitative</Typography><Typography variant="h6">{appraisal.finalQualScore?.toFixed(1)}</Typography></Grid>
              <Grid size={{ xs: 6, sm: 3 }}><Typography variant="caption">Final Score</Typography><Typography variant="h6">{appraisal.finalScore?.toFixed(1)}</Typography></Grid>
              <Grid size={{ xs: 6, sm: 3 }}><Typography variant="caption">Grade / Standing</Typography><Typography variant="h6">{appraisal.finalGrade} &middot; {appraisal.performanceStanding}</Typography></Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      <Paper sx={{ mb: 2 }}>
        <Tabs value={tab} onChange={(_e, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          {categories.map((c, i) => <Tab key={c.id} label={`${c.id}. ${c.name}`} value={i} />)}
          <Tab label="Qualitative" value={categories.length} />
          <Tab label="Summary" value={categories.length + 1} />
          {appraisal.status === 'Communicated' && <Tab label="Grievance" value={categories.length + 2} />}
        </Tabs>
      </Paper>

      {categories.map((cat, i) => (
        <TabPanel key={cat.id} value={tab} index={i}>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow>
                  <TableCell><strong>KPI</strong></TableCell>
                  <TableCell><strong>Description</strong></TableCell>
                  <TableCell><strong>Self-Claimed %</strong></TableCell>
                  <TableCell><strong>Self Score</strong></TableCell>
                  <TableCell><strong>RptO Score</strong></TableCell>
                  <TableCell><strong>Evidence / Note</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categoryKpis(cat.id).map((kpi) => {
                  const score = scoreFor(kpi.id);
                  return (
                    <TableRow key={kpi.id} hover>
                      <TableCell>{kpi.id}<br /><Typography variant="caption" color="text.secondary">{kpi.name}</Typography></TableCell>
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography variant="caption">{kpi.description}</Typography>
                      </TableCell>
                      <TableCell sx={{ minWidth: 160 }}>
                        <TextField
                          select size="small" fullWidth disabled={!isEditable}
                          value={score?.selfClaimedPct ?? ''}
                          onChange={(e) => saveKpi(kpi.id, Number(e.target.value), score?.evidenceNote)}
                        >
                          {BANDS.map((b) => {
                            const band = kpi.scoringBands.find((sb) => sb.pct === b) || kpi.scoringBands[0];
                            return <MenuItem key={b} value={b}>{b}% - {band?.label}</MenuItem>;
                          })}
                        </TextField>
                      </TableCell>
                      <TableCell>{score?.selfScore != null ? score.selfScore.toFixed(2) : '-'} / {cadre ? kpi.maxMarksByCadre[cadre] : '-'}</TableCell>
                      <TableCell>{score?.rptoScore != null ? score.rptoScore.toFixed(2) : '-'}</TableCell>
                      <TableCell sx={{ minWidth: 200 }}>
                        <TextField
                          size="small" fullWidth disabled={!isEditable} placeholder="Evidence / remarks"
                          defaultValue={score?.evidenceNote || ''}
                          onBlur={(e) => saveKpi(kpi.id, score?.selfClaimedPct ?? 0, e.target.value)}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      ))}

      <TabPanel value={tab} index={categories.length}>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Parameter</strong></TableCell>
                <TableCell><strong>Self Score (max)</strong></TableCell>
                <TableCell><strong>Narrative</strong></TableCell>
                <TableCell><strong>RptO Score</strong></TableCell>
                <TableCell><strong>RevO Score</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {qualParams.map((p) => {
                const q = qualScoreFor(p.id);
                return (
                  <TableRow key={p.id} hover>
                    <TableCell>{p.name}</TableCell>
                    <TableCell sx={{ minWidth: 140 }}>
                      <TextField
                        type="number" size="small" fullWidth disabled={!isEditable}
                        inputProps={{ min: 0, max: p.maxMarks, step: 0.5 }}
                        defaultValue={q?.selfScore ?? ''}
                        onBlur={(e) => saveQualitative(p.id, Number(e.target.value), q?.selfNarrative)}
                        helperText={`/ ${p.maxMarks}`}
                      />
                    </TableCell>
                    <TableCell sx={{ minWidth: 220 }}>
                      <TextField
                        size="small" fullWidth multiline minRows={1} disabled={!isEditable} placeholder="Comments"
                        defaultValue={q?.selfNarrative || ''}
                        onBlur={(e) => saveQualitative(p.id, q?.selfScore ?? 0, e.target.value)}
                      />
                    </TableCell>
                    <TableCell>{q?.rptoScore ?? '-'}</TableCell>
                    <TableCell>{q?.revoScore ?? '-'}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tab} index={categories.length + 1}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6">Quantitative Total (self-claimed)</Typography>
            <Typography variant="h4" color="primary">{quantTotal.toFixed(1)} / {quantMax}</Typography>
            {isEditable && (
              <Button variant="contained" sx={{ mt: 2 }} onClick={handleSubmit}>
                Submit Self-Appraisal for Review
              </Button>
            )}
            {!isEditable && <Typography sx={{ mt: 2 }} color="text.secondary">This appraisal has been submitted and is no longer editable.</Typography>}
          </CardContent>
        </Card>
      </TabPanel>

      {appraisal.status === 'Communicated' && (
        <TabPanel value={tab} index={categories.length + 2}>
          {grievanceSubmitted ? (
            <Alert severity="success">Grievance submitted. It will be reviewed by the admin.</Alert>
          ) : (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>Raise a Grievance</Typography>
                <TextField
                  fullWidth multiline minRows={4} label="Reason for grievance"
                  value={grievanceReason} onChange={(e) => setGrievanceReason(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <Button variant="contained" onClick={handleGrievance}>Submit Grievance</Button>
              </CardContent>
            </Card>
          )}
        </TabPanel>
      )}
    </Box>
  );
};

export default FpmsSelfAppraisal;
