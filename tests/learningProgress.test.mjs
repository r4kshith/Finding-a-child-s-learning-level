import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getLearningProgress } from "../src/learningProgress.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.resolve(__dirname, "../data/sample_records.json");
const sampleData = JSON.parse(fs.readFileSync(samplePath, "utf-8"));

const student1 = sampleData.records.find((r) => r.student_id === "STU-SIM-001");
const student2 = sampleData.records.find((r) => r.student_id === "STU-SIM-002");

test("Extracts starting and ending levels for Kannada, English, and Mathematics", () => {
  const progress = getLearningProgress(student1.assessments);
  assert.equal(progress.hasAssessments, true);
  assert.equal(progress.assessmentCount, 2);
  assert.equal(progress.subjects.length, 3);

  const kannada = progress.subjects.find((s) => s.key === "kannada");
  assert.equal(kannada.starting.period, "2026-Q1 (Baseline)");
  assert.equal(kannada.starting.assessedOn, "2026-01-10");
  assert.equal(kannada.starting.level, "[PLACEHOLDER] Level 1 - Letter Recognition");
  assert.equal(kannada.ending.period, "2026-Q2 (Midline)");
  assert.equal(kannada.ending.assessedOn, "2026-04-12");
  assert.equal(kannada.ending.level, "[PLACEHOLDER] Level 2 - Simple Word Reading");

  const math = progress.subjects.find((s) => s.key === "mathematics");
  assert.equal(math.starting.level, "[PLACEHOLDER] Level 2 - Basic Addition & Subtraction");
  assert.equal(math.ending.level, "[PLACEHOLDER] Level 3 - Two-Digit Operations");
});

test("Distinguishes periodic assessment results chronologically by period", () => {
  const progress = getLearningProgress(student1.assessments);
  assert.equal(progress.periods.length, 2);
  assert.equal(progress.periods[0].assessment_period, "2026-Q1 (Baseline)");
  assert.equal(progress.periods[0].assessed_on, "2026-01-10");
  assert.equal(progress.periods[1].assessment_period, "2026-Q2 (Midline)");
  assert.equal(progress.periods[1].assessed_on, "2026-04-12");
});

test("Handles single-assessment student without inferring extra levels", () => {
  const progress = getLearningProgress(student2.assessments);
  assert.equal(progress.hasAssessments, true);
  assert.equal(progress.assessmentCount, 1);
  const english = progress.subjects.find((s) => s.key === "english");
  assert.equal(english.starting.level, english.ending.level);
  assert.equal(english.starting.period, "2026-Q1 (Baseline)");
});

test("Returns empty state when no assessments exist", () => {
  const progress = getLearningProgress([]);
  assert.equal(progress.hasAssessments, false);
  assert.equal(progress.subjects.length, 0);
  assert.equal(progress.periods.length, 0);
});
