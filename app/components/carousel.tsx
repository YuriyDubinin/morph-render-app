import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { IconButton } from "~/components/icon-button";
import { Section } from "~/components/section";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";

interface CarouselProps {
  title: string;
  moreHref?: string;
  children: ReactNode;
}

/** Native scroll-snap list. Arrow buttons are an extra for mouse users on wide screens. */
export function Carousel({ title, moreHref, children }: CarouselProps) {
  useI18n();
  const listRef = useRef<HTMLUListElement>(null);

  function scroll(direction: 1 | -1) {
    const list = listRef.current;
    list?.scrollBy({ left: direction * list.clientWidth * 0.8 });
  }

  return (
    <Section
      title={title}
      moreHref={moreHref}
      actions={
        <div className="hidden lg:flex">
          <IconButton
            label={t("{0}: назад", title)}
            icon={<ChevronLeft />}
            onClick={() => scroll(-1)}
          />
          <IconButton
            label={t("{0}: вперёд", title)}
            icon={<ChevronRight />}
            onClick={() => scroll(1)}
          />
        </div>
      }
    >
      <ul
        ref={listRef}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none] motion-safe:scroll-smooth lg:-mx-1 lg:scroll-px-1 lg:gap-4 lg:px-1"
      >
        {children}
      </ul>
    </Section>
  );
}

export function CarouselItem({ className, children }: { className?: string; children: ReactNode }) {
  return <li className={cn("shrink-0 snap-start", className)}>{children}</li>;
}
