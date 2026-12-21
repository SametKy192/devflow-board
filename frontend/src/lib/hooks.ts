import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { trapTabIndex } from "./focus";
import { isTopEscape, popEscape, pushEscape } from "./escapeStack";

export type Theme = "light" | "dark";

const THEME_KEY = "devflow-theme";

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* storage can be blocked (private mode); the theme still applies for this visit */
    }
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return [theme, toggle];
}

export function useDebounced<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

/** Closes on Escape while `active`; with stacked layers only the topmost one closes. */
export function useEscape(active: boolean, onEscape: () => void) {
  // Latest callback in a ref so re-renders do not re-register (that would change the stack order).
  const latest = useRef(onEscape);
  useEffect(() => {
    latest.current = onEscape;
  });
  useEffect(() => {
    if (!active) return;
    const id = pushEscape();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isTopEscape(id)) latest.current();
    };
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      popEscape(id);
    };
  }, [active]);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside `ref` while open and returns focus to the previously focused element on close. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const items = () => Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!root.contains(document.activeElement)) (items()[0] ?? root).focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const list = items();
      const next = trapTabIndex(list.length, list.indexOf(document.activeElement as HTMLElement), e.shiftKey);
      if (next === null) return;
      e.preventDefault();
      (list[next] ?? root).focus();
    };
    root.addEventListener("keydown", handler);
    return () => {
      root.removeEventListener("keydown", handler);
      previous?.focus();
    };
  }, [ref]);
}

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}
