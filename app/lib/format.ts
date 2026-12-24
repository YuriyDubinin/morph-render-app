import { currencies } from "~/i18n/currencies";
import { languages } from "~/i18n/languages";
import { pluralForm, t } from "~/i18n/translate";
import { useLocale } from "~/stores/locale";

/** Amounts are integers in minor units (kopecks), whatever currency is shown. */
const MINOR_UNITS = 100;

/*
 * Everything here follows the chosen language and currency.
 * Components that call these functions subscribe with `useI18n()`.
 */
const locale = () => languages[useLocale.getState().language].locale;

const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();

/** Formatters are slow to create, so each one is made once. */
function cached<T extends Intl.NumberFormat | Intl.DateTimeFormat>(key: string, make: () => T): T {
  const id = `${locale()} ${key}`;
  const found = cache.get(id) ?? make();
  cache.set(id, found);
  return found as T;
}

export function formatPrice(amount: number): string {
  const { currency } = useLocale.getState();
  const { rubles, digits } = currencies[currency];
  const value = amount / MINOR_UNITS / rubles;
  // "$12" instead of "$12.00".
  const fraction = Number.isInteger(Number(value.toFixed(digits))) ? 0 : digits;
  return cached(
    `${currency} ${fraction}`,
    () =>
      new Intl.NumberFormat(locale(), {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
        minimumFractionDigits: fraction,
        maximumFractionDigits: fraction,
      }),
  ).format(value);
}

export function formatNumber(value: number, minimumFractionDigits = 0): string {
  return cached(
    `number ${minimumFractionDigits}`,
    () => new Intl.NumberFormat(locale(), { minimumFractionDigits }),
  ).format(value);
}

export function formatDateTime(iso: string): string {
  return cached(
    "date-time",
    () =>
      new Intl.DateTimeFormat(locale(), {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
  ).format(new Date(iso));
}

export function formatDay(iso: string): string {
  return cached(
    "day",
    () => new Intl.DateTimeFormat(locale(), { weekday: "short", day: "numeric", month: "short" }),
  ).format(new Date(iso));
}

/** formatDate("2030-05-09") → "9 мая". Plain dates have no time zone, hence UTC. */
export function formatDate(date: string): string {
  return cached(
    "date",
    () => new Intl.DateTimeFormat(locale(), { day: "numeric", month: "long", timeZone: "UTC" }),
  ).format(new Date(date));
}

/** formatMinutes(90) → "1 ч 30 мин" */
export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && t("{0} ч", hours), (rest > 0 || hours === 0) && t("{0} мин", rest)]
    .filter(Boolean)
    .join(" ");
}

/** plural(5, ["товар", "товара", "товаров"]) → "5 товаров" */
export function plural(count: number, forms: [string, string, string]): string {
  const translated = useLocale.getState().dictionary?.[forms.join("|")]?.split("|") ?? forms;
  return `${count} ${pluralForm(translated, count, locale())}`;
}

/** The same in Russian whatever the language is: for text that is stored and translated later. */
export function pluralSource(count: number, forms: [string, string, string]): string {
  return `${count} ${pluralForm(forms, count, languages.ru.locale)}`;
}
