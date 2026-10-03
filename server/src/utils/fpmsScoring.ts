// server/src/utils/fpmsScoring.ts
// Pure, testable FPMS scoring functions - mirrors the existing
// attainmentCalculator.ts precedent (CO-PO module) of keeping scoring math
// outside the controller. Nothing here touches the database.
import { Cadre, getMaxMarks, FPMS_KPIS, FPMS_QUALITATIVE_PARAMS } from "../config/fpmsKpiConfig";

export function computeKpiScore(pct: number | null | undefined, kpiId: string, cadre: Cadre): number {
  if (pct === null || pct === undefined) return 0;
  const maxMarks = getMaxMarks(kpiId, cadre);
  return (Math.max(0, Math.min(100, pct)) / 100) * maxMarks;
}

export function computeQuantTotal(kpiScores: { score: number | null | undefined }[]): number {
  return kpiScores.reduce((sum, k) => sum + (k.score || 0), 0);
}

export function computeQualTotal(qualScores: { score: number | null | undefined; maxMarks: number }[]): number {
  return qualScores.reduce((sum, q) => sum + (q.score || 0), 0);
}

export function computeFinalScore(quantScore: number, qualScore: number): number {
  return 0.75 * quantScore + 0.25 * qualScore;
}

export function gradeFromScore(score: number): "A+" | "A" | "B+" | "B" | "C" {
  if (score > 80) return "A+";
  if (score >= 61) return "A";
  if (score >= 46) return "B+";
  if (score >= 31) return "B";
  return "C";
}

export function standingFromGrade(grade: string): string {
  switch (grade) {
    case "A+":
      return "Outstanding";
    case "A":
      return "Excellent";
    case "B+":
      return "Good";
    case "B":
      return "Needs Improvement";
    default:
      return "Unsatisfactory";
  }
}

export const TOTAL_KPI_COUNT = FPMS_KPIS.length;
export const TOTAL_QUALITATIVE_PARAM_COUNT = FPMS_QUALITATIVE_PARAMS.length;
