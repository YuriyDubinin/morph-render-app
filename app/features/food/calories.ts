export interface BodyData {
  sex: "female" | "male";
  /** Years. */
  age: number;
  /** Centimeters. */
  height: number;
  /** Kilograms. */
  weight: number;
  activity: Activity;
}

export const activityOptions = [
  { value: "low", label: "Почти нет", factor: 1.2 },
  { value: "light", label: "1–3 раза в неделю", factor: 1.375 },
  { value: "medium", label: "3–5 раз в неделю", factor: 1.55 },
  { value: "high", label: "Почти каждый день", factor: 1.725 },
] as const;

export type Activity = (typeof activityOptions)[number]["value"];

/** The formula was derived for adults, so younger ages are not accepted. */
export const LIMITS = {
  age: { min: 18, max: 90 },
  height: { min: 130, max: 220 },
  weight: { min: 35, max: 200 },
} as const;

/** Empty text or a number outside the limits gives null. */
export function parseMeasure(text: string, name: keyof typeof LIMITS): number | null {
  const value = Number(text.trim().replace(",", "."));
  const { min, max } = LIMITS[name];
  return text.trim() !== "" && value >= min && value <= max ? value : null;
}

const ROUND_TO = 10;

/** Mifflin–St Jeor estimate of the daily energy need, in kilocalories. */
export function dailyCalories({ sex, age, height, weight, activity }: BodyData): number {
  const base = 10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161);
  const factor = activityOptions.find((option) => option.value === activity)?.factor ?? 1;
  return Math.round((base * factor) / ROUND_TO) * ROUND_TO;
}

/** The item whose calories differ least from the target. */
export function closestByCalories<T extends { kcal: number }>(items: T[], target: number) {
  return items.reduce<T | undefined>(
    (best, item) =>
      best && Math.abs(best.kcal - target) <= Math.abs(item.kcal - target) ? best : item,
    undefined,
  );
}
