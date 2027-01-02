import { test } from "node:test";
import assert from "node:assert/strict";

// Same stand-in as the chat repository test: in-memory localStorage, no BroadcastChannel.
(globalThis as { BroadcastChannel?: unknown }).BroadcastChannel = undefined;
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k)
} as Storage;

const { LocalMeetingRepository, validateMeeting, MAX_TITLE_LENGTH } = await import("./meetingRepository.ts");

const input = { channelId: "general", title: "  Retro  ", date: "2027-01-05", startTime: "10:00", durationMin: 30, organizerId: "u-me", attendeeIds: ["u-me"], notes: "  bring notes " };

test("validateMeeting trims title and notes and rejects bad input", () => {
  const ok = validateMeeting(input);
  assert.equal(ok.title, "Retro");
  assert.equal(ok.notes, "bring notes");
  assert.throws(() => validateMeeting({ ...input, title: " a " }), /title/);
  assert.throws(() => validateMeeting({ ...input, title: "x".repeat(MAX_TITLE_LENGTH + 1) }), /at most/);
  assert.throws(() => validateMeeting({ ...input, date: "5 Jan" }), /date/);
  assert.throws(() => validateMeeting({ ...input, startTime: "9:00" }), /start time/);
  assert.throws(() => validateMeeting({ ...input, durationMin: 4 }), /Duration/);
  assert.throws(() => validateMeeting({ ...input, durationMin: 481 }), /Duration/);
});

test("a fresh repository is seeded, create and remove persist to storage", () => {
  store.clear();
  const repo = new LocalMeetingRepository();
  const seeded = repo.load().length;
  assert.ok(seeded > 0);
  const after = repo.create(input);
  assert.equal(after.length, seeded + 1);
  const created = after.at(-1)!;
  assert.equal(created.title, "Retro");
  assert.equal(new LocalMeetingRepository().load().length, seeded + 1);
  assert.equal(repo.remove(created.id).length, seeded);
  assert.equal(new LocalMeetingRepository().load().length, seeded);
});

test("reload picks up another tab's change and ignores corrupt storage", () => {
  store.clear();
  const a = new LocalMeetingRepository();
  const b = new LocalMeetingRepository();
  a.create(input);
  assert.equal(b.reload().length, a.load().length);
  store.set("devflow-meetings-v1", "not json");
  assert.equal(b.reload().length, a.load().length);
});
