/** Index to focus when Tab is pressed inside a trap of `count` items; null lets the browser decide. */
export function trapTabIndex(count: number, current: number, shift: boolean): number | null {
  if (count === 0) return -1;
  if (!shift && current === count - 1) return 0;
  if (shift && current <= 0) return count - 1;
  return null;
}

/** Tab to move to for an arrow/Home/End key inside a tablist of `count` tabs; null for other keys. */
export function nextTabIndex(count: number, current: number, key: string): number | null {
  if (count <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowRight") return (current + 1) % count;
  if (key === "ArrowLeft") return (current - 1 + count) % count;
  return null;
}
