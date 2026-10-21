// server/src/services/fpmsAppraisalExcel.ts
// Writes a faculty's appraisal into the official Annexure 2 workbook
// (server/templates/Faculty_Appraisal_Form.xlsx). The template is edited at the
// XML level - only the input cells' values change - so every style, merged
// cell, drop-down, formula, print setting and the logo stay exactly as the
// institute designed them. Excel recalculates all scores when the file opens.
import fs from "fs";
import path from "path";
import JSZip from "jszip";
import {
  APPRAISAL_TABLES, AppraisalTableDef, HOME_CELLS, HOME_DESIGNATION_VALUE, QUALITATIVE_TOPICS,
} from "../config/fpmsAppraisalTemplate";
import { AppraisalFormData, AppraisalRow, CellValue, cleanRows, effectiveParam, fitRows, toNumber } from "../utils/fpmsAppraisalScoring";

const TEMPLATE_PATH = path.resolve(__dirname, "../../templates/Faculty_Appraisal_Form.xlsx");

// Sheet name -> part, from xl/workbook.xml + its rels in the template.
const SHEET_FILES: Record<string, string> = {
  Home: "xl/worksheets/sheet1.xml",
  "Form 2A": "xl/worksheets/sheet2.xml",
  "Form 2B": "xl/worksheets/sheet3.xml",
  "Form 2C": "xl/worksheets/sheet4.xml",
  "Form 2D": "xl/worksheets/sheet5.xml",
  "Form 2E": "xl/worksheets/sheet6.xml",
  "Form 2F": "xl/worksheets/sheet7.xml",
  "Form 2F O": "xl/worksheets/sheet8.xml",
};

const escapeXml = (s: string) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function colToNum(col: string) {
  return col.split("").reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
}

function splitRef(ref: string) {
  const m = ref.match(/^([A-Z]+)(\d+)$/);
  if (!m) throw new Error(`Bad cell ref ${ref}`);
  return { col: m[1], row: parseInt(m[2], 10) };
}

function cellXml(ref: string, attrs: string, value: CellValue) {
  // Keep the template's style (s="..") and drop any type/value it had.
  const style = (attrs.match(/\ss="\d+"/) || [""])[0];
  if (value === null || value === undefined || String(value) === "") return `<c r="${ref}"${style}/>`;
  if (typeof value === "number" && Number.isFinite(value)) return `<c r="${ref}"${style}><v>${value}</v></c>`;
  return `<c r="${ref}"${style} t="inlineStr"><is><t xml:space="preserve">${escapeXml(String(value))}</t></is></c>`;
}

// Sets one cell's value in a worksheet XML string, creating the row/cell in
// column order if the template does not already have it.
export function setCell(xml: string, ref: string, value: CellValue): string {
  const { col, row } = splitRef(ref);
  const rowRe = new RegExp(`<row r="${row}"(?=[\\s>/])([^>]*?)(\\/>|>([\\s\\S]*?)<\\/row>)`);
  const rowMatch = xml.match(rowRe);

  if (!rowMatch) {
    const newRow = `<row r="${row}">${cellXml(ref, "", value)}</row>`;
    const rows = [...xml.matchAll(/<row r="(\d+)"/g)];
    const next = rows.find((m) => parseInt(m[1], 10) > row);
    if (next && next.index !== undefined) return xml.slice(0, next.index) + newRow + xml.slice(next.index);
    return xml.replace("</sheetData>", () => `${newRow}</sheetData>`).replace("<sheetData/>", () => `<sheetData>${newRow}</sheetData>`);
  }

  const rowAttrs = rowMatch[1];
  const inner = rowMatch[3] ?? "";
  const cellRe = new RegExp(`<c r="${ref}"(?=[\\s>/])([^>]*?)(\\/>|>[\\s\\S]*?<\\/c>)`);
  let newInner: string;
  let newRowAttrs = rowAttrs;
  const cellMatch = inner.match(cellRe);
  if (cellMatch) {
    const attrs = cellMatch[1].endsWith("/") ? cellMatch[1].slice(0, -1) : cellMatch[1];
    const replacement = cellXml(ref, attrs, value);
    newInner = inner.replace(cellRe, () => replacement);
  } else {
    const target = colToNum(col);
    const cells = [...inner.matchAll(/<c r="([A-Z]+)\d+"/g)];
    const after = cells.find((m) => colToNum(m[1]) > target);
    const xmlCell = cellXml(ref, "", value);
    newInner = after && after.index !== undefined ? inner.slice(0, after.index) + xmlCell + inner.slice(after.index) : inner + xmlCell;
    newRowAttrs = rowAttrs.replace(/\sspans="[^"]*"/, ""); // spans is only a hint; drop it rather than risk a wrong one
  }
  const attrsClean = newRowAttrs.endsWith("/") ? newRowAttrs.slice(0, -1) : newRowAttrs;
  const newRowXml = `<row r="${row}"${attrsClean}>${newInner}</row>`;
  return xml.replace(rowRe, () => newRowXml);
}

// Formula results cached by the template would be stale once inputs change;
// remove them so Excel/LibreOffice compute fresh values on open.
function stripCachedFormulaValues(xml: string): string {
  return xml.replace(/<c\b([^>]*?)(?<!\/)>([\s\S]*?)<\/c>/g, (whole, attrs: string, inner: string) => {
    if (!inner.includes("<f")) return whole;
    const cleanAttrs = attrs.replace(/\st="[^"]*"/, "");
    const cleanInner = inner.replace(/<v>[\s\S]*?<\/v>/, "").replace(/<v\/>/, "");
    return `<c${cleanAttrs}>${cleanInner}</c>`;
  });
}

function rowValue(def: AppraisalTableDef, row: AppraisalRow | undefined, col: string): CellValue {
  if (!row) return null;
  const c = def.columns.find((x) => x.col === col);
  const v = row[col];
  if (c?.computed) {
    const given = toNumber(v);
    if (given !== null) return given;
    // A5: % conducted = conducted / scheduled; A10: pass % = passed / appeared
    const den = toNumber(row["J"]);
    const num = toNumber(row["K"]);
    return den && num !== null ? Math.round((num / den) * 10000) / 10000 : null;
  }
  if (v === null || v === undefined || v === "") return null;
  if ((c?.kind || "text") === "text") return String(v);
  return toNumber(v);
}

function writeTable(xml: string, def: AppraisalTableDef, form: AppraisalFormData): string {
  if (def.fixedRows) {
    // B3: one row per metric; H32 already holds =G32-F32 in the template.
    const rows = form.tables[def.code] || [];
    def.fixedRows.forEach((fr, i) => {
      const r = rows[i] || {};
      const start = toNumber(r["F"]);
      const end = toNumber(r["G"]);
      xml = setCell(xml, `F${fr.row}`, start);
      xml = setCell(xml, `G${fr.row}`, end);
      if (fr.row !== 32) xml = setCell(xml, `H${fr.row}`, start !== null && end !== null ? end - start : null);
      xml = setCell(xml, `I${fr.row}`, r["I"] ? String(r["I"]) : null);
    });
  } else {
    const { rows } = fitRows(def, form.tables[def.code] || []);
    for (let i = 0; i <= def.lastRow - def.firstRow; i++) {
      for (const c of def.columns) xml = setCell(xml, `${c.col}${def.firstRow + i}`, rowValue(def, rows[i], c.col));
    }
    // AVERAGE() over an empty column is #DIV/0!, which would break every total
    // that depends on it - seed a 0 so an empty table simply scores its minimum.
    if (def.rule.type === "threshold" && def.rule.metric.kind === "avg") {
      const col = def.rule.metric.col;
      const hasNumber = rows.some((r) => rowValue(def, r, col) !== null);
      if (!hasNumber) xml = setCell(xml, `${col}${def.firstRow}`, 0);
    }
  }
  if (def.param.kind === "input" || def.param.kind === "selfScore") {
    xml = setCell(xml, def.param.cell, effectiveParam(def, form));
  }
  return xml;
}

function annexureSheetXml(form: AppraisalFormData): string | null {
  const overflowing = APPRAISAL_TABLES.filter((def) => !def.fixedRows && cleanRows(def, form.tables[def.code]).length > def.lastRow - def.firstRow + 1);
  if (!overflowing.length) return null;

  const lines: CellValue[][] = [
    ["Annexure: complete list of entries for KPI tables with more entries than the form has rows"],
    [`${form.header.facultyName} - ${form.header.academicYear}`],
    [],
  ];
  for (const def of overflowing) {
    lines.push([`${def.kpiId} ${def.title} (${def.sheet})`]);
    lines.push(["Sr. No.", ...def.columns.map((c) => c.label)]);
    cleanRows(def, form.tables[def.code]).forEach((r, i) => {
      lines.push([i + 1, ...def.columns.map((c) => {
        const v = rowValue(def, r, c.col);
        return c.kind === "percent" && typeof v === "number" ? `${Math.round(v * 1000) / 10}%` : v;
      })]);
    });
    lines.push([]);
  }
  const colLetter = (n: number) => {
    let s = "";
    for (n += 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
    return s;
  };
  const rowsXml = lines
    .map((cells, ri) => {
      const r = ri + 1;
      const cx = cells
        .map((v, ci) => (v === null || v === undefined || v === "" ? "" : cellXml(`${colLetter(ci)}${r}`, "", v)))
        .join("");
      return cx ? `<row r="${r}">${cx}</row>` : "";
    })
    .join("");
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/>` +
    `<cols><col min="1" max="1" width="9" customWidth="1"/><col min="2" max="9" width="34" customWidth="1"/></cols>` +
    `<sheetData>${rowsXml}</sheetData></worksheet>`
  );
}

let templateCache: Buffer | null = null;

export async function exportAppraisalWorkbook(form: AppraisalFormData, cadre: string): Promise<Buffer> {
  if (!templateCache) templateCache = fs.readFileSync(TEMPLATE_PATH);
  const zip = await JSZip.loadAsync(templateCache);
  const sheets: Record<string, string> = {};
  for (const [name, part] of Object.entries(SHEET_FILES)) sheets[name] = await zip.file(part)!.async("string");

  // Home
  const h = form.header;
  sheets.Home = setCell(sheets.Home, HOME_CELLS.academicYear, h.academicYear);
  sheets.Home = setCell(sheets.Home, HOME_CELLS.facultyName, h.facultyName);
  sheets.Home = setCell(sheets.Home, HOME_CELLS.department, h.department);
  sheets.Home = setCell(sheets.Home, HOME_CELLS.designation, HOME_DESIGNATION_VALUE[cadre] || HOME_DESIGNATION_VALUE["Assistant Professor"]);
  sheets.Home = setCell(sheets.Home, HOME_CELLS.email, h.email);

  // Forms 2A-2E
  for (const def of APPRAISAL_TABLES) sheets[def.sheet] = writeTable(sheets[def.sheet], def, form);

  // Form 2F scores, Form 2F O scores + narratives
  let hasNarrative = false;
  QUALITATIVE_TOPICS.forEach((topic, i) => {
    const q = form.qualitative[i] || { score: null, narrative: "" };
    sheets["Form 2F"] = setCell(sheets["Form 2F"], topic.scoreCell, q.score);
    if (topic.narrativeScoreCell) sheets["Form 2F O"] = setCell(sheets["Form 2F O"], topic.narrativeScoreCell, q.score);
    if (topic.narrativeCell) {
      sheets["Form 2F O"] = setCell(sheets["Form 2F O"], topic.narrativeCell, q.narrative || null);
      if (q.narrative?.trim()) hasNarrative = true;
    }
  });

  for (const [name, part] of Object.entries(SHEET_FILES)) zip.file(part, sheets[name]);
  for (const part of Object.keys(zip.files).filter((p) => /^xl\/worksheets\/sheet\d+\.xml$/.test(p))) {
    zip.file(part, stripCachedFormulaValues(await zip.file(part)!.async("string")));
  }

  let workbook = await zip.file("xl/workbook.xml")!.async("string");
  workbook = workbook.replace(/<calcPr([^>]*?)\/>/, (_m, a: string) => `<calcPr${a.replace(/\sfullCalcOnLoad="[^"]*"/, "")} fullCalcOnLoad="1"/>`);
  // The narrative sheet is hidden in the template; show it once there is something to read.
  if (hasNarrative) workbook = workbook.replace(/(<sheet name="Form 2F O"[^>]*?)\sstate="hidden"/, "$1");

  const annexure = annexureSheetXml(form);
  if (annexure) {
    zip.file("xl/worksheets/sheet11.xml", annexure);
    workbook = workbook.replace("</sheets>", `<sheet name="Annexure" sheetId="12" r:id="rIdFimsAnnexure"/></sheets>`);
    const rels = await zip.file("xl/_rels/workbook.xml.rels")!.async("string");
    zip.file(
      "xl/_rels/workbook.xml.rels",
      rels.replace("</Relationships>", `<Relationship Id="rIdFimsAnnexure" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet11.xml"/></Relationships>`)
    );
    const types = await zip.file("[Content_Types].xml")!.async("string");
    zip.file(
      "[Content_Types].xml",
      types.replace("</Types>", `<Override PartName="/xl/worksheets/sheet11.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`)
    );
  }
  zip.file("xl/workbook.xml", workbook);

  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

export function appraisalFileName(form: AppraisalFormData): string {
  const safe = (s: string) => s.replace(/[^A-Za-z0-9-]+/g, "_").replace(/^_+|_+$/g, "");
  return `Faculty_Appraisal_${safe(form.header.facultyName) || "Faculty"}_${safe(form.header.academicYear)}.xlsx`;
}
