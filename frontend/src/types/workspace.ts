export type Presence = "available" | "busy" | "away" | "offline";
export type ChannelVisibility = "public" | "private";

export interface User {
  id: string;
  name: string;
  title: string;
  presence: Presence;
  /** Bot members only exist to make the demo feel multi-user. */
  isBot?: boolean;
}

export interface Channel {
  id: string;
  teamId: string;
  name: string;
  description: string;
  visibility: ChannelVisibility;
  /** Fixed channels (General, Sprint Board) cannot be removed. */
  builtIn?: boolean;
  memberIds: string[];
}

export interface Team {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  memberIds: string[];
}

export interface WorkspaceData {
  meId: string;
  users: User[];
  teams: Team[];
  channels: Channel[];
}

export const PRESENCE_LABEL: Record<Presence, string> = {
  available: "Available",
  busy: "Busy",
  away: "Away",
  offline: "Offline"
};
