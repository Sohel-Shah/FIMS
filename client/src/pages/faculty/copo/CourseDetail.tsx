// client/src/pages/faculty/copo/CourseDetail.tsx
import { useState, useEffect } from 'react';
import { Box, Container, Typography, Tabs, Tab, Chip, CircularProgress } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import IconButton from '@mui/material/IconButton';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';
import OutcomesTab from './OutcomesTab';
import MappingTab from './MappingTab';
import ExamsTab from './ExamsTab';
import MarkEntryTab from './MarkEntryTab';
import AttainmentTab from './AttainmentTab';
import TrendTab from './TrendTab';
import ReportTab from './ReportTab';
import TeachingLearningTab from './TeachingLearningTab';
import RevaluationTab from './RevaluationTab';

interface TabPanelProps { children?: React.ReactNode; index: number; value: number; }
function TabPanel({ children, value, index }: TabPanelProps) {
  return <div hidden={value !== index}>{value === index && <Box sx={{ pt: 3 }}>{children}</Box>}</div>;
}

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const token = useSelector((state: RootState) => state.auth.token);

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`/api/copo/courses/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setCourse(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourse(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return <Container sx={{ mt: 6, textAlign: 'center' }}><CircularProgress /></Container>;
  }
  if (!course) {
    return <Container sx={{ mt: 6 }}><Typography color="error">Course not found, or you don't have access to it.</Typography></Container>;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <IconButton onClick={() => navigate('/my-courses')}><ArrowBackIcon /></IconButton>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
          {course.courseCode} — {course.courseName}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 3, ml: 6 }}>
        <Chip size="small" label={course.department} variant="outlined" />
        <Chip size="small" label={`Semester ${course.semester}`} variant="outlined" />
        <Chip size="small" label={course.academicYear} variant="outlined" />
        <Chip size="small" label={`${course._count?.enrollments ?? 0} enrolled`} variant="outlined" />
      </Box>

      <Tabs value={tab} onChange={(_e, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Course Outcomes" />
        <Tab label="CO-PO Mapping" />
        <Tab label="Exams" />
        <Tab label="Mark Entry" />
        <Tab label="Attainment" />
        <Tab label="Trend" />
        <Tab label="Report" />
        <Tab label="Teaching & Learning" />
        <Tab label="Revaluation" />
      </Tabs>

      <TabPanel value={tab} index={0}>
        <OutcomesTab courseId={course.id} outcomes={course.courseOutcomes} onChange={fetchCourse} />
      </TabPanel>
      <TabPanel value={tab} index={1}>
        <MappingTab courseId={course.id} outcomes={course.courseOutcomes} department={course.department} />
      </TabPanel>
      <TabPanel value={tab} index={2}>
        <ExamsTab courseId={course.id} outcomes={course.courseOutcomes} />
      </TabPanel>
      <TabPanel value={tab} index={3}>
        <MarkEntryTab courseId={course.id} />
      </TabPanel>
      <TabPanel value={tab} index={4}>
        <AttainmentTab courseId={course.id} coTargetPct={course.coTargetPct} onConfigChange={fetchCourse} />
      </TabPanel>
      <TabPanel value={tab} index={5}>
        <TrendTab courseId={course.id} />
      </TabPanel>
      <TabPanel value={tab} index={6}>
        <ReportTab course={course} />
      </TabPanel>
      <TabPanel value={tab} index={7}>
        <TeachingLearningTab courseId={course.id} outcomes={course.courseOutcomes} />
      </TabPanel>
      <TabPanel value={tab} index={8}>
        <RevaluationTab courseId={course.id} />
      </TabPanel>
    </Container>
  );
};

export default CourseDetail;
