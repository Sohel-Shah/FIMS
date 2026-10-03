// client/src/pages/faculty/copo/TrendTab.tsx
import { useState, useEffect } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Alert } from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

interface PoResult { id: string; poId: string; description: string; attainment: number | null; level: number; }
interface YearEntry { academicYear: string; courseId: string; poAttainment: PoResult[]; }

const LEVEL_COLORS: Record<number, string> = { 0: '#d32f2f', 1: '#ed6c02', 2: '#f9a825', 3: '#2e7d32' };

const TrendTab = ({ courseId }: { courseId: string }) => {
  const [years, setYears] = useState<YearEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    axios.get(`/api/copo/courses/${courseId}/trend`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setYears(res.data))
      .finally(() => setLoading(false));
  }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Typography color="text.secondary">Loading trend...</Typography>;
  if (years.length < 2) {
    return <Alert severity="info">Not enough historical offerings of this course (matched by course code) to show a trend yet. Only {years.length} academic year{years.length === 1 ? '' : 's'} found.</Alert>;
  }

  // years[] arrives newest-first (CAY, CAY-1, CAY-2); display oldest-to-newest left to right.
  const chronological = [...years].reverse();
  const poIds = Array.from(new Set(years.flatMap((y) => y.poAttainment.map((p) => p.poId)))).sort();

  const attainmentFor = (year: YearEntry, poId: string) => year.poAttainment.find((p) => p.poId === poId)?.attainment ?? null;

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 1 }}>Program Outcome Attainment — 3-Year Trend</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Compares this course's PO attainment across its offerings in {chronological.map((y) => y.academicYear).join(', ')} (matched by course code).
      </Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>PO</strong></TableCell>
              {chronological.map((y) => <TableCell key={y.academicYear}><strong>{y.academicYear}</strong></TableCell>)}
              <TableCell><strong>Change (CAY vs CAY-1)</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {poIds.map((poId) => {
              const cay = attainmentFor(years[0], poId);
              const prev = years.length > 1 ? attainmentFor(years[1], poId) : null;
              const delta = cay !== null && prev !== null ? Math.round((cay - prev) * 100) / 100 : null;
              return (
                <TableRow key={poId} hover>
                  <TableCell>{poId}</TableCell>
                  {chronological.map((y) => {
                    const pct = attainmentFor(y, poId);
                    return (
                      <TableCell key={y.academicYear} sx={{ minWidth: 140 }}>
                        {pct !== null ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ flexGrow: 1, height: 8, bgcolor: 'grey.200', borderRadius: 1, overflow: 'hidden' }}>
                              <Box sx={{ width: `${Math.min(pct, 100)}%`, height: '100%', bgcolor: LEVEL_COLORS[y.poAttainment.find((p) => p.poId === poId)?.level ?? 0] }} />
                            </Box>
                            <Typography variant="caption">{pct}%</Typography>
                          </Box>
                        ) : '-'}
                      </TableCell>
                    );
                  })}
                  <TableCell>
                    {delta === null ? '-' : (
                      <Typography variant="body2" sx={{ color: delta >= 0 ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                        {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}%
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {poIds.length === 0 && <TableRow><TableCell colSpan={chronological.length + 2} align="center" sx={{ py: 3 }}>No PO attainment data across these years yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default TrendTab;
