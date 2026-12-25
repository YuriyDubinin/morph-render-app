import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getSearchIndex } from "~/features/search/use-search-index";
import { warmUpModel } from "~/lib/yuka-agent";
import { useSceneCommands } from "~/scene/use-scene-commands";

export const MAX_LENGTH = 200;

/** The model stays in memory longer than this, so there is no need to wake it up more often. */
const WARM_MS = 10 * 60_000;
let warmedAt = Number.NEGATIVE_INFINITY;

/** What the line and the chat have in common: the text, sending and getting ready for it. */
export function useYukaInput() {
  const queryClient = useQueryClient();
  const { send } = useSceneCommands();
  const [text, setText] = useState("");
  const [isReady, setIsReady] = useState(false);

  /** Loads everything while the user is still typing, so the screen appears at once. */
  function prepare() {
    setIsReady(true);
    void import("~/motion/layout-features");
    void import("~/scene/compose").then(() => getSearchIndex(queryClient));
    if (performance.now() - warmedAt > WARM_MS) {
      warmedAt = performance.now();
      warmUpModel();
    }
  }

  /** False when there is nothing to send. */
  function submit(phrase = text): boolean {
    if (!phrase.trim()) {
      return false;
    }
    setText("");
    void send(phrase);
    return true;
  }

  return { text, setText, isReady, prepare, submit };
}
