# Complete Prototype QA Checklist & Final Fix Log

All checks below were run using **simulated records only** (`STU-SIM-001`..`003`, `EDU-SIM-001`..`003`). No real child or educator personal data was used. The prototype is **not** ready for real child data.

## 1. Focused Fixes Applied (Before & After)
1. **Standalone Centre Filter (`index.html`, `src/studentFilter.js`, `src/app.js`)**:
   - *Before*: Test notes flagged that no standalone centre filter existed—users could only see centre labels inside the `Student ID` dropdown.
   - *After*: Added a **Centre** dropdown (`All Centres`, `Centre-East-Demo`, `Centre-North-Demo`, `Centre-South-Demo`) that filters `Student ID` options and updates all student sections cleanly.
2. **Immediate Role Scope Visibility (`src/app.js`)**:
   - *Before*: The role switch note showed static text regardless of role, so non-head users only discovered their restriction after scrolling to `4. Educator Monitoring`.
   - *After*: `#role-status-note` updates dynamically (`Full student & educator access` vs `Student views only (Educator Monitoring restricted)`).

## 2. Re-Run Checks After Fixes (Simulated Records Only)
- **Centre Filtering**: Selecting `Centre-North-Demo`, `Centre-South-Demo`, `Centre-East-Demo`, or `All Centres` filters the `Student ID` list and updates Attendance, Learning Progress, and Observations. **Outcome**: Fixed & Pass.
- **Role Access & Educator Monitoring**: `Authorised Head` opens Educator List and all 5 monitoring fields; `Educator (Non-Head)` and `Viewer (Non-Head)` are blocked via `#educator-access-denied` even on direct `#section-educators` hash. **Outcome**: Pass.
- **Donor Placeholder**: `Donor portal — placeholder` (`donor.html`) remains separate with undefined functions and zero metrics/actions. **Outcome**: Pass.
- **Automated Test Suite**: `node --test tests/*.test.mjs` — **30 / 30 tests passing**.

## 3. Issue Status: Fixed, Open, or Needs SparkL Decision
- **Fixed**: Standalone centre filter (`#centre-filter`), dynamic role-scope indicator (`#role-status-note`), top-level page/section titles, `—` Attendance Rate for `0` sessions, and observation empty-state distinction.
- **Open (Known Limitations)**:
  - Student name search is not implemented (fictional UIDs + centre filter only).
  - Recording new periodic assessment levels is not implemented (observations only, saved in `localStorage`).
  - Role switch is client-side only (**not production-secure**).
- **Needs SparkL Decision**:
  - Official Kannada, English, and Mathematics level names/tiers (currently `[PLACEHOLDER]`).
  - Official educator monitoring rating rubrics & Brief 19 alignment (whether educators can view their own summary).
  - Donor portal audience, purpose, permitted aggregated information, and authentication model.
