import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, CheckSquare, Hash, Lock, MessageSquare, Moon, Search, Sun, User as UserIcon, Users } from "lucide-react";
import { boardApi } from "../../api/boardApi";
import type { BoardTask } from "../../types/board";
import type { Message } from "../../types/chat";
import type { Channel, User } from "../../types/workspace";
import type { Theme } from "../../lib/hooks";
import { Avatar } from "../Avatar";

export type PaletteAction =
  | { kind: "channel"; channelId: string }
  | { kind: "message"; channelId: string }
  | { kind: "task"; taskId: string; sprintId: string }
  | { kind: "calendar" }
  | { kind: "theme" }
  | { kind: "profile" }
  | { kind: "person"; userId: string };

interface Item {
  key: string;
  group: string;
  title: string;
  hint?: string;
  icon: React.ReactNode;
  action: PaletteAction;
}

interface Props {
  channels: Channel[];
  users: User[];
  messages: Message[];
  theme: Theme;
  onClose: () => void;
  onRun: (action: PaletteAction) => void;
}

const MAX_PER_GROUP = 5;

const fold = (s: string) => s.toLocaleLowerCase("tr");
const snippet = (body: string, q: string) => {
  const flat = body.replace(/\s+/g, " ").trim();
  const at = fold(flat).indexOf(q);
  const start = Math.max(0, at - 20);
  return (start > 0 ? "…" : "") + flat.slice(start, start + 80) + (flat.length > start + 80 ? "…" : "");
};

/** Ctrl+K palette: jump to channels, run a few commands, and search people, tasks and messages. */
export function CommandPalette({ channels, users, messages, theme, onClose, onRun }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let live = true;
    boardApi
      .getTasks({})
      .then((list) => live && setTasks(list))
      .catch(() => undefined); // palette still works for channels, people and messages
    return () => {
      live = false;
    };
  }, []);

  const items = useMemo<Item[]>(() => {
    const q = fold(query.trim());
    const channelName = (id: string) => channels.find((c) => c.id === id)?.name ?? "channel";
    const userName = (id: string) => users.find((u) => u.id === id)?.name ?? "Someone";
    const out: Item[] = [];

    const commands: Item[] = [
      { key: "cmd-cal", group: "Commands", title: "Open calendar", icon: <CalendarDays size={16} />, action: { kind: "calendar" } },
      {
        key: "cmd-theme",
        group: "Commands",
        title: theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
        icon: theme === "dark" ? <Sun size={16} /> : <Moon size={16} />,
        action: { kind: "theme" }
      },
      { key: "cmd-profile", group: "Commands", title: "Edit your profile", icon: <UserIcon size={16} />, action: { kind: "profile" } }
    ];
    const channelItems: Item[] = channels.map((c) => ({
      key: `ch-${c.id}`,
      group: "Channels",
      title: c.name,
      hint: c.description || undefined,
      icon: c.visibility === "private" ? <Lock size={16} /> : <Hash size={16} />,
      action: { kind: "channel", channelId: c.id }
    }));

    if (!q) return [...channelItems.slice(0, 6), ...commands];

    out.push(...commands.filter((c) => fold(c.title).includes(q)));
    out.push(...channelItems.filter((c) => fold(c.title).includes(q)).slice(0, MAX_PER_GROUP));
    out.push(
      ...users
        .filter((u) => fold(`${u.name} ${u.title}`).includes(q))
        .slice(0, MAX_PER_GROUP)
        .map<Item>((u) => ({
          key: `u-${u.id}`,
          group: "People",
          title: u.name,
          hint: u.title,
          icon: <Avatar name={u.name} />,
          action: { kind: "person", userId: u.id }
        }))
    );
    out.push(
      ...tasks
        .filter((t) => fold(`${t.title} ${t.assignee} ${t.tags.join(" ")}`).includes(q))
        .slice(0, MAX_PER_GROUP)
        .map<Item>((t) => ({
          key: `t-${t.id}`,
          group: "Tasks",
          title: t.title,
          hint: `${t.status}${t.assignee ? ` · ${t.assignee}` : ""}`,
          icon: <CheckSquare size={16} />,
          action: { kind: "task", taskId: t.id, sprintId: t.sprintId }
        }))
    );
    out.push(
      ...messages
        .filter((m) => !m.deleted && fold(m.body).includes(q))
        .sort((a, b) => b.createdAtUtc.localeCompare(a.createdAtUtc))
        .slice(0, MAX_PER_GROUP)
        .map<Item>((m) => ({
          key: `m-${m.id}`,
          group: "Messages",
          title: snippet(m.body, q),
          hint: `${userName(m.authorId)} in #${channelName(m.channelId)}`,
          icon: <MessageSquare size={16} />,
          action: { kind: "message", channelId: m.channelId }
        }))
    );
    return out;
  }, [query, channels, users, messages, tasks, theme]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!items.length) return;
      setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
    } else if (e.key === "Enter" && items[active]) {
      e.preventDefault();
      onRun(items[active].action);
    }
  }

  return (
    <div className="backdrop palette-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKeyDown}>
        <div className="palette-input">
          <Search size={16} aria-hidden="true" />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `palette-${items[active].key}` : undefined}
            aria-label="Search channels, people, tasks and messages"
            placeholder="Search or jump to…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd aria-hidden="true">Esc</kbd>
        </div>
        <ul className="palette-list" id="palette-list" role="listbox" ref={listRef}>
          {items.map((item, i) => (
            <li key={item.key} role="presentation">
              {(i === 0 || items[i - 1].group !== item.group) && <div className="palette-group">{item.group}</div>}
              <div
                id={`palette-${item.key}`}
                role="option"
                aria-selected={i === active}
                className="palette-item"
                onMouseMove={() => setActive(i)}
                onClick={() => onRun(item.action)}
              >
                <span className="palette-icon">{item.icon}</span>
                <span className="palette-title">{item.title}</span>
                {item.hint && <span className="palette-hint">{item.hint}</span>}
              </div>
            </li>
          ))}
          {!items.length && (
            <li className="palette-empty">
              <Users size={18} aria-hidden="true" /> Nothing matches “{query.trim()}”
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
