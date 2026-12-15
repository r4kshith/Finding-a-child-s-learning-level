import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  OBSERVATION_CATEGORIES,
  extractInitialObservations,
  addObservation,
  getCategoryLabel,
} from "../src/observations.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.resolve(__dirname, "../data/sample_records.json");
const sampleData = JSON.parse(fs.readFileSync(samplePath, "utf-8"));

const student1 = sampleData.records.find((r) => r.student_id === "STU-SIM-001");

test("Includes all six brief observation categories with plain-language labels", () => {
  const keys = OBSERVATION_CATEGORIES.map((c) => c.key);
  assert.deepEqual(keys, [
    "general_development",
    "behaviour",
    "memory",
    "language_proficiency",
    "comprehension",
    "conceptual_understanding",
  ]);
  assert.equal(getCategoryLabel("conceptual_understanding"), "Conceptual Understanding");
});

test("Extracts existing observations tied to student ID, date, and category", () => {
  const list = extractInitialObservations(student1);
  assert.equal(list.length, 12);
  assert.equal(list[0].student_id, "STU-SIM-001");
  assert.equal(list[0].date, "2026-04-12");
  assert.ok(list[0].categoryLabel);
  assert.ok(list[0].text.length > 0);
});

test("Adding an observation stores category, date, student_id, and text in the record", () => {
  const initial = extractInitialObservations(student1);
  const updated = addObservation(initial, {
    student_id: "STU-SIM-001",
    date: "2026-05-01",
    category: "memory",
    text: "Recalled three-step instructions accurately during group work.",
  });

  assert.equal(updated.length, initial.length + 1);
  assert.equal(updated[0].student_id, "STU-SIM-001");
  assert.equal(updated[0].date, "2026-05-01");
  assert.equal(updated[0].category, "memory");
  assert.equal(updated[0].categoryLabel, "Memory");
  assert.equal(
    updated[0].text,
    "Recalled three-step instructions accurately during group work."
  );
});

test("Rejects missing date, invalid category, or empty observation text", () => {
  assert.throws(() =>
    addObservation([], {
      student_id: "STU-SIM-001",
      date: "",
      category: "behaviour",
      text: "Focused today.",
    })
  );
  assert.throws(() =>
    addObservation([], {
      student_id: "STU-SIM-001",
      date: "2026-05-01",
      category: "unknown_category",
      text: "Focused today.",
    })
  );
  assert.throws(() =>
    addObservation([], {
      student_id: "STU-SIM-001",
      date: "2026-05-01",
      category: "behaviour",
      text: "   ",
    })
  );
});
