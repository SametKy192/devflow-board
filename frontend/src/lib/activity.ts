import { mentions } from "./mentions.ts";
import type { Message } from "../types/chat";
import type { User } from "../types/workspace";

export interface ActivityItem {
  id: string;
  kind: "mention" | "reply";
  message: Message;
}

/** Mentions of `me` and replies to my posts, newest first; my own and deleted messages never count. */
export function buildActivity(messages: Message[], me: User): ActivityItem[] {
  const mine = new Set(messages.filter((m) => m.authorId === me.id).map((m) => m.id));
  const items: ActivityItem[] = [];
  for (const m of messages) {
    if (m.deleted || m.authorId === me.id) continue;
    if (mentions(m.body, me)) items.push({ id: m.id, kind: "mention", message: m });
    else if (m.parentId && mine.has(m.parentId)) items.push({ id: m.id, kind: "reply", message: m });
  }
  return items.sort((a, b) => b.message.createdAtUtc.localeCompare(a.message.createdAtUtc));
}

export const unseenActivity = (items: ActivityItem[], seenAt: string) =>
  items.filter((i) => i.message.createdAtUtc > seenAt).length;
