// server/src/utils/attainmentCalculator.ts
// CO-PO attainment calculation (NBA Criterion 3), ported from the canonical
// algorithm in github.com/atharvw06/CMS (branch "sohel",
// frontend/src/utils/attainmentCalculator.js) — the richest/most NBA-faithful
// of the three attainment formulas found in that repo.
//
// Direct CO attainment: for each exam that has questions tagged to a CO,
// compute the % of enrolled students who scored >= the course's target
// threshold on those questions, then take a marks-weighted average across
// exams (an exam with more totalMarks counts for more).
// Indirect CO attainment: average of student-submitted course-exit ratings
// (1-5 scale) for that CO, scaled to a percentage.
// Overall CO attainment: weighted blend of direct + indirect per the course's
// configured weights, degrading gracefully if one side has no data.
// PO attainment: weighted average of contributing COs' overall attainment,
// weighted by the CO-PO correlation level (0-3).

export interface CourseConfig {
  coTargetPct: number;
  directWeight: number;
  indirectWeight: number;
}

export interface CourseOutcomeInput {
  id: string;
  coNumber: string;
  description: string;
}

export interface ProgramOutcomeInput {
  id: string;
  poId: string;
  description: string;
}

export interface ExamInput {
  id: string;
  examType: string;
  totalMarks: number;
}

export interface QuestionInput {
  questionId: string;
  examId: string;
  maxMarks: number;
  courseOutcomeId: string | null;
}

export interface MarkInput {
  studentId: string;
  questionId: string;
  marksObtained: number;
}

export interface FeedbackInput {
  courseOutcomeId: string;
  rating: number;
}

export interface MappingInput {
  courseOutcomeId: string;
  poId: string;
  correlationLevel: number;
}

export interface CoAttainmentResult {
  id: string;
  coNumber: string;
  description: string;
  direct: number | null;
  indirect: number | null;
  overall: number;
  level: number; // 0-3
  targetMet: boolean;
}

export interface PoAttainmentResult {
  id: string;
  poId: string;
  description: string;
  attainment: number | null;
  level: number; // 0-3
  contributingCOs: { coNumber: string; correlationLevel: number }[];
}

export interface GapResult {
  poId: string;
  description: string;
  attainment: number;
  target: number;
  gap: number;
}

export function levelFromPct(pct: number): number {
  if (pct >= 70) return 3;
  if (pct >= 55) return 2;
  if (pct >= 40) return 1;
  return 0;
}

export function computeCoAttainment(
  courseOutcomes: CourseOutcomeInput[],
  exams: ExamInput[],
  questions: QuestionInput[],
  marks: MarkInput[],
  feedback: FeedbackInput[],
  enrolledStudentIds: string[],
  config: CourseConfig
): CoAttainmentResult[] {
  const markMap = new Map<string, number>();
  for (const m of marks) markMap.set(`${m.studentId}:${m.questionId}`, m.marksObtained);

  return courseOutcomes.map((co) => {
    let weightedSum = 0;
    let weightTotal = 0;

    for (const exam of exams) {
      const examQuestions = questions.filter((q) => q.examId === exam.id && q.courseOutcomeId === co.id);
      if (examQuestions.length === 0 || enrolledStudentIds.length === 0) continue;

      const coMaxInExam = examQuestions.reduce((s, q) => s + q.maxMarks, 0);
      if (coMaxInExam <= 0) continue;

      let studentsAtTarget = 0;
      for (const studentId of enrolledStudentIds) {
        const obtained = examQuestions.reduce(
          (s, q) => s + (markMap.get(`${studentId}:${q.questionId}`) ?? 0),
          0
        );
        const pct = (obtained / coMaxInExam) * 100;
        if (pct >= config.coTargetPct) studentsAtTarget++;
      }

      const examPct = (studentsAtTarget / enrolledStudentIds.length) * 100;
      weightedSum += examPct * exam.totalMarks;
      weightTotal += exam.totalMarks;
    }

    const direct = weightTotal > 0 ? weightedSum / weightTotal : null;

    const coFeedback = feedback.filter((f) => f.courseOutcomeId === co.id);
    const indirect =
      coFeedback.length > 0
        ? (coFeedback.reduce((s, f) => s + f.rating, 0) / coFeedback.length / 5) * 100
        : null;

    let overall: number;
    if (direct !== null && indirect !== null) {
      overall = direct * (config.directWeight / 100) + indirect * (config.indirectWeight / 100);
    } else if (direct !== null) {
      overall = direct;
    } else if (indirect !== null) {
      overall = indirect;
    } else {
      overall = 0;
    }
    overall = Math.round(overall * 100) / 100;

    return {
      id: co.id,
      coNumber: co.coNumber,
      description: co.description,
      direct: direct !== null ? Math.round(direct * 100) / 100 : null,
      indirect: indirect !== null ? Math.round(indirect * 100) / 100 : null,
      overall,
      level: levelFromPct(overall),
      targetMet: overall >= config.coTargetPct
    };
  });
}

export function computePoAttainment(
  programOutcomes: ProgramOutcomeInput[],
  mappings: MappingInput[],
  coResults: CoAttainmentResult[],
  _config: CourseConfig
): PoAttainmentResult[] {
  return programOutcomes.map((po) => {
    const relevantMappings = mappings.filter((m) => m.poId === po.id && m.correlationLevel > 0);
    if (relevantMappings.length === 0) {
      return { id: po.id, poId: po.poId, description: po.description, attainment: null, level: 0, contributingCOs: [] };
    }

    let weightedSum = 0;
    let weightTotal = 0;
    const contributingCOs: { coNumber: string; correlationLevel: number }[] = [];

    for (const m of relevantMappings) {
      const co = coResults.find((c) => c.id === m.courseOutcomeId);
      if (!co) continue;
      weightedSum += co.overall * m.correlationLevel;
      weightTotal += m.correlationLevel;
      contributingCOs.push({ coNumber: co.coNumber, correlationLevel: m.correlationLevel });
    }

    const attainment = weightTotal > 0 ? Math.round((weightedSum / weightTotal) * 100) / 100 : null;
    return {
      id: po.id,
      poId: po.poId,
      description: po.description,
      attainment,
      level: attainment !== null ? levelFromPct(attainment) : 0,
      contributingCOs
    };
  });
}

// --------------------------------------------------------------------------
// Stakeholder (alumni/employer/graduate) PO surveys - indirect PO attainment,
// blended with the CO-derived ("direct") PO attainment computed above to get
// a "final" PO attainment number, mirroring the source repo's separate
// PO-level direct/indirect blend (distinct from the CO-level direct/indirect
// blend in computeCoAttainment).
// --------------------------------------------------------------------------

export interface SurveyResponseInput {
  ratings: Record<string, number>; // { "PO1": 4, ... }
}

export interface SurveyConfig {
  scale: number;
  alumniWeight: number;
  employerWeight: number;
  graduateWeight: number;
}

export function computeSurveyPoLevel(responses: SurveyResponseInput[], poId: string, scale: number): number | null {
  const ratings = responses
    .map((r) => r.ratings[poId])
    .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
  if (ratings.length === 0 || scale <= 0) return null;
  const avg = ratings.reduce((s, r) => s + r, 0) / ratings.length;
  return Math.round((avg / scale) * 100 * 100) / 100;
}

export function computeIndirectPoAttainment(
  alumniResponses: SurveyResponseInput[],
  employerResponses: SurveyResponseInput[],
  graduateResponses: SurveyResponseInput[],
  poId: string,
  config: SurveyConfig
): number | null {
  const groups = [
    { pct: computeSurveyPoLevel(alumniResponses, poId, config.scale), weight: config.alumniWeight },
    { pct: computeSurveyPoLevel(employerResponses, poId, config.scale), weight: config.employerWeight },
    { pct: computeSurveyPoLevel(graduateResponses, poId, config.scale), weight: config.graduateWeight }
  ].filter((g): g is { pct: number; weight: number } => g.pct !== null);

  if (groups.length === 0) return null;
  const weightTotal = groups.reduce((s, g) => s + g.weight, 0);
  if (weightTotal <= 0) return null;
  const weightedSum = groups.reduce((s, g) => s + g.pct * g.weight, 0);
  return Math.round((weightedSum / weightTotal) * 100) / 100;
}

export function computeFinalPoAttainment(
  directPct: number | null,
  indirectPct: number | null,
  poDirectWeight: number,
  poIndirectWeight: number
): number | null {
  if (directPct !== null && indirectPct !== null) {
    const v = directPct * (poDirectWeight / 100) + indirectPct * (poIndirectWeight / 100);
    return Math.round(v * 100) / 100;
  }
  if (directPct !== null) return directPct;
  if (indirectPct !== null) return indirectPct;
  return null;
}

export function computeGapAnalysis(poResults: PoAttainmentResult[], config: CourseConfig): GapResult[] {
  return poResults
    .filter((p): p is PoAttainmentResult & { attainment: number } => p.attainment !== null && p.attainment < config.coTargetPct)
    .map((p) => ({
      poId: p.poId,
      description: p.description,
      attainment: p.attainment,
      target: config.coTargetPct,
      gap: Math.round((config.coTargetPct - p.attainment) * 100) / 100
    }));
}
