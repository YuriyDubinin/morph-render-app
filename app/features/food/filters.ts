import type { Venue } from "~/data/types";

const TOP_RATING = 4.7;
const FAST_MINUTES = 30;

export const quickFilters = [
  { value: "top", label: "Рейтинг 4.7+" },
  { value: "fast", label: "До 30 минут" },
  { value: "free", label: "Бесплатная доставка" },
] as const;

/** Every selected condition must hold. */
export function filterVenues(venues: Venue[], cuisineId: string | null, quick: string[]): Venue[] {
  return venues.filter(
    (venue) =>
      (!cuisineId || venue.cuisineId === cuisineId) &&
      (!quick.includes("top") || venue.rating >= TOP_RATING) &&
      (!quick.includes("fast") || venue.minutes[1] <= FAST_MINUTES) &&
      (!quick.includes("free") || venue.deliveryFee === 0),
  );
}
