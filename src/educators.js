export const EDUCATOR_MONITORING_FIELDS = [
  { key: "educator_attendance", label: "Educator Attendance" },
  { key: "language_proficiency", label: "Language Proficiency" },
  { key: "teaching_creativity", label: "Teaching Creativity" },
  { key: "quality_of_documentation", label: "Quality of Documentation" },
  {
    key: "achievement_of_learning_targets",
    label: "Achievement of Learning Targets",
  },
];

/**
 * Normalize a single simulated educator monitoring record without inventing
 * SparkL results when fields are missing.
 *
 * @param {Record<string, any> | null | undefined} educator
 */
export function getEducatorMonitoringSummary(educator) {
  if (!educator) {
    return {
      hasRecord: false,
      educator_id: "",
      centre_label: "",
      review_period: "",
      fields: [],
    };
  }

  const fields = EDUCATOR_MONITORING_FIELDS.map(({ key, label }) => {
    const raw = educator[key];
    if (!raw) {
      return {
        key,
        label,
        value: "— Not yet recorded",
        notes: "No simulated entry recorded for this field.",
        isMissing: true,
      };
    }

    const value =
      key === "educator_attendance"
        ? raw.label ||
          (typeof raw.attended_sessions === "number" &&
          typeof raw.total_sessions === "number"
            ? `${raw.attended_sessions} of ${raw.total_sessions} sessions`
            : "— Not yet recorded")
        : raw.rating || "— Not yet recorded";

    return {
      key,
      label,
      value,
      notes: raw.notes || "",
      isMissing: false,
    };
  });

  return {
    hasRecord: true,
    educator_id: educator.educator_id || "",
    centre_label: educator.centre_label || "",
    review_period: educator.review_period || "",
    fields,
  };
}

/**
 * Build educator list entries without adding rankings, scores, or performance judgements.
 *
 * @param {Array<Record<string, any>>} educators
 */
export function getEducatorListItems(educators) {
  if (!Array.isArray(educators)) return [];

  return educators.map((edu) => ({
    educator_id: edu.educator_id || "",
    centre_label: edu.centre_label || "",
    review_period: edu.review_period || "",
    isSimulated: true,
  }));
}
