import type { Message } from "../types/chat";

export interface SharedLink {
  url: string;
  messageId: string;
  authorId: string;
  createdAtUtc: string;
}

const URL_RE = /https?:\/\/[^\s<>()]+/g;

/** Links posted in a channel, newest first. A URL shared twice is listed once, at its latest post. */
export function extractLinks(messages: Message[], channelId: string): SharedLink[] {
  const found = new Map<string, SharedLink>();
  const ordered = messages
    .filter((m) => m.channelId === channelId && !m.deleted)
    .sort((a, b) => a.createdAtUtc.localeCompare(b.createdAtUtc));
  for (const m of ordered) {
    for (const raw of m.body.match(URL_RE) ?? []) {
      const url = raw.replace(/[.,;:!?]+$/, "");
      found.set(url, { url, messageId: m.id, authorId: m.authorId, createdAtUtc: m.createdAtUtc });
    }
  }
  return [...found.values()].reverse();
}
