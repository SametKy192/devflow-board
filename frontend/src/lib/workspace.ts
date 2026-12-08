import { Bell, CalendarDays, MessageSquare, Users, type LucideIcon } from "lucide-react";

/** Teams, channels and members live in data/workspaceRepository.ts; this file only holds the app rail. */
export type RailId = "activity" | "chat" | "teams" | "calendar";

export const RAIL_ITEMS: { id: RailId; label: string; icon: LucideIcon; day: number; unread?: number }[] = [
  { id: "activity", label: "Activity", icon: Bell, day: 6, unread: 3 },
  { id: "chat", label: "Chat", icon: MessageSquare, day: 7 },
  { id: "teams", label: "Teams", icon: Users, day: 2 },
  { id: "calendar", label: "Calendar", icon: CalendarDays, day: 5 }
];

export { BOARD_CHANNEL_ID } from "../data/workspaceRepository";
