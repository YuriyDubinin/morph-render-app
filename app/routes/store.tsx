import { Store as StoreIcon } from "lucide-react";
import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { Picture } from "~/components/picture";
import { Rating } from "~/components/rating";
import { ReviewList } from "~/components/review-list";
import { ShowMore } from "~/components/show-more";
import { QueryView } from "~/components/states";
import { Tabs } from "~/components/tabs";
import { useProducts, useStore } from "~/data/queries";
import type { Store } from "~/data/types";
import { ProductCard } from "~/features/shop/product-card";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page } from "~/shell/page";
import { showSoon } from "~/stores/toast";

import type { Route } from "./+types/store";

export default function StorePage({ params }: Route.ComponentProps) {
  useI18n();
  const store = useStore(params.storeId);

  return store.data ? (
    <StoreView store={store.data} />
  ) : (
    <EntityFallback query={store} backTo="/shop" notFoundTitle={t("Магазин не найден")} />
  );
}

function StoreView({ store }: { store: Store }) {
  useI18n();
  const products = useProducts((list) => list.filter((product) => product.storeId === store.id));
  const { params, set } = useUrlState();

  return (
    <Page title={store.name} backTo="/shop">
      <Picture
        photo={store.photo}
        icon={StoreIcon}
        tone="shop"
        sizes="(min-width: 80rem) 76rem, 100vw"
        priority
        className="aspect-auto h-40 rounded-2xl lg:h-56"
      />
      <div className="-mt-4 flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">{store.name}</p>
          <Rating value={store.rating} reviews={store.reviews} />
        </div>
        <Button variant="secondary" className="px-3" onClick={showSoon}>
          {t("Подписаться")}
        </Button>
      </div>
      <Tabs
        label={t("Разделы магазина")}
        value={params.get("tab") === "about" ? "about" : "products"}
        onChange={(value) => set({ tab: value === "about" ? value : null })}
        items={[
          {
            value: "products",
            label: t("Товары"),
            content: (
              <QueryView query={products} skeleton={<CardGridSkeleton ratio="aspect-square" />}>
                {(list) => (
                  <ShowMore list={list}>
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
            ),
          },
          {
            value: "about",
            label: t("О магазине"),
            content: (
              <div className="flex max-w-prose flex-col gap-6">
                <p>{store.description}</p>
                <p className="text-muted">
                  {t(
                    "Доставка {0}, бесплатно от {1}",
                    formatPrice(store.deliveryFee),
                    formatPrice(store.freeDeliveryFrom),
                  )}
                </p>
                <ReviewList topic="store" id={store.id} />
              </div>
            ),
          },
        ]}
      />
    </Page>
  );
}
