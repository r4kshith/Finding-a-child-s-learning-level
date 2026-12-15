import {
  MONTH_NAMES,
  getMonthlyAttendance,
  getYearlyAttendance,
} from "./attendance.js";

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
  },
];

const state = {
  records: [],
  selectedStudentId: "",
  viewMode: "monthly", // "monthly" | "yearly"
  year: 2026,
  month: 1, // 1-12
};

const els = {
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
};

async function loadRecords() {
  try {
    const response = await fetch("./data/sample_records.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    if (Array.isArray(json.records) && json.records.length > 0) {
      return json.records;
    }
  } catch {
    // Fall back to embedded simulated records when opened without an HTTP server.
  }
  return FALLBACK_RECORDS;
}

function getSelectedStudent() {
  return (
    state.records.find((r) => r.student_id === state.selectedStudentId) ||
    state.records[0]
  );
}

function populateControls() {
  els.studentSelect.innerHTML = "";
  for (const rec of state.records) {
    const opt = document.createElement("option");
    opt.value = rec.student_id;
    opt.textContent = `${rec.student_id} (${rec.centre_label})`;
    els.studentSelect.appendChild(opt);
  }
  els.studentSelect.value = state.selectedStudentId;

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
}

function updateSummaryCards(summary) {
  els.statAttended.textContent = String(summary.attended);
  els.statMissed.textContent = String(summary.missed);
  els.statTotal.textContent = String(summary.total);
  els.statRate.textContent = `${summary.attendanceRate}%`;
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
}

async function init() {
  state.records = await loadRecords();
  if (state.records.length > 0) {
    state.selectedStudentId = state.records[0].student_id;
  }

  populateControls();

  els.studentSelect.addEventListener("change", (e) => {
    state.selectedStudentId = e.target.value;
    render();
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

  render();
}

init();
