import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { FavoriteButton } from "~/components/favorite-button";
import { Placeholder } from "~/components/placeholder";
import { Skeleton } from "~/components/states";
import type { Vertical } from "~/data/types";
import { useMorph } from "~/motion/use-morph";

interface CardProps {
  to: string;
  /** Unique id like "product:p1": used for favorites and the page transition. */
  id: string;
  title: string;
  tone: Vertical;
  icon: LucideIcon;
  ratio?: "square" | "photo" | "wide";
  badge?: ReactNode;
  children: ReactNode;
}

/** Shared card: the whole surface is a link, the heart is a separate button above it. */
export function Card({ to, id, title, tone, icon, ratio, badge, children }: CardProps) {
  const morph = useMorph(to, id.replace(":", "-"));

  return (
    <article className="relative">
      <Placeholder icon={icon} tone={tone} ratio={ratio} style={morph.style} />
      {badge ? <div className="absolute top-2 left-2">{badge}</div> : null}
      <h3 className="mt-2 line-clamp-2 min-h-[2lh] text-sm leading-snug font-medium">
        <Link
          to={to}
          viewTransition
          onClick={morph.onClick}
          className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
        >
          {title}
        </Link>
      </h3>
      <div className="mt-1 flex flex-col items-start gap-0.5">{children}</div>
      <FavoriteButton id={id} name={title} className="absolute top-0 right-0 z-1" />
    </article>
  );
}

/** Mirrors the card geometry, so content does not jump when data arrives. */
export function CardSkeleton({ ratio = "aspect-4/3" }: { ratio?: string }) {
  return (
    <div>
      <Skeleton className={ratio} />
      <Skeleton className="mt-2 h-9.5 rounded-md" />
      <Skeleton className="mt-1 h-11.5 w-2/3 rounded-md" />
    </div>
  );
}
