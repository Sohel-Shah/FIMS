// client/src/pages/faculty/copo/TeachingLearningTab.tsx
// Container for the 4 Teaching-Learning Management sub-resources, grouped
// under one top-level CourseDetail tab with its own inner Tabs bar.
import { useState } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import LessonPlanSubTab from './LessonPlanSubTab';
import ActivitiesSubTab from './ActivitiesSubTab';
import MaterialsSubTab from './MaterialsSubTab';
import QuestionBankSubTab from './QuestionBankSubTab';

interface TabPanelProps { children?: React.ReactNode; index: number; value: number; }
function TabPanel({ children, value, index }: TabPanelProps) {
  return <div hidden={value !== index}>{value === index && <Box sx={{ pt: 2 }}>{children}</Box>}</div>;
}

interface CourseOutcome { id: string; coNumber: string; }

const TeachingLearningTab = ({ courseId, outcomes }: { courseId: string; outcomes: CourseOutcome[] }) => {
  const [tab, setTab] = useState(0);

  return (
    <Box>
      <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mb: 1 }}>
        <Tab label="Lesson Plan" />
        <Tab label="Activities" />
        <Tab label="Materials" />
        <Tab label="Question Bank" />
      </Tabs>
      <TabPanel value={tab} index={0}><LessonPlanSubTab courseId={courseId} outcomes={outcomes} /></TabPanel>
      <TabPanel value={tab} index={1}><ActivitiesSubTab courseId={courseId} /></TabPanel>
      <TabPanel value={tab} index={2}><MaterialsSubTab courseId={courseId} /></TabPanel>
      <TabPanel value={tab} index={3}><QuestionBankSubTab courseId={courseId} outcomes={outcomes} /></TabPanel>
    </Box>
  );
};

export default TeachingLearningTab;
