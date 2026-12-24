import type { LucideIcon } from "lucide-react";
import { type CSSProperties, useState } from "react";

import { Placeholder, ratios, type tones } from "~/components/placeholder";
import type { Photo } from "~/data/types";
import { cn } from "~/lib/cn";

interface PictureProps {
  photo: Photo | undefined;
  /** Icon and tone of the placeholder shown when there is no photo or it fails to load. */
  icon: LucideIcon;
  tone: keyof typeof tones;
  ratio?: keyof typeof ratios;
  /** Rendered width for the browser to pick a file, for example "(min-width: 64rem) 18rem, 50vw". */
  sizes: string;
  /** Only for photos visible right after opening the page. */
  priority?: boolean;
  /** Describes the photo where it is content itself. Next to a title it stays decorative. */
  alt?: string;
  className?: string;
  style?: CSSProperties;
}

function srcSet(photo: Photo, format: "avif" | "webp"): string {
  return photo.widths.map((width) => `${photo.src}-${width}.${format} ${width}w`).join(", ");
}

export function Picture({
  photo,
  icon,
  tone,
  ratio = "photo",
  sizes,
  priority = false,
  alt = "",
  className,
  style,
}: PictureProps) {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (!photo || photo.src === failedSrc) {
    return (
      <Placeholder icon={icon} tone={tone} ratio={ratio} className={className} style={style} />
    );
  }

  return (
    <div
      className={cn("w-full overflow-hidden rounded-xl", ratios[ratio], className)}
      style={{ backgroundColor: photo.color, ...style }}
    >
      <picture className="contents">
        <source type="image/avif" srcSet={srcSet(photo, "avif")} sizes={sizes} />
        <img
          src={`${photo.src}-${photo.widths.at(-1)}.webp`}
          srcSet={srcSet(photo, "webp")}
          sizes={sizes}
          width={photo.width}
          height={photo.height}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          draggable={false}
          onError={() => setFailedSrc(photo.src)}
          className="size-full object-cover"
        />
      </picture>
    </div>
  );
}
