import { type RefObject, useEffect, useState } from "react";

/** The on-screen keyboard covers the page there, so it is closed after sending. */
export const isPhone = () => !window.matchMedia?.("(min-width: 48rem)").matches;

/** Calls back when the visible part of the page changes, for example under a keyboard. */
function watchViewport(update: () => void) {
  const viewport = window.visualViewport;
  update();
  viewport?.addEventListener("resize", update);
  viewport?.addEventListener("scroll", update);
  window.addEventListener("scroll", update, { passive: true });
  return () => {
    viewport?.removeEventListener("resize", update);
    viewport?.removeEventListener("scroll", update);
    window.removeEventListener("scroll", update);
  };
}

/** Height of the on-screen keyboard: fixed elements do not know about it. */
export function useKeyboardInset() {
  const [inset, setInset] = useState(0);

  useEffect(
    () =>
      watchViewport(() => {
        const viewport = window.visualViewport;
        setInset(
          viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0,
        );
      }),
    [],
  );

  return inset;
}

/** Free height between the element and the keyboard or the navigation at the bottom. */
export function useSpaceBelow(ref: RefObject<HTMLElement | null>, isWatching: boolean) {
  const [space, setSpace] = useState<number>();

  useEffect(() => {
    if (!isWatching) {
      return;
    }
    return watchViewport(() => {
      const viewport = window.visualViewport;
      const keyboard = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
      // Zero when the bar is hidden, as on wide screens.
      const nav = document.querySelector('[data-bottom-bar="nav"]')?.getBoundingClientRect().top;
      const bottom = Math.min(keyboard, nav || keyboard);
      setSpace(bottom - (ref.current?.getBoundingClientRect().bottom ?? 0));
    });
  }, [ref, isWatching]);

  return space;
}
