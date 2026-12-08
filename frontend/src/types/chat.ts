export interface Message {
  id: string;
  channelId: string;
  authorId: string;
  body: string;
  createdAtUtc: string;
  editedAtUtc?: string;
  /** Deleted messages stay as a tombstone so thread replies keep their parent. */
  deleted?: boolean;
  /** Set on thread replies; top-level posts have no parent. */
  parentId?: string;
  /** emoji -> ids of the users who reacted. */
  reactions: Record<string, string[]>;
}

export interface ChatData {
  messages: Message[];
  /** channelId -> ISO time up to which the current user has read the channel. */
  readAt: Record<string, string>;
}

export const REACTION_EMOJIS = ["👍", "❤️", "😄", "🎉", "👀", "🚀"];
