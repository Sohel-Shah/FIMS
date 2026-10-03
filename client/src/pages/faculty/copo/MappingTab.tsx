// client/src/pages/faculty/copo/MappingTab.tsx
import { useState, useEffect } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Alert } from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

interface CourseOutcome { id: string; coNumber: string; description: string; }
interface ProgramOutcome { id: string; poId: string; description: string; type: string; }
interface Mapping { courseOutcomeId: string; poId: string; correlationLevel: number; }

const LEVEL_COLORS: Record<number, string> = {
  0: 'transparent',
  1: '#b2dfdb', // low - teal
  2: '#ffe082', // medium - amber
  3: '#a5d6a7'  // high - green
};

const MappingTab = ({ courseId, outcomes, department }: { courseId: string; outcomes: CourseOutcome[]; department: string }) => {
  const [pos, setPos] = useState<ProgramOutcome[]>([]);
  const [matrix, setMatrix] = useState<Record<string, Record<string, number>>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const token = useSelector((state: RootState) => state.auth.token);

  const load = async () => {
    const headers = { Authorization: `Bearer ${token}` };
    const [posRes, mapRes] = await Promise.all([
      axios.get('/api/copo/pos', { headers, params: { department } }),
      axios.get(`/api/copo/courses/${courseId}/copo-map`, { headers })
    ]);
    setPos(posRes.data);
    const m: Record<string, Record<string, number>> = {};
    for (const co of outcomes) m[co.id] = {};
    for (const row of mapRes.data as Mapping[]) {
      if (!m[row.courseOutcomeId]) m[row.courseOutcomeId] = {};
      m[row.courseOutcomeId][row.poId] = row.correlationLevel;
    }
    setMatrix(m);
  };

  useEffect(() => { if (outcomes.length > 0) load(); }, [courseId, outcomes.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const cycleCell = (coId: string, poId: string) => {
    setMatrix((prev) => {
      const current = prev[coId]?.[poId] || 0;
      const next = (current + 1) % 4;
      return { ...prev, [coId]: { ...prev[coId], [poId]: next } };
    });
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const mappings: Mapping[] = [];
      for (const co of outcomes) {
        for (const po of pos) {
          mappings.push({ courseOutcomeId: co.id, poId: po.id, correlationLevel: matrix[co.id]?.[po.id] || 0 });
        }
      }
      await axios.put(`/api/copo/courses/${courseId}/copo-map`, { mappings }, { headers: { Authorization: `Bearer ${token}` } });
      setSaved(true);
    } catch (err) {
      alert('Error saving CO-PO map.');
    } finally {
      setSaving(false);
    }
  };

  if (outcomes.length === 0) {
    return <Alert severity="info">Add course outcomes first, then map them to Program Outcomes here.</Alert>;
  }

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Click a cell to cycle its correlation level: blank (0) → Low (1) → Medium (2) → High (3) → blank.
      </Typography>
      {saved && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSaved(false)}>CO-PO map saved.</Alert>}
      <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>CO</strong></TableCell>
              {pos.map((po) => <TableCell key={po.id} align="center"><strong>{po.poId}</strong></TableCell>)}
            </TableRow>
          </TableHead>
          <TableBody>
            {outcomes.map((co) => (
              <TableRow key={co.id} hover>
                <TableCell>{co.coNumber}</TableCell>
                {pos.map((po) => {
                  const level = matrix[co.id]?.[po.id] || 0;
                  return (
                    <TableCell
                      key={po.id}
                      align="center"
                      onClick={() => cycleCell(co.id, po.id)}
                      sx={{ cursor: 'pointer', bgcolor: LEVEL_COLORS[level], userSelect: 'none', fontWeight: 'bold' }}
                    >
                      {level > 0 ? level : ''}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Button variant="contained" onClick={handleSave} disabled={saving}>Save CO-PO Map</Button>
    </Box>
  );
};

export default MappingTab;
