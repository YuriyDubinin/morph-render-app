import { useState } from "react";

import { QueryCarousel } from "~/blocks/query-list";
import type { Block } from "~/blocks/types";
import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { ChipGroup } from "~/components/chip-group";
import { Section } from "~/components/section";
import { EmptyState, QueryView } from "~/components/states";
import { useProducts, useProviders, useStores, useVenues } from "~/data/queries";
import type { Product } from "~/data/types";
import { filterVenues, quickFilters } from "~/features/food/filters";
import { VenueCard } from "~/features/food/venue-card";
import { ProviderCard } from "~/features/services/provider-card";
import { ProductCard } from "~/features/shop/product-card";
import { StoreRow } from "~/features/shop/store-row";
import { useUrlState } from "~/lib/use-url-state";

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
  const venues = useVenues();
  const { params, set } = useUrlState();
  const quick = params.get("filters")?.split(",") ?? [];

  return (
    <Section title={block.props.title}>
      <ChipGroup
        label="Быстрые фильтры"
        options={quickFilters}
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
              title="Ничего не подошло"
              text="Попробуйте убрать часть фильтров."
              action={
                <Button variant="secondary" onClick={() => set({ filters: null, cuisine: null })}>
                  Сбросить фильтры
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
      return products.filter((product) => product.rating >= TOP_RATING);
    case "all":
      return products;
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
                Показать ещё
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

function ProviderCarousel({ block }: { block: Block<"provider-list"> }) {
  return (
    <QueryCarousel
      title={block.props.title}
      moreHref={block.props.moreHref}
      query={useProviders()}
      itemClass="w-48 lg:w-60"
    >
      {(provider) => <ProviderCard provider={provider} />}
    </QueryCarousel>
  );
}

function FilteredProviders({ block }: { block: Block<"provider-list"> }) {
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
              title="Таких мастеров пока нет"
              action={
                <Button variant="secondary" onClick={() => set({ category: null })}>
                  Показать всех
                </Button>
              }
            />
          );
        }}
      </QueryView>
    </Section>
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
