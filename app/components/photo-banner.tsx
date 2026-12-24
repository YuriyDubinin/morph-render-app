import type { ReactNode } from "react";

import { Picture } from "~/components/picture";
import type { Photo, Vertical } from "~/data/types";
import { verticals } from "~/data/verticals";
import { cn } from "~/lib/cn";

interface PhotoBannerProps {
  photo: Photo | undefined;
  tone: Vertical;
  sizes: string;
  priority?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Photo with text at the bottom. The shade fades out above the text; under it, it is at least 60 % black, so white
 * text keeps a contrast of 5.7 or more even on a white photo, in both themes.
 */
export function PhotoBanner({
  photo,
  tone,
  sizes,
  priority,
  className,
  children,
}: PhotoBannerProps) {
  return (
    <div className={cn("relative isolate flex overflow-hidden rounded-2xl", className)}>
      <Picture
        photo={photo}
        icon={verticals[tone].icon}
        tone={tone}
        sizes={sizes}
        priority={priority}
        className="absolute inset-0 -z-1 aspect-auto h-full rounded-none"
      />
      <div className="mt-auto w-full bg-linear-to-t from-black/85 via-black/60 via-[calc(100%-3rem)] to-transparent p-4 pt-12 text-white">
        {children}
      </div>
    </div>
  );
}
