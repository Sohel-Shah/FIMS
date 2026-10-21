// client/src/pages/faculty/fpms/FpmsSelfAppraisal.tsx
// Annexure 2 Faculty Self-Appraisal: the workbook is auto-filled from FIMS
// records, the faculty reviews/edits every KPI table, scores update live (the
// server mirrors the Excel formulas), and the result exports into the official
// Excel template.
import { useState, useEffect, useCallback, useRef, memo } from 'react';
import {
  Box, Typography, Paper, Tabs, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, MenuItem, Button, Chip, CircularProgress, Alert,
  Grid, Card, CardContent, Accordion, AccordionSummary, AccordionDetails, IconButton,
  Tooltip, LinearProgress, Stack, InputAdornment
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import SyncIcon from '@mui/icons-material/Sync';
import SendIcon from '@mui/icons-material/Send';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

type CellValue = string | number | null;
type Row = Record<string, CellValue>;

interface Column { col: string; label: string; kind?: 'text' | 'number' | 'percent'; options?: string[]; computed?: boolean; }
interface TableDef {
  code: string; kpiId: string; form: string; title: string; hint?: string;
  firstRow: number; lastRow: number; columns: Column[];
  param: { kind: 'input' | 'counta' | 'selfScore'; label: string; help?: string };
  fixedRows?: { label: string; row: number }[];
}
interface Template {
  forms: { form: string; sheet: string; title: string }[];
  tables: TableDef[];
  qualitativeTopics: { name: string; prompt?: string }[];
  qualitativeMax: number;
  maxMarks: Record<string, number>;
}
interface FormData {
  version: 1;
  header: { academicYear: string; facultyName: string; department: string; designation: string; email: string };
  tables: Record<string, Row[]>;
  params: Record<string, number | null>;
  qualitative: { score: number | null; narrative: string }[];
  sources?: Record<string, string>;
  autoFilledAt?: string;
}
interface KpiScore { code: string; kpiId: string; form: string; paramValue: number; autoParam: number | null; score: number; maxMarks: number; overflow: number; }
interface Scores {
  kpis: KpiScore[]; forms: { form: string; title: string; score: number; max: number }[];
  quantitative: number; qualitative: number; total: number; grade: string; performance: string;
}

const STATUS_LABEL: Record<string, string> = {
  Draft: 'Draft', SelfAppraised: 'Submitted to HOD', RptOReviewed: 'Reviewed by HOD', RevOFinalized: 'Finalized', Communicated: 'Result communicated',
};

const fmt = (n: number | null | undefined, d = 2) => (n === null || n === undefined || Number.isNaN(n) ? '-' : Number(n.toFixed(d)).toString());

const TabPanel = ({ value, index, children }: { value: number; index: number; children: React.ReactNode }) =>
  value === index ? <Box sx={{ pt: 2 }}>{children}</Box> : null;

// One editable cell. Percent columns are stored as fractions (0.85) to match the
// workbook, but typed and shown as percentages (85).
const CellInput = memo(({ column, value, disabled, placeholder, onChange }: {
  column: Column; value: CellValue; disabled: boolean; placeholder?: string; onChange: (v: CellValue) => void;
}) => {
  const kind = column.kind || 'text';
  if (column.options) {
    return (
      <TextField select size="small" variant="standard" fullWidth disabled={disabled} value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}>
        <MenuItem value=""><em>-</em></MenuItem>
        {column.options.map((o) => <MenuItem key={o} value={o}>{o.trim()}</MenuItem>)}
      </TextField>
    );
  }
  if (kind === 'text') {
    return (
      <TextField size="small" variant="standard" fullWidth multiline maxRows={4} disabled={disabled}
        value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    );
  }
  const shown = value === null || value === undefined || value === '' ? '' : kind === 'percent' ? Math.round(Number(value) * 10000) / 100 : value;
  return (
    <TextField size="small" variant="standard" fullWidth type="number" disabled={disabled} value={shown} placeholder={placeholder}
      slotProps={{ input: kind === 'percent' ? { endAdornment: <InputAdornment position="end">%</InputAdornment> } : undefined }}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === '') return onChange(null);
        const n = Number(raw);
        if (!Number.isFinite(n)) return;
        onChange(kind === 'percent' ? n / 100 : n);
      }} />
  );
});

const computedPlaceholder = (row: Row) => {
  const den = Number(row.J);
  const num = Number(row.K);
  return den > 0 && row.K !== null && row.K !== undefined && row.K !== '' ? `${Math.round((num / den) * 1000) / 10}` : '';
};

const KpiEditor = memo(({ def, rows, param, score, maxMarks, source, editable, onRowsChange, onParamChange }: {
  def: TableDef; rows: Row[]; param: number | null | undefined; score?: KpiScore; maxMarks: number; source?: string;
  editable: boolean; onRowsChange: (code: string, rows: Row[]) => void; onParamChange: (code: string, v: number | null) => void;
}) => {
  const capacity = def.lastRow - def.firstRow + 1;
  const fixed = !!def.fixedRows;
  const setCell = (i: number, col: string, v: CellValue) => {
    const next = rows.map((r, idx) => (idx === i ? { ...r, [col]: v } : r));
    onRowsChange(def.code, next);
  };
  const pct = maxMarks > 0 && score ? Math.min(100, (score.score / maxMarks) * 100) : 0;

  return (
    <Accordion defaultExpanded={rows.length > 0 && !fixed} disableGutters variant="outlined" sx={{ mb: 1 }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%', flexWrap: 'wrap' }}>
          <Chip label={def.kpiId} size="small" color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
          <Typography sx={{ fontWeight: 600, flex: 1, minWidth: 200 }}>{def.title}</Typography>
          {source && <Tooltip title={source}><Chip icon={<AutoAwesomeIcon />} label="Auto-filled" size="small" color="success" variant="outlined" /></Tooltip>}
          <Chip label={`${fixed ? 3 : rows.length} entr${rows.length === 1 ? 'y' : 'ies'}`} size="small" variant="outlined" />
          <Box sx={{ minWidth: 120, textAlign: 'right' }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{fmt(score?.score)} / {maxMarks}</Typography>
            <LinearProgress variant="determinate" value={pct} sx={{ height: 4, borderRadius: 2 }} />
          </Box>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
        {source && <Typography variant="caption" color="success.main" sx={{ display: 'block', mb: 1 }}>Source: {source}. Please review and edit as needed.</Typography>}
        {def.hint && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>{def.hint}</Typography>}
        <TableContainer sx={{ maxHeight: 460 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 48 }}>{fixed ? '' : 'Sr.'}</TableCell>
                {def.columns.map((c) => <TableCell key={c.col} sx={{ minWidth: c.kind === 'text' || !c.kind ? 200 : 110, fontWeight: 600, fontSize: 12 }}>{c.label}</TableCell>)}
                {!fixed && editable && <TableCell sx={{ width: 40 }} />}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, i) => (
                <TableRow key={i} sx={i >= capacity && !fixed ? { bgcolor: 'warning.50' } : undefined}>
                  <TableCell sx={{ color: 'text.secondary' }}>{fixed ? '' : i + 1}</TableCell>
                  {def.columns.map((c) => (
                    <TableCell key={c.col}>
                      {fixed && c.col === 'E'
                        ? <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.E}</Typography>
                        : <CellInput column={c} value={row[c.col] ?? null} disabled={!editable}
                            placeholder={c.computed ? computedPlaceholder(row) : undefined}
                            onChange={(v) => setCell(i, c.col, v)} />}
                    </TableCell>
                  ))}
                  {!fixed && editable && (
                    <TableCell>
                      <IconButton size="small" onClick={() => onRowsChange(def.code, rows.filter((_r, idx) => idx !== i))}><DeleteOutlineIcon fontSize="small" /></IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={def.columns.length + 2}><Typography variant="body2" color="text.secondary">No entries found in FIMS for this KPI. Add your entries below.</Typography></TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 1.5, alignItems: { sm: 'center' } }}>
          {!fixed && editable && (
            <Button size="small" startIcon={<AddIcon />} onClick={() => onRowsChange(def.code, [...rows, {}])}>Add entry</Button>
          )}
          {(def.param.kind === 'input' || def.param.kind === 'selfScore') ? (
            <TextField size="small" type="number" label={def.param.label} disabled={!editable} sx={{ width: 260 }}
              value={param ?? ''} placeholder={score?.autoParam !== null && score?.autoParam !== undefined ? String(score.autoParam) : ''}
              helperText={param === null || param === undefined ? `Auto: ${score?.autoParam ?? 0}${def.param.help ? ` - ${def.param.help}` : ''}` : (def.param.help || 'Clear to use the automatic value')}
              slotProps={{ inputLabel: { shrink: true } }}
              onChange={(e) => onParamChange(def.code, e.target.value === '' ? null : Number(e.target.value))} />
          ) : (
            <Typography variant="body2" color="text.secondary">{def.param.label}: <strong>{fmt(score?.paramValue)}</strong></Typography>
          )}
          <Box sx={{ flex: 1 }} />
          {!fixed && (
            <Typography variant="caption" color={score && score.overflow > 0 ? 'warning.main' : 'text.secondary'}>
              Excel form has {capacity} rows{score && score.overflow > 0 ? ` - ${rows.length - capacity + 1} entries will be summarised in the last row and listed in full on an "Annexure" sheet` : ''}
            </Typography>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
});

const FpmsSelfAppraisal = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const [tab, setTab] = useState(0);
  const [period, setPeriod] = useState('');
  const [periods, setPeriods] = useState<string[]>([]);
  const [appraisal, setAppraisal] = useState<any>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [form, setForm] = useState<FormData | null>(null);
  const [scores, setScores] = useState<Scores | null>(null);
  const [editable, setEditable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [saveState, setSaveState] = useState<'saved' | 'dirty' | 'saving' | 'error'>('saved');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [grievanceReason, setGrievanceReason] = useState('');
  const [grievanceSubmitted, setGrievanceSubmitted] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestForm = useRef<FormData | null>(null);

  const load = useCallback(async (p?: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/fpms/my-appraisal', { headers, params: p ? { period: p } : undefined });
      setAppraisal(res.data.appraisal);
      setPeriods(res.data.periods || []);
      setPeriod(res.data.cycle.appraisalPeriod);
      const formRes = await axios.get(`/api/fpms/my-appraisal/${res.data.appraisal.id}/form`, { headers });
      setTemplate(formRes.data.template);
      setForm(formRes.data.form);
      latestForm.current = formRes.data.form;
      setScores(formRes.data.scores);
      setEditable(formRes.data.editable);
      setSaveState('saved');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error loading your appraisal.');
    } finally {
      setLoading(false);
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const saveNow = useCallback(async () => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    if (!appraisal || !latestForm.current) return true;
    setSaveState('saving');
    try {
      const res = await axios.put(`/api/fpms/my-appraisal/${appraisal.id}/form`, { form: latestForm.current }, { headers });
      setScores(res.data.scores);
      setSaveState('saved');
      return true;
    } catch (err: any) {
      setSaveState('error');
      setError(err.response?.data?.message || 'Could not save your changes.');
      return false;
    }
  }, [appraisal, token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Every edit is saved ~1s after typing stops; the response carries fresh scores.
  const update = useCallback((fn: (f: FormData) => FormData) => {
    setForm((prev) => {
      if (!prev) return prev;
      const next = fn(prev);
      latestForm.current = next;
      return next;
    });
    setSaveState('dirty');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { saveNow(); }, 1000);
  }, [saveNow]);

  useEffect(() => () => { if (saveTimer.current) clearTimeout(saveTimer.current); }, []);

  const onRowsChange = useCallback((code: string, rows: Row[]) => update((f) => ({ ...f, tables: { ...f.tables, [code]: rows } })), [update]);
  const onParamChange = useCallback((code: string, v: number | null) => update((f) => ({ ...f, params: { ...f.params, [code]: v } })), [update]);

  const handleRefresh = async () => {
    if (!confirm('Re-read your FIMS records for this year? KPI tables that FIMS has data for will be replaced with fresh data; tables you filled manually and your qualitative answers are kept.')) return;
    setBusy('refresh');
    try {
      await saveNow();
      const res = await axios.post(`/api/fpms/my-appraisal/${appraisal.id}/form/refresh`, {}, { headers });
      setForm(res.data.form);
      latestForm.current = res.data.form;
      setScores(res.data.scores);
      setNotice('Appraisal refreshed from your latest FIMS records.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error refreshing from FIMS data.');
    } finally {
      setBusy('');
    }
  };

  const handleExport = async () => {
    setBusy('export');
    try {
      if (editable && !(await saveNow())) return;
      const res = await axios.get(`/api/fpms/appraisals/${appraisal.id}/export`, { headers, responseType: 'blob' });
      const disposition = res.headers['content-disposition'] || '';
      const name = disposition.match(/filename="([^"]+)"/)?.[1] || `Faculty_Appraisal_${period}.xlsx`;
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Error generating the Excel report.');
    } finally {
      setBusy('');
    }
  };

  const handleSubmit = async () => {
    if (!confirm('Submit your self-appraisal to your Reporting Officer? You will not be able to edit it after submission.')) return;
    setBusy('submit');
    try {
      if (!(await saveNow())) return;
      await axios.post(`/api/fpms/my-appraisal/${appraisal.id}/submit`, {}, { headers });
      await load(period);
      setNotice('Self-appraisal submitted for review.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error submitting appraisal.');
    } finally {
      setBusy('');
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

  const changePeriod = async (p: string) => {
    if (saveState === 'dirty') await saveNow();
    load(p);
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;
  if (!appraisal || !form || !template || !scores) return <Alert severity="error">{error || 'Could not load your appraisal.'}</Alert>;

  const scoreOf = (code: string) => scores.kpis.find((k) => k.code === code);
  const formTabs = template.forms;
  const qualTab = formTabs.length + 1;
  const reviewTab = formTabs.length + 2;
  const grievanceTab = formTabs.length + 3;
  const autoCount = Object.keys(form.sources || {}).length;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Box sx={{ flex: 1, minWidth: 260 }}>
          <Typography variant="h4" fontWeight="bold" color="primary">My Performance Appraisal</Typography>
          <Typography variant="body2" color="text.secondary">Annexure 2: Faculty Self-Appraisal Form</Typography>
        </Box>
        <TextField select size="small" label="Academic year" value={period} sx={{ minWidth: 170 }} onChange={(e) => changePeriod(e.target.value)}>
          {periods.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
        </TextField>
        <Chip label={appraisal.cadre} />
        <Chip label={STATUS_LABEL[appraisal.status] || appraisal.status} color={appraisal.status === 'Draft' ? 'default' : 'success'} />
      </Box>

      {error && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" onClose={() => setNotice('')} sx={{ mb: 2 }}>{notice}</Alert>}

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            {scores.forms.map((f) => (
              <Grid key={f.form} size={{ xs: 6, sm: 4, md: 2 }}>
                <Typography variant="caption" color="text.secondary" noWrap component="div">{f.title}</Typography>
                <Typography variant="h6">{fmt(f.score)} <Typography component="span" variant="body2" color="text.secondary">/ {f.max}</Typography></Typography>
              </Grid>
            ))}
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <Typography variant="caption" color="text.secondary" component="div">F. Qualitative</Typography>
              <Typography variant="h6">{fmt(scores.qualitative)} <Typography component="span" variant="body2" color="text.secondary">/ 100</Typography></Typography>
            </Grid>
          </Grid>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mt: 2, pt: 2, borderTop: 1, borderColor: 'divider', flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Faculty Member Score / 100</Typography>
              <Typography variant="h4" color="primary" fontWeight={700}>{fmt(scores.total)}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">Grade</Typography>
              <Typography variant="h5" fontWeight={700}>{scores.grade} <Typography component="span" color="text.secondary">({scores.performance})</Typography></Typography>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 300 }}>
              Score = 0.75 x (Quantitative {fmt(scores.quantitative)} + 0.25 x Qualitative {fmt(scores.qualitative)}), as in the Excel form.
            </Typography>
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
              {editable && (
                <Button variant="outlined" startIcon={busy === 'refresh' ? <CircularProgress size={16} /> : <SyncIcon />} disabled={!!busy} onClick={handleRefresh}>
                  Refresh from FIMS
                </Button>
              )}
              <Button variant="outlined" color="success" startIcon={busy === 'export' ? <CircularProgress size={16} /> : <DownloadIcon />} disabled={!!busy} onClick={handleExport}>
                Export Excel
              </Button>
              {editable && (
                <Button variant="contained" startIcon={<SendIcon />} disabled={!!busy} onClick={handleSubmit}>Submit for review</Button>
              )}
            </Stack>
          </Box>
          <Typography variant="caption" color={saveState === 'error' ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 1 }}>
            {!editable ? 'This appraisal has been submitted and is read-only.'
              : saveState === 'saving' ? 'Saving...' : saveState === 'dirty' ? 'Unsaved changes' : saveState === 'error' ? 'Save failed - your changes will be retried on the next edit' : 'All changes saved'}
            {form.autoFilledAt && ` · Auto-filled from FIMS on ${new Date(form.autoFilledAt).toLocaleString()} (${autoCount} KPI tables had data)`}
          </Typography>
        </CardContent>
      </Card>

      <Paper sx={{ mb: 1 }}>
        <Tabs value={tab} onChange={(_e, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab label="Home" value={0} />
          {formTabs.map((f, i) => <Tab key={f.form} label={`Form ${f.form}`} value={i + 1} />)}
          <Tab label="Form 2F - Qualitative" value={qualTab} />
          <Tab label="Review & Result" value={reviewTab} />
          {appraisal.status === 'Communicated' && <Tab label="Grievance" value={grievanceTab} />}
        </Tabs>
      </Paper>

      <TabPanel value={tab} index={0}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Faculty details (Home sheet)</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth size="small" label="Academic Year" value={form.header.academicYear} disabled /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth size="small" label="Designation" value={appraisal.cadre} disabled helperText="Cadre for this cycle - decides the maximum marks" /></Grid>
              {(['facultyName', 'department', 'email'] as const).map((k) => (
                <Grid key={k} size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth size="small" disabled={!editable}
                    label={{ facultyName: 'Faculty Name', department: 'Department', email: 'Official email address' }[k]}
                    value={form.header[k]} onChange={(e) => update((f) => ({ ...f, header: { ...f.header, [k]: e.target.value } }))} />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
        <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow><TableCell>KPI Category</TableCell><TableCell>Related Form</TableCell><TableCell align="right">Self Score</TableCell><TableCell align="right">Status</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {scores.forms.map((f, i) => (
                <TableRow key={f.form} hover sx={{ cursor: 'pointer' }} onClick={() => setTab(i + 1)}>
                  <TableCell>{f.title}</TableCell><TableCell>Form {f.form}</TableCell>
                  <TableCell align="right">{fmt(f.score)} / {f.max}</TableCell>
                  <TableCell align="right">{f.max ? Math.round((f.score / f.max) * 100) : 0}%</TableCell>
                </TableRow>
              ))}
              <TableRow hover sx={{ cursor: 'pointer' }} onClick={() => setTab(qualTab)}>
                <TableCell>F. Qualitative Self-Assessment</TableCell><TableCell>Form 2F</TableCell>
                <TableCell align="right">{fmt(scores.qualitative)} / 100</TableCell><TableCell align="right">{Math.round(scores.qualitative)}%</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      {formTabs.map((f, i) => (
        <TabPanel key={f.form} value={tab} index={i + 1}>
          <Typography variant="h6" sx={{ mb: 1 }}>{f.title}</Typography>
          {template.tables.filter((t) => t.form === f.form).map((def) => (
            <KpiEditor key={`${period}-${def.code}`} def={def} rows={form.tables[def.code] || []} param={form.params[def.code]}
              score={scoreOf(def.code)} maxMarks={template.maxMarks[def.code] ?? 0} source={form.sources?.[def.code]}
              editable={editable} onRowsChange={onRowsChange} onParamChange={onParamChange} />
          ))}
        </TabPanel>
      ))}

      <TabPanel value={tab} index={qualTab}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Rate yourself out of {template.qualitativeMax} on each topic. Responses are written to the narrative sheet ("Form 2F O") of the Excel form.
        </Typography>
        {template.qualitativeTopics.map((t, i) => {
          const q = form.qualitative[i] || { score: null, narrative: '' };
          const setQ = (patch: Partial<typeof q>) => update((f) => ({ ...f, qualitative: f.qualitative.map((x, idx) => (idx === i ? { ...x, ...patch } : x)) }));
          return (
            <Card key={t.name} variant="outlined" sx={{ mb: 1.5 }}>
              <CardContent>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <Box sx={{ flex: 1, minWidth: 240 }}>
                    <Typography sx={{ fontWeight: 600 }}>{i + 1}. {t.name}</Typography>
                    {t.prompt && <Typography variant="caption" color="text.secondary">{t.prompt}</Typography>}
                  </Box>
                  <TextField type="number" size="small" label="Self score" disabled={!editable} sx={{ width: 130 }}
                    value={q.score ?? ''} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: 0, max: template.qualitativeMax, step: 0.5 }, input: { endAdornment: <InputAdornment position="end">/ {template.qualitativeMax}</InputAdornment> } }}
                    onChange={(e) => setQ({ score: e.target.value === '' ? null : Math.max(0, Math.min(template.qualitativeMax, Number(e.target.value))) })} />
                </Box>
                {t.prompt && (
                  <TextField fullWidth multiline minRows={2} size="small" sx={{ mt: 1.5 }} disabled={!editable} placeholder="Your response"
                    value={q.narrative} onChange={(e) => setQ({ narrative: e.target.value })} />
                )}
              </CardContent>
            </Card>
          );
        })}
      </TabPanel>

      <TabPanel value={tab} index={reviewTab}>
        {appraisal.status === 'Communicated' && (
          <Card sx={{ mb: 2 }} variant="outlined">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>Final result</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6, sm: 3 }}><Typography variant="caption">Quantitative</Typography><Typography variant="h6">{appraisal.finalQuantScore?.toFixed(1)}</Typography></Grid>
                <Grid size={{ xs: 6, sm: 3 }}><Typography variant="caption">Qualitative</Typography><Typography variant="h6">{appraisal.finalQualScore?.toFixed(1)}</Typography></Grid>
                <Grid size={{ xs: 6, sm: 3 }}><Typography variant="caption">Final Score</Typography><Typography variant="h6">{appraisal.finalScore?.toFixed(1)}</Typography></Grid>
                <Grid size={{ xs: 6, sm: 3 }}><Typography variant="caption">Grade / Standing</Typography><Typography variant="h6">{appraisal.finalGrade} &middot; {appraisal.performanceStanding}</Typography></Grid>
              </Grid>
            </CardContent>
          </Card>
        )}
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow><TableCell>KPI</TableCell><TableCell align="right">Self score</TableCell><TableCell align="right">Max</TableCell><TableCell align="right">Reporting Officer score</TableCell><TableCell>Remark</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {template.tables.map((def) => {
                const s = scoreOf(def.code);
                const r = appraisal.kpiScores?.find((k: any) => k.kpiId === def.kpiId);
                return (
                  <TableRow key={def.code} hover>
                    <TableCell>{def.kpiId} {def.title}</TableCell>
                    <TableCell align="right">{fmt(s?.score)}</TableCell>
                    <TableCell align="right">{template.maxMarks[def.code]}</TableCell>
                    <TableCell align="right">{r?.rptoScore != null ? fmt(r.rptoScore) : '-'}</TableCell>
                    <TableCell>{r?.rptoRemark || ''}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        {appraisal.rptoComments && <Alert severity="info" sx={{ mt: 2 }}>Reporting Officer comments: {appraisal.rptoComments}</Alert>}
      </TabPanel>

      {appraisal.status === 'Communicated' && (
        <TabPanel value={tab} index={grievanceTab}>
          {grievanceSubmitted ? (
            <Alert severity="success">Grievance submitted. It will be reviewed by the admin.</Alert>
          ) : (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>Raise a Grievance</Typography>
                <TextField fullWidth multiline minRows={4} label="Reason for grievance" value={grievanceReason}
                  onChange={(e) => setGrievanceReason(e.target.value)} sx={{ mb: 2 }} />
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
