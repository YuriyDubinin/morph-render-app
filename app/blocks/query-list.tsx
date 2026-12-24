import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { CardSkeleton } from "~/components/card";
import { Carousel, CarouselItem } from "~/components/carousel";
import { Section } from "~/components/section";
import { ErrorState } from "~/components/states";

const SKELETON_IDS = ["a", "b", "c", "d", "e"];

interface QueryCarouselProps<T> {
  title: string;
  moreHref?: string;
  query: UseQueryResult<T[]>;
  /** Tailwind width of one item. */
  itemClass: string;
  skeletonRatio?: string;
  children: (item: T) => ReactNode;
}

/** Carousel over a list query. An empty list hides the whole block. */
export function QueryCarousel<T extends { id: string }>({
  title,
  moreHref,
  query,
  itemClass,
  skeletonRatio,
  children,
}: QueryCarouselProps<T>) {
  if (query.isError) {
    return (
      <Section title={title}>
        <ErrorState onRetry={() => void query.refetch()} />
      </Section>
    );
  }

  if (query.data?.length === 0) {
    return null;
  }

  return (
    <Carousel title={title} moreHref={moreHref}>
      {query.data
        ? query.data.map((item) => (
            <CarouselItem key={item.id} className={itemClass}>
              {children(item)}
            </CarouselItem>
          ))
        : SKELETON_IDS.map((id) => (
            <CarouselItem key={id} className={itemClass}>
              <CardSkeleton ratio={skeletonRatio} />
            </CarouselItem>
          ))}
    </Carousel>
  );
}
