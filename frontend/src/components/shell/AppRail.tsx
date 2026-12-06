import { RAIL_ITEMS, type RailId } from "../../lib/workspace";

export function AppRail({ active, onSelect }: { active: RailId; onSelect: (id: RailId) => void }) {
  return (
    <nav className="rail" aria-label="Apps">
      {RAIL_ITEMS.map(({ id, label, icon: Icon, unread }) => (
        <button
          key={id}
          type="button"
          className="rail-btn"
          aria-current={active === id ? "page" : undefined}
          onClick={() => onSelect(id)}
        >
          <Icon size={22} aria-hidden="true" />
          <span>{label}</span>
          {unread ? <span className="badge" aria-label={`${unread} unread`}>{unread}</span> : null}
        </button>
      ))}
    </nav>
  );
}
