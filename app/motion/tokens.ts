import type { Transition, Variants } from "motion/react";

/** Default transition for the whole app, applied through MotionConfig. */
export const defaultTransition = {
  duration: 0.5,
  ease: [0.22, 1, 0.36, 1],
} satisfies Transition;

/** Things that stay on the assembled screen glide to their new places. */
export const moveSpring = {
  type: "spring",
  stiffness: 380,
  damping: 36,
  mass: 0.9,
} satisfies Transition;

const STAGGER = 0.05;
/** Later items come together with this one, so a long list is not a long wait. */
const LAST_IN_WAVE = 6;

/** The place in the wave, or "quiet" for changes of a screen that is already there. */
export type Entrance = number | "quiet";

export const appear: Variants = {
  hidden: (entrance: Entrance = 0) =>
    // From above: everything comes out of the line at the top.
    entrance === "quiet" ? { opacity: 0 } : { opacity: 0, y: -28, scale: 0.97 },
  shown: (entrance: Entrance = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...defaultTransition,
      delay: entrance === "quiet" ? 0 : Math.min(entrance, LAST_IN_WAVE) * STAGGER,
    },
  }),
  gone: { opacity: 0, transition: { duration: 0.18, ease: "easeIn" } },
};

/** Durations of the effects made without React, in milliseconds. */
export const GLIDE_MS = 520;
export const WAVE_MS = 800;
export const COLLAPSE_MS = 300;
export const ARRIVE_MS = 200;
export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
