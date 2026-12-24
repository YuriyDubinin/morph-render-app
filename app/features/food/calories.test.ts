import { expect, test } from "vitest";

import { closestByCalories, dailyCalories, parseMeasure } from "~/features/food/calories";

test("follows the Mifflin–St Jeor formula", () => {
  // 10 × 60 + 6.25 × 165 − 5 × 30 − 161 = 1320.25, times 1.375 = 1815.3
  expect(
    dailyCalories({ sex: "female", age: 30, height: 165, weight: 60, activity: "light" }),
  ).toBe(1820);
  // 10 × 80 + 6.25 × 180 − 5 × 40 + 5 = 1730, times 1.2 = 2076
  expect(dailyCalories({ sex: "male", age: 40, height: 180, weight: 80, activity: "low" })).toBe(
    2080,
  );
});

test("accepts only sensible measurements", () => {
  expect(parseMeasure("62,5", "weight")).toBe(62.5);
  expect(parseMeasure("", "weight")).toBeNull();
  expect(parseMeasure("abc", "height")).toBeNull();
  expect(parseMeasure("17", "age")).toBeNull();
  expect(parseMeasure("500", "height")).toBeNull();
});

test("finds the closest ration", () => {
  const items = [{ kcal: 1600 }, { kcal: 1800 }, { kcal: 2200 }];
  expect(closestByCalories(items, 1950)).toBe(items[1]);
  expect(closestByCalories([], 1950)).toBeUndefined();
});
