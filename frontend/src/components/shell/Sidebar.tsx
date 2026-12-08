import { useState, type CSSProperties } from "react";
import { ChevronDown, Hash, Lock, Plus } from "lucide-react";
import { hueOf, initials } from "../../lib/priority";
import type { Channel, Team } from "../../types/workspace";

interface SidebarProps {
  open: boolean;
  teams: Team[];
  channels: Channel[];
  activeChannelId: string;
  unread: Record<string, number>;
  onSelectChannel: (channelId: string) => void;
  onCreateTeam: () => void;
  onCreateChannel: (team: Team) => void;
}

export function Sidebar({ open, teams, channels, activeChannelId, unread, onSelectChannel, onCreateTeam, onCreateChannel }: SidebarProps) {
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
        <button type="button" className="icon-btn" aria-label="Create team" title="Create team" onClick={onCreateTeam}>
          <Plus size={18} />
        </button>
      </div>

      <div className="sidebar-scroll">
        {teams.map((team) => {
          const isCollapsed = collapsed.has(team.id);
          return (
            <div key={team.id}>
              <div className="team-row">
                <button type="button" className="team-btn" aria-expanded={!isCollapsed} onClick={() => toggle(team.id)}>
                  <span className="team-icon" style={{ "--hue": hueOf(team.name) } as CSSProperties} aria-hidden="true">
                    {initials(team.name)}
                  </span>
                  <span>{team.name}</span>
                  <ChevronDown size={16} className="chev" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn team-add"
                  aria-label={`New channel in ${team.name}`}
                  title="New channel"
                  onClick={() => onCreateChannel(team)}
                >
                  <Plus size={15} />
                </button>
              </div>

              {!isCollapsed && (
                <ul className="channels">
                  {channels
                    .filter((ch) => ch.teamId === team.id)
                    .map((ch) => (
                      <li key={ch.id}>
                        <button
                          type="button"
                          className={`channel-btn${unread[ch.id] ? " unread" : ""}`}
                          aria-current={ch.id === activeChannelId ? "page" : undefined}
                          onClick={() => onSelectChannel(ch.id)}
                        >
                          {ch.visibility === "private" ? <Lock size={14} aria-label="Private" /> : <Hash size={15} aria-hidden="true" />}
                          <span>{ch.name}</span>
                          {unread[ch.id] ? <span className="badge count" aria-label={`${unread[ch.id]} unread`}>{unread[ch.id]}</span> : null}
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
