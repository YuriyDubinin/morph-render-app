import { lazy } from "react";
import { QueryCarousel } from "~/blocks/query-list";
import type { Block } from "~/blocks/types";
import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { ListControls } from "~/components/list-controls";
import { Section } from "~/components/section";
import { ShowMore } from "~/components/show-more";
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
import { filterVenues, quickFilters, venueSorts } from "~/features/food/filters";
import { VenueCard } from "~/features/food/venue-card";
import { filterProviders, providerFilters, providerSorts } from "~/features/services/filters";
import { ProviderCard } from "~/features/services/provider-card";
import { ProductCard } from "~/features/shop/product-card";
import { StoreRow } from "~/features/shop/store-row";
import { StayCard } from "~/features/stays/stay-card";
import { t, useI18n } from "~/i18n/translate";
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

/** The whole list opens by the link, and its beginning is already varied. */
const CAROUSEL_LIMIT = 8;

const sample = <T,>(list: T[]): T[] => list.slice(0, CAROUSEL_LIMIT);

function VenueCarousel({ block }: { block: Block<"venue-list"> }) {
  return (
    <QueryCarousel
      title={block.props.title}
      moreHref={block.props.moreHref}
      query={useVenues(sample)}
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
  const quick = params.get("filters")?.split(",").filter(Boolean) ?? [];
  const cuisine = params.get("cuisine");
  const sort = params.get("sort") ?? "popular";
  const find = (filters: string[]) => filterVenues(venues.data ?? [], cuisine, filters, sort);

  return (
    <Section title={block.props.title}>
      <ListControls
        label={t("Быстрые фильтры")}
        filters={quickFilters}
        value={quick}
        onFilter={(value) => set({ filters: value.join(",") })}
        isEmpty={(filter) => venues.data !== undefined && find([...quick, filter]).length === 0}
        sorts={venueSorts}
        sort={sort}
        onSort={(value) => set({ sort: value })}
      />
      <QueryView query={venues} skeleton={<CardGridSkeleton />}>
        {() => (
          <ShowMore list={find(quick)}>
            {(visible) =>
              visible.length > 0 ? (
                <CardGrid>
                  {visible.map((venue) => (
                    <VenueCard key={venue.id} venue={venue} />
                  ))}
                </CardGrid>
              ) : (
                <EmptyState
                  title={t("Ничего не подошло")}
                  text={t("Попробуйте убрать часть фильтров.")}
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => set({ filters: null, cuisine: null })}
                    >
                      {t("Сбросить фильтры")}
                    </Button>
                  }
                />
              )
            }
          </ShowMore>
        )}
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

  return (
    <Section title={title}>
      <QueryView query={products} skeleton={<CardGridSkeleton ratio="aspect-square" />}>
        {(list) => (
          <ShowMore list={list} pageSize={pageSize}>
            {(visible) => (
              <CardGrid>
                {visible.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </CardGrid>
            )}
          </ShowMore>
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
  const quick = params.get("filters")?.split(",").filter(Boolean) ?? [];
  const category = params.get("category");
  const sort = params.get("sort") ?? "popular";
  const find = (filters: string[]) =>
    filterProviders(providers.data ?? [], category, filters, sort);

  return (
    <Section title={block.props.title}>
      <ListControls
        label={t("Быстрые фильтры")}
        filters={providerFilters}
        value={quick}
        onFilter={(value) => set({ filters: value.join(",") })}
        isEmpty={(filter) => providers.data !== undefined && find([...quick, filter]).length === 0}
        sorts={providerSorts}
        sort={sort}
        onSort={(value) => set({ sort: value })}
      />
      <QueryView query={providers} skeleton={<CardGridSkeleton />}>
        {() => (
          <ShowMore list={find(quick)}>
            {(visible) =>
              visible.length > 0 ? (
                <CardGrid>
                  {visible.map((provider) => (
                    <ProviderCard key={provider.id} provider={provider} />
                  ))}
                </CardGrid>
              ) : (
                <EmptyState
                  title={t("Таких мастеров пока нет")}
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => set({ category: null, filters: null })}
                    >
                      {t("Показать всех")}
                    </Button>
                  }
                />
              )
            }
          </ShowMore>
        )}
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
      query={useStays(sample)}
      itemClass="w-60 lg:w-72"
    >
      {(stay) => <StayCard stay={stay} />}
    </QueryCarousel>
  );
}

const STORES_LIMIT = 4;

export function StoreListBlock({ block }: { block: Block<"store-list"> }) {
  const stores = useStores();

  return (
    <Section title={block.props.title}>
      <QueryView query={stores} skeleton={<div className="h-73 sm:h-35" />}>
        {(list) => (
          <ShowMore param="stores" list={list} pageSize={STORES_LIMIT}>
            {(visible) => (
              <ul className="grid gap-3 sm:grid-cols-2">
                {visible.map((store) => (
                  <li key={store.id}>
                    <StoreRow store={store} />
                  </li>
                ))}
              </ul>
            )}
          </ShowMore>
        )}
      </QueryView>
    </Section>
  );
}
