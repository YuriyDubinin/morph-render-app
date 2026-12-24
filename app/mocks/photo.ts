import type { Photo } from "~/data/types";
import manifest from "~/mocks/images.json";

const prepared: Readonly<Record<string, Omit<Photo, "src">>> = manifest;

/** Undefined when the photo has not been prepared: the UI shows a placeholder then. */
export function photo(id: string): Photo | undefined {
  const item = Object.hasOwn(prepared, id) ? prepared[id] : undefined;
  return item && { src: `/images/${id}`, ...item };
}

/** Photos named "id", "id-1", "id-2" and so on. */
export function photoSeries(id: string): Photo[] {
  return Object.keys(prepared)
    .filter((key) => key === id || new RegExp(`^${id}-\\d+$`).test(key))
    .flatMap((key) => photo(key) ?? []);
}
