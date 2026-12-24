import { QueryClient } from "@tanstack/react-query";
import { beforeAll, expect, test } from "vitest";

import { loadCatalog } from "~/data/queries";
import en from "~/i18n/en.json";
import th from "~/i18n/th.json";
import { localize } from "~/i18n/translate";
import { SearchIndex } from "~/lib/search/search";
import { useLocale } from "~/stores/locale";

const indexes: Record<string, SearchIndex> = {};

beforeAll(async () => {
  const initial = useLocale.getState();
  const catalog = await loadCatalog(new QueryClient());
  indexes.ru = new SearchIndex([catalog]);
  for (const [language, dictionary] of [
    ["en", en],
    ["th", th],
  ] as const) {
    useLocale.setState({ language, dictionary });
    indexes[language] = new SearchIndex([catalog, localize(catalog)]);
  }
  useLocale.setState(initial, true);
});

test.each([
  ["ru", "пицца", /^dish:.*pizza/],
  ["ru", "пиццу", /^dish:.*pizza/],
  ["ru", "хочу грибную пиццу", /pizza-mushroom/],
  ["ru", "суп", /^dish:steam-lantern|^dish:noodle-lane/],
  ["ru", "бургер", /^dish:grill-block:burger|^dish:bun-station/],
  ["ru", "наушники", /^product:p1$/],
  ["ru", "нушники", /^product:p1$/],
  ["ru", "кроссовки", /^product:p[78]$/],
  ["ru", "коврик для йоги", /^product:p17$/],
  ["ru", "маникюр", /^provider:nail-studio/],
  ["ru", "манекюр", /^provider:nail-studio/],
  ["ru", "покрасить ногти", /^provider:nail-studio/],
  ["ru", "генеральная уборка", /^provider:clean-wave/],
  ["ru", "массаж", /^provider:bay-spa/],
  ["ru", "репетитор по математике", /^provider:ilya-m/],
  ["ru", "crm", /^provider:order-crm/],
  ["ru", "горы", /^stay:pine-slope/],
  ["ru", "озеро", /^stay:/],
  ["en", "pizza", /^dish:.*pizza/],
  ["en", "mushroom pizza", /pizza-mushroom/],
  ["en", "headphones", /^product:p1$/],
  ["en", "nails", /^provider:nail-studio/],
  ["en", "tutor", /^provider:/],
  ["th", "พิซซ่า", /^dish:.*pizza/],
  ["th", "ทำเล็บ", /^provider:nail-studio/],
] as const)("%s: «%s» finds the right thing first", (language, text, expected) => {
  const [best] = indexes[language]?.search({ text }) ?? [];
  expect(`${best?.kind}:${best?.id}`).toMatch(expected);
});

test.each([
  ["ru", "у моря"],
  ["en", "hotel by the sea"],
  ["th", "โรงแรมริมทะเล"],
] as const)("%s: «%s» in the section of hotels", (language, text) => {
  // Without a section it is also about weddings on the shore: the agent chooses the section.
  const [best] = indexes[language]?.search({ text, verticals: ["stays"] }) ?? [];
  expect(best?.id).toMatch(/^(quiet-bay|white-terraces)$/);
});

test.each(["абырвалг", "хочу мне пожалуйста", "???"])("«%s» finds nothing", (text) => {
  expect(indexes.ru?.search({ text })).toEqual([]);
});

test("conditions are strict", () => {
  const hits = indexes.ru?.search({ text: "пицца", kinds: ["dish"], maxPrice: 700_00 }) ?? [];
  expect(hits.length).toBeGreaterThan(0);
  expect(hits.every((hit) => (hit.price ?? 0) <= 700_00)).toBe(true);
  expect(indexes.ru?.search({ kinds: ["stay"], guests: 12 })).toEqual([]);
});
