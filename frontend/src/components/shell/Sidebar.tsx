import { useState, type CSSProperties } from "react";
import { ChevronDown, Hash, Plus } from "lucide-react";
import { hueOf, initials } from "../../lib/priority";
import { TEAMS } from "../../lib/workspace";

interface SidebarProps {
  open: boolean;
  activeChannelId: string;
  onSelectChannel: (channelId: string) => void;
}

export function Sidebar({ open, activeChannelId, onSelectChannel }: SidebarProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const toggle = (teamId: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (!next.delete(teamId)) next.add(teamId);
      return next;
    });

  return (
    <aside className={`sidebar${open ? " open" : ""}`} aria-label="Teams and channels">
      <div className="sidebar-head">
        <h2>Teams</h2>
        <button type="button" className="icon-btn" aria-label="Create team (coming Day 2)" title="Create team — coming Day 2" disabled>
          <Plus size={18} />
        </button>
      </div>

      <div className="sidebar-scroll">
        {TEAMS.map((team) => {
          const isCollapsed = collapsed.has(team.id);
          return (
            <div key={team.id}>
              <button
                type="button"
                className="team-btn"
                aria-expanded={!isCollapsed}
                onClick={() => toggle(team.id)}
              >
                <span className="team-icon" style={{ "--hue": hueOf(team.name) } as CSSProperties} aria-hidden="true">
                  {initials(team.name)}
                </span>
                <span>{team.name}</span>
                <ChevronDown size={16} className="chev" aria-hidden="true" />
              </button>

              {!isCollapsed && (
                <ul className="channels">
                  {team.channels.map((ch) => (
                    <li key={ch.id}>
                      <button
                        type="button"
                        className={`channel-btn${ch.unread ? " unread" : ""}`}
                        aria-current={ch.id === activeChannelId ? "page" : undefined}
                        onClick={() => onSelectChannel(ch.id)}
                      >
                        <Hash size={15} aria-hidden="true" />
                        <span>{ch.name}</span>
                        {ch.unread ? <span className="count" aria-label={`${ch.unread} unread`}>{ch.unread}</span> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
