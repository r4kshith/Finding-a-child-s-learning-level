export const SUBJECTS = [
  { key: "kannada", label: "Kannada" },
  { key: "english", label: "English" },
  { key: "mathematics", label: "Mathematics" },
];

/**
 * Derive starting/ending learning levels and chronological periodic assessment
 * results directly from recorded assessments without inferring or calculating grades.
 *
 * @param {Array<{
 *   assessment_period: string,
 *   assessed_on: string,
 *   subject_levels?: Record<string, string>
 * }>} assessments
 */
export function getLearningProgress(assessments) {
  const list = Array.isArray(assessments) ? assessments.slice() : [];
  if (list.length === 0) {
    return {
      hasAssessments: false,
      assessmentCount: 0,
      subjects: [],
      periods: [],
    };
  }

  const sorted = list.sort((a, b) =>
    String(a.assessed_on || "").localeCompare(String(b.assessed_on || ""))
  );

  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  const subjects = SUBJECTS.map(({ key, label }) => ({
    key,
    label,
    starting: {
      level: first.subject_levels?.[key] || "[PLACEHOLDER] Not recorded",
      period: first.assessment_period,
      assessedOn: first.assessed_on,
    },
    ending: {
      level: last.subject_levels?.[key] || "[PLACEHOLDER] Not recorded",
      period: last.assessment_period,
      assessedOn: last.assessed_on,
    },
  }));

  const periods = sorted.map((item) => ({
    assessment_period: item.assessment_period,
    assessed_on: item.assessed_on,
    subject_levels: {
      kannada: item.subject_levels?.kannada || "[PLACEHOLDER] Not recorded",
      english: item.subject_levels?.english || "[PLACEHOLDER] Not recorded",
      mathematics: item.subject_levels?.mathematics || "[PLACEHOLDER] Not recorded",
    },
  }));

  return {
    hasAssessments: true,
    assessmentCount: sorted.length,
    subjects,
    periods,
  };
}
