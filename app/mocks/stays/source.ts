import type { Stay } from "~/data/types";

/** The price is per night, in roubles; the rest of the app counts in kopecks. */
export type RoomRow = [
  name: string,
  guests: number,
  beds: string,
  area: number,
  pricePerNight: number,
  features: string[],
];

export interface StaySource extends Omit<Stay, "photos" | "rooms" | "placeId"> {
  rooms: RoomRow[];
}

export const COMMON_RULES = ["При заселении нужен паспорт", "Тишина с 23:00 до 08:00"];
