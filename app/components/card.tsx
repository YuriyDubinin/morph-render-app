import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { FavoriteButton } from "~/components/favorite-button";
import { Picture } from "~/components/picture";
import { Skeleton } from "~/components/states";
import type { Photo, Vertical } from "~/data/types";
import { cn } from "~/lib/cn";
import { useMorph } from "~/motion/use-morph";

/** Names here often take two lines; the reserved space keeps prices in one row. */
const LONG_TITLES: Vertical[] = ["shop", "services"];

interface CardProps {
  to: string;
  /** Unique id like "product:p1": used for favorites and the page transition. */
  id: string;
  photo: Photo | undefined;
  /** Rendered width of the photo; cards differ between grids and carousels. */
  sizes?: string;
  /** Off for things that cannot be saved to favorites. */
  hasFavorite?: boolean;
  title: string;
  tone: Vertical;
  icon: LucideIcon;
  ratio?: "square" | "photo" | "wide";
  badge?: ReactNode;
  children: ReactNode;
}

/** Shared card: the whole surface is a link, the heart is a separate button above it. */
export function Card({
  to,
  id,
  photo,
  sizes = "(min-width: 80rem) 18.5rem, (min-width: 64rem) 22vw, (min-width: 40rem) 30vw, 45vw",
  hasFavorite = true,
  title,
  tone,
  icon,
  ratio,
  badge,
  children,
}: CardProps) {
  const morph = useMorph(to, id.replace(":", "-"));

  return (
    <article className="relative">
      <Picture
        photo={photo}
        icon={icon}
        tone={tone}
        ratio={ratio}
        sizes={sizes}
        style={morph.style}
      />
      {badge ? <div className="absolute top-2 left-2">{badge}</div> : null}
      <h3
        className={cn(
          "mt-2 line-clamp-2 text-sm leading-snug font-medium",
          LONG_TITLES.includes(tone) && "min-h-[2lh]",
        )}
      >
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
      {hasFavorite ? (
        <FavoriteButton
          id={id}
          name={title}
          // The plate keeps the heart visible on any photo.
          className="absolute top-0 right-0 z-1 before:absolute before:inset-1 before:-z-1 before:rounded-full before:bg-canvas/85 [&_svg]:size-5"
        />
      ) : null}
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
