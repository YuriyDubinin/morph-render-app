import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

import { defaultTransition } from "~/motion/tokens";

const loadFeatures = () => import("~/motion/features").then((module) => module.default);

/**
 * Wrap only the screens that use `m.*`: this keeps Motion out of the first load.
 * `strict` forbids the full `motion.*` components: use `m.*` from "motion/react-m".
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={defaultTransition}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
