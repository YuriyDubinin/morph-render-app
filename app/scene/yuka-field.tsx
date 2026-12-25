import { useQueryClient } from "@tanstack/react-query";
import { type ReactNode, type Ref, useState } from "react";
import { PrefetchPageLinks } from "react-router";
import { getSearchIndex } from "~/features/search/use-search-index";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { warmUpModel } from "~/lib/yuka-agent";
import { isPhone } from "~/scene/keyboard";
import { useScenes } from "~/scene/store";
import { useSceneCommands } from "~/scene/use-scene-commands";

const MAX_LENGTH = 200;

/** The model stays in memory longer than this, so there is no need to wake it up more often. */
const WARM_MS = 10 * 60_000;
let warmedAt = Number.NEGATIVE_INFINITY;

interface YukaFieldProps {
  id: string;
  ref?: Ref<HTMLInputElement>;
  className?: string;
  inputClassName?: string;
  before?: ReactNode;
  after?: ReactNode;
  onOpen?: () => void;
}

/** The text the screen follows. The same one in the line and in the chat. */
export function YukaField({
  id,
  ref,
  className,
  inputClassName,
  before,
  after,
  onOpen,
}: YukaFieldProps) {
  useI18n();
  const queryClient = useQueryClient();
  const text = useScenes((state) => state.text);
  const { write, finishPhrase } = useSceneCommands();
  const [isReady, setIsReady] = useState(false);

  /** Loads everything before the first pause, so the screen appears at once. */
  function prepare() {
    setIsReady(true);
    void import("~/motion/layout-features");
    void import("~/scene/compose").then(() => getSearchIndex(queryClient));
    if (performance.now() - warmedAt > WARM_MS) {
      warmedAt = performance.now();
      warmUpModel();
    }
  }

  return (
    <form
      aria-label={t("Юка")}
      data-yuka-field
      className={cn("flex items-center", className)}
      onSubmit={(event) => {
        event.preventDefault();
        write(text, true);
        // The keyboard covers the screen that has just been assembled.
        if (isPhone()) {
          document.getElementById(id)?.blur();
        }
      }}
    >
      {isReady ? <PrefetchPageLinks page="/live" /> : null}
      {before}
      <input
        ref={ref}
        id={id}
        aria-label={t("Что нужно?")}
        placeholder={t("Что нужно?")}
        autoComplete="off"
        enterKeyHint="done"
        maxLength={MAX_LENGTH}
        value={text}
        onFocus={() => {
          prepare();
          onOpen?.();
        }}
        onClick={onOpen}
        onBlur={() => finishPhrase()}
        // Letters of an unfinished composition count too: Android composes every word.
        onChange={(event) => write(event.target.value)}
        className={cn("min-w-0 flex-1 text-base placeholder:text-muted", inputClassName)}
      />
      {after}
    </form>
  );
}
