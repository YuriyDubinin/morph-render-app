import { lazy, useState } from "react";
import { QueryCarousel } from "~/blocks/query-list";
import type { Block } from "~/blocks/types";
import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { ChipGroup } from "~/components/chip-group";
import { Section } from "~/components/section";
import { EmptyState, QueryView } from "~/components/states";
import {
  useDishes,
  useProducts,
  useProviders,
  useStays,
  useStores,
  useVenues,
} from "~/data/queries";
import type { Product } from "~/data/types";
import { DishCard } from "~/features/food/dish-card";
import { filterVenues, quickFilters } from "~/features/food/filters";
import { VenueCard } from "~/features/food/venue-card";
import { ProviderCard } from "~/features/services/provider-card";
import { ProductCard } from "~/features/shop/product-card";
import { StoreRow } from "~/features/shop/store-row";
import { StayCard } from "~/features/stays/stay-card";
import { localize, t, useI18n } from "~/i18n/translate";
import { useUrlState } from "~/lib/use-url-state";

/** The hotel screen has its own form and filters: other screens should not wait for them. */
const FilteredStays = lazy(async () => ({
  default: (await import("~/blocks/stay-blocks")).FilteredStaysBlock,
}));

export function VenueListBlock({ block }: { block: Block<"venue-list"> }) {
  return block.variant === "carousel" ? (
    <VenueCarousel block={block} />
  ) : (
    <FilteredVenues block={block} />
  );
}

function VenueCarousel({ block }: { block: Block<"venue-list"> }) {
  return (
    <QueryCarousel
      title={block.props.title}
      moreHref={block.props.moreHref}
      query={useVenues()}
      itemClass="w-60 lg:w-72"
    >
      {(venue) => <VenueCard venue={venue} />}
    </QueryCarousel>
  );
}

function FilteredVenues({ block }: { block: Block<"venue-list"> }) {
  useI18n();
  const venues = useVenues();
  const { params, set } = useUrlState();
  const quick = params.get("filters")?.split(",") ?? [];

  return (
    <Section title={block.props.title}>
      <ChipGroup
        label={t("Быстрые фильтры")}
        options={localize(quickFilters)}
        value={quick}
        onChange={(value) => set({ filters: value.join(",") })}
        multiple
        className="mb-6"
      />
      <QueryView query={venues} skeleton={<CardGridSkeleton />}>
        {(list) => {
          const filtered = filterVenues(list, params.get("cuisine"), quick);
          return filtered.length > 0 ? (
            <CardGrid>
              {filtered.map((venue) => (
                <VenueCard key={venue.id} venue={venue} />
              ))}
            </CardGrid>
          ) : (
            <EmptyState
              title={t("Ничего не подошло")}
              text={t("Попробуйте убрать часть фильтров.")}
              action={
                <Button variant="secondary" onClick={() => set({ filters: null, cuisine: null })}>
                  {t("Сбросить фильтры")}
                </Button>
              }
            />
          );
        }}
      </QueryView>
    </Section>
  );
}

const TOP_RATING = 4.7;

function selectProducts(
  products: Product[],
  source: Block<"product-list">["props"]["source"],
): Product[] {
  switch (source) {
    case "deals":
      return products.filter((product) => product.oldPrice !== undefined);
    case "top-rated":
      // Deals have their own block, so they are not repeated here.
      return products.filter((product) => product.rating >= TOP_RATING && !product.oldPrice);
    case "full-price":
      return products.filter((product) => product.oldPrice === undefined);
  }
}

export function ProductListBlock({ block }: { block: Block<"product-list"> }) {
  return block.variant === "carousel" ? (
    <ProductCarousel block={block} />
  ) : (
    <ProductGrid block={block} />
  );
}

function ProductCarousel({ block }: { block: Block<"product-list"> }) {
  const { title, source, pageSize } = block.props;
  const products = useProducts((list) => selectProducts(list, source).slice(0, pageSize));

  return (
    <QueryCarousel
      title={title}
      query={products}
      itemClass="w-40 lg:w-52"
      skeletonRatio="aspect-square"
    >
      {(product) => <ProductCard product={product} />}
    </QueryCarousel>
  );
}

function ProductGrid({ block }: { block: Block<"product-list"> }) {
  useI18n();
  const { title, source, pageSize } = block.props;
  const products = useProducts((list) => selectProducts(list, source));
  const [visible, setVisible] = useState(pageSize);

  return (
    <Section title={title}>
      <QueryView query={products} skeleton={<CardGridSkeleton ratio="aspect-square" />}>
        {(list) => (
          <>
            <CardGrid>
              {list.slice(0, visible).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </CardGrid>
            {visible < list.length ? (
              <Button
                variant="secondary"
                className="mt-6 w-full"
                onClick={() => setVisible((value) => value + pageSize)}
              >
                {t("Показать ещё")}
              </Button>
            ) : null}
          </>
        )}
      </QueryView>
    </Section>
  );
}

export function ProviderListBlock({ block }: { block: Block<"provider-list"> }) {
  return block.variant === "carousel" ? (
    <ProviderCarousel block={block} />
  ) : (
    <FilteredProviders block={block} />
  );
}

const POPULAR_LIMIT = 5;

function ProviderCarousel({ block }: { block: Block<"provider-list"> }) {
  const providers = useProviders((list) =>
    [...list].sort((a, b) => b.reviews - a.reviews).slice(0, POPULAR_LIMIT),
  );

  return (
    <QueryCarousel
      title={block.props.title}
      moreHref={block.props.moreHref}
      query={providers}
      itemClass="w-48 lg:w-60"
    >
      {(provider) => <ProviderCard provider={provider} />}
    </QueryCarousel>
  );
}

function FilteredProviders({ block }: { block: Block<"provider-list"> }) {
  useI18n();
  const providers = useProviders();
  const { params, set } = useUrlState();
  const category = params.get("category");

  return (
    <Section title={block.props.title}>
      <QueryView query={providers} skeleton={<CardGridSkeleton />}>
        {(list) => {
          const filtered = list.filter((item) => !category || item.categoryId === category);
          return filtered.length > 0 ? (
            <CardGrid>
              {filtered.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </CardGrid>
          ) : (
            <EmptyState
              title={t("Таких мастеров пока нет")}
              action={
                <Button variant="secondary" onClick={() => set({ category: null })}>
                  {t("Показать всех")}
                </Button>
              }
            />
          );
        }}
      </QueryView>
    </Section>
  );
}

export function DishListBlock({ block }: { block: Block<"dish-list"> }) {
  const { title, venueId, moreHref } = block.props;
  const dishes = useDishes((list) => list.filter((item) => item.venueId === venueId));

  return (
    <QueryCarousel title={title} moreHref={moreHref} query={dishes} itemClass="w-52 lg:w-72">
      {(item) => <DishCard item={item} />}
    </QueryCarousel>
  );
}

export function StayListBlock({ block }: { block: Block<"stay-list"> }) {
  return block.variant === "carousel" ? (
    <StayCarousel block={block} />
  ) : (
    <FilteredStays block={block} />
  );
}

function StayCarousel({ block }: { block: Block<"stay-list"> }) {
  return (
    <QueryCarousel
      title={block.props.title}
      moreHref={block.props.moreHref}
      query={useStays()}
      itemClass="w-60 lg:w-72"
    >
      {(stay) => <StayCard stay={stay} />}
    </QueryCarousel>
  );
}

export function StoreListBlock({ block }: { block: Block<"store-list"> }) {
  const stores = useStores();

  return (
    <Section title={block.props.title}>
      <QueryView query={stores} skeleton={<div className="h-73 sm:h-35" />}>
        {(list) => (
          <ul className="grid gap-3 sm:grid-cols-2">
            {list.map((store) => (
              <li key={store.id}>
                <StoreRow store={store} />
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </Section>
  );
}
