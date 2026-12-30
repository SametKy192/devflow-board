import { test } from "node:test";
import assert from "node:assert/strict";
import { hueOf, initials, priorityOf } from "./priority.ts";

test("initials uses first and last word, or two letters of a single name", () => {
  assert.equal(initials("Can Yıldız"), "CY");
  assert.equal(initials("Ayşe Nur Kaya"), "AK");
  assert.equal(initials("samet"), "SA");
  assert.equal(initials("   "), "?");
});

test("hueOf is stable and stays within 0-359", () => {
  assert.equal(hueOf("Can Yıldız"), hueOf("Can Yıldız"));
  assert.equal(hueOf(""), 0);
  for (const n of ["a", "Platform Team", "Çağlar Öztürk"]) {
    const h = hueOf(n);
    assert.ok(h >= 0 && h < 360);
  }
});

test("priorityOf falls back to Medium for unknown ids", () => {
  assert.equal(priorityOf("High").id, "High");
  assert.equal(priorityOf("Nope" as never).id, "Medium");
});
