import { ArrowUp, History, LayoutGrid, Sparkles, X } from "lucide-react";
import { type RefObject, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { matchPath, PrefetchPageLinks, useLocation } from "react-router";
import { IconButton } from "~/components/icon-button";
import { localize, t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { focusBar, isFocusedQuietly, resumeTyping, YUKA_INPUT_ID } from "~/scene/bar-focus";
import { landBar } from "~/scene/effects";
import { EXAMPLES } from "~/scene/examples";
import { isPhone, useSpaceBelow } from "~/scene/keyboard";
import { Orb } from "~/scene/orb";
import { Phrase } from "~/scene/phrase";
import { updateScenes, useScenes } from "~/scene/store";
import { isLivePath, useSceneCommands } from "~/scene/use-scene-commands";
import { MAX_LENGTH, useYukaInput } from "~/scene/use-yuka-input";

const MAX_RECENT = 5;
/** Even above a keyboard more than one row is seen, the rest is scrolled. */
const MIN_PANEL = 80;
const PANEL_GAP = 16;

/** Tells the floating orb whether the line is on the screen: only one of them is shown. */
function useBarPresence() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    useScenes.setState({ bar: "visible" });
    if (ref.current) {
      landBar(ref.current);
    }
    resumeTyping();
    return () => useScenes.setState({ bar: "none" });
  }, []);

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) {
        useScenes.setState({ bar: entry.isIntersecting ? "visible" : "hidden" });
      }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/** The phrase the screen was made for. While a new one is being understood, the new one. */
function useShownPhrase(pathname: string) {
  const sceneId = matchPath("/live/:sceneId", pathname)?.params.sceneId;
  return useScenes((state) =>
    state.phase === "thinking"
      ? state.messages.at(-1)?.text
      : state.scenes.find((scene) => scene.id === sceneId)?.text,
  );
}

/**
 * The main place to talk to Yuka: on the home page and above every assembled screen.
 * There are no answers here, only the user's own words.
 */
export function YukaBar() {
  useI18n();
  const { pathname } = useLocation();
  const isLive = isLivePath(pathname);
  const phrase = useShownPhrase(pathname);
  const isThinking = useScenes((state) => state.phase === "thinking");
  const isVisible = useScenes((state) => state.bar !== "hidden");
  const isOffered = useScenes((state) => state.isOffered && state.scenes.length > 0);
  const { openOrdinary, returnToScene } = useSceneCommands();
  const { text, setText, isReady, prepare, submit } = useYukaInput();
  const [isFocused, setIsFocused] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const barRef = useBarPresence();
  const inputRef = useRef<HTMLInputElement>(null);
  const phraseId = useId();

  const isPhraseShown = phrase !== undefined && text === "" && (isThinking || !isPanelOpen);

  function sendPhrase(value?: string) {
    if (submit(value)) {
      setIsPanelOpen(false);
      if (isPhone()) {
        inputRef.current?.blur();
      }
    }
  }

  return (
    <div className="flex w-full flex-col gap-2 lg:mx-auto lg:max-w-3xl">
      {isReady ? <PrefetchPageLinks page="/live" /> : null}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: closes the panel, has no action of its own */}
      <div
        ref={barRef}
        data-yuka-bar
        className="yuka-bar"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsPanelOpen(false);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isPanelOpen) {
            event.stopPropagation();
            focusBar();
            setIsPanelOpen(false);
          }
        }}
      >
        <form
          aria-label={t("Юка")}
          data-yuka-field
          className="flex h-14 items-center gap-1 pr-1.5 pl-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            sendPhrase();
          }}
        >
          <label
            htmlFor={YUKA_INPUT_ID}
            data-orb={isVisible || undefined}
            className="shrink-0 cursor-text rounded-full"
          >
            <Orb
              state={isThinking ? "thinking" : isFocused ? "listening" : "calm"}
              className="size-11"
            />
          </label>
          <div className="relative h-full min-w-0 flex-1">
            <input
              ref={inputRef}
              id={YUKA_INPUT_ID}
              aria-label={t("Что нужно?")}
              aria-describedby={isPhraseShown ? phraseId : undefined}
              placeholder={
                isPhraseShown ? "" : isLive ? t("Уточните или напишите новое") : t("Что нужно?")
              }
              autoComplete="off"
              enterKeyHint="send"
              maxLength={MAX_LENGTH}
              value={text}
              onFocus={(event) => {
                prepare();
                setIsFocused(true);
                setIsPanelOpen(text === "" && !isFocusedQuietly(event.currentTarget));
              }}
              onBlur={() => setIsFocused(false)}
              onClick={() => setIsPanelOpen(text === "")}
              onChange={(event) => {
                setText(event.target.value);
                setIsPanelOpen(event.target.value === "");
              }}
              className="size-full bg-transparent px-2 text-base outline-none placeholder:text-muted"
            />
            {isPhraseShown ? (
              // The words inside an input cannot be measured, and they have to fly out of it.
              <span
                id={phraseId}
                className="pointer-events-none absolute inset-0 flex items-center px-2"
              >
                <span className="sr-only">{t("Последний запрос: ")}</span>
                <Phrase text={phrase} className="truncate" />
              </span>
            ) : null}
          </div>
          {text.trim() ? (
            <IconButton
              type="submit"
              label={t("Отправить")}
              icon={<ArrowUp />}
              className="bg-accent text-on-accent motion-safe:animate-message-in"
            />
          ) : isLive ? (
            <button
              type="button"
              onClick={() => void openOrdinary()}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold text-accent"
            >
              <LayoutGrid aria-hidden="true" className="size-5" />
              <span className="sr-only sm:not-sr-only">{t("Обычный вид")}</span>
            </button>
          ) : null}
        </form>
        {isPanelOpen ? <Panel barRef={barRef} onChoose={sendPhrase} /> : null}
      </div>
      {!isLive && isOffered ? (
        <div className="flex items-center justify-center lg:justify-start">
          <button
            type="button"
            onClick={() => void returnToScene()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-accent"
          >
            <Sparkles aria-hidden="true" className="size-5" />
            {t("Вернуться к сборке")}
          </button>
          <IconButton
            label={t("Убрать предложение вернуться")}
            icon={<X />}
            onClick={() => updateScenes(() => ({ isOffered: false }))}
            className="text-muted [&_svg]:size-4"
          />
        </div>
      ) : null}
    </div>
  );
}

interface PanelProps {
  barRef: RefObject<HTMLDivElement | null>;
  onChoose: (phrase: string) => void;
}

/** What was said before, the newest first; examples for those who have not said anything yet. */
function Panel({ barRef, onChoose }: PanelProps) {
  useI18n();
  const messages = useScenes((state) => state.messages);
  const space = useSpaceBelow(barRef, true);
  const recent = [...new Set(messages.map((message) => message.text).reverse())].slice(
    0,
    MAX_RECENT,
  );
  const hasRecent = recent.length > 0;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only keeps the focus in the field
    <div
      className="yuka-panel"
      style={{ maxHeight: space && Math.max(MIN_PANEL, space - PANEL_GAP) }}
      // Otherwise the field loses the focus first and the panel closes before the click.
      onMouseDown={(event) => event.preventDefault()}
    >
      <ul aria-label={hasRecent ? t("Ваши запросы") : t("Например")}>
        {(hasRecent ? recent : localize(EXAMPLES)).map((phrase) => (
          <li key={phrase}>
            <button
              type="button"
              onClick={() => onChoose(phrase)}
              className={cn(
                "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-surface",
                hasRecent ? "" : "font-medium",
              )}
            >
              {hasRecent ? (
                <History aria-hidden="true" className="size-5 shrink-0 text-muted" />
              ) : (
                <Sparkles aria-hidden="true" className="size-5 shrink-0 text-accent" />
              )}
              <span className="min-w-0 flex-1 truncate">{phrase}</span>
            </button>
          </li>
        ))}
      </ul>
      {hasRecent ? (
        <button
          type="button"
          onClick={() => {
            updateScenes(() => ({ messages: [] }));
            focusBar();
          }}
          className="min-h-11 px-3 text-sm font-medium text-muted"
        >
          {t("Очистить")}
        </button>
      ) : null}
    </div>
  );
}
