import { Children, type ReactNode } from "react";

import { CardSkeleton } from "~/components/card";

export const GRID_CLASS =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4";

export function CardGrid({ children }: { children: ReactNode }) {
  // Children.map keeps the keys of the cards.
  return (
    <ul className={GRID_CLASS}>
      {Children.map(children, (card) => (
        <li>{card}</li>
      ))}
    </ul>
  );
}

const SKELETON_IDS = ["a", "b", "c", "d", "e", "f", "g", "h"];

export function CardGridSkeleton({ ratio }: { ratio?: string }) {
  return (
    <div className={GRID_CLASS}>
      {SKELETON_IDS.map((id) => (
        <CardSkeleton key={id} ratio={ratio} />
      ))}
    </div>
  );
}
