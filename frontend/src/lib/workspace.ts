import { Bell, CalendarDays, MessageSquare, Users, type LucideIcon } from "lucide-react";

/**
 * Static workspace structure for Day 1. Teams, channels and members become real, editable data
 * on Day 2 (see docs/ROADMAP.md); until then only the board channel is functional.
 */
export type RailId = "activity" | "chat" | "teams" | "calendar";

export const RAIL_ITEMS: { id: RailId; label: string; icon: LucideIcon; day: number; unread?: number }[] = [
  { id: "activity", label: "Activity", icon: Bell, day: 6, unread: 3 },
  { id: "chat", label: "Chat", icon: MessageSquare, day: 3 },
  { id: "teams", label: "Teams", icon: Users, day: 2 },
  { id: "calendar", label: "Calendar", icon: CalendarDays, day: 5 }
];

export interface Channel {
  id: string;
  name: string;
  unread?: number;
}

export interface Team {
  id: string;
  name: string;
  channels: Channel[];
}

export const BOARD_CHANNEL_ID = "sprint-board";

export const TEAMS: Team[] = [
  {
    id: "engineering",
    name: "DevFlow Engineering",
    channels: [
      { id: "general", name: "General", unread: 2 },
      { id: BOARD_CHANNEL_ID, name: "Sprint Board" },
      { id: "backend", name: "Backend" },
      { id: "frontend", name: "Frontend", unread: 5 }
    ]
  },
  {
    id: "design",
    name: "Design Guild",
    channels: [
      { id: "design-general", name: "General" },
      { id: "ui-reviews", name: "UI Reviews" }
    ]
  }
];

export const ME = { name: "Samet Kaya" };
