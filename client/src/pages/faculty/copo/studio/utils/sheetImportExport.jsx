import React from 'react';
import * as XLSX from 'xlsx';

export async function parseSpreadsheetFile(file) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) return [];
    const worksheet = workbook.Sheets[firstSheetName];
    return XLSX.utils.sheet_to_json(worksheet, { defval: '' });
}

export function exportRowsToXlsx(rows, sheetName, fileName, colWidths = []) {
    const ws = XLSX.utils.json_to_sheet(rows);
    if (colWidths.length > 0) {
        ws['!cols'] = colWidths.map((wch) => ({ wch }));
    }
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    const safeFile = String(fileName || 'export').replace(/[^a-zA-Z0-9_\-\.]/g, '_');
    XLSX.writeFile(wb, safeFile.endsWith('.xlsx') ? safeFile : `${safeFile}.xlsx`);
}

export function getCellByAliases(row, aliases = []) {
    if (!row || typeof row !== 'object') return '';
    const normalizedMap = new Map();
    Object.keys(row).forEach((k) => {
        const clean = String(k).toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!normalizedMap.has(clean)) {
            normalizedMap.set(clean, row[k]);
        }
    });
    for (const alias of aliases) {
        const key = String(alias).toLowerCase().replace(/[^a-z0-9]/g, '');
        if (normalizedMap.has(key)) {
            return normalizedMap.get(key);
        }
    }
    return '';
}

export function parseCoTokens(val) {
    if (val === undefined || val === null || val === '') return [];
    const tokens = String(val)
        .split(/[,;\s/|]+/)
        .map((t) => t.trim().toUpperCase())
        .filter(Boolean);
    const result = [];
    tokens.forEach((tok) => {
        const m = tok.match(/^CO?(\d+)$/i) || tok.match(/^(\d+)$/);
        if (m && m[1]) {
            const label = `CO${m[1]}`;
            if (!result.includes(label)) result.push(label);
        }
    });
    return result;
}

export function formatExcelDate(val) {
    if (val === undefined || val === null || val === '') return '';
    if (typeof val === 'number' && val > 20000) {
        const parsed = XLSX.SSF.parse_date_code(val);
        if (parsed && parsed.y && parsed.m && parsed.d) {
            return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
        }
    }
    const s = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
        return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    }
    return s;
}

export function printTableDocument({ title, subtitle, meta = [], columns = [], rows = [] }) {
    const esc = (v) => String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 24px; }
  h1 { font-size: 18px; margin: 0 0 4px 0; color: #0f172a; }
  .sub { font-size: 12px; color: #475569; margin-bottom: 10px; }
  .meta { display: flex; flex-wrap: wrap; gap: 14px; font-size: 11.5px; color: #334155; background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 6px; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
  th, td { border: 1px solid #94a3b8; padding: 7px 9px; text-align: left; vertical-align: top; }
  th { background: #f1f5f9; font-weight: 700; text-transform: uppercase; font-size: 10.5px; color: #334155; }
  tr:nth-child(even) td { background: #fafbfc; }
  @media print { body { margin: 12px; } }
</style>
</head>
<body>
  <h1>${esc(title)}</h1>
  ${subtitle ? `<div class="sub">${esc(subtitle)}</div>` : ''}
  ${meta.length > 0 ? `<div class="meta">${meta.map((m) => `<span><strong>${esc(m.label)}:</strong> ${esc(m.value)}</span>`).join('')}</div>` : ''}
  <table>
    <thead>
      <tr>${columns.map((c) => `<th>${esc(c.label)}</th>`).join('')}</tr>
    </thead>
    <tbody>
      ${rows.length === 0
        ? `<tr><td colspan="${columns.length}" style="text-align:center;color:#64748b;padding:16px;">No records available.</td></tr>`
        : rows.map((r) => `<tr>${columns.map((c) => `<td>${esc(r[c.key] ?? '')}</td>`).join('')}</tr>`).join('')
      }
    </tbody>
  </table>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (doc) {
        doc.open();
        doc.write(html);
        doc.close();
        iframe.contentWindow.focus();
        setTimeout(() => {
            iframe.contentWindow.print();
            setTimeout(() => {
                if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            }, 1000);
        }, 200);
    }
}

export function ImportConfirmModal({
    isOpen,
    title,
    fileName,
    rows,
    columns,
    existingCount,
    importMode,
    setImportMode,
    onCancel,
    onConfirm
}) {
    if (!isOpen) return null;
    const previewRows = rows.slice(0, 6);

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(15, 23, 42, 0.58)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 1100,
            backdropFilter: 'blur(2px)', padding: 16
        }}>
            <div style={{
                background: '#ffffff', borderRadius: 12, width: '760px', maxWidth: '96vw',
                maxHeight: '88vh', display: 'flex', flexDirection: 'column',
                boxShadow: '0 24px 48px rgba(15, 23, 42, 0.22)', border: '1px solid #cbd5e1',
                overflow: 'hidden'
            }}>
                <div style={{
                    padding: '16px 22px', borderBottom: '1px solid #e2e8f0',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    background: '#f8fafc'
                }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a' }}>{title}</h3>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            File: <strong>{fileName}</strong> • {rows.length} row{rows.length !== 1 ? 's' : ''} parsed
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        style={{ background: 'none', border: 'none', fontSize: 22, color: '#64748b', cursor: 'pointer', lineHeight: 1 }}
                    >×</button>
                </div>

                <div style={{ padding: '18px 22px', overflowY: 'auto', flex: 1 }}>
                    {/* Import Mode Selection */}
                    <div style={{ marginBottom: 16 }}>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', textTransform: 'uppercase', marginBottom: 8 }}>
                            Choose how to apply uploaded rows ({existingCount} existing row{existingCount !== 1 ? 's' : ''} currently in table):
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                            <label style={{
                                display: 'flex', alignItems: 'flex-start', gap: 10, padding: '11px 14px',
                                borderRadius: 8, cursor: 'pointer',
                                border: importMode === 'append' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                                background: importMode === 'append' ? '#eff6ff' : '#ffffff'
                            }}>
                                <input
                                    type="radio"
                                    name="importMode"
                                    value="append"
                                    checked={importMode === 'append'}
                                    onChange={() => setImportMode('append')}
                                    style={{ marginTop: 3, accentColor: '#2563eb' }}
                                />
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Add to Existing Data</div>
                                    <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>
                                        Appends the {rows.length} uploaded row{rows.length !== 1 ? 's' : ''} after existing rows.
                                    </div>
                                </div>
                            </label>

                            <label style={{
                                display: 'flex', alignItems: 'flex-start', gap: 10, padding: '11px 14px',
                                borderRadius: 8, cursor: 'pointer',
                                border: importMode === 'replace' ? '2px solid #dc2626' : '1px solid #cbd5e1',
                                background: importMode === 'replace' ? '#fef2f2' : '#ffffff'
                            }}>
                                <input
                                    type="radio"
                                    name="importMode"
                                    value="replace"
                                    checked={importMode === 'replace'}
                                    onChange={() => setImportMode('replace')}
                                    style={{ marginTop: 3, accentColor: '#dc2626' }}
                                />
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 700, color: '#991b1b' }}>Replace Existing Data</div>
                                    <div style={{ fontSize: 11.5, color: '#7f1d1d', marginTop: 2 }}>
                                        Clears all {existingCount} existing row{existingCount !== 1 ? 's' : ''} and replaces with uploaded rows.
                                    </div>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Preview Table */}
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', textTransform: 'uppercase', marginBottom: 8 }}>
                        Data Preview {rows.length > previewRows.length ? `(Showing first ${previewRows.length} of ${rows.length} rows)` : ''}
                    </div>
                    <div style={{ overflowX: 'auto', border: '1px solid #94a3b8', borderRadius: 8 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                            <thead style={{ background: '#f1f5f9' }}>
                                <tr>
                                    {columns.map((c) => (
                                        <th key={c.key} style={{ padding: '8px 10px', textAlign: 'left', borderBottom: '2px solid #94a3b8', borderRight: '1px solid #cbd5e1', fontSize: 11, color: '#334155', whiteSpace: 'nowrap' }}>
                                            {c.label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {previewRows.map((r, idx) => (
                                    <tr key={idx} style={{ background: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                                        {columns.map((c) => (
                                            <td key={c.key} style={{ padding: '7px 10px', borderBottom: '1px solid #cbd5e1', borderRight: '1px solid #cbd5e1', color: '#1e293b' }}>
                                                {String(r[c.key] ?? '—')}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div style={{
                    padding: '14px 22px', borderTop: '1px solid #e2e8f0',
                    display: 'flex', justifyContent: 'flex-end', gap: 10, background: '#f8fafc'
                }}>
                    <button
                        type="button"
                        onClick={onCancel}
                        style={{ padding: '8px 16px', background: '#ffffff', color: '#334155', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        style={{
                            padding: '8px 18px',
                            background: importMode === 'replace' ? '#dc2626' : '#0a4d68',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: 6,
                            fontSize: 13,
                            fontWeight: 700,
                            cursor: 'pointer'
                        }}
                    >
                        {importMode === 'replace' ? `Confirm & Replace (${rows.length})` : `Confirm & Add (${rows.length})`}
                    </button>
                </div>
            </div>
        </div>
    );
}
