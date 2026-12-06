import type { LucideIcon } from "lucide-react";

interface ComingSoonProps {
  icon: LucideIcon;
  title: string;
  day: number;
  children: string;
}

/** Placeholder for a feature that is planned (docs/ROADMAP.md) but not built yet. */
export function ComingSoon({ icon: Icon, title, day, children }: ComingSoonProps) {
  return (
    <div className="soon">
      <span className="art">
        <Icon size={32} aria-hidden="true" />
      </span>
      <h2>{title}</h2>
      <p>{children}</p>
      <span className="chip">Planned · Day {day}</span>
    </div>
  );
}
