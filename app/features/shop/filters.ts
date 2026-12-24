import type { Product } from "~/data/types";

export const sortOptions = [
  { value: "popular", label: "Сначала популярные" },
  { value: "cheap", label: "Сначала дешевле" },
  { value: "expensive", label: "Сначала дороже" },
  { value: "rating", label: "По рейтингу" },
] as const;

type Sort = (typeof sortOptions)[number]["value"];

export interface ProductFilters {
  sub: string | null;
  /** In minor units; null means no limit. */
  maxPrice: number | null;
  minRating: number | null;
  stores: string[];
  inStock: boolean;
  sort: Sort;
}

function positiveNumber(value: string | null): number | null {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

/** URL is user input: unknown values fall back to defaults. */
export function parseFilters(params: URLSearchParams): ProductFilters {
  const sort = sortOptions.find((option) => option.value === params.get("sort"));

  return {
    sub: params.get("sub"),
    maxPrice: positiveNumber(params.get("max")),
    minRating: positiveNumber(params.get("rating")),
    stores: params.get("stores")?.split(",").filter(Boolean) ?? [],
    inStock: params.get("stock") === "1",
    sort: sort?.value ?? "popular",
  };
}

const comparators: Record<Sort, (a: Product, b: Product) => number> = {
  popular: (a, b) => b.reviews - a.reviews,
  cheap: (a, b) => a.price - b.price,
  expensive: (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
};

export function applyFilters(products: Product[], filters: ProductFilters): Product[] {
  return products
    .filter(
      (product) =>
        (!filters.sub || product.subcategoryId === filters.sub) &&
        (filters.maxPrice === null || product.price <= filters.maxPrice) &&
        (filters.minRating === null || product.rating >= filters.minRating) &&
        (filters.stores.length === 0 || filters.stores.includes(product.storeId)) &&
        (!filters.inStock || product.inStock),
    )
    .sort(comparators[filters.sort]);
}
