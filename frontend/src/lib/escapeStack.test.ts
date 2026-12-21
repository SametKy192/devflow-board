import { test } from "node:test";
import assert from "node:assert/strict";
import { isTopEscape, popEscape, pushEscape } from "./escapeStack.ts";

test("only the newest escape handler is on top", () => {
  const panel = pushEscape();
  const dialog = pushEscape();
  assert.equal(isTopEscape(dialog), true);
  assert.equal(isTopEscape(panel), false);
  popEscape(dialog);
  assert.equal(isTopEscape(panel), true);
  popEscape(panel);
});

test("popping an unknown id is harmless", () => {
  const a = pushEscape();
  popEscape(Symbol("other"));
  assert.equal(isTopEscape(a), true);
  popEscape(a);
});
