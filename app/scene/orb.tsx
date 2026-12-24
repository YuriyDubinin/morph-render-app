import { cn } from "~/lib/cn";

export type OrbState = "calm" | "listening" | "thinking";

/** A small glass sphere with moving light inside, see app.css. */
export function Orb({ state, className }: { state: OrbState; className?: string }) {
  return (
    <span aria-hidden="true" data-state={state} className={cn("yuka-orb", className)}>
      <span className="yuka-orb-light" />
      <span className="yuka-orb-light yuka-orb-light-2" />
    </span>
  );
}
