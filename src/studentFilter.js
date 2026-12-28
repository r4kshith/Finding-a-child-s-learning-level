/**
 * Return unique sorted centre labels from simulated student records.
 * @param {Array<{ centre_label?: string }>} records
 */
export function getAvailableCentres(records) {
  const set = new Set();
  for (const rec of records || []) {
    if (rec && rec.centre_label) {
      set.add(rec.centre_label);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

/**
 * Filter simulated student records by centre label ("all" returns all records).
 * @param {Array<{ centre_label?: string }>} records
 * @param {string} centre
 */
export function filterStudentsByCentre(records, centre) {
  const list = Array.isArray(records) ? records : [];
  if (!centre || centre === "all") {
    return list;
  }
  return list.filter((rec) => rec.centre_label === centre);
}
