import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, CalendarDays, Hash, Lock, MessageSquare, Users } from "lucide-react";
import { boardApi, isDemoMode } from "./api/boardApi";
import { subscribeBoardChanges } from "./api/demoStore";
import { CreateTaskModal } from "./components/CreateTaskModal";
import { FilterBar } from "./components/FilterBar";
import { KanbanColumn } from "./components/KanbanColumn";
import { TaskDetailPanel } from "./components/TaskDetailPanel";
import { SprintSummary } from "./components/SprintSummary";
import { Toasts, type ToastData } from "./components/Toasts";
import { AppRail } from "./components/shell/AppRail";
import { ComingSoon } from "./components/shell/ComingSoon";
import { FilesView } from "./components/shell/FilesView";
import { pageTitle } from "./lib/pageTitle";
import { extractLinks } from "./lib/links";
import { ActivityView } from "./components/shell/ActivityView";
import { buildActivity, unseenActivity } from "./lib/activity";
import { Sidebar } from "./components/shell/Sidebar";
import { CommandPalette, type PaletteAction } from "./components/shell/CommandPalette";
import { TopBar } from "./components/shell/TopBar";
import { CreateChannelDialog, CreateTeamDialog, ProfileDialog } from "./components/workspace/Dialogs";
import { ChannelChat } from "./components/chat/ChannelChat";
import { CalendarView, type NewMeetingFields } from "./components/calendar/CalendarView";
import { LocalMeetingRepository } from "./data/meetingRepository";
import { endTime, parseDay, todayDay } from "./lib/calendar";
import { MembersPanel } from "./components/workspace/MembersPanel";
import { isTypingTarget, useDebounced, useTheme } from "./lib/hooks";
import { unreadCount } from "./data/chatRepository";
import { useChat } from "./lib/useChat";
import { useWorkspace } from "./lib/useWorkspace";
import { nextTabIndex } from "./lib/focus";
import type { Message } from "./types/chat";
import { BOARD_CHANNEL_ID, type RailId } from "./lib/workspace";
import { PRESENCE_LABEL, type Team } from "./types/workspace";
import {
  BOARD_COLUMNS,
  type BoardSummary,
  type BoardTask,
  type BoardTaskStatus,
  type CreateTaskPayload,
  type Sprint,
  type TaskPriority,
  type UpdateTaskPayload
} from "./types/board";

const errorMessage = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [rail, setRail] = useState<RailId>("teams");
  const [channelId, setChannelId] = useState(BOARD_CHANNEL_ID);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: workspace, me, run } = useWorkspace();
  const [dialog, setDialog] = useState<"team" | "profile" | { channelOf: Team } | null>(null);
  const { chat, run: runChat, send: sendMessage } = useChat(workspace.meId, workspace.users);
  const meetingRepo = useMemo(() => new LocalMeetingRepository(), []);
  const [meetings, setMeetings] = useState(() => meetingRepo.load());
  // Another tab changed the meetings: pick up its changes.
  useEffect(() => meetingRepo.subscribe(() => setMeetings(meetingRepo.reload())), [meetingRepo]);
  const reminded = useRef(new Set<string>());
  const [membersOpen, setMembersOpen] = useState(false);
  const [tab, setTab] = useState<"posts" | "board" | "files">("board");
  const [visitReadAt, setVisitReadAt] = useState("");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activitySeenAt, setActivitySeenAt] = useState(() => {
    try {
      return localStorage.getItem("devflow-activity-seen") ?? "";
    } catch {
      return "";
    }
  });

  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [selectedSprintId, setSelectedSprintId] = useState("");
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const [summary, setSummary] = useState<BoardSummary | null>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 250);
  const [priority, setPriority] = useState<TaskPriority | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [createStatus, setCreateStatus] = useState<BoardTaskStatus | null>(null);
  const [createPrefill, setCreatePrefill] = useState<{ title: string; description: string } | undefined>();
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const searchRef = useRef<HTMLInputElement>(null);
  const toastId = useRef(0);
  const requestId = useRef(0);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const pushToast = useCallback((toast: Omit<ToastData, "id">) => {
    setToasts((t) => [...t.slice(-2), { ...toast, id: ++toastId.current }]);
  }, []);

  const loadBoard = useCallback(
    async (sprintId: string, q: string, prio: TaskPriority | "ALL") => {
      const mine = ++requestId.current;
      try {
        const [taskList, summaryData] = await Promise.all([
          boardApi.getTasks({ sprintId, search: q, priority: prio }),
          boardApi.getSummary(sprintId)
        ]);
        if (mine !== requestId.current) return; // a newer request superseded this one
        setTasks(taskList);
        setSummary(summaryData);
      } catch (err) {
        if (mine === requestId.current) pushToast({ kind: "error", message: errorMessage(err, "Failed to load board data.") });
      } finally {
        if (mine === requestId.current) setLoading(false);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    let active = true;
    boardApi
      .getSprints()
      .then((list) => {
        if (!active) return;
        setSprints(list);
        const preferred = list.find((s) => s.isActive) ?? list[0];
        if (preferred) setSelectedSprintId(preferred.id);
        else setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        pushToast({ kind: "error", message: errorMessage(err, "Unable to reach the API.") });
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [pushToast]);

  useEffect(() => {
    if (selectedSprintId) void loadBoard(selectedSprintId, debouncedSearch, priority);
  }, [selectedSprintId, debouncedSearch, priority, loadBoard]);

  // Another tab changed tasks or sprints (demo mode only): reload the board.
  useEffect(() => {
    if (!isDemoMode()) return;
    return subscribeBoardChanges(() => {
      void boardApi.getSprints().then(setSprints).catch(() => {});
      if (selectedSprintId) void loadBoard(selectedSprintId, debouncedSearch, priority);
    });
  }, [selectedSprintId, debouncedSearch, priority, loadBoard]);

  const onBoard = rail === "teams" && tab === "board" && channelId === BOARD_CHANNEL_ID;
  const onPosts = rail === "teams" && tab === "posts";

  // Entering a channel snapshots the old read marker (for the "New" divider), then marks it read.
  useEffect(() => {
    if (!onPosts) return;
    setVisitReadAt(chat.readAt[channelId] ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onPosts, channelId]);
  const channelMessageCount = chat.messages.filter((m) => m.channelId === channelId).length;
  useEffect(() => {
    if (onPosts) runChat((r) => r.markRead(channelId));
  }, [onPosts, channelId, channelMessageCount, runChat]);

  const channelLinks = useMemo(() => extractLinks(chat.messages, channelId), [chat.messages, channelId]);
  const activity = useMemo(() => buildActivity(chat.messages, me), [chat.messages, me]);
  const unseen = unseenActivity(activity, activitySeenAt);
  const newestActivity = activity[0]?.message.createdAtUtc ?? "";
  // Opening Activity marks everything currently listed as seen (the badge clears on leaving the view).
  useEffect(() => {
    if (rail !== "activity" || !newestActivity || newestActivity <= activitySeenAt) return;
    const timer = window.setTimeout(() => {
      setActivitySeenAt(newestActivity);
      try {
        localStorage.setItem("devflow-activity-seen", newestActivity);
      } catch {
        /* storage unavailable; the badge just resets on reload */
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [rail, newestActivity, activitySeenAt]);

  // Ctrl/Cmd+K toggles the command palette, even while typing.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Keyboard shortcuts: N = new task, / = focus search.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if ((e.key === "n" || e.key === "N") && onBoard && selectedSprintId && createStatus === null) {
        e.preventDefault();
        setCreatePrefill(undefined);
        setCreateStatus("Todo");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onBoard, selectedSprintId, createStatus]);

  const openTask = useMemo(() => tasks.find((t) => t.id === openTaskId), [tasks, openTaskId]);
  const activeSprint = useMemo(() => sprints.find((s) => s.id === selectedSprintId), [sprints, selectedSprintId]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<BoardTaskStatus, BoardTask[]> = { Backlog: [], Todo: [], InProgress: [], InReview: [], Done: [] };
    for (const task of tasks) grouped[task.status]?.push(task);
    return grouped;
  }, [tasks]);

  const refreshSummary = useCallback(async () => {
    try {
      setSummary(await boardApi.getSummary(selectedSprintId));
    } catch (err) {
      pushToast({ kind: "error", message: errorMessage(err, "Failed to refresh the summary.") });
    }
  }, [selectedSprintId, pushToast]);

  async function handleMoveTask(taskId: string, targetStatus: BoardTaskStatus) {
    const previous = tasks;
    const current = tasks.find((t) => t.id === taskId);
    if (!current || current.status === targetStatus) return;

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus, isCompleted: targetStatus === "Done" } : t))
    );

    try {
      await boardApi.moveTask(taskId, targetStatus);
      await refreshSummary();
    } catch (err) {
      setTasks(previous);
      pushToast({ kind: "error", message: errorMessage(err, "Failed to move the task.") });
    }
  }

  async function handleCreateTask(payload: CreateTaskPayload) {
    await boardApi.createTask(payload);
    await loadBoard(selectedSprintId, debouncedSearch, priority);
    if (onPosts) {
      pushToast({
        kind: "info",
        message: `Task “${payload.title}” added to the board`,
        action: { label: "View board", run: () => { setChannelId(BOARD_CHANNEL_ID); setTab("board"); } }
      });
    }
  }

  function handleCreateMeeting(input: NewMeetingFields) {
    setMeetings(meetingRepo.create({ ...input, organizerId: me.id }));
    const day = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" }).format(parseDay(input.date));
    const card = `📅 **${input.title.trim()}** · ${day}, ${input.startTime}–${endTime(input.startTime, input.durationMin)}${input.notes.trim() ? `
${input.notes.trim()}` : ""}`;
    runChat((r) => r.send({ channelId: input.channelId, authorId: me.id, body: card }));
    pushToast({ kind: "info", message: `Meeting “${input.title.trim()}” scheduled and posted to the channel` });
  }

  function handleDeleteMeeting(id: string) {
    setMeetings(meetingRepo.remove(id));
    pushToast({ kind: "info", message: "Meeting cancelled" });
  }

  async function handleSaveTask(taskId: string, patch: UpdateTaskPayload) {
    await boardApi.updateTask(taskId, patch);
    await loadBoard(selectedSprintId, debouncedSearch, priority);
  }

  function handleCreateFromMessage(message: Message) {
    const author = workspace.users.find((u) => u.id === message.authorId)?.name ?? "a teammate";
    const text = message.body.replace(/s+/g, " ").trim();
    setCreatePrefill({
      title: text.length > 80 ? `${text.slice(0, 79)}…` : text,
      description: `From a message by ${author} in #${channel?.name ?? "channel"}:
${message.body}`
    });
    setCreateStatus("Todo");
  }

  async function handleDeleteTask(taskId: string) {
    const previous = tasks;
    const removed = tasks.find((t) => t.id === taskId);
    if (!removed) return;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setOpenTaskId((open) => (open === taskId ? null : open));

    try {
      await boardApi.deleteTask(taskId);
      await refreshSummary();
      pushToast({
        kind: "info",
        message: `Deleted “${removed.title}”`,
        action: {
          label: "Undo",
          run: () => {
            const { title, description, sprintId, status, priority: prio, assignee, storyPoints, tags, dueDate } = removed;
            boardApi
              .createTask({ title, description, sprintId, status, priority: prio, assignee, storyPoints, tags, dueDate })
              .then(() => loadBoard(selectedSprintId, debouncedSearch, priority))
              .catch((err) => pushToast({ kind: "error", message: errorMessage(err, "Could not restore the task.") }));
          }
        }
      });
    } catch (err) {
      setTasks(previous);
      pushToast({ kind: "error", message: errorMessage(err, "Failed to delete the task.") });
    }
  }

  // Reminder toast for meetings you attend that start within the next 10 minutes.
  useEffect(() => {
    const check = () => {
      const now = new Date();
      for (const m of meetings) {
        if (m.date !== todayDay() || !m.attendeeIds.includes(me.id) || reminded.current.has(m.id)) continue;
        const [h, min] = m.startTime.split(":").map(Number);
        const minutesAway = h * 60 + min - (now.getHours() * 60 + now.getMinutes());
        if (minutesAway >= 0 && minutesAway <= 10) {
          reminded.current.add(m.id);
          pushToast({ kind: "info", message: `“${m.title}” starts ${minutesAway === 0 ? "now" : `in ${minutesAway} min`}` });
        }
      }
    };
    check();
    const id = window.setInterval(check, 30_000);
    return () => window.clearInterval(id);
  }, [meetings, me.id, pushToast]);

  const unread = useMemo(
    () => Object.fromEntries(workspace.channels.map((c) => [c.id, c.id === channelId && onPosts ? 0 : unreadCount(chat, c.id, me.id)])),
    [workspace.channels, chat, me.id, channelId, onPosts]
  );
  const channel = workspace.channels.find((c) => c.id === channelId);
  const channelMembers = workspace.users.filter((u) => channel?.memberIds.includes(u.id));

  function handleDeleteChannel(id: string) {
    run((repo) => repo.deleteChannel(id));
    setChannelId(BOARD_CHANNEL_ID);
    setTab("board");
    setMembersOpen(false);
    pushToast({ kind: "info", message: "Channel deleted" });
  }

  function runPalette(action: PaletteAction) {
    setPaletteOpen(false);
    switch (action.kind) {
      case "channel":
      case "message":
        setRail("teams");
        setChannelId(action.channelId);
        setTab(action.channelId === BOARD_CHANNEL_ID ? "board" : "posts");
        setDrawerOpen(false);
        break;
      case "task":
        setRail("teams");
        setChannelId(BOARD_CHANNEL_ID);
        setTab("board");
        setSelectedSprintId(action.sprintId);
        setSearch("");
        setPriority("ALL");
        setOpenTaskId(action.taskId);
        break;
      case "calendar":
        setRail("calendar");
        break;
      case "theme":
        toggleTheme();
        break;
      case "profile":
        setDialog("profile");
        break;
      case "person": {
        const user = workspace.users.find((u) => u.id === action.userId);
        if (user) pushToast({ kind: "info", message: `${user.name} · ${user.title} · ${PRESENCE_LABEL[user.presence]}` });
        break;
      }
    }
  }

  const placeholder = {
    activity: { icon: Bell, title: "Activity", day: 6, text: "Mentions, assignments and replies will be collected here." },
    chat: { icon: MessageSquare, title: "Chat", day: 7, text: "Direct messages and group chats (stretch goal). Channel conversations are under Teams → Posts." },
    calendar: { icon: CalendarDays, title: "Calendar", day: 5, text: "" },
    teams: { icon: Users, title: channel?.name ?? "Channel", day: 3, text: "Channel conversations, threads and reactions." }
  }[rail];

  useEffect(() => {
    const tabName = { posts: "Posts", board: "Board", files: "Files" }[tab];
    document.title = pageTitle(rail === "teams" ? { section: "Teams", channel: channel?.name, tab: tabName } : { section: placeholder.title });
  }, [rail, channel?.name, tab, placeholder.title]);

  const TAB_ORDER = ["posts", "board", "files"] as const;
  const selectTab = (id: (typeof TAB_ORDER)[number]) => {
    if (id === "board") setChannelId(BOARD_CHANNEL_ID);
    setTab(id);
  };
  // Arrow keys / Home / End move between channel tabs (roving tabindex).
  const onTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const next = nextTabIndex(TAB_ORDER.length, TAB_ORDER.indexOf(tab), e.key);
    if (next === null) return;
    e.preventDefault();
    selectTab(TAB_ORDER[next]);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className="shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <TopBar
        search={search}
        searchRef={searchRef}
        theme={theme}
        me={me}
        onOpenProfile={() => setDialog("profile")}
        onSearchChange={setSearch}
        onToggleTheme={toggleTheme}
        onOpenMenu={() => setDrawerOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <div className="shell-body">
        <AppRail
          active={rail}
          badges={{ teams: Object.values(unread).reduce((sum, n) => sum + n, 0), activity: unseen }}
          onSelect={(id) => {
            setRail(id);
            if (id === "teams") setDrawerOpen(false);
          }}
        />

        {rail === "teams" && (
          <>
            <Sidebar
              open={drawerOpen}
              teams={workspace.teams}
              channels={workspace.channels}
              activeChannelId={channelId}
              unread={unread}
              onCreateTeam={() => setDialog("team")}
              onCreateChannel={(team) => setDialog({ channelOf: team })}
              onSelectChannel={(id) => {
                setChannelId(id);
                setTab(id === BOARD_CHANNEL_ID ? "board" : "posts");
                setDrawerOpen(false);
              }}
            />
            <div className={`scrim${drawerOpen ? " show" : ""}`} onClick={() => setDrawerOpen(false)} />
          </>
        )}

        <div className="main" id="main-content" tabIndex={-1}>
          {rail === "teams" && (
            <div className="channel-head">
              <h1 className="channel-name">
                {channel?.visibility === "private" ? <Lock size={17} aria-label="Private" /> : <Hash size={18} aria-hidden="true" />}
                {channel?.name}
                {isDemoMode() && onBoard && <span className="chip neutral">Demo data</span>}
              </h1>
              <div className="tabs" role="tablist" aria-label="Channel views" onKeyDown={onTabKeyDown}>
                <button type="button" role="tab" id="tab-posts" aria-controls="channel-panel" className="tab" tabIndex={tab === "posts" ? 0 : -1} aria-selected={tab === "posts"} onClick={() => selectTab("posts")}>
                  Posts
                </button>
                <button type="button" role="tab" id="tab-board" aria-controls="channel-panel" className="tab" tabIndex={tab === "board" ? 0 : -1} aria-selected={tab === "board"} onClick={() => selectTab("board")}>
                  Board
                </button>
                <button type="button" role="tab" id="tab-files" aria-controls="channel-panel" className="tab" tabIndex={tab === "files" ? 0 : -1} aria-selected={tab === "files"} onClick={() => selectTab("files")}>
                  Files
                </button>
              </div>
              <button
                type="button"
                className="btn btn-ghost members-btn"
                aria-pressed={membersOpen}
                onClick={() => setMembersOpen((v) => !v)}
              >
                <Users size={15} aria-hidden="true" /> {channelMembers.length}
                <span className="sr-only"> members</span>
              </button>
            </div>
          )}

          <div
            className="tabpanel"
            id="channel-panel"
            role={rail === "teams" ? "tabpanel" : undefined}
            aria-labelledby={rail === "teams" ? `tab-${tab}` : undefined}
          >
            {onBoard ? (
              <div className="scroller">
                <SprintSummary
                  sprints={sprints}
                  selectedSprintId={selectedSprintId}
                  activeSprint={activeSprint}
                  summary={summary}
                  onSelectSprint={setSelectedSprintId}
                />
                <FilterBar
                  priority={priority}
                  onPriorityChange={setPriority}
                  onOpenCreate={() => {
                    setCreatePrefill(undefined);
                    setCreateStatus("Todo");
                  }}
                  onRefresh={() => loadBoard(selectedSprintId, debouncedSearch, priority)}
                />
                <main className="board">
                  {BOARD_COLUMNS.map((col) => (
                    <KanbanColumn
                      key={col.id}
                      status={col.id}
                      label={col.label}
                      accent={col.accent}
                      tasks={tasksByStatus[col.id]}
                      loading={loading}
                      onDropTask={handleMoveTask}
                      onDeleteTask={handleDeleteTask}
                      onAddTask={(status) => {
                        setCreatePrefill(undefined);
                        setCreateStatus(status);
                      }}
                      onOpenTask={setOpenTaskId}
                      selectedTaskId={openTaskId}
                    />
                  ))}
                </main>
              </div>
            ) : onPosts && channel ? (
              <ChannelChat
                channel={channel}
                messages={chat.messages}
                users={workspace.users}
                me={me}
                lastReadAt={visitReadAt}
                onSend={(body, parentId) => sendMessage(channel.id, body, channel.memberIds, parentId)}
                onEdit={(id, body) => runChat((r) => r.edit(id, body))}
                onDelete={(id) => runChat((r) => r.remove(id))}
                onReact={(id, emoji) => runChat((r) => r.toggleReaction(id, emoji, me.id))}
                onCreateTask={handleCreateFromMessage}
              />
            ) : rail === "teams" && tab === "files" && channel ? (
              <FilesView links={channelLinks} users={workspace.users} />
            ) : rail === "activity" ? (
              <ActivityView
                items={activity}
                seenAt={activitySeenAt}
                channels={workspace.channels}
                users={workspace.users}
                onOpen={(id) => {
                  setChannelId(id);
                  setTab("posts");
                  setRail("teams");
                }}
              />
            ) : rail === "calendar" ? (
              <CalendarView
                meetings={meetings}
                sprints={sprints}
                channels={workspace.channels}
                users={workspace.users}
                me={me}
                onCreateMeeting={handleCreateMeeting}
                onDeleteMeeting={handleDeleteMeeting}
              />
            ) : (
              <ComingSoon icon={placeholder.icon} title={placeholder.title} day={placeholder.day}>
                {placeholder.text}
              </ComingSoon>
            )}
          </div>
        </div>

        {onBoard && openTask && (
          <TaskDetailPanel
            key={openTask.id}
            task={openTask}
            meName={me.name}
            assigneeOptions={workspace.users.map((u) => u.name)}
            onClose={() => setOpenTaskId(null)}
            onSave={handleSaveTask}
            onDelete={handleDeleteTask}
          />
        )}

        {rail === "teams" && membersOpen && channel && (
          <MembersPanel
            channel={channel}
            members={channelMembers}
            meId={me.id}
            onClose={() => setMembersOpen(false)}
            onDelete={handleDeleteChannel}
          />
        )}
      </div>

      {createStatus !== null && selectedSprintId && (
        <CreateTaskModal
          sprintId={selectedSprintId}
          initialStatus={createStatus}
          initial={createPrefill}
          onClose={() => setCreateStatus(null)}
          onSubmit={handleCreateTask}
        />
      )}

      {dialog === "team" && (
        <CreateTeamDialog
          others={workspace.users.filter((u) => u.id !== me.id)}
          onClose={() => setDialog(null)}
          onCreate={(input) => run((repo) => repo.createTeam(input))}
        />
      )}
      {dialog && typeof dialog === "object" && (
        <CreateChannelDialog
          team={dialog.channelOf}
          users={workspace.users}
          meId={me.id}
          onClose={() => setDialog(null)}
          onCreate={(input) => run((repo) => repo.createChannel(input))}
        />
      )}
      {dialog === "profile" && (
        <ProfileDialog
          me={me}
          onClose={() => setDialog(null)}
          onSave={({ name, title, presence }) => {
            run((repo) => repo.updateProfile(me.id, { name, title }));
            run((repo) => repo.setPresence(me.id, presence));
          }}
        />
      )}

      {paletteOpen && (
        <CommandPalette
          channels={workspace.channels}
          users={workspace.users}
          messages={chat.messages}
          theme={theme}
          onClose={() => setPaletteOpen(false)}
          onRun={runPalette}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
