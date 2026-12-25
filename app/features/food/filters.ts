import type { Venue } from "~/data/types";

const TOP_RATING = 4.7;
const FAST_MINUTES = 30;

export const quickFilters = [
  { value: "top", label: "Рейтинг 4.7+" },
  { value: "fast", label: "До 30 минут" },
  { value: "free", label: "Бесплатная доставка" },
  { value: "night", label: "После полуночи" },
] as const;

export const venueSorts = [
  { value: "popular", label: "Сначала популярные" },
  { value: "rating", label: "По рейтингу" },
  { value: "fast", label: "Сначала быстрее" },
  { value: "delivery", label: "Дешевле доставка" },
] as const;

const comparators: Record<string, (a: Venue, b: Venue) => number> = {
  popular: (a, b) => b.reviews - a.reviews,
  rating: (a, b) => b.rating - a.rating,
  fast: (a, b) => a.minutes[1] - b.minutes[1],
  delivery: (a, b) => a.deliveryFee - b.deliveryFee,
};

/** "18:00–06:00" ends on the next day, while "11:00–00:00" ends right at midnight. */
function isOpenAtNight(hours: string): boolean {
  const [, from = "", until = ""] = /(\d\d:\d\d)–(\d\d:\d\d)/.exec(hours) ?? [];
  return until > "00:00" && until <= from;
}

/** Every selected condition must hold. Without `sort` the order stays as it is. */
export function filterVenues(
  venues: Venue[],
  cuisineId: string | null,
  quick: string[],
  sort?: string | null,
): Venue[] {
  const found = venues.filter(
    (venue) =>
      (!cuisineId || venue.cuisineId === cuisineId) &&
      (!quick.includes("top") || venue.rating >= TOP_RATING) &&
      (!quick.includes("fast") || venue.minutes[1] <= FAST_MINUTES) &&
      (!quick.includes("free") || venue.deliveryFee === 0) &&
      (!quick.includes("night") || isOpenAtNight(venue.hours)),
  );
  const compare = comparators[sort ?? ""];
  return compare ? found.sort(compare) : found;
}
