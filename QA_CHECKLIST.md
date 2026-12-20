# Student-Record Journey QA Checks & Outcomes

## Simulated Records Checked (No Real Child Data)
1. **`STU-SIM-001` (`Centre-North-Demo`)**: Full multi-month/year attendance, 2 periodic assessments, 12 educator observations.
2. **`STU-SIM-002` (`Centre-South-Demo`)**: Distinct attendance entries, 1 periodic assessment, 6 educator observations.
3. **`STU-SIM-003` (`Centre-East-Demo`)**: Missing-data case (`attendance_dates: []`, `assessments: []`).

## Checks & Outcomes
- **Record Journey & Navigation**: Checked opening each student record and moving across `1. Attendance`, `2. Learning Progress`, `3. Educator Observations`, and `4. Assumptions & Notes` via the section navigation bar. **Outcome**: Pass — all sections update consistently on student switch.
- **Subject & Period Labels**: Checked Kannada, English, and Mathematics labels and periodic assessment labels (`2026-Q1 (Baseline)` on `2026-01-10`, `2026-Q2 (Midline)` on `2026-04-12`). **Outcome**: Pass — placeholders are explicitly marked `[PLACEHOLDER]`.
- **Monthly & Yearly Attendance Totals**:
  - `STU-SIM-001` Jan 2026 = 3 attended, 1 missed, 4 total (75%); Feb 2026 = 3 attended, 2 missed, 5 total (60%); 2026 yearly = 6 attended, 3 missed, 9 total (67%).
  - `STU-SIM-002` Feb 2026 = 2 attended, 0 missed, 2 total (100%).
  - **Outcome**: Pass — displayed totals match sample entries.
- **Blank Sections & Missing-Data Case (`STU-SIM-003`)**:
  - **Issue Found & Fixed**: Attendance Rate previously displayed `0%` when `total === 0`, which could look like a real score. Fixed to display `—` when no sessions exist.
  - **Issue Found & Fixed**: Single-assessment records (`STU-SIM-002`) now show an explicit note explaining that starting and ending levels refer to the same assessment.
  - **Issue Found & Fixed**: Observations empty state now distinguishes `"No observations recorded yet"` from `"No observations match this filter"`, and stale save banners clear on student switch.
  - **Outcome**: Pass — blank sections show empty states and never appear as real results.
- **Automated Test Suite**: `node --test tests/attendance.test.mjs tests/learningProgress.test.mjs tests/observations.test.mjs tests/journey.test.mjs` — **16/16 passing**.

## Assumptions Needing Confirmation from SparkL / Staff
- Official SparkL level labels/tiers for Kannada, English, and Mathematics.
- Official assessment period naming conventions.
- Whether educator observations need a structured rating scale alongside free-text notes.
- Whether an attendance rate threshold/target is needed.
