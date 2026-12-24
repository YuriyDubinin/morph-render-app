import type { Dictionary } from "~/i18n/languages";
import { formatDate, formatDay, formatPrice } from "~/lib/format";
import { useLocale } from "~/stores/locale";

const CYRILLIC = /[а-яё]/i;
const PRICE = /\{price:(\d+)\}|(\d[\d\s]*)\s₽/g;
/** Ids and other machine words must survive `toSource` untouched. */
const MACHINE_WORD = /^[a-z\d:|/._-]*$/;
/** Separators between independent parts of a composed text. */
const PARTS = /(, | · | → |: )/;
const NUMBER = /\d+(?:[.,]\d+)?/g;
const TOKEN = /\{(day|date|price):([^}]+)\}/g;

/*
 * Orders keep their text for later, so dates and prices inside it are stored as tokens
 * and take the current language and currency every time they are shown.
 */
export const dayToken = (iso: string) => `{day:${iso}}`;
export const dateToken = (date: string) => `{date:${date}}`;
export const priceToken = (amount: number) => `{price:${amount}}`;

function renderTokens(text: string): string {
  return text.includes("{")
    ? text.replace(TOKEN, (_, kind: string, value: string) => {
        if (kind === "price") {
          return formatPrice(Number(value));
        }
        return kind === "day" ? formatDay(value) : formatDate(value);
      })
    : text;
}

interface Lookup {
  /** Every Russian plural form → all forms of the word. */
  plurals: Map<string, string>;
  /** Translation → Russian. The first entry wins when translations are equal. */
  sources: Map<string, string>;
}

const lookups = new WeakMap<Dictionary, Lookup>();

function lookupOf(dictionary: Dictionary): Lookup {
  let lookup = lookups.get(dictionary);
  if (!lookup) {
    lookup = { plurals: new Map(), sources: new Map() };
    for (const [source, translation] of Object.entries(dictionary)) {
      if (source.includes("|")) {
        for (const form of source.split("|")) {
          lookup.plurals.set(form, source);
        }
      } else if (!lookup.sources.has(translation)) {
        lookup.sources.set(translation, source);
      }
    }
    lookups.set(dictionary, lookup);
  }
  return lookup;
}

/** One form for languages without plurals, two for English, three for Russian. */
export function pluralForm(forms: string[], count: number, locale: string): string {
  const rule = new Intl.PluralRules(locale).select(count);
  const index = rule === "one" ? 0 : rule === "few" ? 1 : forms.length - 1;
  return forms[index] ?? forms[0] ?? "";
}

function translateWhole(text: string, dictionary: Dictionary): string | undefined {
  if (Object.hasOwn(dictionary, text)) {
    return dictionary[text];
  }
  // "320 г" and "450 г" share one entry, "{n} г".
  const numbers = text.match(NUMBER);
  const pattern = numbers && text.replace(NUMBER, "{n}");
  if (pattern && Object.hasOwn(dictionary, pattern)) {
    return dictionary[pattern]?.replace(/\{n\}/g, () => numbers.shift()?.replace(",", ".") ?? "");
  }
  // "2 ночи": the count picks the form in the other language.
  const [, count, word] = /^(\d+) (.+)$/.exec(text) ?? [];
  const forms = word && lookupOf(dictionary).plurals.get(word);
  return forms
    ? `${count} ${pluralForm(dictionary[forms]?.split("|") ?? [], Number(count), "en-US")}`
    : undefined;
}

function translateText(text: string): string {
  const { dictionary, currency } = useLocale.getState();
  if (!dictionary && currency === "RUB") {
    return text;
  }

  // Prices are cut out, so one translation serves every amount.
  const prices: number[] = [];
  const template = text.replace(PRICE, (_, kopecks: string | undefined, rubles = "") => {
    prices.push(kopecks ? Number(kopecks) : Number(rubles.replace(/\s/g, "")) * 100);
    return "{price}";
  });
  let result = template;
  if (dictionary && CYRILLIC.test(template)) {
    result =
      translateWhole(template, dictionary) ??
      template
        .split(PARTS)
        .map((part) => translateWhole(part, dictionary) ?? part)
        .join("");
  }
  return result.replace(/\{price\}/g, () => formatPrice(prices.shift() ?? 0));
}

/**
 * Translates a Russian text to the current language: t("В корзине: {0}", 3).
 * A text without a translation stays in Russian.
 */
export function t(text: string, ...values: (string | number)[]): string {
  const translated = renderTokens(translateText(text));
  return values.length > 0
    ? translated.replace(/\{(\d)\}/g, (_, index: string) => String(values[Number(index)] ?? ""))
    : translated;
}

function mapText(value: unknown, change: (text: string) => string): unknown {
  if (typeof value === "string") {
    return change(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => mapText(item, change));
  }
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, mapText(item, change)]),
    );
  }
  return value;
}

const localized = new Map<string, WeakMap<object, unknown>>();

/** Translates every text inside the data. The result is cached, so its identity is stable. */
export function localize<T>(data: T): T {
  if (typeof data !== "object" || data === null) {
    return data;
  }

  const { language, currency } = useLocale.getState();
  const key = `${language}-${currency}`;
  let cache = localized.get(key);
  if (!cache) {
    cache = new WeakMap();
    localized.set(key, cache);
  }
  if (!cache.has(data)) {
    cache.set(
      data,
      mapText(data, (text) => t(text)),
    );
  }
  return cache.get(data) as T;
}

/**
 * The reverse of `localize`, for data that is stored: the cart and orders keep
 * Russian text and follow the language later.
 */
export function toSource<T>(data: T): T {
  const { dictionary } = useLocale.getState();
  if (!dictionary) {
    return data;
  }

  const { sources } = lookupOf(dictionary);
  const restore = (text: string) => {
    const numbers = text.match(NUMBER);
    const pattern = numbers && sources.get(text.replace(NUMBER, "{n}"));
    return (
      sources.get(text) ??
      (pattern || undefined)?.replace(/\{n\}/g, () => numbers?.shift()?.replace(".", ",") ?? "")
    );
  };
  return mapText(data, (text) =>
    MACHINE_WORD.test(text)
      ? text
      : (restore(text) ??
        text
          .split(PARTS)
          .map((part) => restore(part) ?? part)
          .join("")),
  ) as T;
}

/** Re-renders the component when the language or the currency changes. Needed next to `t`. */
export function useI18n(): string {
  return useLocale((state) => `${state.language}-${state.currency}`);
}
