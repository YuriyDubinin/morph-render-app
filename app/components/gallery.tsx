import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { IconButton } from "~/components/icon-button";
import { Picture } from "~/components/picture";
import type { Photo, Vertical } from "~/data/types";
import { t, useI18n } from "~/i18n/translate";

const Sheet = lazy(() =>
  import("~/components/sheet").then((module) => ({ default: module.Sheet })),
);

interface GalleryProps {
  title: string;
  photos: Photo[];
  icon: LucideIcon;
  tone: Vertical;
}

/** Grid of photos; each opens in a viewer with buttons and arrow keys. */
export function Gallery({ title, photos, icon, tone }: GalleryProps) {
  useI18n();
  const [index, setIndex] = useState<number | null>(null);
  // Keeps the last photo in place while the viewer is closing.
  const [lastIndex, setLastIndex] = useState(0);
  const current = index ?? lastIndex;

  function show(next: number) {
    // The list is a loop: after the last photo comes the first one.
    const position = (next + photos.length) % photos.length;
    setIndex(position);
    setLastIndex(position);
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
        {photos.map((photo, position) => (
          <li key={photo.src}>
            <button
              type="button"
              aria-label={t("{0}: открыть фото {1} из {2}", title, position + 1, photos.length)}
              onClick={() => show(position)}
              className="block w-full rounded-xl transition-opacity hover:opacity-90"
            >
              <Picture
                photo={photo}
                icon={icon}
                tone={tone}
                sizes="(min-width: 64rem) 13rem, (min-width: 40rem) 24vw, 45vw"
              />
            </button>
          </li>
        ))}
      </ul>
      {photos.length > 0 ? (
        <Suspense fallback={null}>
          <Sheet
            open={index !== null}
            onOpenChange={(open) => {
              if (!open) {
                setIndex(null);
              }
            }}
            title={title}
            size="wide"
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                show(current - 1);
              } else if (event.key === "ArrowRight") {
                show(current + 1);
              }
            }}
            footer={
              <>
                <IconButton
                  label={t("Предыдущее фото")}
                  icon={<ChevronLeft />}
                  onClick={() => show(current - 1)}
                />
                <p role="status" className="flex-1 text-center tabular-nums">
                  {t("{0} из {1}", current + 1, photos.length)}
                </p>
                <IconButton
                  label={t("Следующее фото")}
                  icon={<ChevronRight />}
                  onClick={() => show(current + 1)}
                />
              </>
            }
          >
            <Picture
              key={photos[current]?.src}
              photo={photos[current]}
              icon={icon}
              tone={tone}
              sizes="(min-width: 64rem) 60rem, 100vw"
              priority
              alt={t("{0}, фото {1}", title, current + 1)}
              className="aspect-auto h-[55dvh] [&_img]:object-contain"
            />
          </Sheet>
        </Suspense>
      ) : null}
    </>
  );
}
