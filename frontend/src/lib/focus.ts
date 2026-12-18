/** Index to focus when Tab is pressed inside a trap of `count` items; null lets the browser decide. */
export function trapTabIndex(count: number, current: number, shift: boolean): number | null {
  if (count === 0) return -1;
  if (!shift && current === count - 1) return 0;
  if (shift && current <= 0) return count - 1;
  return null;
}
