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
}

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
