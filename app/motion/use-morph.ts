import { type CSSProperties, useState } from "react";
import { useViewTransitionState } from "react-router";

/** Shared name of a card image and the cover of the page it opens. */
export function coverStyle(name: string): CSSProperties {
  return { viewTransitionName: `cover-${name}` };
}

/**
 * Morphs a card image into the cover of the opened page.
 * The same item can be shown several times on one screen, while transition names must be
 * unique, so only the card that was actually clicked gets the name.
 */
export function useMorph(to: string, name: string) {
  const [isClicked, setIsClicked] = useState(false);
  const isTransitioning = useViewTransitionState(to);

  return {
    onClick: () => setIsClicked(true),
    style: isClicked && isTransitioning ? coverStyle(name) : undefined,
  };
}
