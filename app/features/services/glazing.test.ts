import { expect, test } from "vitest";

import type { GlazingType } from "~/data/types";
import { estimateGlazing, type GlazingChoice, parseSize } from "~/features/services/glazing";

const type: GlazingType = {
  id: "plastic",
  name: "Пластиковое",
  description: "",
  prices: { warm: 10_000_00 },
  facts: [],
};
const choice: GlazingChoice = {
  shape: "straight",
  width: 300,
  height: 150,
  depth: 80,
  type,
  kind: "warm",
  finish: { id: "none", name: "Без отделки", price: 0 },
};

test("a straight balcony ignores the depth of the sides", () => {
  expect(estimateGlazing(choice)).toEqual({ area: 4.5, total: 45_000_00 });
});

test("every glazed side and the finish add to the price", () => {
  const finish = { id: "pvc", name: "Панели", price: 1_000_00 };
  // (3 + 0.8 × 2) × 1.5 = 6.9 m²
  expect(estimateGlazing({ ...choice, shape: "three-sided", finish })).toEqual({
    area: 6.9,
    total: 75_900_00,
  });
});

test("a kind that is not produced has no estimate", () => {
  expect(estimateGlazing({ ...choice, kind: "cold" })).toBeNull();
});

test("sizes outside the limits are rejected", () => {
  expect(parseSize("300", "width")).toBe(300);
  expect(parseSize("3", "width")).toBeNull();
  expect(parseSize("", "height")).toBeNull();
});
