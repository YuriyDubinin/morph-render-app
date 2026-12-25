import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { ChipGroup } from "~/components/chip-group";
import { Sheet } from "~/components/sheet";
import { ShowMore } from "~/components/show-more";
import { SortSelect } from "~/components/sort-select";
import { EmptyState, QueryView } from "~/components/states";
import { useCategory, useProducts, useStores } from "~/data/queries";
import type { Category } from "~/data/types";
import { FilterPanel } from "~/features/shop/filter-panel";
import {
  applyFilters,
  type ProductFilters,
  parseFilters,
  sortOptions,
} from "~/features/shop/filters";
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
  const all = useProducts((list) => list.filter((product) => product.categoryId === category.id));
  const products = applyFilters(all.data ?? [], filters);
  const stores = useStores();
  /** Choices that leave something to look at. */
  const isUseful = (changes: Partial<ProductFilters>) =>
    applyFilters(all.data ?? [], { ...filters, ...changes }).length > 0;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const panel = (
    <FilterPanel
      filters={filters}
      // Only the stores that sell something in this category.
      stores={stores.data?.filter(({ id }) => all.data?.some((it) => it.storeId === id)) ?? []}
      isUseful={isUseful}
      onChange={set}
    />
  );
  const countText = plural(products.length, ["товар", "товара", "товаров"]);

  return (
    <Page title={category.name} backTo="/shop">
      <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
        <aside aria-label={t("Фильтры")} className="hidden lg:block">
          {panel}
        </aside>
        <div>
          <ChipGroup
            label={t("Подкатегории")}
            options={category.subcategories.map((sub) => ({
              value: sub.id,
              label: sub.name,
              disabled: !isUseful({ sub: sub.id }),
            }))}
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
              {all.data ? countText : ""}
            </p>
            <SortSelect
              options={sortOptions}
              value={filters.sort}
              onChange={(sort) => set({ sort })}
            />
          </div>
          <QueryView
            query={all}
            skeleton={<CardGridSkeleton ratio="aspect-square" />}
            isEmpty={() => products.length === 0}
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
            {() => (
              <ShowMore list={products}>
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
