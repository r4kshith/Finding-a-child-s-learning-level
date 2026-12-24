import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

test("index.html links to separate Donor portal — placeholder page", () => {
  const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf-8");
  assert.match(indexHtml, /href="donor\.html"[^>]*>Donor portal — placeholder<\/a>/);
});

test("donor.html states functions are undefined and contains no donor metrics or data", () => {
  const donorHtml = fs.readFileSync(path.join(root, "donor.html"), "utf-8");
  assert.match(donorHtml, /Donor portal — placeholder/);
  assert.match(donorHtml, /have not yet been defined and need SparkL/i);
  assert.doesNotMatch(donorHtml, /<script/i);
  assert.doesNotMatch(donorHtml, /<table/i);
  assert.doesNotMatch(donorHtml, /<form/i);
});
