const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Compute attended, missed, total counts and attendance rate from entries.
 * @param {Array<{date: string, status: string}>} entries
 */
export function summarizeAttendance(entries) {
  let attended = 0;
  let missed = 0;

  for (const entry of entries) {
    if (entry.status === "present") {
      attended += 1;
    } else if (entry.status === "absent") {
      missed += 1;
    }
  }

  const total = attended + missed;
  const attendanceRate = total > 0 ? Math.round((attended / total) * 100) : 0;

  return { attended, missed, total, attendanceRate };
}

/**
 * Filter and summarize attendance for a specific year and 1-based month (1-12).
 * @param {Array<{date: string, status: string}>} attendanceDates
 * @param {number} year
 * @param {number} month 1-12
 */
export function getMonthlyAttendance(attendanceDates, year, month) {
  const paddedMonth = String(month).padStart(2, "0");
  const prefix = `${year}-${paddedMonth}-`;

  const entries = (attendanceDates || [])
    .filter((item) => typeof item.date === "string" && item.date.startsWith(prefix))
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));

  const monthName = MONTH_NAMES[month - 1] || `Month ${month}`;
  return {
    year,
    month,
    label: `${monthName} ${year}`,
    entries,
    summary: summarizeAttendance(entries),
  };
}

/**
 * Filter and summarize attendance for a full year, grouped by month (1-12).
 * @param {Array<{date: string, status: string}>} attendanceDates
 * @param {number} year
 */
export function getYearlyAttendance(attendanceDates, year) {
  const prefix = `${year}-`;
  const entries = (attendanceDates || [])
    .filter((item) => typeof item.date === "string" && item.date.startsWith(prefix))
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));

  const months = MONTH_NAMES.map((name, idx) => {
    const monthNumber = idx + 1;
    const monthData = getMonthlyAttendance(entries, year, monthNumber);
    return {
      month: monthNumber,
      name,
      shortName: name.slice(0, 3),
      entries: monthData.entries,
      summary: monthData.summary,
    };
  });

  return {
    year,
    label: String(year),
    entries,
    months,
    summary: summarizeAttendance(entries),
  };
}

export { MONTH_NAMES };
