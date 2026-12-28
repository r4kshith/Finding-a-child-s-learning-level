import {
  MONTH_NAMES,
  getMonthlyAttendance,
  getYearlyAttendance,
} from "./attendance.js";
import { SUBJECTS, getLearningProgress } from "./learningProgress.js";
import {
  OBSERVATION_CATEGORIES,
  extractInitialObservations,
  addObservation,
} from "./observations.js";
import {
  getEducatorMonitoringSummary,
  getEducatorListItems,
} from "./educators.js";
import {
  SIMULATED_ROLES,
  resolveEducatorViewAccess,
} from "./accessControl.js";
import {
  getAvailableCentres,
  filterStudentsByCentre,
} from "./studentFilter.js";

// Fallback data used only if index.html is opened directly via file:// where fetch() is blocked.
const FALLBACK_RECORDS = [
  {
    student_id: "STU-SIM-001",
    centre_label: "Centre-North-Demo",
    attendance_dates: [
      { date: "2025-12-15", status: "present" },
      { date: "2025-12-16", status: "present" },
      { date: "2025-12-17", status: "absent" },
      { date: "2026-01-05", status: "present" },
      { date: "2026-01-06", status: "present" },
      { date: "2026-01-07", status: "absent" },
      { date: "2026-01-08", status: "present" },
      { date: "2026-02-02", status: "present" },
      { date: "2026-02-03", status: "absent" },
      { date: "2026-02-04", status: "absent" },
      { date: "2026-02-05", status: "present" },
      { date: "2026-02-06", status: "present" },
    ],
    assessments: [
      {
        assessment_period: "2026-Q1 (Baseline)",
        assessed_on: "2026-01-10",
        subject_levels: {
          kannada: "[PLACEHOLDER] Level 1 - Letter Recognition",
          english: "[PLACEHOLDER] Level 1 - Alphabet & Phonics",
          mathematics: "[PLACEHOLDER] Level 2 - Basic Addition & Subtraction",
        },
      },
      {
        assessment_period: "2026-Q2 (Midline)",
        assessed_on: "2026-04-12",
        subject_levels: {
          kannada: "[PLACEHOLDER] Level 2 - Simple Word Reading",
          english: "[PLACEHOLDER] Level 2 - Sight Words",
          mathematics: "[PLACEHOLDER] Level 3 - Two-Digit Operations",
        },
      },
    ],
  },
  {
    student_id: "STU-SIM-002",
    centre_label: "Centre-South-Demo",
    attendance_dates: [
      { date: "2025-12-18", status: "present" },
      { date: "2025-12-19", status: "absent" },
      { date: "2026-01-05", status: "present" },
      { date: "2026-01-06", status: "absent" },
      { date: "2026-01-07", status: "present" },
      { date: "2026-01-08", status: "present" },
      { date: "2026-02-09", status: "present" },
      { date: "2026-02-10", status: "present" },
    ],
    assessments: [
      {
        assessment_period: "2026-Q1 (Baseline)",
        assessed_on: "2026-01-11",
        subject_levels: {
          kannada: "[PLACEHOLDER] Level 2 - Simple Word Reading",
          english: "[PLACEHOLDER] Level 1 - Alphabet & Phonics",
          mathematics: "[PLACEHOLDER] Level 1 - Number Sense (1-50)",
        },
      },
    ],
  },
  {
    student_id: "STU-SIM-003",
    centre_label: "Centre-East-Demo",
    attendance_dates: [],
    assessments: [],
  },
];

const FALLBACK_EDUCATORS = [
  {
    educator_id: "EDU-SIM-001",
    centre_label: "Centre-North-Demo",
    review_period: "2026-Q1 (Simulated)",
    educator_attendance: {
      attended_sessions: 22,
      total_sessions: 24,
      label: "[PLACEHOLDER] 22 of 24 sessions (92%)",
      notes: "Simulated attendance entry for layout check.",
    },
    language_proficiency: {
      rating: "[PLACEHOLDER] Proficient",
      notes: "Facilitates sessions clearly in Kannada and introductory English.",
    },
    teaching_creativity: {
      rating: "[PLACEHOLDER] Developing",
      notes: "Uses story cards and counting manipulatives during group activities.",
    },
    quality_of_documentation: {
      rating: "[PLACEHOLDER] Proficient",
      notes: "Keeps dated attendance and observation entries up to date.",
    },
    achievement_of_learning_targets: {
      rating: "[PLACEHOLDER] On Track",
      notes: "Placeholder status; awaiting SparkL target definitions.",
    },
  },
  {
    educator_id: "EDU-SIM-002",
    centre_label: "Centre-South-Demo",
    review_period: "2026-Q1 (Simulated)",
    educator_attendance: {
      attended_sessions: 19,
      total_sessions: 24,
      label: "[PLACEHOLDER] 19 of 24 sessions (79%)",
      notes: "Simulated attendance entry with planned leave.",
    },
    language_proficiency: {
      rating: "[PLACEHOLDER] Developing",
      notes: "Strong oral Kannada instruction; building English phrasing.",
    },
    teaching_creativity: {
      rating: "[PLACEHOLDER] Proficient",
      notes: "Designs paired reading games and visual number puzzles.",
    },
    quality_of_documentation: {
      rating: "[PLACEHOLDER] Developing",
      notes: "Records weekly summaries; occasional delays in observation notes.",
    },
    achievement_of_learning_targets: {
      rating: "[PLACEHOLDER] Needs Confirmation",
      notes: "Placeholder status; awaiting SparkL target definitions.",
    },
  },
  {
    educator_id: "EDU-SIM-003",
    centre_label: "Centre-East-Demo",
    review_period: "2026-Q1 (Simulated)",
    educator_attendance: null,
    language_proficiency: null,
    teaching_creativity: null,
    quality_of_documentation: null,
    achievement_of_learning_targets: null,
  },
];

const state = {
  records: [],
  educators: [],
  selectedCentre: "all",
  selectedStudentId: "",
  selectedEducatorId: "",
  role: "head", // "head" | "educator" | "viewer" (prototype demonstration only)
  educatorViewMode: "list", // "list" | "detail"
  viewMode: "monthly", // "monthly" | "yearly"
  year: 2026,
  month: 1, // 1-12
  obsFilter: "all",
  observationsByStudent: new Map(),
};

const els = {
  centreFilter: document.getElementById("centre-filter"),
  studentSelect: document.getElementById("student-select"),
  centreLabel: document.getElementById("centre-label"),
  allTimeCount: document.getElementById("all-time-count"),
  btnMonthly: document.getElementById("btn-monthly"),
  btnYearly: document.getElementById("btn-yearly"),
  monthControl: document.getElementById("month-control"),
  monthSelect: document.getElementById("month-select"),
  yearSelect: document.getElementById("year-select"),
  periodTypeLabel: document.getElementById("period-type-label"),
  selectedPeriodHeading: document.getElementById("selected-period-heading"),
  statAttended: document.getElementById("stat-attended"),
  statMissed: document.getElementById("stat-missed"),
  statTotal: document.getElementById("stat-total"),
  statRate: document.getElementById("stat-rate"),
  emptyState: document.getElementById("empty-state"),
  emptyTitle: document.getElementById("empty-title"),
  emptyMessage: document.getElementById("empty-message"),
  monthlyView: document.getElementById("monthly-view"),
  yearlyView: document.getElementById("yearly-view"),
  calendarGrid: document.getElementById("calendar-grid"),
  monthlyTableBody: document.getElementById("monthly-table-body"),
  yearlyTableBody: document.getElementById("yearly-table-body"),
  yearlyTableFoot: document.getElementById("yearly-table-foot"),
  learningEmptyState: document.getElementById("learning-empty-state"),
  learningContent: document.getElementById("learning-content"),
  singleAssessmentNote: document.getElementById("single-assessment-note"),
  startingEndingBody: document.getElementById("starting-ending-body"),
  periodicResultsList: document.getElementById("periodic-results-list"),
  obsForm: document.getElementById("observation-form"),
  obsCategory: document.getElementById("obs-category"),
  obsDate: document.getElementById("obs-date"),
  obsText: document.getElementById("obs-text"),
  obsFeedback: document.getElementById("obs-feedback"),
  obsFilter: document.getElementById("obs-filter"),
  obsEmptyState: document.getElementById("obs-empty-state"),
  obsEmptyTitle: document.getElementById("obs-empty-title"),
  obsEmptyMessage: document.getElementById("obs-empty-message"),
  obsList: document.getElementById("obs-list"),
  educatorSelect: document.getElementById("educator-select"),
  educatorCentre: document.getElementById("educator-centre"),
  educatorPeriod: document.getElementById("educator-period"),
  educatorFieldsGrid: document.getElementById("educator-fields-grid"),
  btnEduList: document.getElementById("btn-edu-list"),
  btnEduDetail: document.getElementById("btn-edu-detail"),
  btnBackToEduList: document.getElementById("btn-back-to-edu-list"),
  educatorListView: document.getElementById("educator-list-view"),
  educatorDetailView: document.getElementById("educator-detail-view"),
  educatorListBody: document.getElementById("educator-list-body"),
  roleSelect: document.getElementById("role-select"),
  roleStatusNote: document.getElementById("role-status-note"),
  educatorAccessDenied: document.getElementById("educator-access-denied"),
  educatorDeniedMessage: document.getElementById("educator-denied-message"),
  educatorAuthorizedContent: document.getElementById("educator-authorized-content"),
};

async function loadSampleData() {
  try {
    const response = await fetch("./data/sample_records.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    const records =
      Array.isArray(json.records) && json.records.length > 0
        ? json.records
        : FALLBACK_RECORDS;
    const educators =
      Array.isArray(json.educators) && json.educators.length > 0
        ? json.educators
        : FALLBACK_EDUCATORS;
    return { records, educators };
  } catch {
    // Fall back to embedded simulated records when opened without an HTTP server.
  }
  return { records: FALLBACK_RECORDS, educators: FALLBACK_EDUCATORS };
}

function getFilteredRecords() {
  return filterStudentsByCentre(state.records, state.selectedCentre);
}

function getSelectedStudent() {
  const filtered = getFilteredRecords();
  return (
    filtered.find((r) => r.student_id === state.selectedStudentId) ||
    filtered[0]
  );
}

function populateStudentSelect() {
  const filtered = getFilteredRecords();
  els.studentSelect.innerHTML = "";
  for (const rec of filtered) {
    const opt = document.createElement("option");
    opt.value = rec.student_id;
    opt.textContent = `${rec.student_id} (${rec.centre_label})`;
    els.studentSelect.appendChild(opt);
  }
  if (
    filtered.length > 0 &&
    !filtered.some((r) => r.student_id === state.selectedStudentId)
  ) {
    state.selectedStudentId = filtered[0].student_id;
  }
  els.studentSelect.value = state.selectedStudentId;
}

function populateControls() {
  els.centreFilter.innerHTML = "";
  const allCentresOpt = document.createElement("option");
  allCentresOpt.value = "all";
  allCentresOpt.textContent = "All Centres";
  els.centreFilter.appendChild(allCentresOpt);

  for (const centre of getAvailableCentres(state.records)) {
    const opt = document.createElement("option");
    opt.value = centre;
    opt.textContent = centre;
    els.centreFilter.appendChild(opt);
  }
  els.centreFilter.value = state.selectedCentre;

  populateStudentSelect();

  els.monthSelect.innerHTML = "";
  MONTH_NAMES.forEach((name, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx + 1);
    opt.textContent = name;
    els.monthSelect.appendChild(opt);
  });
  els.monthSelect.value = String(state.month);

  // Include 2024 so users can easily inspect the empty state alongside 2025 & 2026.
  const years = [2026, 2025, 2024];
  els.yearSelect.innerHTML = "";
  for (const y of years) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = String(y);
    els.yearSelect.appendChild(opt);
  }
  els.yearSelect.value = String(state.year);

  els.obsCategory.innerHTML = "";
  els.obsFilter.innerHTML = "";
  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = "All Categories";
  els.obsFilter.appendChild(allOpt);

  for (const { key, label } of OBSERVATION_CATEGORIES) {
    const formOpt = document.createElement("option");
    formOpt.value = key;
    formOpt.textContent = label;
    els.obsCategory.appendChild(formOpt);

    const filterOpt = document.createElement("option");
    filterOpt.value = key;
    filterOpt.textContent = label;
    els.obsFilter.appendChild(filterOpt);
  }

  if (!els.obsDate.value) {
    els.obsDate.value = new Date().toISOString().slice(0, 10);
  }

  els.educatorSelect.innerHTML = "";
  for (const edu of state.educators) {
    const opt = document.createElement("option");
    opt.value = edu.educator_id;
    opt.textContent = `${edu.educator_id} (${edu.centre_label})`;
    els.educatorSelect.appendChild(opt);
  }
  els.educatorSelect.value = state.selectedEducatorId;

  els.roleSelect.innerHTML = "";
  for (const r of SIMULATED_ROLES) {
    const opt = document.createElement("option");
    opt.value = r.key;
    opt.textContent = r.label;
    els.roleSelect.appendChild(opt);
  }
  els.roleSelect.value = state.role;
}

function updateSummaryCards(summary) {
  els.statAttended.textContent = String(summary.attended);
  els.statMissed.textContent = String(summary.missed);
  els.statTotal.textContent = String(summary.total);
  els.statRate.textContent =
    summary.total > 0 ? `${summary.attendanceRate}%` : "—";
}

function formatWeekday(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

function renderCalendarGrid(year, month, entries) {
  els.calendarGrid.innerHTML = "";
  const statusByDay = new Map();
  for (const entry of entries) {
    const day = Number(entry.date.split("-")[2]);
    statusByDay.set(day, entry.status);
  }

  // Monday = 0 .. Sunday = 6
  const firstDayUtc = new Date(Date.UTC(year, month - 1, 1));
  const startOffset = (firstDayUtc.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  for (let i = 0; i < startOffset; i += 1) {
    const blank = document.createElement("div");
    blank.className = "cal-cell empty";
    els.calendarGrid.appendChild(blank);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cell = document.createElement("div");
    const status = statusByDay.get(day);
    cell.className = status ? `cal-cell ${status}` : "cal-cell";

    const dayNum = document.createElement("span");
    dayNum.textContent = String(day);
    cell.appendChild(dayNum);

    if (status) {
      const tag = document.createElement("span");
      tag.className = "cal-status";
      tag.textContent = status === "present" ? "Attended" : "Missed";
      cell.appendChild(tag);
    }

    els.calendarGrid.appendChild(cell);
  }
}

function renderMonthlyTable(entries) {
  els.monthlyTableBody.innerHTML = "";
  for (const entry of entries) {
    const tr = document.createElement("tr");

    const tdDate = document.createElement("td");
    tdDate.textContent = entry.date;

    const tdDay = document.createElement("td");
    tdDay.textContent = formatWeekday(entry.date);

    const tdStatus = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = `status-pill ${entry.status}`;
    pill.textContent = entry.status === "present" ? "Attended" : "Missed";
    tdStatus.appendChild(pill);

    tr.append(tdDate, tdDay, tdStatus);
    els.monthlyTableBody.appendChild(tr);
  }
}

function renderYearlyTable(yearly) {
  els.yearlyTableBody.innerHTML = "";
  els.yearlyTableFoot.innerHTML = "";

  for (const m of yearly.months) {
    const tr = document.createElement("tr");

    const tdMonth = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "month-link-btn";
    btn.textContent = m.name;
    btn.addEventListener("click", () => {
      state.viewMode = "monthly";
      state.month = m.month;
      els.monthSelect.value = String(m.month);
      render();
    });
    tdMonth.appendChild(btn);

    const tdAttended = document.createElement("td");
    tdAttended.textContent = String(m.summary.attended);

    const tdMissed = document.createElement("td");
    tdMissed.textContent = String(m.summary.missed);

    const tdTotal = document.createElement("td");
    tdTotal.textContent = String(m.summary.total);

    const tdRate = document.createElement("td");
    tdRate.textContent = m.summary.total > 0 ? `${m.summary.attendanceRate}%` : "—";

    const tdVisual = document.createElement("td");
    const track = document.createElement("div");
    track.className = "bar-track";
    if (m.summary.total > 0) {
      const presentPct = (m.summary.attended / m.summary.total) * 100;
      const missedPct = 100 - presentPct;

      const barPresent = document.createElement("div");
      barPresent.className = "bar-present";
      barPresent.style.width = `${presentPct}%`;

      const barAbsent = document.createElement("div");
      barAbsent.className = "bar-absent";
      barAbsent.style.width = `${missedPct}%`;

      track.append(barPresent, barAbsent);
    }
    tdVisual.appendChild(track);

    tr.append(tdMonth, tdAttended, tdMissed, tdTotal, tdRate, tdVisual);
    els.yearlyTableBody.appendChild(tr);
  }

  const footRow = document.createElement("tr");
  footRow.innerHTML = `
    <td>Yearly Total (${yearly.label})</td>
    <td>${yearly.summary.attended}</td>
    <td>${yearly.summary.missed}</td>
    <td>${yearly.summary.total}</td>
    <td>${yearly.summary.attendanceRate}%</td>
    <td></td>
  `;
  els.yearlyTableFoot.appendChild(footRow);
}

function renderLearningProgress(student) {
  const progress = getLearningProgress(student.assessments);

  if (!progress.hasAssessments) {
    els.learningEmptyState.hidden = false;
    els.learningContent.hidden = true;
    return;
  }

  els.learningEmptyState.hidden = true;
  els.learningContent.hidden = false;
  els.singleAssessmentNote.hidden = progress.assessmentCount !== 1;

  els.startingEndingBody.innerHTML = "";
  for (const subj of progress.subjects) {
    const tr = document.createElement("tr");

    const tdSubject = document.createElement("td");
    const strongSubj = document.createElement("strong");
    strongSubj.textContent = subj.label;
    tdSubject.appendChild(strongSubj);

    const tdStartLevel = document.createElement("td");
    const startPill = document.createElement("span");
    startPill.className = "level-pill";
    startPill.textContent = subj.starting.level;
    tdStartLevel.appendChild(startPill);

    const tdStartMeta = document.createElement("td");
    tdStartMeta.textContent = subj.starting.period;
    const startDate = document.createElement("span");
    startDate.className = "period-meta";
    startDate.textContent = `Assessed: ${subj.starting.assessedOn}`;
    tdStartMeta.appendChild(startDate);

    const tdEndLevel = document.createElement("td");
    const endPill = document.createElement("span");
    endPill.className = "level-pill";
    endPill.textContent = subj.ending.level;
    tdEndLevel.appendChild(endPill);

    const tdEndMeta = document.createElement("td");
    tdEndMeta.textContent = subj.ending.period;
    const endDate = document.createElement("span");
    endDate.className = "period-meta";
    endDate.textContent = `Assessed: ${subj.ending.assessedOn}`;
    tdEndMeta.appendChild(endDate);

    tr.append(tdSubject, tdStartLevel, tdStartMeta, tdEndLevel, tdEndMeta);
    els.startingEndingBody.appendChild(tr);
  }

  els.periodicResultsList.innerHTML = "";
  for (const period of progress.periods) {
    const card = document.createElement("div");
    card.className = "period-card";

    const header = document.createElement("div");
    header.className = "period-card-header";
    const title = document.createElement("strong");
    title.textContent = period.assessment_period;
    const dateSpan = document.createElement("span");
    dateSpan.className = "period-date";
    dateSpan.textContent = period.assessed_on;
    header.append(title, dateSpan);

    const list = document.createElement("ul");
    list.className = "subject-list";
    for (const { key, label } of SUBJECTS) {
      const li = document.createElement("li");
      const nameSpan = document.createElement("span");
      nameSpan.className = "subject-name";
      nameSpan.textContent = label;
      const valSpan = document.createElement("span");
      valSpan.textContent = period.subject_levels[key];
      li.append(nameSpan, valSpan);
      list.appendChild(li);
    }

    card.append(header, list);
    els.periodicResultsList.appendChild(card);
  }
}

function getStorageKey(studentId) {
  return `sparkl_sim_observations_${studentId}`;
}

function getStudentObservations(student) {
  if (state.observationsByStudent.has(student.student_id)) {
    return state.observationsByStudent.get(student.student_id);
  }

  let saved = [];
  try {
    const raw = localStorage.getItem(getStorageKey(student.student_id));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) saved = parsed;
    }
  } catch {
    // Ignore storage errors if unavailable.
  }

  const initial = extractInitialObservations(student);
  const combined = [...saved, ...initial].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  state.observationsByStudent.set(student.student_id, combined);
  return combined;
}

function saveCustomObservation(studentId, entry) {
  try {
    const raw = localStorage.getItem(getStorageKey(studentId));
    const existing = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(existing) ? [entry, ...existing] : [entry];
    localStorage.setItem(getStorageKey(studentId), JSON.stringify(next));
  } catch {
    // Ignore storage errors if unavailable.
  }
}

function renderObservations(student) {
  const all = getStudentObservations(student);
  const filtered =
    state.obsFilter === "all"
      ? all
      : all.filter((item) => item.category === state.obsFilter);

  els.obsList.innerHTML = "";

  if (filtered.length === 0) {
    els.obsEmptyState.hidden = false;
    if (all.length === 0) {
      els.obsEmptyTitle.textContent = "No observations recorded yet";
      els.obsEmptyMessage.textContent =
        "This simulated student record has no saved observations. Use the form on the left to add one.";
    } else {
      els.obsEmptyTitle.textContent = "No observations match this filter";
      els.obsEmptyMessage.textContent =
        'Select "All Categories" or add a new observation using the form.';
    }
    return;
  }

  els.obsEmptyState.hidden = true;
  for (const item of filtered) {
    const card = document.createElement("article");
    card.className = "obs-item";

    const top = document.createElement("div");
    top.className = "obs-item-top";

    const badge = document.createElement("span");
    badge.className = "category-badge";
    badge.textContent = item.categoryLabel;

    const meta = document.createElement("span");
    meta.className = "obs-meta";
    meta.textContent = `${item.date} · ${item.student_id}`;

    top.append(badge, meta);

    const p = document.createElement("p");
    p.className = "obs-text";
    p.textContent = item.text;

    card.append(top, p);
    els.obsList.appendChild(card);
  }
}

function renderEducatorMonitoring() {
  // Route/view-level access check (not just hiding a nav link).
  const access = resolveEducatorViewAccess(state.role);
  if (els.roleStatusNote) {
    els.roleStatusNote.textContent = access.allowed
      ? "Prototype demo · Full student & educator access (not production-secure)"
      : "Prototype demo · Student views only (Educator Monitoring restricted)";
  }
  if (!access.allowed) {
    els.educatorAccessDenied.hidden = false;
    els.educatorDeniedMessage.textContent = access.message;
    els.educatorAuthorizedContent.hidden = true;
    els.educatorListBody.innerHTML = "";
    els.educatorFieldsGrid.innerHTML = "";
    return;
  }

  els.educatorAccessDenied.hidden = true;
  els.educatorAuthorizedContent.hidden = false;

  const isList = state.educatorViewMode === "list";
  els.btnEduList.classList.toggle("active", isList);
  els.btnEduList.setAttribute("aria-selected", String(isList));
  els.btnEduDetail.classList.toggle("active", !isList);
  els.btnEduDetail.setAttribute("aria-selected", String(!isList));
  els.educatorListView.hidden = !isList;
  els.educatorDetailView.hidden = isList;

  const listItems = getEducatorListItems(state.educators);
  els.educatorListBody.innerHTML = "";
  for (const item of listItems) {
    const tr = document.createElement("tr");

    const tdId = document.createElement("td");
    const strongId = document.createElement("strong");
    strongId.textContent = item.educator_id;
    tdId.appendChild(strongId);

    const tdCentre = document.createElement("td");
    tdCentre.textContent = item.centre_label;

    const tdPeriod = document.createElement("td");
    tdPeriod.textContent = item.review_period;

    const tdStatus = document.createElement("td");
    const simBadge = document.createElement("span");
    simBadge.className = "sim-tag";
    simBadge.textContent = "Simulated";
    tdStatus.appendChild(simBadge);

    const tdAction = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "month-link-btn";
    btn.textContent = "View Profile";
    btn.addEventListener("click", () => {
      state.selectedEducatorId = item.educator_id;
      els.educatorSelect.value = item.educator_id;
      state.educatorViewMode = "detail";
      renderEducatorMonitoring();
    });
    tdAction.appendChild(btn);

    tr.append(tdId, tdCentre, tdPeriod, tdStatus, tdAction);
    els.educatorListBody.appendChild(tr);
  }

  const educator =
    state.educators.find((e) => e.educator_id === state.selectedEducatorId) ||
    state.educators[0];
  const summary = getEducatorMonitoringSummary(educator);

  els.educatorCentre.textContent = summary.centre_label || "—";
  els.educatorPeriod.textContent = summary.review_period || "—";
  els.educatorFieldsGrid.innerHTML = "";

  for (const field of summary.fields) {
    const card = document.createElement("article");
    card.className = field.isMissing
      ? "educator-field-card missing"
      : "educator-field-card";

    const head = document.createElement("div");
    head.className = "educator-field-head";

    const label = document.createElement("span");
    label.className = "educator-field-label";
    label.textContent = field.label;

    const simTag = document.createElement("span");
    simTag.className = "sim-tag";
    simTag.textContent = field.isMissing ? "Simulated · Missing" : "Simulated";

    head.append(label, simTag);

    const value = document.createElement("strong");
    value.className = "educator-field-value";
    value.textContent = field.value;

    const notes = document.createElement("p");
    notes.className = "educator-field-notes";
    notes.textContent = field.notes;

    card.append(head, value, notes);
    els.educatorFieldsGrid.appendChild(card);
  }
}

function render() {
  const student = getSelectedStudent();
  if (!student) return;

  els.centreLabel.textContent = student.centre_label;
  els.allTimeCount.textContent = String((student.attendance_dates || []).length);

  const isMonthly = state.viewMode === "monthly";
  els.btnMonthly.classList.toggle("active", isMonthly);
  els.btnMonthly.setAttribute("aria-selected", String(isMonthly));
  els.btnYearly.classList.toggle("active", !isMonthly);
  els.btnYearly.setAttribute("aria-selected", String(!isMonthly));
  els.monthControl.hidden = !isMonthly;

  if (isMonthly) {
    const monthly = getMonthlyAttendance(
      student.attendance_dates,
      state.year,
      state.month
    );
    els.periodTypeLabel.textContent = "Selected Month";
    els.selectedPeriodHeading.textContent = monthly.label;
    updateSummaryCards(monthly.summary);

    if (monthly.entries.length === 0) {
      els.emptyState.hidden = false;
      els.monthlyView.hidden = true;
      els.yearlyView.hidden = true;
      els.emptyTitle.textContent = `No attendance entries for ${monthly.label}`;
      els.emptyMessage.textContent =
        "Try selecting another month (such as January 2026, February 2026, or December 2025) or switch to Yearly View.";
    } else {
      els.emptyState.hidden = true;
      els.monthlyView.hidden = false;
      els.yearlyView.hidden = true;
      renderCalendarGrid(state.year, state.month, monthly.entries);
      renderMonthlyTable(monthly.entries);
    }
  } else {
    const yearly = getYearlyAttendance(student.attendance_dates, state.year);
    els.periodTypeLabel.textContent = "Selected Year";
    els.selectedPeriodHeading.textContent = yearly.label;
    updateSummaryCards(yearly.summary);

    if (yearly.entries.length === 0) {
      els.emptyState.hidden = false;
      els.monthlyView.hidden = true;
      els.yearlyView.hidden = true;
      els.emptyTitle.textContent = `No attendance entries for ${yearly.label}`;
      els.emptyMessage.textContent =
        "No sessions are recorded for this year. Try selecting 2026 or 2025 to view simulated attendance records.";
    } else {
      els.emptyState.hidden = true;
      els.monthlyView.hidden = true;
      els.yearlyView.hidden = false;
      renderYearlyTable(yearly);
    }
  }

  renderLearningProgress(student);
  renderObservations(student);
  renderEducatorMonitoring();
}

async function init() {
  const loaded = await loadSampleData();
  state.records = loaded.records;
  state.educators = loaded.educators;
  if (state.records.length > 0) {
    state.selectedStudentId = state.records[0].student_id;
  }
  if (state.educators.length > 0) {
    state.selectedEducatorId = state.educators[0].educator_id;
  }

  const roleParam = new URLSearchParams(window.location.search).get("role");
  if (roleParam && SIMULATED_ROLES.some((r) => r.key === roleParam)) {
    state.role = roleParam;
  }

  populateControls();

  els.centreFilter.addEventListener("change", (e) => {
    state.selectedCentre = e.target.value;
    populateStudentSelect();
    els.obsFeedback.hidden = true;
    render();
  });

  els.studentSelect.addEventListener("change", (e) => {
    state.selectedStudentId = e.target.value;
    els.obsFeedback.hidden = true;
    render();
  });

  els.educatorSelect.addEventListener("change", (e) => {
    state.selectedEducatorId = e.target.value;
    renderEducatorMonitoring();
  });

  els.btnEduList.addEventListener("click", () => {
    state.educatorViewMode = "list";
    renderEducatorMonitoring();
  });

  els.btnEduDetail.addEventListener("click", () => {
    state.educatorViewMode = "detail";
    renderEducatorMonitoring();
  });

  els.btnBackToEduList.addEventListener("click", () => {
    state.educatorViewMode = "list";
    renderEducatorMonitoring();
  });

  els.roleSelect.addEventListener("change", (e) => {
    state.role = e.target.value;
    renderEducatorMonitoring();
  });

  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#section-educators") {
      renderEducatorMonitoring();
    }
  });

  els.btnMonthly.addEventListener("click", () => {
    state.viewMode = "monthly";
    render();
  });

  els.btnYearly.addEventListener("click", () => {
    state.viewMode = "yearly";
    render();
  });

  els.monthSelect.addEventListener("change", (e) => {
    state.month = Number(e.target.value);
    render();
  });

  els.yearSelect.addEventListener("change", (e) => {
    state.year = Number(e.target.value);
    render();
  });

  els.obsFilter.addEventListener("change", (e) => {
    state.obsFilter = e.target.value;
    const student = getSelectedStudent();
    if (student) renderObservations(student);
  });

  els.obsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const student = getSelectedStudent();
    if (!student) return;

    try {
      const current = getStudentObservations(student);
      const updated = addObservation(current, {
        student_id: student.student_id,
        date: els.obsDate.value,
        category: els.obsCategory.value,
        text: els.obsText.value,
      });

      state.observationsByStudent.set(student.student_id, updated);
      const newest = updated.find(
        (item) =>
          item.date === els.obsDate.value &&
          item.category === els.obsCategory.value &&
          item.text === els.obsText.value.trim()
      );
      if (newest) {
        saveCustomObservation(student.student_id, newest);
      }

      els.obsText.value = "";
      els.obsFeedback.hidden = false;
      els.obsFeedback.className = "form-feedback success";
      els.obsFeedback.textContent = `Saved ${els.obsCategory.options[els.obsCategory.selectedIndex].text} observation for ${student.student_id}.`;
      renderObservations(student);
    } catch (err) {
      els.obsFeedback.hidden = false;
      els.obsFeedback.className = "form-feedback error";
      els.obsFeedback.textContent = err.message;
    }
  });

  render();

  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) target.scrollIntoView({ behavior: "instant" });
  }
}

init();
