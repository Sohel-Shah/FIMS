// client/src/pages/faculty/copo/AttainmentTab.tsx
import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, TextField, Button, Grid, Alert
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

interface CoResult { id: string; coNumber: string; description: string; direct: number | null; indirect: number | null; overall: number; level: number; targetMet: boolean; }
interface PoResult { id: string; poId: string; description: string; attainment: number | null; level: number; contributingCOs: { coNumber: string; correlationLevel: number }[]; indirectAttainment: number | null; finalAttainment: number | null; }
interface Gap { poId: string; description: string; attainment: number; target: number; gap: number; }
interface SurveyCounts { alumni: number; employer: number; graduate: number; }

const LEVEL_LABELS: Record<number, string> = { 0: 'Not Attained', 1: 'Low', 2: 'Medium', 3: 'High' };
const LEVEL_COLORS: Record<number, 'default' | 'error' | 'warning' | 'success'> = { 0: 'error', 1: 'warning', 2: 'warning', 3: 'success' };
const levelFromPct = (pct: number) => (pct >= 70 ? 3 : pct >= 55 ? 2 : pct >= 40 ? 1 : 0);

const AttainmentTab = ({ courseId, coTargetPct, onConfigChange }: { courseId: string; coTargetPct: number; onConfigChange: () => void }) => {
  const [outcomes, setOutcomes] = useState<CoResult[]>([]);
  const [poAttainment, setPoAttainment] = useState<PoResult[]>([]);
  const [gaps, setGaps] = useState<Gap[]>([]);
  const [surveyCounts, setSurveyCounts] = useState<SurveyCounts>({ alumni: 0, employer: 0, graduate: 0 });
  const [target, setTarget] = useState(String(coTargetPct));
  const [loading, setLoading] = useState(true);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/copo/courses/${courseId}/attainment`, { headers });
      setOutcomes(res.data.outcomes);
      setPoAttainment(res.data.poAttainment.filter((p: PoResult) => p.finalAttainment !== null));
      setGaps(res.data.gaps);
      setSurveyCounts(res.data.surveyResponseCounts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setTarget(String(coTargetPct)); }, [coTargetPct]);

  const saveTarget = async () => {
    await axios.put(`/api/copo/courses/${courseId}/config`, { coTargetPct: target }, { headers });
    onConfigChange();
    load();
  };

  if (loading) return <Typography color="text.secondary">Loading attainment...</Typography>;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <TextField size="small" label="Target Threshold %" type="number" sx={{ width: 180 }} value={target} onChange={(e) => setTarget(e.target.value)} />
        <Button variant="outlined" onClick={saveTarget}>Update Target</Button>
      </Box>

      <Typography variant="h6" sx={{ mb: 1 }}>Course Outcome Attainment</Typography>
      <TableContainer component={Paper} variant="outlined" sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>CO</strong></TableCell>
              <TableCell><strong>Direct %</strong></TableCell>
              <TableCell><strong>Indirect %</strong></TableCell>
              <TableCell><strong>Overall %</strong></TableCell>
              <TableCell><strong>Level</strong></TableCell>
              <TableCell><strong>Target Met</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {outcomes.map((co) => (
              <TableRow key={co.id} hover>
                <TableCell>{co.coNumber}</TableCell>
                <TableCell>{co.direct !== null ? `${co.direct}%` : '-'}</TableCell>
                <TableCell>{co.indirect !== null ? `${co.indirect}%` : '-'}</TableCell>
                <TableCell><strong>{co.overall}%</strong></TableCell>
                <TableCell><Chip size="small" label={LEVEL_LABELS[co.level]} color={LEVEL_COLORS[co.level]} /></TableCell>
                <TableCell>{co.targetMet ? '✓' : '✗'}</TableCell>
              </TableRow>
            ))}
            {outcomes.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No course outcomes defined yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="h6" sx={{ mb: 1 }}>Program Outcome Attainment</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Direct (from CO attainment) blended with Indirect (department stakeholder surveys for this course's department/academic year —
        {' '}{surveyCounts.alumni} alumni, {surveyCounts.employer} employer, {surveyCounts.graduate} graduate response{surveyCounts.alumni + surveyCounts.employer + surveyCounts.graduate === 1 ? '' : 's'}) to get Final attainment.
      </Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {poAttainment.map((po) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={po.id}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography fontWeight="bold">{po.poId}</Typography>
                <Chip size="small" label={LEVEL_LABELS[levelFromPct(po.finalAttainment ?? 0)]} color={LEVEL_COLORS[levelFromPct(po.finalAttainment ?? 0)]} />
              </Box>
              <Typography variant="h5" fontWeight="bold">{po.finalAttainment}%</Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Direct: {po.attainment !== null ? `${po.attainment}%` : '-'} &nbsp;|&nbsp; Indirect: {po.indirectAttainment !== null ? `${po.indirectAttainment}%` : '-'}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                {po.contributingCOs.map((c) => `${c.coNumber}(${c.correlationLevel})`).join(', ')}
              </Typography>
            </Paper>
          </Grid>
        ))}
        {poAttainment.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Alert severity="info">No PO attainment yet — map course outcomes to program outcomes in the CO-PO Mapping tab.</Alert>
          </Grid>
        )}
      </Grid>

      <Typography variant="h6" sx={{ mb: 1 }}>Gap Analysis</Typography>
      {gaps.length === 0 ? (
        <Alert severity="success">No POs below the target threshold.</Alert>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>PO</strong></TableCell>
                <TableCell><strong>Attainment</strong></TableCell>
                <TableCell><strong>Target</strong></TableCell>
                <TableCell><strong>Gap</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {gaps.map((g) => (
                <TableRow key={g.poId} hover>
                  <TableCell>{g.poId}</TableCell>
                  <TableCell>{g.attainment}%</TableCell>
                  <TableCell>{g.target}%</TableCell>
                  <TableCell><Chip size="small" color="error" label={`-${g.gap}%`} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default AttainmentTab;
