import { test } from "node:test";
import assert from "node:assert/strict";

// The repository reads localStorage at construction time; a tiny in-memory stand-in is enough.
// No BroadcastChannel here: an open channel would keep the test process alive.
(globalThis as { BroadcastChannel?: unknown }).BroadcastChannel = undefined;
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k)
} as Storage;

const { LocalChatRepository, unreadCount } = await import("./chatRepository.ts");

const fresh = () => {
  store.clear();
  return new LocalChatRepository("u-me");
};

test("send trims the body and rejects empty or oversized messages", () => {
  const repo = fresh();
  const data = repo.send({ channelId: "general", authorId: "u-me", body: "  hello  " });
  assert.equal(data.messages.at(-1)?.body, "hello");
  assert.throws(() => repo.send({ channelId: "general", authorId: "u-me", body: "   " }), /Write something/);
  assert.throws(() => repo.send({ channelId: "general", authorId: "u-me", body: "x".repeat(2001) }), /at most 2000/);
});

test("replies are allowed on posts only, not on replies", () => {
  const repo = fresh();
  assert.doesNotThrow(() => repo.send({ channelId: "general", authorId: "u-me", body: "ok", parentId: "m1" }));
  assert.throws(() => repo.send({ channelId: "general", authorId: "u-me", body: "no", parentId: "m4" }), /reply to a post/);
});

test("deleting a post with replies leaves a tombstone, otherwise removes it", () => {
  const repo = fresh();
  const post = repo.send({ channelId: "general", authorId: "u-me", body: "post" }).messages.at(-1)!;
  const reply = repo.send({ channelId: "general", authorId: "u-me", body: "reply", parentId: post.id }).messages.at(-1)!;
  const afterPost = repo.remove(post.id).messages.find((m) => m.id === post.id);
  assert.equal(afterPost?.deleted, true);
  assert.equal(afterPost?.body, "");
  assert.equal(repo.remove(reply.id).messages.some((m) => m.id === reply.id), false);
  assert.throws(() => repo.remove("m2"), /only delete your own/);
});

test("toggleReaction adds then removes a reaction and drops empty emoji entries", () => {
  const repo = fresh();
  assert.deepEqual(repo.toggleReaction("m2", "👍", "u-me").messages.find((m) => m.id === "m2")?.reactions, { "👍": ["u-me"] });
  assert.deepEqual(repo.toggleReaction("m2", "👍", "u-me").messages.find((m) => m.id === "m2")?.reactions, {});
});

test("own messages never count as unread and markRead clears the rest", async () => {
  const repo = fresh();
  repo.send({ channelId: "backend", authorId: "u-me", body: "mine" });
  assert.equal(unreadCount(repo.load(), "backend", "u-me"), 0);
  await new Promise((r) => setTimeout(r, 5)); // timestamps have millisecond resolution
  repo.send({ channelId: "backend", authorId: "u-can", body: "theirs" });
  assert.equal(unreadCount(repo.load(), "backend", "u-me"), 1);
  repo.markRead("backend");
  assert.equal(unreadCount(repo.load(), "backend", "u-me"), 0);
});
