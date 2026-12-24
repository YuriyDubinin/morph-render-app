import type { Block } from "~/blocks/types";
import { isBlock } from "~/blocks/validate";
import type { Intent, IntentConditions } from "~/lib/yuka-agent";

/** Change it together with the format: older saved screens are then dropped. */
export const SCENE_VERSION = 1;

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
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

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
    isObject(value.view)
  );
}
