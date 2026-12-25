/** [section, photo without the "dish-" prefix, name, description, price, weight, kcal, allergens] */
export type DishRow = [
  section: string,
  photoName: string,
  name: string,
  description: string,
  price: number,
  weight: string,
  kcal: number,
  allergens: string[],
];

export type RationRow = [
  id: string,
  name: string,
  description: string,
  pricePerDay: number,
  kcal: number,
  weight: string,
  allergens: string[],
];

/** Prices are in roubles here, the rest of the app counts in kopecks. */
export interface VenueSource {
  id: string;
  name: string;
  rating: number;
  reviews: number;
  minutes: [from: number, to: number];
  deliveryFee: number;
  minOrder: number;
  hours: string;
  about: string;
  menu?: DishRow[];
  /** Ready-made meals for the whole day instead of a menu. */
  rations?: RationRow[];
  /** Toppings of this venue instead of the usual ones of its cuisine. */
  extras?: [id: string, name: string, price: number][];
  /** Diameters with surcharges instead of the two portions. */
  pizzaSizes?: [name: string, price: number][];
}
