export const OBSERVATION_CATEGORIES = [
  { key: "general_development", label: "General Development" },
  { key: "behaviour", label: "Behaviour" },
  { key: "memory", label: "Memory" },
  { key: "language_proficiency", label: "Language Proficiency" },
  { key: "comprehension", label: "Comprehension" },
  { key: "conceptual_understanding", label: "Conceptual Understanding" },
];

const CATEGORY_LABEL_MAP = new Map(
  OBSERVATION_CATEGORIES.map((c) => [c.key, c.label])
);

/**
 * Return the plain-language label for a category key.
 * @param {string} categoryKey
 */
export function getCategoryLabel(categoryKey) {
  return CATEGORY_LABEL_MAP.get(categoryKey) || categoryKey;
}

/**
 * Extract dated educator observations from a simulated student's assessments.
 * @param {{ student_id: string, assessments?: Array<any> }} student
 */
export function extractInitialObservations(student) {
  if (!student || !Array.isArray(student.assessments)) {
    return [];
  }

  const items = [];
  for (const assessment of student.assessments) {
    const obsMap = assessment.educator_observations || {};
    const date = assessment.assessed_on || "";

    for (const { key, label } of OBSERVATION_CATEGORIES) {
      const entry = obsMap[key];
      if (entry && entry.notes) {
        items.push({
          id: `${student.student_id}-${date}-${key}`,
          student_id: student.student_id,
          date,
          category: key,
          categoryLabel: label,
          text: entry.notes,
        });
      }
    }
  }

  return items.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Validate and add a new educator observation tied to a date and student ID.
 * Returns a new sorted array of observations.
 *
 * @param {Array<any>} existing
 * @param {{ student_id: string, date: string, category: string, text: string }} input
 */
export function addObservation(existing, input) {
  const studentId = String(input?.student_id || "").trim();
  const date = String(input?.date || "").trim();
  const category = String(input?.category || "").trim();
  const text = String(input?.text || "").trim();

  if (!studentId) {
    throw new Error("A simulated student ID is required.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("A valid observation date (YYYY-MM-DD) is required.");
  }
  if (!CATEGORY_LABEL_MAP.has(category)) {
    throw new Error("Please select a valid observation category.");
  }
  if (!text) {
    throw new Error("Please enter an observation note.");
  }

  const entry = {
    id: `${studentId}-${date}-${category}-${Date.now()}`,
    student_id: studentId,
    date,
    category,
    categoryLabel: getCategoryLabel(category),
    text,
  };

  return [entry, ...(existing || [])].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}
