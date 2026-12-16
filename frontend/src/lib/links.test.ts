import { test } from "node:test";
import assert from "node:assert/strict";
import { extractLinks } from "./links.ts";
import { hueOf, initials } from "./priority.ts";
import type { Message } from "../types/chat";

const msg = (id: string, body: string, createdAtUtc: string, over: Partial<Message> = {}): Message => ({
  id, channelId: "c1", authorId: "u1", body, createdAtUtc, reactions: {}, ...over
});

test("extractLinks lists links newest first and trims trailing punctuation", () => {
  const links = extractLinks(
    [msg("a", "see https://a.dev/x.", "2026-01-01T10:00:00Z"), msg("b", "and https://b.dev!", "2026-01-02T10:00:00Z")],
    "c1"
  );
  assert.deepEqual(links.map((l) => l.url), ["https://b.dev", "https://a.dev/x"]);
});

test("extractLinks lists a repeated URL once at its latest post and skips deleted or other-channel messages", () => {
  const links = extractLinks(
    [
      msg("a", "https://a.dev", "2026-01-01T10:00:00Z"),
      msg("b", "again https://a.dev", "2026-01-03T10:00:00Z"),
      msg("c", "https://gone.dev", "2026-01-04T10:00:00Z", { deleted: true }),
      msg("d", "https://other.dev", "2026-01-05T10:00:00Z", { channelId: "c2" })
    ],
    "c1"
  );
  assert.equal(links.length, 1);
  assert.equal(links[0].messageId, "b");
});

test("initials handles one word, two words and empty names", () => {
  assert.equal(initials("ada"), "AD");
  assert.equal(initials("Ada Lovelace"), "AL");
  assert.equal(initials("  "), "?");
});

test("hueOf is stable and within 0-359", () => {
  assert.equal(hueOf("Ada"), hueOf("Ada"));
  assert.ok(hueOf("Some long team name") < 360);
});
