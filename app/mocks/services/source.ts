import type { GlazingCatalog } from "~/data/types";

/** Prices are in roubles here, the rest of the app counts in kopecks. */
export type ServiceRow = [
  name: string,
  price: number,
  minutes: number,
  note?: string,
  group?: string,
];

export interface ProviderSource {
  id: string;
  name: string;
  profession: string;
  rating: number;
  reviews: number;
  about: string;
  /** Like "Пн–Сб, 09:00–19:00" or "Ежедневно, 00:00–24:00". */
  hours: string;
  address?: string;
  features: string[];
  services: ServiceRow[];
  extras?: ServiceRow[];
  glazing?: GlazingCatalog;
}
