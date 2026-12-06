import type { CSSProperties } from "react";
import { hueOf, initials } from "../lib/priority";

export function Avatar({ name }: { name: string }) {
  return (
    <span className="avatar" style={{ "--hue": hueOf(name) } as CSSProperties} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
