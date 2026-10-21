// server/src/utils/fpmsAppraisalScoring.ts
// Pure scoring for the Annexure 2 self-appraisal workbook. Mirrors the Excel
// formulas encoded in fpmsAppraisalTemplate.ts so FIMS and the exported
// workbook always agree. Nothing here touches the database.
import {
  APPRAISAL_TABLES, AppraisalTableDef, CADRE_INDEX, FORM_META, GRADE_BANDS, QUALITATIVE_TOPICS, QUALITATIVE_MAX, Triple,
} from "../config/fpmsAppraisalTemplate";

export type CellValue = string | number | null;
export type AppraisalRow = Record<string, CellValue>;

export interface AppraisalFormData {
  version: 1;
  header: { academicYear: string; facultyName: string; department: string; designation: string; email: string };
  tables: Record<string, AppraisalRow[]>;
  params: Record<string, number | null>; // operational parameter / self score; null = use the automatic value
  qualitative: { score: number | null; narrative: string }[];
  sources?: Record<string, string>; // where auto-filled rows came from, per table
  autoFilledAt?: string;
}

export interface KpiScoreResult {
  code: string;
  kpiId: string;
  form: string;
  paramValue: number; // value used as the operational parameter / metric
  autoParam: number | null; // value FIMS would use if the faculty does not override it
  score: number;
  maxMarks: number;
  overflow: number; // entries that do not fit the template table (listed in the Annexure sheet)
}

export interface AppraisalScoreSummary {
  kpis: KpiScoreResult[];
  forms: { form: string; title: string; score: number; max: number }[];
  quantitative: number;
  qualitative: number;
  total: number;
  grade: string;
  performance: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function isFilled(v: CellValue | undefined): boolean {
  return v !== null && v !== undefined && String(v).trim() !== "";
}

export function toNumber(v: CellValue | undefined): number | null {
  if (v === null || v === undefined || String(v).trim() === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[, ]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function rowIsEmpty(def: AppraisalTableDef, row: AppraisalRow): boolean {
  return def.columns.every((c) => !isFilled(row[c.col]));
}

export function cleanRows(def: AppraisalTableDef, rows: AppraisalRow[] | undefined): AppraisalRow[] {
  return (rows || []).filter((r) => r && !rowIsEmpty(def, r));
}

// Squeeze an unbounded list of entries into the fixed rows the template has
// for this table. When it overflows, the highest-value entries are kept and the
// last template row becomes a summary of the rest (numbers summed/averaged so
// totals and averages in the workbook stay right); the full list goes to the
// Annexure sheet.
export function fitRows(def: AppraisalTableDef, rows: AppraisalRow[]): { rows: AppraisalRow[]; overflow: AppraisalRow[] } {
  const capacity = def.lastRow - def.firstRow + 1;
  let list = cleanRows(def, rows);
  if (def.fixedRows) return { rows: list.slice(0, capacity), overflow: [] };
  if (list.length <= capacity) return { rows: list, overflow: [] };

  if (def.priority) {
    const { col, order } = def.priority;
    const rank = (r: AppraisalRow) => {
      const i = order.findIndex((o) => o.trim().toLowerCase() === String(r[col] ?? "").trim().toLowerCase());
      return i === -1 ? order.length : i;
    };
    list = [...list].sort((a, b) => rank(a) - rank(b));
  }

  if (def.rule.type === "weighted") {
    // Weighted tables count categories per row, so a merged summary row would
    // lose its category - keep the top entries and move the rest to the Annexure.
    return { rows: list.slice(0, capacity), overflow: list.slice(capacity) };
  }

  const kept = list.slice(0, capacity - 1);
  const rest = list.slice(capacity - 1);
  const summary: AppraisalRow = {};
  const firstText = def.columns.find((c) => (c.kind || "text") === "text");
  if (firstText) summary[firstText.col] = `${rest.length} more entries (listed in the Annexure sheet)`;
  for (const c of def.columns) {
    if (!c.aggregate) continue;
    const nums = rest.map((r) => toNumber(r[c.col])).filter((n): n is number => n !== null);
    if (nums.length === 0) continue;
    const sum = nums.reduce((s, n) => s + n, 0);
    summary[c.col] = c.aggregate === "sum" ? sum : sum / nums.length;
  }
  return { rows: [...kept, summary], overflow: rest };
}

export function cadreIndex(cadre: string): number {
  return CADRE_INDEX[cadre] ?? 2;
}

// The value the workbook would use if the faculty leaves the parameter as-is.
export function autoParamValue(def: AppraisalTableDef, rows: AppraisalRow[]): number | null {
  const list = cleanRows(def, rows);
  if (def.param.kind === "counta") return null;
  if (def.code === "B3") {
    const h = list[1] ? toNumber(list[1]["G"]) : null;
    return h ?? 0;
  }
  return list.length;
}

export function effectiveParam(def: AppraisalTableDef, form: AppraisalFormData): number {
  const override = form.params?.[def.code];
  if (override !== null && override !== undefined && Number.isFinite(Number(override))) return Number(override);
  return autoParamValue(def, form.tables?.[def.code] || []) ?? 0;
}

function pick(t: Triple, c: number) {
  return t[c] ?? 0;
}

export function scoreTable(def: AppraisalTableDef, form: AppraisalFormData, cadre: string): KpiScoreResult {
  const c = cadreIndex(cadre);
  const fitted = fitRows(def, form.tables?.[def.code] || []);
  const rows = fitted.rows;
  const param = effectiveParam(def, form);
  let score = 0;
  let paramValue = param;

  const rule = def.rule;
  if (rule.type === "countLookup") {
    // =IFERROR(OFFSET(.., MATCH(param, labels, 0), ..), <last row>) - an exact
    // label match picks that row, anything else (">N", decimals) the last row.
    const n = def.param.kind === "counta" ? rows.filter((r) => isFilled(r["F"])).length : param;
    paramValue = n;
    const i = rule.labels.indexOf(n);
    score = pick(i === -1 ? rule.fallback : rule.values[i], c);
  } else if (rule.type === "threshold") {
    let metric: number;
    if (rule.metric.kind === "param") {
      metric = def.param.kind === "counta" ? rows.filter((r) => isFilled(r["F"])).length : param;
    } else {
      const col = rule.metric.col;
      const nums = rows.map((r) => toNumber(r[col])).filter((x): x is number => x !== null);
      // Empty AVERAGE() would be #DIV/0! in Excel; the exporter writes a 0 in that case.
      metric = nums.length === 0 ? 0 : rule.metric.kind === "sum" ? nums.reduce((s, x) => s + x, 0) : nums.reduce((s, x) => s + x, 0) / nums.length;
    }
    paramValue = metric;
    const step = rule.steps.find((s) => metric >= s.min);
    score = pick(step ? step.value : rule.otherwise, c);
  } else if (rule.type === "weighted") {
    let sum = 0;
    for (const r of rows) {
      const key = Object.keys(rule.weights).find((k) => k.toLowerCase() === String(r[rule.col] ?? "").toLowerCase());
      if (key) sum += pick(rule.weights[key], c);
    }
    paramValue = sum;
    score = Math.min(sum, pick(rule.cap, c));
  } else if (rule.type === "selfCapped") {
    score = param === 0 ? 0 : Math.min(param, pick(rule.caps, c));
  }

  return {
    code: def.code,
    kpiId: def.kpiId,
    form: def.form,
    paramValue: round2(paramValue),
    autoParam: autoParamValue(def, form.tables?.[def.code] || []),
    score: round2(score),
    maxMarks: 0,
    overflow: fitted.overflow.length,
  };
}

export function gradeFor(total: number) {
  return GRADE_BANDS.find((b) => total >= b.min) || GRADE_BANDS[GRADE_BANDS.length - 1];
}

export function scoreAppraisalForm(
  form: AppraisalFormData,
  cadre: string,
  maxMarksFor: (kpiId: string) => number
): AppraisalScoreSummary {
  const kpis = APPRAISAL_TABLES.map((def) => ({ ...scoreTable(def, form, cadre), maxMarks: maxMarksFor(def.kpiId) }));
  const forms = FORM_META.map((f) => {
    const list = kpis.filter((k) => k.form === f.form);
    return {
      form: f.form,
      title: f.title,
      score: round2(list.reduce((s, k) => s + k.score, 0)),
      max: list.reduce((s, k) => s + k.maxMarks, 0),
    };
  });
  const quantitative = round2(forms.reduce((s, f) => s + f.score, 0));
  const qualitative = round2(
    (form.qualitative || []).slice(0, QUALITATIVE_TOPICS.length).reduce((s, q) => s + Math.max(0, Math.min(QUALITATIVE_MAX, Number(q?.score) || 0)), 0)
  );
  // Home!C22: =0.75*(SUM(E27:E31)+(0.25*E32))
  const total = round2(0.75 * (quantitative + 0.25 * qualitative));
  const band = gradeFor(total);
  return { kpis, forms, quantitative, qualitative, total, grade: band.grade, performance: band.performance };
}

export function emptyFormData(header: AppraisalFormData["header"]): AppraisalFormData {
  return {
    version: 1,
    header,
    tables: Object.fromEntries(APPRAISAL_TABLES.map((t) => [t.code, []])),
    params: {},
    qualitative: QUALITATIVE_TOPICS.map(() => ({ score: null, narrative: "" })),
  };
}

// Accepts whatever the client sends and keeps only known tables/columns.
export function sanitizeFormData(input: any, fallbackHeader: AppraisalFormData["header"]): AppraisalFormData {
  const out = emptyFormData({ ...fallbackHeader, ...(input?.header || {}) });
  for (const k of Object.keys(out.header) as (keyof AppraisalFormData["header"])[]) {
    out.header[k] = String(out.header[k] ?? "").slice(0, 200);
  }
  for (const def of APPRAISAL_TABLES) {
    const rows = Array.isArray(input?.tables?.[def.code]) ? input.tables[def.code] : [];
    out.tables[def.code] = rows.slice(0, 200).map((r: any) => {
      const row: AppraisalRow = {};
      for (const c of def.columns) {
        const v = r?.[c.col];
        if (v === null || v === undefined || v === "") continue;
        if ((c.kind || "text") === "text") row[c.col] = String(v).slice(0, 2000);
        else {
          const n = toNumber(v);
          if (n !== null) row[c.col] = n;
        }
      }
      return row;
    });
    const p = input?.params?.[def.code];
    out.params[def.code] = p === null || p === undefined || p === "" || !Number.isFinite(Number(p)) ? null : Number(p);
  }
  out.qualitative = QUALITATIVE_TOPICS.map((_t, i) => {
    const q = input?.qualitative?.[i] || {};
    const s = q.score === null || q.score === undefined || q.score === "" ? null : Number(q.score);
    return {
      score: s === null || !Number.isFinite(s) ? null : Math.max(0, Math.min(QUALITATIVE_MAX, s)),
      narrative: String(q.narrative || "").slice(0, 5000),
    };
  });
  if (input?.sources && typeof input.sources === "object") out.sources = input.sources;
  if (input?.autoFilledAt) out.autoFilledAt = String(input.autoFilledAt);
  return out;
}
