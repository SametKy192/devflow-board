import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LocalChatRepository, type ChatRepository } from "../data/chatRepository";
import type { ChatData } from "../types/chat";
import type { User } from "../types/workspace";

const BOT_REPLIES = [
  "Sounds good to me 👍",
  "Thanks, I'll take a look.",
  "Nice, let's ship it.",
  "Can you add that to the board?",
  "Agreed, I'll follow up after standup."
];

/** Chat state plus a light bot that answers your top-level posts, so the demo feels multi-user. */
export function useChat(meId: string, users: User[]) {
  const repo = useMemo<ChatRepository>(() => new LocalChatRepository(meId), [meId]);
  const [data, setData] = useState<ChatData>(() => repo.load());
  const timers = useRef<number[]>([]);
  const usersRef = useRef(users);
  usersRef.current = users;

  // Another tab changed the chat: pick up its messages.
  useEffect(() => repo.subscribe(() => setData(repo.reload())), [repo]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  /** Runs a repository change; validation errors propagate to the caller so the composer can show them. */
  const run = useCallback((mutation: (repo: ChatRepository) => ChatData) => setData(mutation(repo)), [repo]);

  const send = useCallback(
    (channelId: string, body: string, memberIds: string[], parentId?: string) => {
      run((r) => r.send({ channelId, authorId: meId, body, parentId }));
      const bots = usersRef.current.filter((u) => u.isBot && u.presence !== "offline" && memberIds.includes(u.id));
      if (bots.length === 0) return;
      const bot = bots[Math.floor(Math.random() * bots.length)];
      const reply = BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)];
      const id = window.setTimeout(() => {
        timers.current = timers.current.filter((t) => t !== id);
        try {
          setData(repo.send({ channelId, authorId: bot.id, body: reply, parentId }));
        } catch {
          /* the parent post was deleted in the meantime */
        }
      }, 1600);
      timers.current.push(id);
    },
    [repo, run, meId]
  );

  return { chat: data, run, send };
}
