import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  EDUCATOR_MONITORING_FIELDS,
  getEducatorMonitoringSummary,
  getEducatorListItems,
} from "../src/educators.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.resolve(__dirname, "../data/sample_records.json");
const sampleData = JSON.parse(fs.readFileSync(samplePath, "utf-8"));

test("Includes all five stated educator monitoring fields", () => {
  assert.deepEqual(
    EDUCATOR_MONITORING_FIELDS.map((f) => f.key),
    [
      "educator_attendance",
      "language_proficiency",
      "teaching_creativity",
      "quality_of_documentation",
      "achievement_of_learning_targets",
    ]
  );
});

test("Simulated educator records contain no real personal data and use placeholder labels", () => {
  assert.ok(Array.isArray(sampleData.educators));
  assert.ok(sampleData.educators.length >= 2);

  for (const edu of sampleData.educators) {
    assert.match(edu.educator_id, /^EDU-SIM-\d+$/);
    assert.equal(edu.name, undefined);
    assert.equal(edu.email, undefined);
    assert.equal(edu.phone, undefined);
  }
});

test("getEducatorMonitoringSummary returns all 5 fields for EDU-SIM-001 and missing markers for EDU-SIM-003", () => {
  const edu1 = sampleData.educators.find((e) => e.educator_id === "EDU-SIM-001");
  const summary1 = getEducatorMonitoringSummary(edu1);
  assert.equal(summary1.hasRecord, true);
  assert.equal(summary1.fields.length, 5);
  assert.ok(summary1.fields.every((f) => f.isMissing === false));
  assert.ok(summary1.fields[0].value.includes("[PLACEHOLDER]"));

  const edu3 = sampleData.educators.find((e) => e.educator_id === "EDU-SIM-003");
  const summary3 = getEducatorMonitoringSummary(edu3);
  assert.equal(summary3.hasRecord, true);
  assert.equal(summary3.fields.length, 5);
  assert.ok(summary3.fields.every((f) => f.isMissing === true));
  assert.ok(summary3.fields.every((f) => f.value === "— Not yet recorded"));
});

test("getEducatorListItems lists simulated profiles without rankings or scores", () => {
  const list = getEducatorListItems(sampleData.educators);
  assert.equal(list.length, 3);
  assert.equal(list[0].educator_id, "EDU-SIM-001");
  assert.equal(list[0].isSimulated, true);
  assert.equal(list[0].rank, undefined);
  assert.equal(list[0].score, undefined);
});
