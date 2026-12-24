const LOCALE = "ru-RU";

/** The only place that defines the currency. Amounts are integers in minor units (kopecks). */
const CURRENCY = "RUB";
const MINOR_UNITS = 100;

const priceFormat = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});
const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});
const dayFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: "short",
  day: "numeric",
  month: "short",
});
const pluralRules = new Intl.PluralRules(LOCALE);

export function formatPrice(amount: number): string {
  return priceFormat.format(amount / MINOR_UNITS);
}

export function formatDateTime(iso: string): string {
  return dateFormat.format(new Date(iso));
}

export function formatDay(iso: string): string {
  return dayFormat.format(new Date(iso));
}

/** plural(5, ["товар", "товара", "товаров"]) → "5 товаров" */
export function plural(count: number, [one, few, many]: [string, string, string]): string {
  const rule = pluralRules.select(count);
  const word = rule === "one" ? one : rule === "few" ? few : many;
  return `${count} ${word}`;
}
