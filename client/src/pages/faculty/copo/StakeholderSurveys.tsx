// client/src/pages/faculty/copo/StakeholderSurveys.tsx
// Department + academic-year scoped alumni/employer/graduate exit surveys —
// the indirect PO attainment data source. Not nested under a single course
// since real stakeholder surveys cover a whole program/department, not one
// course offering.
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField, MenuItem, Tabs, Tab, Button, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Alert, Divider
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';
import { getCurrentAcademicYear } from '../../../utils/academicYear';

const DEPARTMENTS = [
  "Computer Engineering", "Mechanical Engineering", "Civil Engineering",
  "Electrical Engineering", "E&TC Engineering", "Instrumentation & Control"
];
const SURVEY_TYPES = ['Alumni', 'Employer', 'Graduate'] as const;

const getViewableAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -2; i < 8; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};
const getDefaultAcademicYear = getCurrentAcademicYear;

interface ProgramOutcome { id: string; poId: string; description: string; type: string; }
interface SurveyResponse { id: string; surveyType: string; respondentName: string | null; ratings: Record<string, number>; submittedAt: string; }
interface SurveyConfig { scale: number; alumniWeight: number; employerWeight: number; graduateWeight: number; }

const levelFromPct = (pct: number) => (pct >= 70 ? 3 : pct >= 55 ? 2 : pct >= 40 ? 1 : 0);
const LEVEL_LABELS = ['Not Attained', 'Low', 'Medium', 'High'];

const StakeholderSurveys = () => {
  const [department, setDepartment] = useState('Mechanical Engineering');
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [pos, setPos] = useState<ProgramOutcome[]>([]);
  const [config, setConfig] = useState<SurveyConfig>({ scale: 5, alumniWeight: 34, employerWeight: 33, graduateWeight: 33 });
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [tab, setTab] = useState(0);
  const [respondentName, setRespondentName] = useState('');
  const [ratings, setRatings] = useState<Record<string, string>>({});
  const [configSaved, setConfigSaved] = useState(false);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    const [posRes, configRes, respRes] = await Promise.all([
      axios.get('/api/copo/pos', { headers, params: { department } }),
      axios.get('/api/copo/surveys/config', { headers, params: { department, academicYear } }),
      axios.get('/api/copo/surveys/responses', { headers, params: { department, academicYear } })
    ]);
    setPos(posRes.data);
    setConfig(configRes.data);
    setResponses(respRes.data);
  };

  useEffect(() => { load(); setRatings({}); setRespondentName(''); }, [department, academicYear]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveConfig = async () => {
    const total = Number(config.alumniWeight) + Number(config.employerWeight) + Number(config.graduateWeight);
    if (total !== 100) { alert('Alumni + Employer + Graduate weights must sum to 100.'); return; }
    try {
      await axios.put('/api/copo/surveys/config', { department, academicYear, ...config }, { headers });
      setConfigSaved(true);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving config.');
    }
  };

  const submitResponse = async () => {
    const ratingNums: Record<string, number> = {};
    for (const po of pos) {
      const v = ratings[po.poId];
      if (v) ratingNums[po.poId] = parseInt(v);
    }
    if (Object.keys(ratingNums).length === 0) { alert('Rate at least one PO.'); return; }
    try {
      await axios.post('/api/copo/surveys/responses', {
        department, academicYear, surveyType: SURVEY_TYPES[tab], respondentName, ratings: ratingNums
      }, { headers });
      setRatings({});
      setRespondentName('');
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting response.');
    }
  };

  const deleteResponse = async (id: string) => {
    if (!confirm('Delete this response?')) return;
    await axios.delete(`/api/copo/surveys/responses/${id}`, { headers });
    load();
  };

  const currentTypeResponses = responses.filter((r) => r.surveyType === SURVEY_TYPES[tab]);

  // Live preview of survey-derived attainment per PO, blended across the three types.
  const summary = pos.map((po) => {
    const perType = SURVEY_TYPES.map((type) => {
      const rows = responses.filter((r) => r.surveyType === type).map((r) => r.ratings[po.poId]).filter((v) => typeof v === 'number');
      if (rows.length === 0) return null;
      const avg = rows.reduce((s, v) => s + v, 0) / rows.length;
      return (avg / config.scale) * 100;
    });
    const weights = [config.alumniWeight, config.employerWeight, config.graduateWeight];
    let weightedSum = 0, weightTotal = 0;
    perType.forEach((pct, i) => { if (pct !== null) { weightedSum += pct * weights[i]; weightTotal += weights[i]; } });
    const attainment = weightTotal > 0 ? Math.round((weightedSum / weightTotal) * 100) / 100 : null;
    return { po, attainment };
  });

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>Stakeholder PO Surveys</Typography>
          <Typography variant="body2" color="text.secondary">
            Alumni / Employer / Graduate exit surveys — the indirect PO attainment data source, scoped per department per academic year.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField select size="small" label="Department" sx={{ width: 220, bgcolor: 'white' }} value={department} onChange={(e) => setDepartment(e.target.value)}>
            {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
          <TextField select size="small" label="Academic Year" sx={{ width: 160, bgcolor: 'white' }} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
            {getViewableAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
          </TextField>
        </Box>
      </Box>

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>Survey Settings</Typography>
        {configSaved && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setConfigSaved(false)}>Settings saved.</Alert>}
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 6, sm: 2 }}>
            <TextField select size="small" fullWidth label="Likert Scale" value={config.scale} onChange={(e) => setConfig({ ...config, scale: Number(e.target.value) })}>
              <MenuItem value={3}>1-3</MenuItem>
              <MenuItem value={5}>1-5</MenuItem>
              <MenuItem value={10}>1-10</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 6, sm: 2 }}>
            <TextField size="small" fullWidth type="number" label="Alumni Weight %" value={config.alumniWeight} onChange={(e) => setConfig({ ...config, alumniWeight: Number(e.target.value) })} />
          </Grid>
          <Grid size={{ xs: 6, sm: 2 }}>
            <TextField size="small" fullWidth type="number" label="Employer Weight %" value={config.employerWeight} onChange={(e) => setConfig({ ...config, employerWeight: Number(e.target.value) })} />
          </Grid>
          <Grid size={{ xs: 6, sm: 2 }}>
            <TextField size="small" fullWidth type="number" label="Graduate Weight %" value={config.graduateWeight} onChange={(e) => setConfig({ ...config, graduateWeight: Number(e.target.value) })} />
          </Grid>
          <Grid size={{ xs: 12, sm: 2 }}>
            <Button variant="contained" onClick={saveConfig}>Save Settings</Button>
          </Grid>
        </Grid>
      </Paper>

      <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        {SURVEY_TYPES.map((t) => <Tab key={t} label={t} />)}
      </Tabs>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>Add {SURVEY_TYPES[tab]} Response</Typography>
          <TextField size="small" fullWidth label="Respondent Name (optional)" value={respondentName} onChange={(e) => setRespondentName(e.target.value)} sx={{ mb: 2 }} />
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 320, overflow: 'auto' }}>
            <Table size="small">
              <TableBody>
                {pos.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell>{po.poId}</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{po.description.slice(0, 60)}...</TableCell>
                    <TableCell sx={{ width: 90 }}>
                      <TextField
                        size="small" type="number" fullWidth
                        inputProps={{ min: 1, max: config.scale }}
                        value={ratings[po.poId] || ''}
                        onChange={(e) => setRatings({ ...ratings, [po.poId]: e.target.value })}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Button variant="contained" sx={{ mt: 2 }} onClick={submitResponse}>Submit Response</Button>

          <Divider sx={{ my: 3 }} />
          <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>{SURVEY_TYPES[tab]} Responses ({currentTypeResponses.length})</Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow><TableCell>Respondent</TableCell><TableCell>Submitted</TableCell><TableCell>Action</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {currentTypeResponses.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.respondentName || 'Anonymous'}</TableCell>
                    <TableCell>{new Date(r.submittedAt).toLocaleDateString()}</TableCell>
                    <TableCell><IconButton size="small" color="error" onClick={() => deleteResponse(r.id)}><DeleteIcon fontSize="small" /></IconButton></TableCell>
                  </TableRow>
                ))}
                {currentTypeResponses.length === 0 && <TableRow><TableCell colSpan={3} align="center">No responses yet.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>Survey-Derived PO Attainment (Indirect)</Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow><TableCell>PO</TableCell><TableCell>Attainment</TableCell><TableCell>Level</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {summary.map(({ po, attainment }) => (
                  <TableRow key={po.id}>
                    <TableCell>{po.poId}</TableCell>
                    <TableCell>{attainment !== null ? `${attainment}%` : '-'}</TableCell>
                    <TableCell>{attainment !== null ? LEVEL_LABELS[levelFromPct(attainment)] : '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StakeholderSurveys;
