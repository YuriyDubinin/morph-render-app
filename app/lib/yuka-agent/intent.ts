/** Sections of the app the agent can choose from. "account" is everything about the user. */
export const SERVICES = ["taxi", "food", "shop", "services", "stays", "account"] as const;
export type Service = (typeof SERVICES)[number];

export const SCREENS = [
  "catalog",
  "cart",
  "orders",
  "messages",
  "favorites",
  "profile",
  "addresses",
  "payments",
  "credits",
] as const;
export type AccountScreen = (typeof SCREENS)[number];

export type IntentSort = "cheap" | "expensive" | "rating" | "fast";

/** Everything the user limited the choice with. Money is in kopecks, dates are "YYYY-MM-DD". */
export interface IntentConditions {
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  maxMinutes?: number;
  guests?: number;
  date?: string;
  nights?: number;
  sort?: IntentSort;
  compare?: boolean;
}

/** One wish: "pizza up to 700". A phrase can have several. */
export interface IntentPart extends IntentConditions {
  /** Null when nobody could tell what the wish is about. */
  service: Service | null;
  /** What to look for, without words like "want" and "find". */
  words: string[];
  /** Where to go, for a taxi. */
  destination?: string;
  /** Id of the car that suits what was said: with a dog, with suitcases. */
  ride?: string;
  screen?: AccountScreen;
}

export interface Intent {
  parts: IntentPart[];
}

export const MAX_PARTS = 3;
