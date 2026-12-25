import { test } from "node:test";
import assert from "node:assert/strict";
import { pageTitle } from "./pageTitle.ts";

test("pageTitle names the channel and tab when there is one", () => {
  assert.equal(pageTitle({ section: "Teams", channel: "General", tab: "Posts" }), "#General · Posts — DevFlow");
  assert.equal(pageTitle({ section: "Teams", channel: "General" }), "#General — DevFlow");
});

test("pageTitle falls back to the section name", () => {
  assert.equal(pageTitle({ section: "Calendar" }), "Calendar — DevFlow");
});
