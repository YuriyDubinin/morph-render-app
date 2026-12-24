import { expect, test } from "vitest";

import { resolveLayout } from "~/blocks/layouts";
import type { ScreenId } from "~/blocks/types";
import { venues } from "~/mocks/food";
import manifest from "~/mocks/images.json";
import { providers } from "~/mocks/services";
import { products } from "~/mocks/shop";
import { stays } from "~/mocks/stays";

const SCREENS: ScreenId[] = ["home", "food", "shop", "services", "stays"];
const json = SCREENS.map((screen) => JSON.stringify(resolveLayout(screen))).join();

test("every photo in the layouts is prepared in all the promised sizes", () => {
  const prepared: Record<string, { widths: number[] }> = manifest;
  const photos = [...json.matchAll(/"\/images\/([\w-]+)"[^}]*?"widths":(\[[^\]]*\])/g)];

  expect(photos.length).toBeGreaterThan(0);
  for (const [, id = "", widths = ""] of photos) {
    expect(prepared[id]?.widths, id).toEqual(JSON.parse(widths));
  }
});

test("block ids are unique within a screen", () => {
  for (const screen of SCREENS) {
    const ids = resolveLayout(screen).blocks.map((block) => block.id);
    expect(new Set(ids).size).toBe(ids.length);
  }
});

test("the audio promo leads to products that are really discounted", () => {
  const audio = products.filter((product) => product.subcategoryId === "audio");
  expect(audio.every((product) => product.oldPrice !== undefined)).toBe(true);
});

test("banners lead to providers, venues and hotels that exist", () => {
  const ids = {
    services: providers.map((item) => item.id),
    food: venues.map((item) => item.id),
    stays: stays.map((item) => item.id),
  };
  const links = [...json.matchAll(/"\/(services|food|stays)\/([\w-]+)"/g)];

  expect(links.length).toBeGreaterThan(0);
  for (const [link, section, id] of links) {
    expect(ids[section as keyof typeof ids], link).toContain(id);
  }
});
