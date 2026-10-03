// client/src/pages/student/MyFees.tsx
import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, Card, CardContent, Grid, Button, TextField, MenuItem
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import axios from 'axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getCurrentAcademicYear } from '../../utils/academicYear';

const getViewableAcademicYears = () => {
  const years = [];
  const current = new Date().getFullYear();
  for (let i = -2; i < 6; i++) years.push(`${current - i}-${current - i + 1}`);
  return years;
};
const getDefaultAcademicYear = getCurrentAcademicYear;

const TYPE_COLORS: Record<string, 'success' | 'info' | 'warning'> = { Payment: 'success', Scholarship: 'info', Refund: 'warning' };

const MyFees = () => {
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [ledger, setLedger] = useState<any>(null);
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    axios.get('/api/fees/my-payments', { headers: { Authorization: `Bearer ${token}` }, params: { academicYear } })
      .then((res) => setLedger(res.data))
      .catch((err) => console.error(err));
  }, [token, academicYear]);

  return (
    <Box>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #fees-print, #fees-print * { visibility: visible; }
          #fees-print { position: absolute; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <Box className="no-print" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>My Fees</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField select size="small" label="Academic Year" sx={{ width: 160 }} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
            {getViewableAcademicYears().map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
          </TextField>
          <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>Print Statement</Button>
        </Box>
      </Box>

      <Box id="fees-print">
        <Typography variant="subtitle1" sx={{ mb: 2 }}>Academic Year: {academicYear}</Typography>

        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card variant="outlined"><CardContent>
              <Typography variant="h4" fontWeight="bold">{ledger ? ledger.totalFee.toFixed(2) : '-'}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Total Fee</Typography>
            </CardContent></Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card sx={{ bgcolor: 'success.main', color: 'white' }}><CardContent>
              <Typography variant="h4" fontWeight="bold">{ledger ? ledger.paid.toFixed(2) : '-'}</Typography>
              <Typography variant="subtitle2">Paid</Typography>
            </CardContent></Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Card sx={{ bgcolor: ledger?.balance > 0 ? 'error.main' : 'grey.300', color: ledger?.balance > 0 ? 'white' : 'text.primary' }}><CardContent>
              <Typography variant="h4" fontWeight="bold">{ledger ? ledger.balance.toFixed(2) : '-'}</Typography>
              <Typography variant="subtitle2">Balance Due</Typography>
            </CardContent></Card>
          </Grid>
        </Grid>

        <Typography variant="h6" sx={{ mb: 1 }}>Payment History</Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell><strong>Receipt No.</strong></TableCell>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell><strong>Type</strong></TableCell>
                <TableCell><strong>Mode</strong></TableCell>
                <TableCell><strong>Amount</strong></TableCell>
                <TableCell><strong>Remarks</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ledger?.payments.map((p: any) => (
                <TableRow key={p.id} hover>
                  <TableCell>{p.receiptNo}</TableCell>
                  <TableCell>{new Date(p.paymentDate).toLocaleDateString()}</TableCell>
                  <TableCell><Chip size="small" label={p.type} color={TYPE_COLORS[p.type]} variant="outlined" /></TableCell>
                  <TableCell>{p.paymentMode}</TableCell>
                  <TableCell>{p.amount.toFixed(2)}</TableCell>
                  <TableCell>{p.remarks || '-'}</TableCell>
                </TableRow>
              ))}
              {(!ledger || ledger.payments.length === 0) && (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3 }}>No payment records for this academic year.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default MyFees;
