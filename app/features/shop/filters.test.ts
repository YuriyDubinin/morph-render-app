import { expect, test } from "vitest";

import { applyFilters, parseFilters } from "~/features/shop/filters";
import { products } from "~/mocks/shop";

function run(query: string) {
  return applyFilters(products, parseFilters(new URLSearchParams(query)));
}

test("combines all conditions from the URL", () => {
  const result = run("max=300000&rating=4.6&stores=north-light,home-shelf&stock=1");

  expect(result.length).toBeGreaterThan(0);
  for (const product of result) {
    expect(product.price).toBeLessThanOrEqual(3000_00);
    expect(product.rating).toBeGreaterThanOrEqual(4.6);
    expect(["north-light", "home-shelf"]).toContain(product.storeId);
    expect(product.inStock).toBe(true);
  }
});

test("sorts by price", () => {
  const prices = run("sort=cheap").map((product) => product.price);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test("ignores broken values in the URL", () => {
  expect(run("max=abc&rating=-1&sort=unknown&stores=")).toHaveLength(products.length);
});
