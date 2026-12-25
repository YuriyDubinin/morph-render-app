import type { Money, Room, Stay } from "~/data/types";

/** Dates are plain "YYYY-MM-DD" strings: a night has no time zone. */
export interface Trip {
  checkIn: string;
  checkOut: string;
  guests: number;
}

export const MAX_GUESTS = 8;
export const MAX_NIGHTS = 30;
const DAY_MS = 86_400_000;

function toUtc(date: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) {
    return Number.NaN;
  }
  const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // Rejects dates that do not exist, such as February 30.
  return new Date(time).toISOString().startsWith(date) ? time : Number.NaN;
}

/** Counted in UTC, so days with a clock change are not 23 or 25 hours long. */
export function addDays(date: string, days: number): string {
  return new Date(toUtc(date) + days * DAY_MS).toISOString().slice(0, 10);
}

export function countNights({ checkIn, checkOut }: Pick<Trip, "checkIn" | "checkOut">): number {
  return Math.round((toUtc(checkOut) - toUtc(checkIn)) / DAY_MS);
}

/** Calendar date on the user's device. */
export function localDate(now: Date): string {
  const part = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${part(now.getMonth() + 1)}-${part(now.getDate())}`;
}

/** URL is user input: anything impossible is replaced with the nearest sensible trip. */
export function parseTrip(params: URLSearchParams, today: string): Trip {
  const wantedIn = params.get("in") ?? "";
  // Plain strings in this format compare like dates.
  const checkIn = toUtc(wantedIn) >= toUtc(today) ? wantedIn : addDays(today, 1);
  const wantedOut = params.get("out") ?? "";
  const nights = countNights({ checkIn, checkOut: wantedOut });
  const checkOut =
    nights >= 1 ? addDays(checkIn, Math.min(nights, MAX_NIGHTS)) : addDays(checkIn, 1);
  const guests = Math.trunc(Number(params.get("guests") ?? 2));

  return { checkIn, checkOut, guests: guests >= 1 && guests <= MAX_GUESTS ? guests : 2 };
}

/** Keeps the dates when moving between the list and a hotel. */
export function tripQuery({ checkIn, checkOut, guests }: Trip): string {
  return `?in=${checkIn}&out=${checkOut}&guests=${guests}`;
}

export function roomTotal(room: Room, trip: Trip): Money {
  return room.price * countNights(trip);
}

export function fits(room: Room, trip: Trip): boolean {
  return room.guests >= trip.guests;
}

/** Last day of free cancellation, or null when it has already passed. */
export function freeCancelUntil(stay: Stay, trip: Trip, today: string): string | null {
  const last = addDays(trip.checkIn, -stay.freeCancelDays);
  return last >= today ? last : null;
}

export interface StayFilters {
  placeId: string | null;
  maxPrice: Money | null;
  minRating: number | null;
  amenities: string[];
}

export const staySorts = [
  { value: "popular", label: "Сначала популярные" },
  { value: "rating", label: "По рейтингу" },
  { value: "cheap", label: "Сначала дешевле" },
  { value: "expensive", label: "Сначала дороже" },
] as const;

/** The price is the one on the card: of the cheapest room for these guests. */
export function sortStays(stays: Stay[], sort: string, trip: Trip): Stay[] {
  const price = (stay: Stay) => cheapestRoom(stay, trip)?.price ?? 0;
  switch (sort) {
    case "rating":
      return [...stays].sort((a, b) => b.rating - a.rating);
    case "cheap":
      return [...stays].sort((a, b) => price(a) - price(b));
    case "expensive":
      return [...stays].sort((a, b) => price(b) - price(a));
    default:
      return [...stays].sort((a, b) => b.reviews - a.reviews);
  }
}

export function parseStayFilters(params: URLSearchParams): StayFilters {
  const positive = (value: string | null) => (Number(value) > 0 ? Number(value) : null);
  return {
    placeId: params.get("place"),
    maxPrice: positive(params.get("max")),
    minRating: positive(params.get("rating")),
    amenities: params.get("with")?.split(",").filter(Boolean) ?? [],
  };
}

/** Cheapest room for these guests; undefined when nobody fits. */
export function cheapestRoom(stay: Stay, trip: Trip): Room | undefined {
  return stay.rooms.filter((room) => fits(room, trip)).sort((a, b) => a.price - b.price)[0];
}

export function filterStays(stays: Stay[], filters: StayFilters, trip: Trip): Stay[] {
  return stays.filter((stay) => {
    const room = cheapestRoom(stay, trip);
    return (
      room !== undefined &&
      (!filters.placeId || stay.placeId === filters.placeId) &&
      (filters.maxPrice === null || room.price <= filters.maxPrice) &&
      (filters.minRating === null || stay.rating >= filters.minRating) &&
      filters.amenities.every((id) => stay.amenities.includes(id))
    );
  });
}
