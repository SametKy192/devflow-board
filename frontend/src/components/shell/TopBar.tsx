import type { RefObject } from "react";
import { Kanban, Menu, Moon, Search, Sun } from "lucide-react";
import { ME } from "../../lib/workspace";
import type { Theme } from "../../lib/hooks";
import { Avatar } from "../Avatar";

interface TopBarProps {
  search: string;
  searchRef: RefObject<HTMLInputElement | null>;
  theme: Theme;
  onSearchChange: (value: string) => void;
  onToggleTheme: () => void;
  onOpenMenu: () => void;
}

export function TopBar({ search, searchRef, theme, onSearchChange, onToggleTheme, onOpenMenu }: TopBarProps) {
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
        <button
          type="button"
          className="icon-btn"
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          onClick={onToggleTheme}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="me" title={`${ME.name} · Available`}>
          <Avatar name={ME.name} />
          <span className="status-dot" aria-label="Available" />
        </div>
      </div>
    </header>
  );
}
