import { Store as StoreIcon } from "lucide-react";

import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { Rating } from "~/components/rating";
import { ReviewList } from "~/components/review-list";
import { QueryView } from "~/components/states";
import { Tabs } from "~/components/tabs";
import { useProducts, useStore } from "~/data/queries";
import type { Store } from "~/data/types";
import { ProductCard } from "~/features/shop/product-card";
import { formatPrice } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page } from "~/shell/page";
import { showSoon } from "~/stores/toast";

import type { Route } from "./+types/store";

export default function StorePage({ params }: Route.ComponentProps) {
  const store = useStore(params.storeId);

  return store.data ? (
    <StoreView store={store.data} />
  ) : (
    <EntityFallback query={store} backTo="/shop" notFoundTitle="Магазин не найден" />
  );
}

function StoreView({ store }: { store: Store }) {
  const products = useProducts((list) => list.filter((product) => product.storeId === store.id));
  const { params, set } = useUrlState();

  return (
    <Page title={store.name} backTo="/shop">
      <div className="flex items-center gap-4 rounded-2xl bg-tone-shop p-4 lg:p-6">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-canvas">
          <StoreIcon aria-hidden="true" className="size-7" strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">{store.name}</p>
          <Rating value={store.rating} reviews={store.reviews} />
        </div>
        <Button variant="secondary" className="px-3" onClick={showSoon}>
          Подписаться
        </Button>
      </div>
      <Tabs
        label="Разделы магазина"
        value={params.get("tab") === "about" ? "about" : "products"}
        onChange={(value) => set({ tab: value === "about" ? value : null })}
        items={[
          {
            value: "products",
            label: "Товары",
            content: (
              <QueryView query={products} skeleton={<CardGridSkeleton ratio="aspect-square" />}>
                {(list) => (
                  <CardGrid>
                    {list.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </CardGrid>
                )}
              </QueryView>
            ),
          },
          {
            value: "about",
            label: "О магазине",
            content: (
              <div className="flex max-w-prose flex-col gap-6">
                <p>{store.description}</p>
                <p className="text-muted">
                  Доставка {formatPrice(store.deliveryFee)}, бесплатно от{" "}
                  {formatPrice(store.freeDeliveryFrom)}.
                </p>
                <ReviewList />
              </div>
            ),
          },
        ]}
      />
    </Page>
  );
}
