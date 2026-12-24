import type { ItemRef } from "~/blocks/types";
import { useDishes, useProducts, useProviders, useStays, useVenues } from "~/data/queries";
import type { MenuItem, Money, Product, ServiceProvider, Stay, Venue } from "~/data/types";

export type Item =
  | { kind: "venue"; data: Venue }
  | { kind: "dish"; data: MenuItem }
  | { kind: "product"; data: Product }
  | { kind: "provider"; data: ServiceProvider }
  | { kind: "stay"; data: Stay };

export const keyOf = ({ kind, data }: Item) => `${kind}:${data.id}`;

/** Things by their references, in the same order. Unknown ids are skipped. Null while loading. */
export function useItems(refs: ItemRef[]): Item[] | null {
  const venues = useVenues().data;
  const dishes = useDishes().data;
  const products = useProducts().data;
  const providers = useProviders().data;
  const stays = useStays().data;

  if (!(venues && dishes && products && providers && stays)) {
    return null;
  }

  const lists = {
    venue: venues,
    dish: dishes,
    product: products,
    provider: providers,
    stay: stays,
  };
  return refs.flatMap(({ kind, id }) => {
    const data = lists[kind].find((item) => item.id === id);
    // The kind chose the list, which TypeScript cannot follow.
    return data ? [{ kind, data } as Item] : [];
  });
}

/**
 * The lowest price of the thing, or only of the given services.
 * Undefined for a venue, which has only a minimum order.
 */
export function priceOf(item: Item, serviceIds?: string[]): Money | undefined {
  switch (item.kind) {
    case "venue":
      return undefined;
    case "dish":
      return item.data.dish.price;
    case "product":
      return item.data.price;
    case "provider":
      return Math.min(
        ...item.data.services
          .filter(({ id, price }) => price > 0 && (serviceIds?.includes(id) ?? true))
          .map((service) => service.price),
      );
    case "stay":
      return Math.min(...item.data.rooms.map((room) => room.price));
  }
}

/** A dish is as good as its kitchen, but the rating of a venue is not its own. */
export function ratingOf(item: Item): number | undefined {
  return item.kind === "dish" ? undefined : item.data.rating;
}

export function nameOf(item: Item): string {
  return item.kind === "dish" ? item.data.dish.name : item.data.name;
}
