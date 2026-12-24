import type { GlazingFinish, GlazingType, Money } from "~/data/types";

/** Balcony sides that get glazed; the front is as wide as the balcony. */
export const shapeOptions = [
  { value: "straight", label: "Прямой", sides: 0 },
  { value: "corner", label: "Угловой", sides: 1 },
  { value: "three-sided", label: "С двумя боками", sides: 2 },
] as const;

export type BalconyShape = (typeof shapeOptions)[number]["value"];

export type GlazingKind = keyof GlazingType["prices"];

/** Centimeters. */
export const SIZE_LIMITS = {
  width: { min: 80, max: 900 },
  height: { min: 100, max: 300 },
  depth: { min: 50, max: 250 },
} as const;

export interface GlazingChoice {
  shape: BalconyShape;
  /** Centimeters. */
  width: number;
  height: number;
  /** Width of one side, ignored for a straight balcony. */
  depth: number;
  type: GlazingType;
  kind: GlazingKind;
  finish: GlazingFinish;
}

export interface GlazingEstimate {
  /** Square meters, one decimal. */
  area: number;
  total: Money;
}

const ROUND_TO = 100_00;

export function parseSize(text: string, name: keyof typeof SIZE_LIMITS): number | null {
  const value = Number(text.trim().replace(",", "."));
  const { min, max } = SIZE_LIMITS[name];
  return text.trim() !== "" && value >= min && value <= max ? value : null;
}

/** Null when the chosen type is not made in the chosen kind. */
export function estimateGlazing(choice: GlazingChoice): GlazingEstimate | null {
  const price = choice.type.prices[choice.kind];
  if (price === undefined) {
    return null;
  }

  const sides = shapeOptions.find((option) => option.value === choice.shape)?.sides ?? 0;
  const area = ((choice.width + choice.depth * sides) * choice.height) / 10_000;
  const total = Math.round((area * (price + choice.finish.price)) / ROUND_TO) * ROUND_TO;
  return { area: Math.round(area * 10) / 10, total };
}
