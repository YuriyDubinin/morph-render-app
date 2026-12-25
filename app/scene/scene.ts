import type { Block } from "~/blocks/types";
import { isBlock } from "~/blocks/validate";
import type { Intent, IntentConditions } from "~/lib/yuka-agent";

/** Change it together with the format: older saved screens are then dropped. */
export const SCENE_VERSION = 2;

/** Honest remarks: what had to be given up to show anything. */
export type SceneNote =
  | { type: "relaxed"; condition: keyof IntentConditions; value: number }
  | { type: "not-found"; words: string };

/** A screen assembled for one phrase. Plain JSON, texts are in Russian and translated on screen. */
export interface Scene {
  version: typeof SCENE_VERSION;
  id: string;
  /** The phrase as the user wrote it. */
  text: string;
  intent: Intent;
  /** The understood words, one title per wish. Empty when nothing was understood. */
  headline: string[];
  notes: SceneNote[];
  blocks: Block[];
  /** Filters and dates of the blocks by block id, like in a query string. */
  view: Record<string, string>;
  /** The same as the phrase asked for, before the user touched anything. */
  planned: Record<string, string>;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Whether the user would see no difference. The words may differ: "пиц" and "пиццу". */
export function isSameScreen(a: Scene, b: Scene): boolean {
  const [first, second] = [a, b].map(({ headline, notes, blocks, planned, intent }) =>
    JSON.stringify([
      headline,
      notes,
      blocks,
      planned,
      intent.parts.map(({ words: _, ...conditions }) => conditions),
    ]),
  );
  return first === second;
}

/** The user's own choice stays while the phrase asks for the same as before. */
export function keepChoice(previous: Scene, next: Scene): Scene {
  const view = Object.fromEntries(
    next.blocks.flatMap(({ id }) => {
      const chosen = previous.view[id];
      const isKept = chosen !== undefined && previous.planned[id] === next.planned[id];
      const value = isKept ? chosen : next.planned[id];
      return value === undefined ? [] : [[id, value]];
    }),
  );
  return { ...next, view };
}

/** Saved screens come from the browser storage, so they are checked before use. */
export function isScene(value: unknown): value is Scene {
  return (
    isObject(value) &&
    value.version === SCENE_VERSION &&
    typeof value.id === "string" &&
    typeof value.text === "string" &&
    isObject(value.intent) &&
    Array.isArray(value.intent.parts) &&
    Array.isArray(value.headline) &&
    value.headline.every((title) => typeof title === "string") &&
    Array.isArray(value.notes) &&
    Array.isArray(value.blocks) &&
    value.blocks.every(isBlock) &&
    isObject(value.view) &&
    isObject(value.planned)
  );
}
