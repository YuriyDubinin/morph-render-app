import type { ServiceProvider } from "~/data/types";

const TOP_RATING = 4.8;
const EVENING = "21:00";

export const providerFilters = [
  { value: "top", label: "Рейтинг 4.8+" },
  { value: "visit", label: "Приедут к вам" },
  { value: "late", label: "Работают вечером" },
  { value: "weekend", label: "Без выходных" },
] as const;

export const providerSorts = [
  { value: "popular", label: "Сначала популярные" },
  { value: "rating", label: "По рейтингу" },
  { value: "cheap", label: "Сначала дешевле" },
] as const;

/** Prices of the work itself: a free consultation says nothing about them. */
export function startingPrice({ glazing, services }: ServiceProvider): number {
  const prices = glazing
    ? glazing.types.flatMap((type) => Object.values(type.prices))
    : services.map((service) => service.price);
  return Math.min(...prices.filter((price) => price > 0));
}

const comparators: Record<string, (a: ServiceProvider, b: ServiceProvider) => number> = {
  popular: (a, b) => b.reviews - a.reviews,
  rating: (a, b) => b.rating - a.rating,
  cheap: (a, b) => startingPrice(a) - startingPrice(b),
};

const closesAt = (hours: string) => /–(\d\d:\d\d)/.exec(hours)?.[1] ?? "";

/** Every selected condition must hold. Without `sort` the order stays as it is. */
export function filterProviders(
  providers: ServiceProvider[],
  categoryId: string | null,
  quick: string[],
  sort?: string | null,
): ServiceProvider[] {
  const found = providers.filter(
    (provider) =>
      (!categoryId || provider.categoryId === categoryId) &&
      (!quick.includes("top") || provider.rating >= TOP_RATING) &&
      (!quick.includes("visit") || provider.address === undefined) &&
      (!quick.includes("late") || closesAt(provider.hours) >= EVENING) &&
      (!quick.includes("weekend") || !/^..–/.test(provider.hours)),
  );
  const compare = comparators[sort ?? ""];
  return compare ? found.sort(compare) : found;
}
