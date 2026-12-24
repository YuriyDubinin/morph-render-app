import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { ChipGroup } from "~/components/chip-group";
import { Sheet } from "~/components/sheet";
import { EmptyState, QueryView } from "~/components/states";
import { useCategory, useProducts, useStores } from "~/data/queries";
import type { Category } from "~/data/types";
import { FilterPanel } from "~/features/shop/filter-panel";
import { applyFilters, parseFilters, sortOptions } from "~/features/shop/filters";
import { ProductCard } from "~/features/shop/product-card";
import { t, useI18n } from "~/i18n/translate";
import { plural } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page } from "~/shell/page";

import type { Route } from "./+types/category";

const RESET = { sub: null, max: null, rating: null, stores: null, stock: null };

export default function CategoryPage({ params }: Route.ComponentProps) {
  useI18n();
  const category = useCategory(params.categoryId);

  return category.data ? (
    <CategoryView key={category.data.id} category={category.data} />
  ) : (
    <EntityFallback query={category} backTo="/shop" notFoundTitle={t("Категория не найдена")} />
  );
}

function CategoryView({ category }: { category: Category }) {
  useI18n();
  const { params, set } = useUrlState();
  const filters = parseFilters(params);
  const products = useProducts((list) =>
    applyFilters(
      list.filter((product) => product.categoryId === category.id),
      filters,
    ),
  );
  const stores = useStores();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const panel = <FilterPanel filters={filters} stores={stores.data ?? []} onChange={set} />;
  const countText = plural(products.data?.length ?? 0, ["товар", "товара", "товаров"]);

  return (
    <Page title={category.name} backTo="/shop">
      <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
        <aside aria-label={t("Фильтры")} className="hidden lg:block">
          {panel}
        </aside>
        <div>
          <ChipGroup
            label={t("Подкатегории")}
            options={category.subcategories.map((sub) => ({ value: sub.id, label: sub.name }))}
            value={filters.sub ? [filters.sub] : []}
            onChange={([sub]) => set({ sub: sub ?? null })}
          />
          <div className="my-4 flex items-center gap-2">
            <Button
              variant="secondary"
              className="px-3 lg:hidden"
              onClick={() => setIsSheetOpen(true)}
            >
              <SlidersHorizontal aria-hidden="true" />
              {t("Фильтры")}
            </Button>
            <p role="status" className="hidden flex-1 text-muted lg:block">
              {products.data ? countText : ""}
            </p>
            <label className="min-w-0 flex-1 lg:flex-none">
              <span className="sr-only">{t("Сортировка")}</span>
              <select
                value={filters.sort}
                onChange={(event) => set({ sort: event.target.value })}
                className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-base"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {t(option.label)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <QueryView
            query={products}
            skeleton={<CardGridSkeleton ratio="aspect-square" />}
            isEmpty={(list) => list.length === 0}
            empty={
              <EmptyState
                title={t("Ничего не подошло")}
                text={t("Попробуйте убрать часть фильтров.")}
                action={
                  <Button variant="secondary" onClick={() => set(RESET)}>
                    {t("Сбросить фильтры")}
                  </Button>
                }
              />
            }
          >
            {(list) => (
              <CardGrid>
                {list.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </CardGrid>
            )}
          </QueryView>
        </div>
      </div>
      <Sheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        title={t("Фильтры")}
        footer={
          <>
            <Button variant="secondary" onClick={() => set(RESET)}>
              {t("Сбросить")}
            </Button>
            <Button className="flex-1" onClick={() => setIsSheetOpen(false)}>
              {t("Показать {0}", countText)}
            </Button>
          </>
        }
      >
        {panel}
      </Sheet>
    </Page>
  );
}
