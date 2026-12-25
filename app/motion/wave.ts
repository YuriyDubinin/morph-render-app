import { createContext, use, useEffect, useState } from "react";
import type { Entrance } from "~/motion/tokens";

/** False when the screen has already appeared and only changes a little. */
export const WaveContext = createContext(true);

/** True for the first render of a screen: what comes later comes quietly. */
export function useIsFirst(): boolean {
  const [isFirst, setIsFirst] = useState(true);
  useEffect(() => setIsFirst(false), []);
  return isFirst;
}

export function useEntrance(): (position: number) => Entrance {
  const isWave = use(WaveContext);
  return (position) => (isWave ? position : "quiet");
}
