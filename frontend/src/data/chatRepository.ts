import type { ChatData, Message } from "../types/chat";

/** Storage contract for channel chat; the Day 7 SignalR adapter only has to satisfy this. */
export interface ChatRepository {
  load(): ChatData;
  send(input: { channelId: string; authorId: string; body: string; parentId?: string }): ChatData;
  edit(messageId: string, body: string): ChatData;
  remove(messageId: string): ChatData;
  toggleReaction(messageId: string, emoji: string, userId: string): ChatData;
  markRead(channelId: string): ChatData;
  /** Re-reads storage; used when another tab changed the chat. */
  reload(): ChatData;
  /** Calls `onChange` when another tab commits a change. Returns an unsubscribe function. */
  subscribe(onChange: () => void): () => void;
}

const STORAGE_KEY = "devflow-chat-v1";
const CHANNEL_NAME = "devflow-chat-sync";
export const MAX_MESSAGE_LENGTH = 2000;

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

function seed(): ChatData {
  const msg = (id: string, channelId: string, authorId: string, body: string, ago: number, extra: Partial<Message> = {}): Message => ({
    id,
    channelId,
    authorId,
    body,
    createdAtUtc: minutesAgo(ago),
    reactions: {},
    ...extra
  });

  const messages: Message[] = [
    msg("m1", "general", "u-elif", "Welcome to **DevFlow**! Sprint planning is on Thursday, see the board for scope.", 190, { reactions: { "🎉": ["u-me", "u-can"] } }),
    msg("m2", "general", "u-can", "API is green on staging. Docs live in `docs/API.md`.", 120),
    msg("m3", "general", "u-zeynep", "@Samet Kaya can you look at the flaky test in the sprint summary? https://github.com/SametKy192", 75),
    msg("m4", "general", "u-me", "On it, will push a fix today.", 70, { parentId: "m3" }),
    msg("m5", "backend", "u-can", "Switching the repository layer to a `Repository` interface so we can swap storage.", 240),
    msg("m6", "backend", "u-mert", "Docker image is down to **90 MB** after the multi-stage build.", 30, { reactions: { "🚀": ["u-can"] } }),
    msg("m7", "frontend", "u-elif", "New tokens for dark mode are merged. Please review the *contrast* of the card borders.", 400),
    msg("m8", "design-general", "u-elif", "Design Guild kickoff notes are pinned in the wiki.", 600)
  ];
  return { messages, readAt: { general: minutesAgo(100), backend: minutesAgo(300), frontend: minutesAgo(500), "design-general": minutesAgo(700) } };
}

function isChatData(v: unknown): v is ChatData {
  const d = v as ChatData | null;
  return !!d && Array.isArray(d.messages) && typeof d.readAt === "object" && d.readAt !== null;
}

let counter = 0;
const newId = () => `m-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export class LocalChatRepository implements ChatRepository {
  private data: ChatData;
  /** Same-origin tabs talk through this channel; absent where BroadcastChannel is unsupported. */
  private readonly channel: BroadcastChannel | null =
    typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(CHANNEL_NAME);

  constructor(private readonly meId: string) {
    this.data = this.read() ?? seed();
  }

  private read(): ChatData | null {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      return isChatData(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  private commit(next: ChatData): ChatData {
    this.data = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage can be blocked or full; the session keeps working in memory */
    }
    this.channel?.postMessage("changed");
    return next;
  }

  reload(): ChatData {
    this.data = this.read() ?? this.data;
    return this.data;
  }

  subscribe(onChange: () => void): () => void {
    if (!this.channel) return () => {};
    const channel = this.channel;
    const handler = () => onChange();
    channel.addEventListener("message", handler);
    return () => channel.removeEventListener("message", handler);
  }

  private mapMessage(id: string, change: (m: Message) => Message): ChatData {
    if (!this.data.messages.some((m) => m.id === id)) throw new Error("Message not found.");
    return this.commit({ ...this.data, messages: this.data.messages.map((m) => (m.id === id ? change(m) : m)) });
  }

  private static clean(body: string) {
    const text = body.trim();
    if (!text) throw new Error("Write something first.");
    if (text.length > MAX_MESSAGE_LENGTH) throw new Error(`Messages can be at most ${MAX_MESSAGE_LENGTH} characters.`);
    return text;
  }

  load() {
    return this.data;
  }

  send({ channelId, authorId, body, parentId }: { channelId: string; authorId: string; body: string; parentId?: string }) {
    const text = LocalChatRepository.clean(body);
    if (parentId) {
      const parent = this.data.messages.find((m) => m.id === parentId);
      if (!parent || parent.deleted || parent.parentId) throw new Error("You can only reply to a post.");
    }
    const message: Message = { id: newId(), channelId, authorId, body: text, createdAtUtc: new Date().toISOString(), reactions: {}, parentId };
    // Your own message counts as read, so it never shows up as unread for you.
    const readAt = authorId === this.meId ? { ...this.data.readAt, [channelId]: message.createdAtUtc } : this.data.readAt;
    return this.commit({ messages: [...this.data.messages, message], readAt });
  }

  edit(messageId: string, body: string) {
    const text = LocalChatRepository.clean(body);
    return this.mapMessage(messageId, (m) => {
      if (m.authorId !== this.meId || m.deleted) throw new Error("You can only edit your own messages.");
      return m.body === text ? m : { ...m, body: text, editedAtUtc: new Date().toISOString() };
    });
  }

  remove(messageId: string) {
    const target = this.data.messages.find((m) => m.id === messageId);
    if (!target) throw new Error("Message not found.");
    if (target.authorId !== this.meId) throw new Error("You can only delete your own messages.");
    const hasReplies = this.data.messages.some((m) => m.parentId === messageId);
    // Posts with replies become a tombstone; everything else disappears.
    if (!target.parentId && hasReplies) {
      return this.mapMessage(messageId, (m) => ({ ...m, deleted: true, body: "", reactions: {} }));
    }
    return this.commit({ ...this.data, messages: this.data.messages.filter((m) => m.id !== messageId) });
  }

  toggleReaction(messageId: string, emoji: string, userId: string) {
    return this.mapMessage(messageId, (m) => {
      if (m.deleted) return m;
      const current = m.reactions[emoji] ?? [];
      const users = current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId];
      const reactions = { ...m.reactions };
      if (users.length) reactions[emoji] = users;
      else delete reactions[emoji];
      return { ...m, reactions };
    });
  }

  markRead(channelId: string) {
    return this.commit({ ...this.data, readAt: { ...this.data.readAt, [channelId]: new Date().toISOString() } });
  }
}

/** Number of messages from other people in `channelId` newer than the read marker. */
export function unreadCount(data: ChatData, channelId: string, meId: string): number {
  const readAt = data.readAt[channelId] ?? "";
  return data.messages.filter((m) => m.channelId === channelId && m.authorId !== meId && !m.deleted && m.createdAtUtc > readAt).length;
}
