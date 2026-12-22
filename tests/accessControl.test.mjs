import test from "node:test";
import assert from "node:assert/strict";

import {
  SIMULATED_ROLES,
  canAccessEducatorView,
  resolveEducatorViewAccess,
} from "../src/accessControl.js";

test("Includes Authorised Head and non-head simulated roles", () => {
  const keys = SIMULATED_ROLES.map((r) => r.key);
  assert.deepEqual(keys, ["head", "educator", "viewer"]);
});

test("Grants view-level access only to Authorised Head role", () => {
  assert.equal(canAccessEducatorView("head"), true);
  assert.equal(canAccessEducatorView("educator"), false);
  assert.equal(canAccessEducatorView("viewer"), false);
  assert.equal(canAccessEducatorView(""), false);
});

test("Returns clear denial message for non-head roles without claiming production security", () => {
  const headResult = resolveEducatorViewAccess("head");
  assert.equal(headResult.allowed, true);

  const educatorResult = resolveEducatorViewAccess("educator");
  assert.equal(educatorResult.allowed, false);
  assert.match(educatorResult.message, /Access denied/i);
  assert.match(educatorResult.message, /Authorised Head/i);
  assert.match(educatorResult.message, /not production-secure/i);

  const viewerResult = resolveEducatorViewAccess("viewer");
  assert.equal(viewerResult.allowed, false);
  assert.match(viewerResult.message, /Viewer \(Non-Head\)/);
});
