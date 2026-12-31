import { test } from "node:test";
import assert from "node:assert/strict";
import { buildActivity, unseenActivity } from "./activity.ts";
import { mentions } from "./mentions.ts";
import type { Message } from "../types/chat";
import type { User } from "../types/workspace";

const me: User = { id: "u1", name: "Can Yıldız", title: "Dev", presence: "online" };
const msg = (id: string, authorId: string, body: string, createdAtUtc: string, extra: Partial<Message> = {}): Message => ({
  id, channelId: "c1", authorId, body, createdAtUtc, reactions: {}, ...extra
});

test("mentions matches the full name only", () => {
  assert.equal(mentions("hi @Can Yıldız!", me), true);
  assert.equal(mentions("hi Can Yıldız", me), false);
});

test("buildActivity lists mentions and replies newest first, skipping own and deleted messages", () => {
  const messages = [
    msg("m1", "u1", "my post", "2026-12-01T09:00:00Z"),
    msg("m2", "u2", "ping @Can Yıldız", "2026-12-01T10:00:00Z"),
    msg("m3", "u2", "answer", "2026-12-01T11:00:00Z", { parentId: "m1" }),
    msg("m4", "u2", "@Can Yıldız gone", "2026-12-01T12:00:00Z", { deleted: true }),
    msg("m5", "u1", "@Can Yıldız note to self", "2026-12-01T13:00:00Z"),
    msg("m6", "u2", "unrelated", "2026-12-01T14:00:00Z")
  ];
  const items = buildActivity(messages, me);
  assert.deepEqual(items.map((i) => [i.id, i.kind]), [["m3", "reply"], ["m2", "mention"]]);
});

test("unseenActivity counts only items newer than the seen time", () => {
  const items = buildActivity([msg("m2", "u2", "@Can Yıldız", "2026-12-01T10:00:00Z"), msg("m3", "u2", "@Can Yıldız", "2026-12-01T12:00:00Z")], me);
  assert.equal(unseenActivity(items, "2026-12-01T11:00:00Z"), 1);
  assert.equal(unseenActivity(items, "2026-12-01T12:00:00Z"), 0);
});
