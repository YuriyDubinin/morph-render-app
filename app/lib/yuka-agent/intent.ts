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
  screen?: AccountScreen;
}

export interface Intent {
  type: "new" | "refine";
  parts: IntentPart[];
}

export const MAX_PARTS = 3;

/** Adds the new conditions to the previous wishes: "cheaper", "now for three". */
export function refineIntent(previous: Intent, change: Intent): Intent {
  const [first] = change.parts;
  if (!first) {
    return previous;
  }
  const { service, words, ...conditions } = first;
  const isMentioned = previous.parts.some((part) => part.service === service);

  return {
    type: "new",
    parts: previous.parts.map((part) =>
      isMentioned && part.service !== service
        ? part
        : { ...part, ...conditions, words: [...new Set([...part.words, ...words])] },
    ),
  };
}
