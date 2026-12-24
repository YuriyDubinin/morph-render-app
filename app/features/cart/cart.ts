import type {
  Dish,
  Money,
  Photo,
  PricedOption,
  Product,
  ProductVariant,
  Store,
  Venue,
} from "~/data/types";

export const MAX_QUANTITY = 99;

const PROMO_CODES: Readonly<Record<string, number>> = { MORPH10: 10 };

/** Seller of the lines: a venue for food, a store for goods. */
export interface CartGroup {
  kind: "food" | "shop";
  id: string;
  name: string;
  deliveryFee: Money;
  /** Delivery is free from this amount; null means never. */
  freeDeliveryFrom: Money | null;
  minOrder: Money;
}

export interface CartLine {
  /** Same item with the same options gives the same key. */
  key: string;
  group: CartGroup;
  title: string;
  details: string;
  photo?: Photo;
  unitPrice: Money;
  quantity: number;
  /** Goods can be checked out partially; food is always checked out whole. */
  selected: boolean;
}

export interface CartTotals {
  items: Money;
  delivery: Money;
  discount: Money;
  total: Money;
}

export interface DishChoice {
  size?: PricedOption;
  extras: PricedOption[];
  note: string;
  quantity: number;
}

export function dishUnitPrice(dish: Dish, choice: Pick<DishChoice, "size" | "extras">): Money {
  const extras = choice.extras.reduce((sum, extra) => sum + extra.price, 0);
  return dish.price + (choice.size?.price ?? 0) + extras;
}

export function dishLine(venue: Venue, dish: Dish, choice: DishChoice): CartLine {
  const note = choice.note.trim();
  const extras = [...choice.extras].sort((a, b) => a.id.localeCompare(b.id));
  const details = [choice.size?.name, ...extras.map((extra) => extra.name), note];

  return {
    key: [
      "food",
      venue.id,
      dish.id,
      choice.size?.id,
      ...extras.map((extra) => extra.id),
      note,
    ].join("|"),
    group: {
      kind: "food",
      id: venue.id,
      name: venue.name,
      deliveryFee: venue.deliveryFee,
      freeDeliveryFrom: null,
      minOrder: venue.minOrder,
    },
    title: dish.name,
    details: details.filter(Boolean).join(", "),
    photo: dish.photo,
    unitPrice: dishUnitPrice(dish, choice),
    quantity: choice.quantity,
    selected: true,
  };
}

export function productLine(
  store: Store,
  product: Product,
  variant: ProductVariant | undefined,
  quantity: number,
): CartLine {
  return {
    key: ["shop", store.id, product.id, variant?.id ?? ""].join("|"),
    group: {
      kind: "shop",
      id: store.id,
      name: store.name,
      deliveryFee: store.deliveryFee,
      freeDeliveryFrom: store.freeDeliveryFrom,
      minOrder: 0,
    },
    title: product.name,
    details: variant?.name ?? "",
    photo: product.photos[0],
    unitPrice: product.price,
    quantity,
    selected: true,
  };
}

/** Food can come from one venue at a time: one courier, one kitchen. */
export function hasVenueConflict(cart: CartLine[], incoming: CartLine[]): boolean {
  const venueIds = new Set(
    [...cart, ...incoming]
      .filter((line) => line.group.kind === "food")
      .map((line) => line.group.id),
  );
  return incoming.some((line) => line.group.kind === "food") && venueIds.size > 1;
}

/** Merges lines into the cart. Food of another venue is replaced; ask the user first. */
export function addLines(cart: CartLine[], incoming: CartLine[]): CartLine[] {
  let result = hasVenueConflict(cart, incoming)
    ? cart.filter((line) => line.group.kind !== "food")
    : cart;

  for (const line of incoming) {
    const existing = result.find((item) => item.key === line.key);
    result = existing
      ? setQuantity(result, line.key, existing.quantity + line.quantity)
      : [...result, line];
  }

  return result;
}

export function setQuantity(cart: CartLine[], key: string, quantity: number): CartLine[] {
  const next = Math.min(Math.max(quantity, 1), MAX_QUANTITY);
  return cart.map((line) => (line.key === key ? { ...line, quantity: next } : line));
}

export function groupLines(lines: CartLine[]): { group: CartGroup; lines: CartLine[] }[] {
  const groups = new Map<string, { group: CartGroup; lines: CartLine[] }>();

  for (const line of lines) {
    const id = `${line.group.kind}|${line.group.id}`;
    const entry = groups.get(id) ?? { group: line.group, lines: [] };
    entry.lines.push(line);
    groups.set(id, entry);
  }

  return [...groups.values()];
}

/** Lines that a checkout of the given kind will take. */
export function checkoutLines(cart: CartLine[], kind: CartGroup["kind"]): CartLine[] {
  return cart.filter((line) => line.group.kind === kind && (kind === "food" || line.selected));
}

export function countItems(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function linesPrice(lines: CartLine[]): Money {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
}

export function promoPercent(code: string): number {
  return PROMO_CODES[code.trim().toUpperCase()] ?? 0;
}

export function cartTotals(lines: CartLine[], promoCode: string): CartTotals {
  const items = linesPrice(lines);
  const delivery = groupLines(lines).reduce((sum, { group, lines: groupItems }) => {
    const isFree =
      group.freeDeliveryFrom !== null && linesPrice(groupItems) >= group.freeDeliveryFrom;
    return sum + (isFree ? 0 : group.deliveryFee);
  }, 0);
  const discount = Math.round((items * promoPercent(promoCode)) / 100);

  return { items, delivery, discount, total: items + delivery - discount };
}

/** How much is missing to reach the venue's minimum order. */
export function missingForMinOrder(lines: CartLine[]): Money {
  return groupLines(lines).reduce(
    (sum, { group, lines: groupItems }) =>
      sum + Math.max(0, group.minOrder - linesPrice(groupItems)),
    0,
  );
}
