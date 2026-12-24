/**
 * All amounts in the app are kopecks. `rubles` is the price of one unit of the currency.
 * Rates of the Bank of Russia for 24 December 2026, fixed by hand.
 */
export const currencies = {
  RUB: { name: "Рубль", symbol: "₽", rubles: 1, digits: 0 },
  USD: { name: "Доллар", symbol: "$", rubles: 82.3316, digits: 2 },
  THB: { name: "Бат", symbol: "฿", rubles: 2.41413, digits: 0 },
} as const;

export type Currency = keyof typeof currencies;

export const CURRENCY_IDS = Object.keys(currencies) as Currency[];

export const RATES_DATE = "2026-12-24";
