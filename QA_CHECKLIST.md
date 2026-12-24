# Complete Prototype QA Checklist

All checks below were run using **simulated records only** (`STU-SIM-001`, `STU-SIM-002`, `STU-SIM-003`, `EDU-SIM-001`, `EDU-SIM-002`, `EDU-SIM-003`). No real child or educator personal data was used.

## 1. Role Access & Educator Profile Flow
- **Authorised Head Access (`head`)**: Checked switching to `Authorised Head` and opening `4. Educator Monitoring`.
  - **Outcome**: Pass — Educator List (`EDU-SIM-001`, `EDU-SIM-002`, `EDU-SIM-003`) opens and clicking `View Profile` renders the Profile Detail view.
- **Visible Five Monitoring Fields**: Checked Profile Detail for `EDU-SIM-001` (`Centre-North-Demo`), `EDU-SIM-002` (`Centre-South-Demo`), and missing-data case `EDU-SIM-003` (`Centre-East-Demo`).
  - **Outcome**: Pass — All five fields appear (`Educator Attendance`, `Language Proficiency`, `Teaching Creativity`, `Quality of Documentation`, `Achievement of Learning Targets`), clearly tagged `Simulated` (or `— Not yet recorded` for `EDU-SIM-003`), with no rankings or scores.
- **Blocked Non-Head Access (`educator`, `viewer`)**: Checked opening `4. Educator Monitoring` and `#section-educators` as `Educator (Non-Head)` and `Viewer (Non-Head)`.
  - **Outcome**: Pass — Educator data is cleared/hidden and `#educator-access-denied` displays the denial message.

## 2. Donor Portal Placeholder Flow
- **Donor Placeholder Label & Undefined Status**: Checked clicking `Donor portal — placeholder` in the navigation bar to open `donor.html`, and clicking `← Return to Student & Educator Views` to return to `index.html`.
  - **Outcome**: Pass — `donor.html` is separate from student/educator views, explicitly states donor requirements and functions have not yet been defined and need SparkL’s input, and contains no donor dashboard, metrics, sample data, or actions.

## 3. Navigation & Label Fixes Applied
- **Topbar & Title Clarity (`index.html`)**: Updated `<title>` and top header from *"Attendance Overview"* to *"Student & Educator Records"* (`SparkL Prototype · Simulated Records`) and added a dedicated *"Attendance Overview"* heading inside `#section-attendance`, since the page now covers student records, educator monitoring, and the donor placeholder link.

## 4. Automated Test Results
- `node --test tests/*.test.mjs`: **28 / 28 tests passing** (`attendance`, `learningProgress`, `observations`, `journey`, `educators`, `accessControl`, `donorPortal`, `completePrototype`).

## 5. Known Limitations
- **Prototype Role Switch**: Runs in client-side JavaScript for demonstration only; **not production-secure** (real authentication and server-side authorization are required before production use).
- **Placeholder Labels**: Subject levels, assessment periods, and educator monitoring ratings use `[PLACEHOLDER]` labels pending SparkL’s official rubrics and definitions.
- **Donor Portal**: Intentionally left as an undefined placeholder until SparkL specifies donor requirements.
- **Client-Side Observation Storage**: New educator observations are saved in browser `localStorage` per simulated student ID rather than a backend database.
