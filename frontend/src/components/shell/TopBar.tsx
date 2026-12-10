import type { RefObject } from "react";
import { Command, Kanban, Menu, Moon, Search, Sun } from "lucide-react";
import { PRESENCE_LABEL, type User } from "../../types/workspace";
import type { Theme } from "../../lib/hooks";
import { Avatar } from "../Avatar";

interface TopBarProps {
  search: string;
  searchRef: RefObject<HTMLInputElement | null>;
  theme: Theme;
  me: User;
  onSearchChange: (value: string) => void;
  onToggleTheme: () => void;
  onOpenMenu: () => void;
  onOpenProfile: () => void;
  onOpenPalette: () => void;
}

export function TopBar({ search, searchRef, theme, me, onSearchChange, onToggleTheme, onOpenMenu, onOpenProfile, onOpenPalette }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <button type="button" className="icon-btn menu-btn" aria-label="Open channels" onClick={onOpenMenu}>
          <Menu size={20} />
        </button>
        <span className="brand-mark" aria-hidden="true">
          <Kanban size={17} />
        </span>
        <span>DevFlow</span>
      </div>

      <div className="topbar-search" role="search">
        <Search size={15} aria-hidden="true" />
        <input
          ref={searchRef}
          type="search"
          aria-label="Search tasks by title, tag or assignee"
          placeholder="Search tasks, tags, people"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <kbd aria-hidden="true">/</kbd>
      </div>

      <div className="topbar-right">
        <button type="button" className="icon-btn" aria-label="Open command palette (Ctrl+K)" title="Search everything (Ctrl+K)" onClick={onOpenPalette}>
          <Command size={18} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          onClick={onToggleTheme}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button
          type="button"
          className="me"
          title={`${me.name} · ${PRESENCE_LABEL[me.presence]}`}
          aria-label={`Your profile: ${me.name}, ${PRESENCE_LABEL[me.presence]}`}
          onClick={onOpenProfile}
        >
          <Avatar name={me.name} />
          <span className={`presence ${me.presence}`} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
