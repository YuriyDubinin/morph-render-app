import { afterEach, expect, test } from "vitest";

import { defaultLayouts } from "~/blocks/layouts";
import en from "~/i18n/en.json";
import th from "~/i18n/th.json";
import { dayToken, localize, priceToken, t, toSource } from "~/i18n/translate";
import { formatPrice, plural } from "~/lib/format";
import * as server from "~/mocks/server";
import { useLocale } from "~/stores/locale";

const CYRILLIC = /[а-яё]/i;
const initial = useLocale.getState();

afterEach(() => useLocale.setState(initial, true));

function textsOf(value: unknown): string[] {
  if (typeof value === "string") {
    return CYRILLIC.test(value) ? [value] : [];
  }
  return typeof value === "object" && value !== null ? Object.values(value).flatMap(textsOf) : [];
}

/** Russian literals of the interface: everything in quotes outside of comments and tests. */
function interfaceTexts(): string[] {
  const files = import.meta.glob(
    [
      "/app/**/*.{ts,tsx}",
      "!/app/**/*.test.*",
      "!/app/mocks/**",
      "!/app/i18n/**",
      // Words the app listens to, not the ones it says.
      "!/app/lib/search/**",
      "!/app/lib/yuka-agent/**",
    ],
    { query: "?raw", import: "default", eager: true },
  ) as Record<string, string>;
  return Object.values(files)
    .flatMap((code) => code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "").match(/"[^"\n]*"/g) ?? [])
    .map((literal) => JSON.parse(literal) as string)
    .filter((text) => CYRILLIC.test(text));
}

async function contentTexts(): Promise<string[]> {
  const lists = await Promise.all([
    server.getAddresses(),
    server.getPaymentMethods(),
    server.getCuisines(),
    server.getVenues(),
    server.getCategories(),
    server.getProducts(),
    server.getStores(),
    server.getServiceCategories(),
    server.getProviders(),
    server.getRideOptions(),
    server.getPlaces(),
    server.getStays(),
    server.getDishes(),
    server.getOrders(),
    server.getConversations(),
    ...["food", "rations", "product", "store", "cleaning", "repair", "beauty", "leisure"].map(
      server.getReviews,
    ),
    ...["business", "tutors", "stays"].map(server.getReviews),
  ]);
  return textsOf([lists, defaultLayouts]);
}

test.each([
  ["en", en],
  ["th", th],
] as const)("every text has a translation: %s", async (language, dictionary) => {
  const texts = [...new Set([...interfaceTexts(), ...(await contentTexts())])];
  const pluralForms = new Set(
    Object.keys(dictionary).flatMap((key) => (key.includes("|") ? key.split("|") : [])),
  );
  useLocale.setState({ language, dictionary });

  expect(texts.length).toBeGreaterThan(1000);
  expect(texts.filter((text) => !pluralForms.has(text) && CYRILLIC.test(t(text)))).toEqual([]);
});

test("both dictionaries have the same entries and placeholders", () => {
  const placeholders = (text: string) => text.match(/\{\w+\}/g)?.sort() ?? [];
  const thai: Record<string, string> = th;

  expect(Object.keys(th).sort()).toEqual(Object.keys(en).sort());
  for (const [source, translation] of Object.entries(en)) {
    expect([source, placeholders(translation)]).toEqual([source, placeholders(source)]);
    expect([source, placeholders(thai[source] ?? "")]).toEqual([source, placeholders(source)]);
  }
});

test("prices inside texts follow the currency", () => {
  expect(t("До 1 000 ₽")).toBe("До 1 000 ₽");
  useLocale.setState({ language: "en", dictionary: en, currency: "USD" });
  expect(formatPrice(8233_16)).toBe("$100");
  expect(t("До 1 000 ₽")).toBe(`Up to ${formatPrice(1000_00)}`);
  expect(t(`около ${priceToken(8233_16)}`)).toBe("about $100");
});

test("plural forms follow the language", () => {
  const nights: [string, string, string] = ["ночь", "ночи", "ночей"];
  expect([1, 3, 5].map((count) => plural(count, nights))).toEqual(["1 ночь", "3 ночи", "5 ночей"]);
  useLocale.setState({ language: "en", dictionary: en });
  expect([1, 3].map((count) => plural(count, nights))).toEqual(["1 night", "3 nights"]);
  expect(t("2 ночи, 1 гость")).toBe("2 nights, 1 guest");
});

test("stored text returns to Russian and takes any language later", () => {
  useLocale.setState({ language: "en", dictionary: en });
  const shown = localize({ title: "Поездка: Работа", details: "30 см, Бекон" });
  expect(CYRILLIC.test(JSON.stringify(shown))).toBe(false);
  expect(toSource(shown)).toEqual({ title: "Поездка: Работа", details: "30 см, Бекон" });
  // "Дом" and "Главная" are both "Home"; stored data means the address.
  expect(toSource(t("Поездка: Дом"))).toBe("Поездка: Дом");
  expect(t(`${dayToken("2026-12-25T12:00:00.000Z")}, 10:30`)).toBe("Fri, Dec 25, 10:30");
});
