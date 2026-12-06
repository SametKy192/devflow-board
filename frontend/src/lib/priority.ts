import { ChevronDown, ChevronUp, ChevronsUp, Equal, type LucideIcon } from "lucide-react";
import type { TaskPriority } from "../types/board";

export const PRIORITIES: { id: TaskPriority; label: string; icon: LucideIcon; color: string }[] = [
  { id: "Critical", label: "Critical", icon: ChevronsUp, color: "var(--p-critical)" },
  { id: "High", label: "High", icon: ChevronUp, color: "var(--p-high)" },
  { id: "Medium", label: "Medium", icon: Equal, color: "var(--p-medium)" },
  { id: "Low", label: "Low", icon: ChevronDown, color: "var(--p-low)" }
];

export const priorityOf = (id: TaskPriority) => PRIORITIES.find((p) => p.id === id) ?? PRIORITIES[2];

/** Stable 0–359 hue from a name, used for avatars and team icons. */
export function hueOf(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
