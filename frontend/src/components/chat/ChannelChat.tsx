import { useEffect, useMemo, useRef, useState } from "react";
import { ListPlus, MessageSquare, Pencil, SmilePlus, Trash2, X } from "lucide-react";
import { MAX_MESSAGE_LENGTH } from "../../data/chatRepository";
import { isTypingTarget } from "../../lib/hooks";
import { mentions, renderMessage } from "../../lib/markdown";
import { REACTION_EMOJIS, type Message } from "../../types/chat";
import type { Channel, User } from "../../types/workspace";
import { Avatar } from "../Avatar";

interface ChannelChatProps {
  channel: Channel;
  messages: Message[];
  users: User[];
  me: User;
  /** Marker from before this visit, used to draw the "New" divider. */
  lastReadAt: string;
  onSend: (body: string, parentId?: string) => void;
  onEdit: (messageId: string, body: string) => void;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
  onCreateTask: (message: Message) => void;
}

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });
const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" });

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86_400_000);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return dayFmt.format(d);
}

export function ChannelChat({ channel, messages, users, me, lastReadAt, onSend, onEdit, onDelete, onReact, onCreateTask }: ChannelChatProps) {
  const [threadId, setThreadId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const channelMessages = useMemo(() => messages.filter((m) => m.channelId === channel.id), [messages, channel.id]);
  const posts = useMemo(() => channelMessages.filter((m) => !m.parentId), [channelMessages]);
  const repliesOf = (id: string) => channelMessages.filter((m) => m.parentId === id);
  const members = useMemo(() => users.filter((u) => channel.memberIds.includes(u.id)), [users, channel.memberIds]);
  const userOf = (id: string) => users.find((u) => u.id === id);
  const thread = posts.find((m) => m.id === threadId) ?? null;

  useEffect(() => setThreadId(null), [channel.id]);

  // Esc closes the thread, unless the key is meant for the composer or an edit box.
  useEffect(() => {
    if (!threadId) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isTypingTarget(e.target)) setThreadId(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [threadId]);

  const lastTop = posts[posts.length - 1]?.id;
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [channel.id, lastTop]);

  const firstUnread = posts.find((m) => m.authorId !== me.id && !m.deleted && m.createdAtUtc > lastReadAt)?.id;

  return (
    <div className="chat">
      <section className="chat-main" aria-label={`${channel.name} conversation`}>
        <div className="chat-scroll" role="log" aria-label={`Messages in ${channel.name}`} aria-relevant="additions">
          {posts.length === 0 && (
            <div className="chat-empty">
              <MessageSquare size={28} aria-hidden="true" />
              <p>No posts in #{channel.name} yet. Start the conversation.</p>
            </div>
          )}
          <ul className="msg-list">
            {posts.map((m, i) => {
              const newDay = i === 0 || dayLabel(posts[i - 1].createdAtUtc) !== dayLabel(m.createdAtUtc);
              return (
                <li key={m.id}>
                  {newDay && <div className="divider day"><span>{dayLabel(m.createdAtUtc)}</span></div>}
                  {m.id === firstUnread && <div className="divider new"><span>New</span></div>}
                  <MessageRow
                    message={m}
                    author={userOf(m.authorId)}
                    users={users}
                    me={me}
                    replies={repliesOf(m.id)}
                    onOpenThread={() => setThreadId(m.id)}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onReact={onReact}
                    onCreateTask={onCreateTask}
                  />
                </li>
              );
            })}
          </ul>
          <div ref={endRef} />
        </div>
        <Composer label={`Message #${channel.name}`} members={members} onSend={(body) => onSend(body)} />
      </section>

      {thread && (
        <aside className="thread-panel" aria-label="Thread">
          <div className="members-head">
            <h2>Thread</h2>
            <button type="button" className="icon-btn" aria-label="Close thread" onClick={() => setThreadId(null)}>
              <X size={18} />
            </button>
          </div>
          <div className="chat-scroll">
            <MessageRow message={thread} author={userOf(thread.authorId)} users={users} me={me} replies={[]} inThread onEdit={onEdit} onDelete={onDelete} onReact={onReact} onCreateTask={onCreateTask} />
            <div className="divider day"><span>{repliesOf(thread.id).length} replies</span></div>
            <ul className="msg-list">
              {repliesOf(thread.id).map((r) => (
                <li key={r.id}>
                  <MessageRow message={r} author={userOf(r.authorId)} users={users} me={me} replies={[]} inThread onEdit={onEdit} onDelete={onDelete} onReact={onReact} onCreateTask={onCreateTask} />
                </li>
              ))}
            </ul>
          </div>
          <Composer label="Reply" members={members} onSend={(body) => onSend(body, thread.id)} />
        </aside>
      )}
    </div>
  );
}

interface MessageRowProps {
  message: Message;
  author?: User;
  users: User[];
  me: User;
  replies: Message[];
  inThread?: boolean;
  onOpenThread?: () => void;
  onEdit: (id: string, body: string) => void;
  onDelete: (id: string) => void;
  onReact: (id: string, emoji: string) => void;
  onCreateTask: (message: Message) => void;
}

function MessageRow({ message, author, users, me, replies, inThread, onOpenThread, onEdit, onDelete, onReact, onCreateTask }: MessageRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.body);
  const [error, setError] = useState("");
  const [picker, setPicker] = useState(false);
  const mine = message.authorId === me.id;
  const name = author?.name ?? "Unknown user";

  function save() {
    try {
      onEdit(message.id, draft);
      setEditing(false);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    }
  }

  if (message.deleted) {
    return <div className="msg msg-deleted">This message was deleted.{!inThread && replies.length > 0 && (
      <button type="button" className="link-btn" onClick={onOpenThread}>{replies.length} {replies.length === 1 ? "reply" : "replies"}</button>
    )}</div>;
  }

  return (
    <article className={`msg${mentions(message.body, me) ? " mentioned" : ""}`}>
      <Avatar name={name} />
      <div className="msg-body">
        <header className="msg-meta">
          <strong>{name}</strong>
          <time dateTime={message.createdAtUtc}>{timeFmt.format(new Date(message.createdAtUtc))}</time>
          {message.editedAtUtc && <small>(edited)</small>}
        </header>

        {editing ? (
          <div className="msg-edit">
            <textarea
              value={draft}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={2}
              autoFocus
              aria-label="Edit message"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  save();
                } else if (e.key === "Escape") setEditing(false);
              }}
            />
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="msg-edit-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={save}>Save</button>
            </div>
          </div>
        ) : (
          <p className="msg-text">{renderMessage(message.body, users)}</p>
        )}

        {Object.keys(message.reactions).length > 0 && (
          <div className="reactions">
            {Object.entries(message.reactions).map(([emoji, ids]) => {
              const reacted = ids.includes(me.id);
              const who = ids.map((id) => users.find((u) => u.id === id)?.name ?? "Someone").join(", ");
              return (
                <button key={emoji} type="button" className="reaction" aria-pressed={reacted} title={who} onClick={() => onReact(message.id, emoji)}>
                  <span aria-hidden="true">{emoji}</span> {ids.length}
                  <span className="sr-only"> {reacted ? "you reacted" : "react"} with {emoji}</span>
                </button>
              );
            })}
          </div>
        )}

        {!inThread && replies.length > 0 && (
          <button type="button" className="link-btn" onClick={onOpenThread}>
            {replies.length} {replies.length === 1 ? "reply" : "replies"}
          </button>
        )}
      </div>

      {!editing && (
        <div className="msg-actions" role="toolbar" aria-label="Message actions">
          <div className="picker-anchor">
            <button type="button" className="icon-btn" aria-label="Add reaction" aria-expanded={picker} onClick={() => setPicker((v) => !v)}>
              <SmilePlus size={16} />
            </button>
            {picker && (
              <div className="emoji-picker" role="menu">
                {REACTION_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onReact(message.id, emoji);
                      setPicker(false);
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          {!inThread && onOpenThread && (
            <button type="button" className="icon-btn" aria-label="Reply in thread" onClick={onOpenThread}>
              <MessageSquare size={16} />
            </button>
          )}
          <button type="button" className="icon-btn" aria-label="Create task from message" title="Create task" onClick={() => onCreateTask(message)}>
            <ListPlus size={16} />
          </button>
          {mine && (
            <>
              <button type="button" className="icon-btn" aria-label="Edit message" onClick={() => { setDraft(message.body); setEditing(true); }}>
                <Pencil size={15} />
              </button>
              <button type="button" className="icon-btn danger" aria-label="Delete message" onClick={() => onDelete(message.id)}>
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
}

function Composer({ label, members, onSend }: { label: string; members: User[]; onSend: (body: string) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  const query = /(?:^|\s)@([^\s@]*)$/.exec(text)?.[1];
  const suggestions = query === undefined ? [] : members.filter((u) => u.name.toLowerCase().includes(query.toLowerCase())).slice(0, 5);

  function submit() {
    try {
      onSend(text);
      setText("");
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send.");
    }
  }

  function insertMention(user: User) {
    setText((t) => t.replace(/@([^\s@]*)$/, `@${user.name} `));
    ref.current?.focus();
  }

  return (
    <div className="composer">
      {suggestions.length > 0 && (
        <ul className="mention-list" role="listbox" aria-label="Mention a member">
          {suggestions.map((u) => (
            <li key={u.id}>
              <button type="button" role="option" aria-selected="false" onMouseDown={(e) => e.preventDefault()} onClick={() => insertMention(u)}>
                <Avatar name={u.name} /> {u.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <textarea
        ref={ref}
        value={text}
        rows={2}
        maxLength={MAX_MESSAGE_LENGTH}
        placeholder={`${label}. Use @ to mention, **bold**, \`code\``}
        aria-label={label}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && suggestions.length === 0) {
            e.preventDefault();
            submit();
          } else if (e.key === "Enter" && suggestions.length > 0) {
            e.preventDefault();
            insertMention(suggestions[0]);
          }
        }}
      />
      <div className="composer-foot">
        <small>{error ? <span className="form-error" role="alert">{error}</span> : "Enter to send · Shift+Enter for a new line"}</small>
        <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={submit}>Send</button>
      </div>
    </div>
  );
}
