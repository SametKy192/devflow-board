const APP_NAME = "DevFlow";

/** Browser tab title: "#channel · Posts — DevFlow", so tabs and screen readers say where you are. */
export function pageTitle(parts: { section: string; channel?: string; tab?: string }): string {
  const place = parts.channel ? `#${parts.channel}${parts.tab ? ` · ${parts.tab}` : ""}` : parts.section;
  return `${place} — ${APP_NAME}`;
}
