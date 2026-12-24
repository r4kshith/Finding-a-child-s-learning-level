import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { resolveEducatorViewAccess } from "../src/accessControl.js";
import {
  EDUCATOR_MONITORING_FIELDS,
  getEducatorListItems,
  getEducatorMonitoringSummary,
} from "../src/educators.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const sampleData = JSON.parse(
  fs.readFileSync(path.join(root, "data/sample_records.json"), "utf-8")
);

test("Authorised head can reach educator profiles and all five monitoring fields appear", () => {
  const headAccess = resolveEducatorViewAccess("head");
  assert.equal(headAccess.allowed, true);

  const list = getEducatorListItems(sampleData.educators);
  assert.equal(list.length, 3);

  const profile = getEducatorMonitoringSummary(sampleData.educators[0]);
  assert.equal(profile.fields.length, 5);
  assert.deepEqual(
    profile.fields.map((f) => f.label),
    EDUCATOR_MONITORING_FIELDS.map((f) => f.label)
  );
});

test("Non-head roles cannot open the educator view", () => {
  for (const role of ["educator", "viewer"]) {
    const access = resolveEducatorViewAccess(role);
    assert.equal(access.allowed, false);
    assert.match(access.message, /Access denied/i);
  }
});

test("Navigation links across index.html and donor.html are valid and labels are clear", () => {
  const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf-8");
  const donorHtml = fs.readFileSync(path.join(root, "donor.html"), "utf-8");

  for (const sectionId of [
    "section-attendance",
    "section-learning",
    "section-observations",
    "section-educators",
    "section-assumptions",
  ]) {
    assert.ok(indexHtml.includes(`id="${sectionId}"`));
    assert.ok(indexHtml.includes(`href="#${sectionId}"`));
  }

  assert.ok(indexHtml.includes('href="donor.html">Donor portal — placeholder</a>'));
  assert.ok(donorHtml.includes('href="index.html"'));
  assert.match(donorHtml, /have not yet been defined and need SparkL/i);
});
