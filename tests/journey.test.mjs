import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getMonthlyAttendance, getYearlyAttendance } from "../src/attendance.js";
import { SUBJECTS, getLearningProgress } from "../src/learningProgress.js";
import {
  extractInitialObservations,
  addObservation,
} from "../src/observations.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.resolve(__dirname, "../data/sample_records.json");
const sampleData = JSON.parse(fs.readFileSync(samplePath, "utf-8"));

test("Sample dataset includes two populated simulated records plus a missing-data case", () => {
  assert.ok(sampleData.records.length >= 3);
  const s1 = sampleData.records.find((r) => r.student_id === "STU-SIM-001");
  const s2 = sampleData.records.find((r) => r.student_id === "STU-SIM-002");
  const s3 = sampleData.records.find((r) => r.student_id === "STU-SIM-003");

  assert.ok(s1 && s1.attendance_dates.length > 0 && s1.assessments.length === 2);
  assert.ok(s2 && s2.attendance_dates.length > 0 && s2.assessments.length === 1);
  assert.ok(
    s3 && s3.attendance_dates.length === 0 && s3.assessments.length === 0
  );
});

test("Full journey for STU-SIM-001: attendance, learning levels, assessments, and observations", () => {
  const s1 = sampleData.records.find((r) => r.student_id === "STU-SIM-001");

  const jan = getMonthlyAttendance(s1.attendance_dates, 2026, 1);
  assert.equal(jan.summary.total, 4);
  assert.equal(jan.summary.attended, 3);
  assert.equal(jan.summary.missed, 1);

  const y2026 = getYearlyAttendance(s1.attendance_dates, 2026);
  assert.equal(y2026.summary.total, 9);

  const progress = getLearningProgress(s1.assessments);
  assert.deepEqual(
    progress.subjects.map((s) => s.label),
    SUBJECTS.map((s) => s.label)
  );
  assert.equal(progress.periods[0].assessment_period, "2026-Q1 (Baseline)");
  assert.equal(progress.periods[1].assessment_period, "2026-Q2 (Midline)");

  const obs = extractInitialObservations(s1);
  const updated = addObservation(obs, {
    student_id: s1.student_id,
    date: "2026-05-10",
    category: "comprehension",
    text: "Answered story questions independently.",
  });
  assert.equal(updated.length, obs.length + 1);
  assert.equal(updated[0].categoryLabel, "Comprehension");
});

test("Full journey for STU-SIM-002: distinct entries and single-assessment handling", () => {
  const s2 = sampleData.records.find((r) => r.student_id === "STU-SIM-002");

  const feb = getMonthlyAttendance(s2.attendance_dates, 2026, 2);
  assert.deepEqual(feb.summary, {
    attended: 2,
    missed: 0,
    total: 2,
    attendanceRate: 100,
  });

  const progress = getLearningProgress(s2.assessments);
  assert.equal(progress.assessmentCount, 1);
  assert.equal(progress.periods[0].assessment_period, "2026-Q1 (Baseline)");

  const obs = extractInitialObservations(s2);
  assert.equal(obs.length, 6);
});

test("Missing-data case (STU-SIM-003) produces empty states without fake results", () => {
  const s3 = sampleData.records.find((r) => r.student_id === "STU-SIM-003");

  const monthly = getMonthlyAttendance(s3.attendance_dates, 2026, 1);
  assert.equal(monthly.entries.length, 0);
  assert.equal(monthly.summary.total, 0);

  const yearly = getYearlyAttendance(s3.attendance_dates, 2026);
  assert.equal(yearly.entries.length, 0);
  assert.equal(yearly.summary.total, 0);

  const progress = getLearningProgress(s3.assessments);
  assert.equal(progress.hasAssessments, false);
  assert.equal(progress.subjects.length, 0);

  const obs = extractInitialObservations(s3);
  assert.equal(obs.length, 0);
});
