import { test } from "node:test";
import assert from "node:assert/strict";
import { nextTabIndex, trapTabIndex } from "./focus.ts";

test("trapTabIndex wraps forward from the last item to the first", () => {
  assert.equal(trapTabIndex(3, 2, false), 0);
  assert.equal(trapTabIndex(3, 1, false), null);
});

test("trapTabIndex wraps backward from the first item (or outside) to the last", () => {
  assert.equal(trapTabIndex(3, 0, true), 2);
  assert.equal(trapTabIndex(3, -1, true), 2);
  assert.equal(trapTabIndex(3, 2, true), null);
});

test("trapTabIndex with no focusable items keeps focus put", () => {
  assert.equal(trapTabIndex(0, -1, false), -1);
});

test("nextTabIndex moves with arrows, wraps around and supports Home/End", () => {
  assert.equal(nextTabIndex(3, 0, "ArrowRight"), 1);
  assert.equal(nextTabIndex(3, 2, "ArrowRight"), 0);
  assert.equal(nextTabIndex(3, 0, "ArrowLeft"), 2);
  assert.equal(nextTabIndex(3, 1, "Home"), 0);
  assert.equal(nextTabIndex(3, 1, "End"), 2);
  assert.equal(nextTabIndex(3, 1, "Enter"), null);
  assert.equal(nextTabIndex(0, 0, "ArrowRight"), null);
});
