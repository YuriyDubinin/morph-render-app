import type { Transition } from "motion/react";

/** Default transition for the whole app, applied through MotionConfig. */
export const defaultTransition = {
  duration: 0.5,
  ease: [0.22, 1, 0.36, 1],
} satisfies Transition;
