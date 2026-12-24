import { Link } from "react-router";
import { ServiceArt } from "~/components/service-art";
import type { Vertical } from "~/data/types";
import { verticals } from "~/data/verticals";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";

interface ServiceTileProps {
  id: Vertical;
  /** "mini" suits five tiles in a row on phones. Large screens always get the big tile. */
  size: "mini" | "small" | "wide";
}

/** Entry to a service: soft light, an illustration and a coloured glow (see app.css). */
export function ServiceTile({ id, size }: ServiceTileProps) {
  useI18n();
  const { name, href } = verticals[id];
  const isMini = size === "mini";

  return (
    <Link
      to={href}
      viewTransition
      data-tone={id}
      className={cn(
        "service-tile group relative flex overflow-hidden rounded-2xl font-semibold tracking-tight",
        "lg:h-32 lg:items-start lg:justify-start lg:p-4 lg:text-lg",
        isMini
          ? "h-22 flex-col items-center justify-end gap-1 pb-2 text-[0.6875rem] sm:text-sm"
          : "h-28 items-start p-3",
        size === "wide" ? "text-lg" : !isMini && "text-sm sm:text-base",
      )}
    >
      <ServiceArt
        id={id}
        className={cn(
          "service-art shrink-0 lg:absolute lg:right-2 lg:bottom-1 lg:size-24",
          isMini ? "size-11 sm:size-12" : "absolute right-1.5 bottom-0.5",
          size === "wide" && "right-2 size-22",
          size === "small" && "size-17",
        )}
      />
      <span className="relative max-w-full truncate lg:order-first">{t(name)}</span>
    </Link>
  );
}
