import { flushSync } from "react-dom";

/** Cross-fades the whole page around a state change, where the browser can do it. */
export function smoothUpdate(update: () => void) {
  const isCalm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;
  if (isCalm || !document.startViewTransition || document.hidden) {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}
