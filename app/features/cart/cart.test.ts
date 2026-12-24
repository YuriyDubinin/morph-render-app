import { expect, test } from "vitest";

import {
  addLines,
  type CartGroup,
  type CartLine,
  cartTotals,
  checkoutLines,
  dishLine,
  groupLines,
  hasVenueConflict,
  missingForMinOrder,
  productLine,
} from "~/features/cart/cart";
import { menuOf, venues } from "~/mocks/food";
import { products, stores } from "~/mocks/shop";

function first<T>(items: T[], index = 0): T {
  const item = items[index];
  if (item === undefined) {
    throw new Error("Fixture is missing");
  }
  return item;
}

function line(kind: CartGroup["kind"], groupId: string, item: string, price = 100_00): CartLine {
  return {
    key: `${kind}|${groupId}|${item}`,
    group: {
      kind,
      id: groupId,
      name: groupId,
      deliveryFee: 50_00,
      freeDeliveryFrom: kind === "shop" ? 300_00 : null,
      minOrder: kind === "food" ? 250_00 : 0,
    },
    title: item,
    details: "",
    unitPrice: price,
    quantity: 1,
    selected: true,
  };
}

test("adding the same item again increases its quantity", () => {
  const cart = addLines([line("shop", "a", "x")], [line("shop", "a", "x")]);

  expect(cart).toHaveLength(1);
  expect(cart[0]?.quantity).toBe(2);
});

test("the same product with different variants takes separate lines", () => {
  const product = first(products);
  const store = first(stores);
  const cart = addLines(
    [productLine(store, product, first(product.variants), 1)],
    [productLine(store, product, first(product.variants, 1), 1)],
  );

  expect(cart).toHaveLength(2);
});

test("the order in which extras are chosen does not split a dish into two lines", () => {
  const venue = first(venues);
  const dish = first(menuOf(venue));
  const choice = { note: "", quantity: 1 };
  const a = dishLine(venue, dish, { ...choice, extras: dish.extras });
  const b = dishLine(venue, dish, { ...choice, extras: [...dish.extras].reverse() });

  expect(a.key).toBe(b.key);
});

test("food of another venue conflicts and replaces only the food", () => {
  const cart = [line("food", "a", "soup"), line("shop", "s", "mug")];
  const incoming = [line("food", "b", "pizza")];

  expect(hasVenueConflict(cart, incoming)).toBe(true);
  expect(addLines(cart, incoming).map((item) => item.title)).toEqual(["mug", "pizza"]);
});

test("goods never conflict with food in the cart", () => {
  expect(hasVenueConflict([line("food", "a", "soup")], [line("shop", "s", "mug")])).toBe(false);
});

test("goods are grouped by store", () => {
  const groups = groupLines([
    line("shop", "a", "x"),
    line("shop", "b", "y"),
    line("shop", "a", "z"),
  ]);

  expect(groups.map((group) => group.lines.length)).toEqual([2, 1]);
});

test("totals include delivery of every store, free delivery and the promo discount", () => {
  const lines = [line("shop", "a", "x", 400_00), line("shop", "b", "y", 100_00)];

  expect(cartTotals(lines, "")).toEqual({
    items: 500_00,
    delivery: 50_00,
    discount: 0,
    total: 550_00,
  });
  expect(cartTotals(lines, "morph10")).toMatchObject({ discount: 50_00, total: 500_00 });
  expect(cartTotals(lines, "UNKNOWN").discount).toBe(0);
});

test("reports how much is missing for the minimum order", () => {
  expect(missingForMinOrder([line("food", "a", "soup", 100_00)])).toBe(150_00);
  expect(missingForMinOrder([line("food", "a", "soup", 300_00)])).toBe(0);
});

test("checkout takes the whole food order but only the selected goods", () => {
  const cart = [
    { ...line("food", "a", "soup"), selected: false },
    line("shop", "s", "mug"),
    { ...line("shop", "s", "lamp"), selected: false },
  ];

  expect(checkoutLines(cart, "food").map((item) => item.title)).toEqual(["soup"]);
  expect(checkoutLines(cart, "shop").map((item) => item.title)).toEqual(["mug"]);
});
