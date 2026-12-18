import { test } from "node:test";
import assert from "node:assert/strict";
import { trapTabIndex } from "./focus.ts";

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
