// client/src/pages/student/CourseFeedback.tsx
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, Rating, Button, Chip, Alert
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

interface Outcome { id: string; coNumber: string; description: string; }
interface FeedbackCourse { courseId: string; courseCode: string; courseName: string; outcomes: Outcome[]; alreadySubmitted: boolean; }

const CourseFeedback = () => {
  const [courses, setCourses] = useState<FeedbackCourse[]>([]);
  const [ratings, setRatings] = useState<Record<string, Record<string, number>>>({}); // courseId -> coId -> rating
  const [loading, setLoading] = useState(true);
  const [successCourseId, setSuccessCourseId] = useState<string | null>(null);
  const token = useSelector((state: RootState) => state.auth.token);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    try {
      const res = await axios.get('/api/students/me/feedback-courses', { headers });
      setCourses(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setRating = (courseId: string, coId: string, value: number) => {
    setRatings((prev) => ({ ...prev, [courseId]: { ...prev[courseId], [coId]: value } }));
  };

  const handleSubmit = async (course: FeedbackCourse) => {
    const courseRatings = ratings[course.courseId] || {};
    if (Object.keys(courseRatings).length < course.outcomes.length) {
      alert('Please rate every course outcome before submitting.');
      return;
    }
    try {
      await axios.post('/api/students/me/feedback', { courseId: course.courseId, ratings: courseRatings }, { headers });
      setSuccessCourseId(course.courseId);
      load();
    } catch (err) {
      alert('Error submitting feedback.');
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#7b1fa2' }}>
          Course-Exit Feedback
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Rate how well each course outcome was achieved (1 = Poor, 5 = Excellent). This helps your department measure course effectiveness.
        </Typography>
      </Box>

      {successCourseId && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessCourseId(null)}>
          Feedback submitted — thank you!
        </Alert>
      )}

      {courses.map((course) => (
        <Card key={course.courseId} variant="outlined" sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">{course.courseCode} — {course.courseName}</Typography>
              {course.alreadySubmitted && <Chip size="small" color="success" label="Submitted" />}
            </Box>
            {course.outcomes.map((co) => (
              <Box key={co.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid #eee' }}>
                <Box sx={{ pr: 2 }}>
                  <Typography variant="body2" fontWeight="bold">{co.coNumber}</Typography>
                  <Typography variant="body2" color="text.secondary">{co.description}</Typography>
                </Box>
                <Rating
                  value={ratings[course.courseId]?.[co.id] || 0}
                  onChange={(_e, value) => setRating(course.courseId, co.id, value || 0)}
                />
              </Box>
            ))}
            <Box sx={{ mt: 2, textAlign: 'right' }}>
              <Button variant="contained" onClick={() => handleSubmit(course)}>
                {course.alreadySubmitted ? 'Update Feedback' : 'Submit Feedback'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      ))}

      {!loading && courses.length === 0 && (
        <Alert severity="info">No courses with defined outcomes are available for feedback yet.</Alert>
      )}
    </Container>
  );
};

export default CourseFeedback;
