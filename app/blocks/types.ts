import type { Photo, Vertical } from "~/data/types";

/**
 * Catalog of blocks a screen can be built from. A block description must stay plain JSON:
 * later the layout adapter will deliver these descriptions from outside the app.
 */
export interface BlockCatalog {
  "search-entry": {
    variant: "with-address" | "plain";
    props: { placeholder: string };
  };
  /** The line for talking to Yuka, with the delivery address above it on phones. */
  "yuka-bar": { variant: "default"; props: Record<never, never> };
  "active-order": { variant: "default"; props: Record<never, never> };
  "service-grid": { variant: "tiles" | "row"; props: { title: string } };
  "promo-carousel": {
    variant: "default";
    props: {
      title: string;
      items: {
        id: string;
        title: string;
        text: string;
        href: string;
        tone: Vertical;
        photo?: Photo;
      }[];
    };
  };
  /** Editor's pick: a photo with a story and things from any service. */
  collection: {
    variant: "default";
    props: {
      title: string;
      text: string;
      tone: Vertical;
      photo?: Photo;
      items: { kind: "venue" | "product" | "provider" | "stay"; id: string }[];
    };
  };
  "category-chips": {
    variant: "links" | "filter";
    props: {
      title: string;
      source: "cuisines" | "product-categories" | "service-categories" | "places";
    };
  };
  "repeat-orders": { variant: "default"; props: { title: string; limit: number } };
  "venue-list": {
    variant: "carousel" | "filtered-grid";
    props: { title: string; moreHref?: string };
  };
  "product-list": {
    variant: "carousel" | "grid";
    props: { title: string; source: "deals" | "top-rated" | "full-price"; pageSize: number };
  };
  "provider-list": {
    variant: "carousel" | "filtered-grid";
    /** The carousel shows the most reviewed ones. */
    props: { title: string; moreHref?: string };
  };
  "dish-list": {
    variant: "default";
    props: { title: string; venueId: string; moreHref?: string };
  };
  "stay-list": {
    variant: "carousel" | "filtered-grid";
    props: { title: string; moreHref?: string };
  };
  "trip-form": { variant: "default"; props: { title: string } };
  "store-list": { variant: "default"; props: { title: string } };

  /* Blocks for screens assembled on request, see app/scene. */

  /** Exactly these things in exactly this order, whatever they are. */
  picks: { variant: "default"; props: { title: string; items: ItemRef[] } };
  "best-match": {
    variant: "default";
    /** `serviceIds` are the services the price is about: a manicure, not the cheapest thing. */
    props: { item: ItemRef; reasons: MatchReason[]; serviceIds?: string[] };
  };
  compare: { variant: "default"; props: { title: string; items: ItemRef[] } };
  "menu-picks": { variant: "default"; props: { venueId: string; dishIds: string[] } };
  booking: {
    variant: "default";
    /** No `serviceIds` means all of them. `date` is "YYYY-MM-DD". */
    props: { providerId: string; serviceIds?: string[]; date?: string };
  };
  /** Dates and guests come from the state of the block, like on the hotel page. */
  "stay-offer": { variant: "default"; props: { stayId: string } };
  /** Without an address the block asks for one. */
  ride: { variant: "default"; props: { addressId?: string; addressLine?: string } };
  "cart-summary": { variant: "default"; props: Record<never, never> };
  shortcuts: { variant: "default"; props: { screens: ShortcutId[] } };
}

export type ItemKind = "venue" | "dish" | "product" | "provider" | "stay";

/** `id` of a dish is "venue:dish", as in `MenuItem`. */
export interface ItemRef {
  kind: ItemKind;
  id: string;
}

export const MATCH_REASONS = ["words", "price", "rating", "time", "guests"] as const;
export type MatchReason = (typeof MATCH_REASONS)[number];

/** Screens that stay ordinary pages: a block can only lead there. */
export const SHORTCUT_IDS = [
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
export type ShortcutId = (typeof SHORTCUT_IDS)[number];

export type BlockType = keyof BlockCatalog;

export type Block<T extends BlockType = BlockType> = {
  [K in T]: {
    /** Unique within a screen. */
    id: string;
    type: K;
    variant: BlockCatalog[K]["variant"];
    props: BlockCatalog[K]["props"];
  };
}[T];

export type ScreenId = "home" | "food" | "shop" | "services" | "stays";

export interface ScreenLayout {
  screen: ScreenId;
  blocks: Block[];
}
