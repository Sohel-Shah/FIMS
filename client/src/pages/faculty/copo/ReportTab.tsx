// client/src/pages/faculty/copo/ReportTab.tsx
// Printable IQAC-style CO-PO attainment report. Composes data already fetched
// by other tabs' endpoints (course, copo-map, attainment, trend) into a
// print-oriented layout; nothing here is persisted.
import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Button, TextField, Grid, Divider, ToggleButtonGroup, ToggleButton
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

interface CourseOutcome { id: string; coNumber: string; description: string; }
interface ProgramOutcome { id: string; poId: string; description: string; type: string; }
interface Mapping { courseOutcomeId: string; poId: string; correlationLevel: number; }
interface CoResult { id: string; coNumber: string; description: string; direct: number | null; indirect: number | null; overall: number; level: number; targetMet: boolean; }
interface PoResult { id: string; poId: string; description: string; attainment: number | null; indirectAttainment: number | null; finalAttainment: number | null; level: number; }
interface TrendYear { academicYear: string; poAttainment: { poId: string; attainment: number | null }[]; }
interface LessonPlanEntry { id: string; unitTopic: string; courseOutcomeId: string | null; plannedDate: string; actualDate: string | null; }
interface CourseActivity { id: string; activityType: string; title: string; dueDate: string | null; maxMarks: number | null; }
interface CourseMaterial { id: string; materialType: string; title: string; url: string; }

const LEVEL_LABELS: Record<number, string> = { 0: 'Not Attained', 1: 'Low', 2: 'Medium', 3: 'High' };
const levelFromPct = (pct: number) => (pct >= 70 ? 3 : pct >= 55 ? 2 : pct >= 40 ? 1 : 0);

const ReportTab = ({ course }: { course: any }) => {
  const [pos, setPos] = useState<ProgramOutcome[]>([]);
  const [matrix, setMatrix] = useState<Record<string, Record<string, number>>>({});
  const [coResults, setCoResults] = useState<CoResult[]>([]);
  const [poResults, setPoResults] = useState<PoResult[]>([]);
  const [trend, setTrend] = useState<TrendYear[]>([]);
  const [lessonPlan, setLessonPlan] = useState<LessonPlanEntry[]>([]);
  const [activities, setActivities] = useState<CourseActivity[]>([]);
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [mode, setMode] = useState<'iqac' | 'coursefile'>('iqac');
  const [instituteName, setInstituteName] = useState("College of Engineering, Pune Technological University");
  const [hodName, setHodName] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const token = useSelector((state: RootState) => state.auth.token);

  const outcomes: CourseOutcome[] = course.courseOutcomes || [];

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      axios.get('/api/copo/pos', { headers, params: { department: course.department } }),
      axios.get(`/api/copo/courses/${course.id}/copo-map`, { headers }),
      axios.get(`/api/copo/courses/${course.id}/attainment`, { headers }),
      axios.get(`/api/copo/courses/${course.id}/trend`, { headers }),
      axios.get(`/api/teaching/courses/${course.id}/lesson-plan`, { headers }),
      axios.get(`/api/teaching/courses/${course.id}/activities`, { headers }),
      axios.get(`/api/teaching/courses/${course.id}/materials`, { headers })
    ]).then(([posRes, mapRes, attRes, trendRes, lpRes, actRes, matRes]) => {
      setPos(posRes.data);
      const m: Record<string, Record<string, number>> = {};
      for (const row of mapRes.data as Mapping[]) {
        if (!m[row.courseOutcomeId]) m[row.courseOutcomeId] = {};
        m[row.courseOutcomeId][row.poId] = row.correlationLevel;
      }
      setMatrix(m);
      setCoResults(attRes.data.outcomes);
      setPoResults(attRes.data.poAttainment);
      setTrend(trendRes.data);
      setLessonPlan(lpRes.data);
      setActivities(actRes.data);
      setMaterials(matRes.data);
    }).finally(() => setLoading(false));
  }, [course.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Typography color="text.secondary">Loading report...</Typography>;

  const chronologicalTrend = [...trend].reverse();

  return (
    <Box>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #iqac-report-print, #iqac-report-print * { visibility: visible; }
          #iqac-report-print { position: absolute; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <Box className="no-print" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <ToggleButtonGroup size="small" value={mode} exclusive onChange={(_e, v) => v && setMode(v)}>
          <ToggleButton value="iqac">IQAC CO-PO Report</ToggleButton>
          <ToggleButton value="coursefile">Course File</ToggleButton>
        </ToggleButtonGroup>
        <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>Print Report</Button>
      </Box>

      <Box id="iqac-report-print" sx={{ p: 2 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <TextField
            variant="standard" fullWidth value={instituteName} onChange={(e) => setInstituteName(e.target.value)}
            inputProps={{ style: { textAlign: 'center', fontWeight: 'bold', fontSize: '1.25rem' } }}
          />
          <Typography variant="subtitle1" sx={{ mt: 1 }}>
            {mode === 'iqac' ? 'Course Outcome — Program Outcome Attainment Report' : 'Course File'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {course.courseCode} — {course.courseName} &nbsp;|&nbsp; {course.department} &nbsp;|&nbsp; Semester {course.semester} &nbsp;|&nbsp; A.Y. {course.academicYear}
          </Typography>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 6 }}>
            <TextField size="small" fullWidth label="HOD / Coordinator Name" value={hodName} onChange={(e) => setHodName(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <TextField size="small" fullWidth label="Report Date" value={new Date().toLocaleDateString()} InputProps={{ readOnly: true }} />
          </Grid>
        </Grid>

        <Typography variant="h6" sx={{ mb: 1 }}>A. Course Outcomes</Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow><TableCell><strong>CO</strong></TableCell><TableCell><strong>Statement</strong></TableCell></TableRow>
            </TableHead>
            <TableBody>
              {outcomes.map((co) => <TableRow key={co.id}><TableCell>{co.coNumber}</TableCell><TableCell>{co.description}</TableCell></TableRow>)}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h6" sx={{ mb: 1 }}>B. CO-PO / PSO Correlation Matrix</Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>CO</strong></TableCell>
                {pos.map((po) => <TableCell key={po.id} align="center"><strong>{po.poId}</strong></TableCell>)}
              </TableRow>
            </TableHead>
            <TableBody>
              {outcomes.map((co) => (
                <TableRow key={co.id}>
                  <TableCell>{co.coNumber}</TableCell>
                  {pos.map((po) => <TableCell key={po.id} align="center">{matrix[co.id]?.[po.id] || '-'}</TableCell>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {mode === 'iqac' && <>
        <Typography variant="h6" sx={{ mb: 1 }}>C. Course Outcome Attainment</Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>CO</strong></TableCell><TableCell><strong>Direct %</strong></TableCell>
                <TableCell><strong>Indirect %</strong></TableCell><TableCell><strong>Overall %</strong></TableCell>
                <TableCell><strong>Level</strong></TableCell><TableCell><strong>Target Met</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {coResults.map((co) => (
                <TableRow key={co.id}>
                  <TableCell>{co.coNumber}</TableCell>
                  <TableCell>{co.direct !== null ? `${co.direct}%` : '-'}</TableCell>
                  <TableCell>{co.indirect !== null ? `${co.indirect}%` : '-'}</TableCell>
                  <TableCell>{co.overall}%</TableCell>
                  <TableCell>{LEVEL_LABELS[co.level]}</TableCell>
                  <TableCell>{co.targetMet ? 'Yes' : 'No'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h6" sx={{ mb: 1 }}>D. Program Outcome Attainment — Direct / Indirect / Final</Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>PO</strong></TableCell><TableCell><strong>Direct %</strong></TableCell>
                <TableCell><strong>Indirect %</strong></TableCell><TableCell><strong>Final %</strong></TableCell>
                <TableCell><strong>Level</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {poResults.map((po) => (
                <TableRow key={po.id}>
                  <TableCell>{po.poId}</TableCell>
                  <TableCell>{po.attainment !== null ? `${po.attainment}%` : '-'}</TableCell>
                  <TableCell>{po.indirectAttainment !== null ? `${po.indirectAttainment}%` : '-'}</TableCell>
                  <TableCell>{po.finalAttainment !== null ? `${po.finalAttainment}%` : '-'}</TableCell>
                  <TableCell>{po.finalAttainment !== null ? LEVEL_LABELS[levelFromPct(po.finalAttainment)] : '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h6" sx={{ mb: 1 }}>E. 3-Year Attainment Trend</Typography>
        {chronologicalTrend.length < 2 ? (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Not enough historical offerings of this course to show a trend.</Typography>
        ) : (
          <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow>
                  <TableCell><strong>PO</strong></TableCell>
                  {chronologicalTrend.map((y) => <TableCell key={y.academicYear} align="center"><strong>{y.academicYear}</strong></TableCell>)}
                </TableRow>
              </TableHead>
              <TableBody>
                {pos.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell>{po.poId}</TableCell>
                    {chronologicalTrend.map((y) => {
                      const v = y.poAttainment.find((p) => p.poId === po.poId)?.attainment ?? null;
                      return <TableCell key={y.academicYear} align="center">{v !== null ? `${v}%` : '-'}</TableCell>;
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        </>}

        {mode === 'coursefile' && <>
        <Typography variant="h6" sx={{ mb: 1 }}>C. Lesson Plan</Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Unit / Topic</strong></TableCell>
                <TableCell><strong>CO</strong></TableCell>
                <TableCell><strong>Planned Date</strong></TableCell>
                <TableCell><strong>Actual Date</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lessonPlan.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{e.unitTopic}</TableCell>
                  <TableCell>{outcomes.find((o) => o.id === e.courseOutcomeId)?.coNumber || '-'}</TableCell>
                  <TableCell>{e.plannedDate.split('T')[0]}</TableCell>
                  <TableCell>{e.actualDate ? e.actualDate.split('T')[0] : '-'}</TableCell>
                </TableRow>
              ))}
              {lessonPlan.length === 0 && <TableRow><TableCell colSpan={4} align="center">No lesson plan entries.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h6" sx={{ mb: 1 }}>D. Activities (Assignments / Tutorials / Quizzes / Practicals)</Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Type</strong></TableCell><TableCell><strong>Title</strong></TableCell>
                <TableCell><strong>Due Date</strong></TableCell><TableCell><strong>Max Marks</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {activities.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>{a.activityType}</TableCell>
                  <TableCell>{a.title}</TableCell>
                  <TableCell>{a.dueDate ? a.dueDate.split('T')[0] : '-'}</TableCell>
                  <TableCell>{a.maxMarks ?? '-'}</TableCell>
                </TableRow>
              ))}
              {activities.length === 0 && <TableRow><TableCell colSpan={4} align="center">No activities recorded.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h6" sx={{ mb: 1 }}>E. Course Material</Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow><TableCell><strong>Type</strong></TableCell><TableCell><strong>Title</strong></TableCell><TableCell><strong>Link</strong></TableCell></TableRow>
            </TableHead>
            <TableBody>
              {materials.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>{m.materialType}</TableCell>
                  <TableCell>{m.title}</TableCell>
                  <TableCell>{m.url}</TableCell>
                </TableRow>
              ))}
              {materials.length === 0 && <TableRow><TableCell colSpan={3} align="center">No material added.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
        </>}

        <Typography variant="h6" sx={{ mb: 1 }}>F. Remarks / Corrective Actions</Typography>
        <TextField
          fullWidth multiline minRows={4} placeholder="Observations on gaps, and corrective actions planned for the next offering..."
          value={remarks} onChange={(e) => setRemarks(e.target.value)} sx={{ mb: 3 }}
        />

        <Divider sx={{ my: 3 }} />
        <Grid container spacing={4}>
          <Grid size={{ xs: 6 }}><Typography variant="body2">Course Coordinator Signature: ______________________</Typography></Grid>
          <Grid size={{ xs: 6 }}><Typography variant="body2">HOD Signature: ______________________</Typography></Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default ReportTab;
