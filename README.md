# Finding-a-child-s-learning-level

Simulated student learning-level prototype connecting **Attendance**, **Learning Progress** (Kannada, English, Mathematics), **Educator Observations**, and **Assumptions & QA Notes**. No real child data is used.

## Visible QA Notes (Student-Record Journey)

### Simulated Records Tested
1. **`STU-SIM-001` (`Centre-North-Demo`)**: 12 attendance sessions (Dec 2025, Jan 2026, Feb 2026), 2 periodic assessments (`2026-Q1 (Baseline)` and `2026-Q2 (Midline)`), and 12 educator observations across all 6 brief categories.
2. **`STU-SIM-002` (`Centre-South-Demo`)**: 8 attendance sessions (Dec 2025, Jan 2026, Feb 2026), 1 periodic assessment (`2026-Q1 (Baseline)`), and 6 educator observations.
3. **`STU-SIM-003` (`Centre-East-Demo`) — Missing-Data Case**: Empty `attendance_dates: []` and `assessments: []`.

### Requested Checks & Results
- **End-to-End Journey & Navigation**: Checked opening each record and navigating across Attendance, Learning Progress, Educator Observations, and Assumptions. **Result**: Pass — all sections update consistently on student switch.
- **Subject & Period Labels**: Checked Kannada, English, and Mathematics labels and period labels (`2026-Q1 (Baseline)` `2026-01-10`, `2026-Q2 (Midline)` `2026-04-12`). **Result**: Pass — `[PLACEHOLDER]` labels are explicitly marked.
- **Monthly & Yearly Attendance Totals**:
  - `STU-SIM-001`: Jan 2026 = 3 attended, 1 missed, 4 total (75%); Feb 2026 = 3 attended, 2 missed, 5 total (60%); 2026 yearly = 6 attended, 3 missed, 9 total (67%).
  - `STU-SIM-002`: Feb 2026 = 2 attended, 0 missed, 2 total (100%).
  - **Result**: Pass — displayed totals match sample entries.
- **Blank Sections (`STU-SIM-003` Missing-Data Case)**: Checked that empty attendance, assessments, and observations show clear empty states and never appear as real results. **Result**: Pass.
- **Automated Tests**: `node --test tests/attendance.test.mjs tests/learningProgress.test.mjs tests/observations.test.mjs tests/journey.test.mjs` — **16/16 passing**.

### Specific Fixes Applied
- Changed Attendance Rate from `0%` to `—` when `total === 0` so blank periods/missing data never look like a real `0%` score.
- Added a single-assessment note for `STU-SIM-002` explaining that starting and ending levels refer to the same assessment.
- Distinguished `"No observations recorded yet"` (missing data) from `"No observations match this filter"`, and cleared stale save banners when switching students.
- Added a sticky/clear `Record Sections` navigation bar (`1. Attendance`, `2. Learning Progress`, `3. Educator Observations`, `4. Assumptions & Notes`).
