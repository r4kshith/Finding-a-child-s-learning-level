import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  getMonthlyAttendance,
  getYearlyAttendance,
  summarizeAttendance,
} from "../src/attendance.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.resolve(__dirname, "../data/sample_records.json");
const sampleData = JSON.parse(fs.readFileSync(samplePath, "utf-8"));

const student1 = sampleData.records.find((r) => r.student_id === "STU-SIM-001");
const student2 = sampleData.records.find((r) => r.student_id === "STU-SIM-002");

test("Monthly attendance totals match sample entries for STU-SIM-001", () => {
  const jan2026 = getMonthlyAttendance(student1.attendance_dates, 2026, 1);
  assert.equal(jan2026.label, "January 2026");
  assert.equal(jan2026.entries.length, 4);
  assert.deepEqual(jan2026.summary, {
    attended: 3,
    missed: 1,
    total: 4,
    attendanceRate: 75,
  });

  const feb2026 = getMonthlyAttendance(student1.attendance_dates, 2026, 2);
  assert.equal(feb2026.label, "February 2026");
  assert.equal(feb2026.entries.length, 5);
  assert.deepEqual(feb2026.summary, {
    attended: 3,
    missed: 2,
    total: 5,
    attendanceRate: 60,
  });
});

test("Changing period updates entries and returns empty state when no entries exist", () => {
  const mar2026 = getMonthlyAttendance(student1.attendance_dates, 2026, 3);
  assert.equal(mar2026.label, "March 2026");
  assert.equal(mar2026.entries.length, 0);
  assert.deepEqual(mar2026.summary, {
    attended: 0,
    missed: 0,
    total: 0,
    attendanceRate: 0,
  });

  const emptyYear = getYearlyAttendance(student1.attendance_dates, 2024);
  assert.equal(emptyYear.label, "2024");
  assert.equal(emptyYear.entries.length, 0);
  assert.equal(emptyYear.summary.total, 0);
});

test("Yearly attendance totals agree with sum of monthly entries", () => {
  const y2026 = getYearlyAttendance(student1.attendance_dates, 2026);
  assert.equal(y2026.entries.length, 9);
  assert.deepEqual(y2026.summary, {
    attended: 6,
    missed: 3,
    total: 9,
    attendanceRate: 67,
  });

  const monthlySum = y2026.months.reduce(
    (acc, m) => ({
      attended: acc.attended + m.summary.attended,
      missed: acc.missed + m.summary.missed,
      total: acc.total + m.summary.total,
    }),
    { attended: 0, missed: 0, total: 0 }
  );
  assert.equal(monthlySum.attended, y2026.summary.attended);
  assert.equal(monthlySum.missed, y2026.summary.missed);
  assert.equal(monthlySum.total, y2026.summary.total);

  const y2025 = getYearlyAttendance(student2.attendance_dates, 2025);
  assert.deepEqual(y2025.summary, {
    attended: 1,
    missed: 1,
    total: 2,
    attendanceRate: 50,
  });
});

test("summarizeAttendance handles empty array", () => {
  assert.deepEqual(summarizeAttendance([]), {
    attended: 0,
    missed: 0,
    total: 0,
    attendanceRate: 0,
  });
});
