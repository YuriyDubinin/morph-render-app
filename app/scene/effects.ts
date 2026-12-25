import { ARRIVE_MS, COLLAPSE_MS, EASE_OUT, GLIDE_MS, WAVE_MS } from "~/motion/tokens";

/*
 * Effects that cross the borders of React trees: the line glides to its place on the next page,
 * light spreads from the orb, blocks return to it. Only transform and opacity.
 */

const isCalm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;

const orb = () => document.querySelector<HTMLElement>("[data-orb]")?.getBoundingClientRect();

let barStart: DOMRect | null = null;

const bar = () => document.querySelector<HTMLElement>("[data-yuka-bar]");

/** Remembers where the line is, right before the page changes. */
export function prepareBar() {
  barStart = bar()?.getBoundingClientRect() ?? null;
}

/** The line moves to its place on the new page instead of jumping there. */
export function landBar() {
  const from = barStart;
  const element = bar();
  barStart = null;
  if (!from || !element || isCalm()) {
    return;
  }
  // By the next frame the scroll position of the new page is restored too.
  requestAnimationFrame(() => {
    const to = element.getBoundingClientRect();
    const isOnScreen = to.bottom > 0 && to.top < window.innerHeight && from.bottom > 0;
    if (isOnScreen) {
      element.animate(
        [
          { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` },
          { transform: "none" },
        ],
        { duration: GLIDE_MS, easing: EASE_OUT },
      );
    }
  });
}

/** Soft light that spreads from the orb over the screen. */
export function sendWave() {
  const start = orb();
  if (!start || isCalm()) {
    return;
  }
  const wave = document.createElement("div");
  wave.className = "yuka-wave";
  wave.setAttribute("aria-hidden", "true");
  wave.style.left = `${start.left + start.width / 2}px`;
  wave.style.top = `${start.top + start.height / 2}px`;
  document.body.append(wave);
  const animation = wave.animate(
    [
      { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0.9 },
      { transform: "translate(-50%, -50%) scale(4)", opacity: 0 },
    ],
    { duration: WAVE_MS, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
  );
  animation.onfinish = () => wave.remove();
  animation.oncancel = () => wave.remove();
}

/** Gathers the visible blocks back into the orb. */
export async function collapseScene(): Promise<void> {
  const target = orb();
  const parts = [...document.querySelectorAll<HTMLElement>("[data-scene-part]")].filter((part) => {
    const { top, bottom } = part.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  });
  if (!target || parts.length === 0 || isCalm()) {
    return;
  }

  const animations = parts.map((part, index) => {
    const rect = part.getBoundingClientRect();
    const x = target.left + target.width / 2 - (rect.left + rect.width / 2);
    const y = target.top + target.height / 2 - (rect.top + rect.height / 2);
    return part.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${x}px, ${y}px) scale(0.06)`, opacity: 0 },
      ],
      {
        duration: COLLAPSE_MS - 40,
        // The upper one is the closest to the orb, so it goes first.
        delay: Math.min(index, 2) * 20,
        easing: "cubic-bezier(0.5, 0, 0.75, 0)",
        fill: "both",
      },
    );
  });
  await Promise.allSettled(animations.map((animation) => animation.finished));
}

/** The ordinary screen steps forward, the line stays as it is. */
export function revealScreen() {
  if (isCalm()) {
    return;
  }
  requestAnimationFrame(() => {
    const page = document.querySelector("[data-page-body]") ?? document.getElementById("content");
    page?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ARRIVE_MS, easing: "ease-out" });
  });
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: isCalm() ? "instant" : "smooth" });
}
