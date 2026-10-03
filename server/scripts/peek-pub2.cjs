// scripts/peek-pub2.cjs – look at MED-Publications sheet structures
const XLSX = require('xlsx');
const path = require('path');

const BASE = path.resolve(__dirname, '../..');
const file = path.join(BASE, 'MED-Publications (2).xlsx');
const wb = XLSX.readFile(file, { cellDates: true });

console.log('Sheet names:', wb.SheetNames);

for (const sn of wb.SheetNames) {
  const ws = wb.Sheets[sn];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: null, raw: false });
  console.log(`\n=== "${sn}" | ${rows.length} rows ===`);
  if (!rows.length) { console.log('  (empty)'); continue; }
  console.log('HEADERS:', JSON.stringify(Object.keys(rows[0])));
  rows.slice(0, 4).forEach((r, i) => console.log(`ROW${i+1}:`, JSON.stringify(r)));
}
