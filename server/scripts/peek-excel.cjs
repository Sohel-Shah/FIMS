// scripts/peek-excel.cjs
const XLSX = require('xlsx');
const path = require('path');

const BASE = path.resolve(__dirname, '../..');

const FILES = [
  path.join(BASE, 'Mech-Faculty-Master(Main Sheet) (1).xlsx'),
  path.join(BASE, 'MED-Publications (2).xlsx'),
  path.join(BASE, 'Patent (2).xlsx'),
  path.join(BASE, 'R&D Projects (1).xlsx'),
  path.join(BASE, 'Consultancy.xlsx'),
];

for (const file of FILES) {
  console.log('\n\n========================================================');
  console.log('FILE:', path.basename(file));
  console.log('========================================================');

  let wb;
  try {
    wb = XLSX.readFile(file, { cellDates: true });
  } catch (e) {
    console.log('  ERROR reading file:', e.message);
    continue;
  }

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { defval: null, raw: false });
    console.log(`\n  --- Sheet: "${sheetName}" (${rows.length} rows) ---`);
    if (rows.length === 0) { console.log('  (empty)'); continue; }
    console.log('  HEADERS:', JSON.stringify(Object.keys(rows[0])));
    rows.slice(0, 3).forEach((r, i) => console.log(`  ROW ${i + 1}:`, JSON.stringify(r)));
  }
}
