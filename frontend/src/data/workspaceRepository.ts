import type { Channel, ChannelVisibility, Presence, Team, User, WorkspaceData } from "../types/workspace";

/**
 * Everything the workspace UI needs from storage. The GitHub Pages build uses the localStorage
 * implementation below; a server-backed implementation (the .NET API + SignalR, Day 7) only has
 * to satisfy this interface.
 */
export interface WorkspaceRepository {
  load(): WorkspaceData;
  createTeam(input: { name: string; description: string; memberIds: string[] }): WorkspaceData;
  createChannel(input: {
    teamId: string;
    name: string;
    description: string;
    visibility: ChannelVisibility;
    memberIds: string[];
  }): WorkspaceData;
  deleteChannel(channelId: string): WorkspaceData;
  setPresence(userId: string, presence: Presence): WorkspaceData;
  updateProfile(userId: string, patch: { name: string; title: string }): WorkspaceData;
  /** Re-reads storage after another tab changed it. */
  reload(): WorkspaceData;
  /** Calls `onChange` when another tab changed the workspace; returns an unsubscribe function. */
  subscribe(onChange: () => void): () => void;
}

export const BOARD_CHANNEL_ID = "sprint-board";
const STORAGE_KEY = "devflow-workspace-v1";
const CHANNEL_NAME = "devflow-workspace-sync";
const ME_ID = "u-me";

const users: User[] = [
  { id: ME_ID, name: "Samet Kaya", title: "Full-stack developer", presence: "available" },
  { id: "u-elif", name: "Elif Demir", title: "Product designer", presence: "available", isBot: true },
  { id: "u-can", name: "Can Yıldız", title: "Backend engineer", presence: "busy", isBot: true },
  { id: "u-zeynep", name: "Zeynep Arslan", title: "QA engineer", presence: "away", isBot: true },
  { id: "u-mert", name: "Mert Aksoy", title: "DevOps engineer", presence: "offline", isBot: true }
];

function seed(): WorkspaceData {
  const all = users.map((u) => u.id);
  const channel = (
    teamId: string,
    id: string,
    name: string,
    description: string,
    memberIds: string[],
    extra: Partial<Channel> = {}
  ): Channel => ({ id, teamId, name, description, visibility: "public", memberIds, ...extra });

  return {
    meId: ME_ID,
    users,
    teams: [
      { id: "engineering", name: "DevFlow Engineering", description: "Everyone shipping DevFlow", ownerId: ME_ID, memberIds: all },
      { id: "design", name: "Design Guild", description: "UI reviews and design system", ownerId: "u-elif", memberIds: [ME_ID, "u-elif", "u-zeynep"] }
    ],
    channels: [
      channel("engineering", "general", "General", "Announcements and everything else", all, { builtIn: true }),
      channel("engineering", BOARD_CHANNEL_ID, "Sprint Board", "The current sprint, as a Kanban board", all, { builtIn: true }),
      channel("engineering", "backend", "Backend", "ASP.NET Core API and storage", [ME_ID, "u-can", "u-mert"]),
      channel("engineering", "frontend", "Frontend", "React, TypeScript and styling", [ME_ID, "u-elif", "u-zeynep"]),
      channel("design", "design-general", "General", "Announcements and everything else", [ME_ID, "u-elif", "u-zeynep"], { builtIn: true }),
      channel("design", "ui-reviews", "UI Reviews", "Share work in progress", [ME_ID, "u-elif"], { visibility: "private" })
    ]
  };
}

const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "item";

function uniqueId(base: string, taken: string[]) {
  let id = slug(base);
  for (let n = 2; taken.includes(id); n++) id = `${slug(base)}-${n}`;
  return id;
}

function isWorkspaceData(v: unknown): v is WorkspaceData {
  const d = v as WorkspaceData | null;
  return !!d && typeof d.meId === "string" && Array.isArray(d.users) && Array.isArray(d.teams) && Array.isArray(d.channels);
}

export class LocalWorkspaceRepository implements WorkspaceRepository {
  private data: WorkspaceData;
  /** Same-origin tabs talk through this channel; absent where BroadcastChannel is unsupported. */
  private readonly channel: BroadcastChannel | null =
    typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(CHANNEL_NAME);

  constructor() {
    this.data = this.read() ?? seed();
  }

  private read(): WorkspaceData | null {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      return isWorkspaceData(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  private commit(next: WorkspaceData): WorkspaceData {
    this.data = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage can be blocked or full; the session keeps working in memory */
    }
    this.channel?.postMessage("changed");
    return next;
  }

  load() {
    return this.data;
  }

  reload() {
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

  createTeam({ name, description, memberIds }: { name: string; description: string; memberIds: string[] }) {
    const { data } = this;
    const trimmed = name.trim();
    if (trimmed.length < 2) throw new Error("Team name must be at least 2 characters.");
    if (data.teams.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error("A team with this name already exists.");
    }
    const id = uniqueId(trimmed, data.teams.map((t) => t.id));
    const members = Array.from(new Set([data.meId, ...memberIds]));
    const team: Team = { id, name: trimmed, description: description.trim(), ownerId: data.meId, memberIds: members };
    const general: Channel = {
      id: uniqueId(`${id}-general`, data.channels.map((c) => c.id)),
      teamId: id,
      name: "General",
      description: "Announcements and everything else",
      visibility: "public",
      builtIn: true,
      memberIds: members
    };
    return this.commit({ ...data, teams: [...data.teams, team], channels: [...data.channels, general] });
  }

  createChannel(input: { teamId: string; name: string; description: string; visibility: ChannelVisibility; memberIds: string[] }) {
    const { data } = this;
    const team = data.teams.find((t) => t.id === input.teamId);
    if (!team) throw new Error("Team not found.");
    const trimmed = input.name.trim();
    if (trimmed.length < 2) throw new Error("Channel name must be at least 2 characters.");
    if (data.channels.some((c) => c.teamId === team.id && c.name.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error("This team already has a channel with that name.");
    }
    const members =
      input.visibility === "public"
        ? team.memberIds
        : Array.from(new Set([data.meId, ...input.memberIds])).filter((id) => team.memberIds.includes(id));
    const channel: Channel = {
      id: uniqueId(`${team.id}-${trimmed}`, data.channels.map((c) => c.id)),
      teamId: team.id,
      name: trimmed,
      description: input.description.trim(),
      visibility: input.visibility,
      memberIds: members
    };
    return this.commit({ ...data, channels: [...data.channels, channel] });
  }

  deleteChannel(channelId: string) {
    const { data } = this;
    const channel = data.channels.find((c) => c.id === channelId);
    if (!channel || channel.builtIn) throw new Error("This channel cannot be deleted.");
    return this.commit({ ...data, channels: data.channels.filter((c) => c.id !== channelId) });
  }

  setPresence(userId: string, presence: Presence) {
    const { data } = this;
    return this.commit({ ...data, users: data.users.map((u) => (u.id === userId ? { ...u, presence } : u)) });
  }

  updateProfile(userId: string, patch: { name: string; title: string }) {
    const { data } = this;
    const name = patch.name.trim();
    if (name.length < 2) throw new Error("Name must be at least 2 characters.");
    return this.commit({
      ...data,
      users: data.users.map((u) => (u.id === userId ? { ...u, name, title: patch.title.trim() } : u))
    });
  }
}
