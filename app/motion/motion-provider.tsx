import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

import { defaultTransition } from "~/motion/tokens";

const loadFeatures = () => import("~/motion/features").then((module) => module.default);
const loadLayoutFeatures = () =>
  import("~/motion/layout-features").then((module) => module.default);

/**
 * Wrap only the screens that use `m.*`: this keeps Motion out of the first load.
 * `strict` forbids the full `motion.*` components: use `m.*` from "motion/react-m".
 * `hasLayout` adds the animations of elements that change their place.
 */
export function MotionProvider({
  hasLayout = false,
  children,
}: {
  hasLayout?: boolean;
  children: ReactNode;
}) {
  return (
    <LazyMotion features={hasLayout ? loadLayoutFeatures : loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={defaultTransition}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
