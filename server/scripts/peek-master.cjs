// scripts/peek-master.cjs  – print all sheets of the Master faculty file
const XLSX = require('xlsx');
const path = require('path');

const file = path.resolve(__dirname, '../../Mech-Faculty-Master(Main Sheet) (1).xlsx');
const wb = XLSX.readFile(file, { cellDates: true });

for (const sn of wb.SheetNames) {
  const ws = wb.Sheets[sn];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: null, raw: false });
  console.log(`\n=== Sheet: "${sn}" | ${rows.length} rows ===`);
  if (!rows.length) { console.log('  (empty)'); continue; }
  console.log('HEADERS:', JSON.stringify(Object.keys(rows[0])));
  rows.slice(0, 2).forEach((r, i) => console.log(`ROW${i+1}:`, JSON.stringify(r)));
}
