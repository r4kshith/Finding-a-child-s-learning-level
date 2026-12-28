import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  getAvailableCentres,
  filterStudentsByCentre,
} from "../src/studentFilter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.resolve(__dirname, "../data/sample_records.json");
const sampleData = JSON.parse(fs.readFileSync(samplePath, "utf-8"));

test("getAvailableCentres returns sorted unique centre labels", () => {
  assert.deepEqual(getAvailableCentres(sampleData.records), [
    "Centre-East-Demo",
    "Centre-North-Demo",
    "Centre-South-Demo",
  ]);
});

test("filterStudentsByCentre filters simulated records accurately", () => {
  const all = filterStudentsByCentre(sampleData.records, "all");
  assert.equal(all.length, 3);

  const north = filterStudentsByCentre(sampleData.records, "Centre-North-Demo");
  assert.equal(north.length, 1);
  assert.equal(north[0].student_id, "STU-SIM-001");

  const east = filterStudentsByCentre(sampleData.records, "Centre-East-Demo");
  assert.equal(east.length, 1);
  assert.equal(east[0].student_id, "STU-SIM-003");
});
