// scripts/peek-pub-patent.cjs
const XLSX = require('xlsx');
const path = require('path');

const BASE = path.resolve(__dirname, '../..');
const FILES = [
  path.join(BASE, 'MED-Publications (2).xlsx'),
  path.join(BASE, 'Patent (2).xlsx'),
];

for (const file of FILES) {
  const wb = XLSX.readFile(file, { cellDates: true });
  console.log('\n\n===== FILE:', path.basename(file), '=====');
  for (const sn of wb.SheetNames) {
    const ws = wb.Sheets[sn];
    const rows = XLSX.utils.sheet_to_json(ws, { defval: null, raw: false });
    console.log(`\n  Sheet: "${sn}" | ${rows.length} rows`);
    if (!rows.length) { console.log('  (empty)'); continue; }
    console.log('  HEADERS:', JSON.stringify(Object.keys(rows[0])));
    rows.slice(0, 3).forEach((r, i) => console.log(`  ROW${i+1}:`, JSON.stringify(r)));
  }
}
