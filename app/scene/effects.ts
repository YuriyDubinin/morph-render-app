import { splitWords, stem } from "~/lib/search/words";
import { ARRIVE_MS, COLLAPSE_MS, EASE_OUT, FLIGHT_MS, WAVE_MS } from "~/motion/tokens";

/*
 * Effects that cross the borders of React trees: words fly from the chat to the screen,
 * blocks return to the orb. Only transform and opacity, nothing waits for them.
 */

const isCalm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;

const orb = () => document.querySelector<HTMLElement>("[data-orb]")?.getBoundingClientRect();

interface Flight {
  words: Map<string, DOMRect>;
  /** Where the phrase was: the start for everything that was not said word by word. */
  phrase: DOMRect;
}

let flight: Flight | null = null;

/** Remembers where the words of the last phrase are, right before the screen changes. */
export function prepareFlight() {
  const phrase = [...document.querySelectorAll<HTMLElement>("[data-phrase]")].at(-1);
  flight = phrase
    ? {
        phrase: phrase.getBoundingClientRect(),
        words: new Map(
          [...phrase.querySelectorAll<HTMLElement>("[data-word]")].flatMap((element) =>
            splitWords(element.textContent ?? "").map((word) => [
              stem(word),
              element.getBoundingClientRect(),
            ]),
          ),
        ),
      }
    : null;
}

/** Moves every [data-fly] of the new screen from its word in the phrase to its own place. */
export function landWords(container: HTMLElement) {
  const from = flight;
  flight = null;
  if (!from || isCalm()) {
    return;
  }

  container.querySelectorAll<HTMLElement>("[data-fly]").forEach((element, index) => {
    const to = element.getBoundingClientRect();
    const word = splitWords(element.textContent ?? "")
      .map((part) => from.words.get(stem(part)))
      .find(Boolean);
    const start = word ?? from.phrase;
    if (to.height === 0) {
      return;
    }
    const x = start.left - to.left;
    const y = start.top - to.top;
    const scale = Math.min(1, start.height / to.height);
    element.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: word ? 1 : 0 },
        {
          // A slight arc: the word is thrown, not dragged.
          transform: `translate(${x * 0.35 - 12}px, ${y * 0.4}px) scale(${(1 + scale) / 2})`,
          opacity: 1,
          offset: 0.45,
        },
        { transform: "none", opacity: 1 },
      ],
      {
        duration: FLIGHT_MS,
        delay: Math.min(index, 4) * 40,
        easing: EASE_OUT,
        fill: "backwards",
      },
    );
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
        // The lowest one is the closest to the orb, so it goes first.
        delay: Math.min(parts.length - 1 - index, 2) * 20,
        easing: "cubic-bezier(0.5, 0, 0.75, 0)",
        fill: "both",
      },
    );
  });
  await Promise.allSettled(animations.map((animation) => animation.finished));
}

/** The ordinary screen steps forward from behind the assembled one. */
export function revealScreen() {
  if (!isCalm()) {
    document
      .getElementById("content")
      ?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ARRIVE_MS, easing: "ease-out" });
  }
}
