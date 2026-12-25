import { LayoutGrid, Sparkles, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { IconButton } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { landBar } from "~/scene/effects";
import { useSpaceBelow } from "~/scene/keyboard";
import { Orb } from "~/scene/orb";
import { updateScenes, useScenes } from "~/scene/store";
import { Suggestions } from "~/scene/suggestions";
import { isLivePath, useSceneCommands } from "~/scene/use-scene-commands";
import { YukaField } from "~/scene/yuka-field";
import { AddressButton } from "~/shell/address-button";

const INPUT_ID = "yuka-input";
/** Even above a keyboard more than one row is seen, the rest is scrolled. */
const MIN_PANEL = 80;
const PANEL_GAP = 16;

export const focusBar = () => document.getElementById(INPUT_ID)?.focus({ preventScroll: true });

/** Tells the floating orb whether the line is on the screen: only one of them is shown. */
function useBarPresence() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    useScenes.setState({ bar: "visible" });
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

/**
 * The main place to talk to Yuka: on the home page and above every assembled screen.
 * It belongs to the shell and not to the pages: when they change, the field is still the same
 * element, so the cursor and the keyboard of a phone stay.
 */
export function YukaBar() {
  useI18n();
  const isLive = isLivePath(useLocation().pathname);
  const isChatOpen = useScenes((state) => state.isChatOpen);
  const isThinking = useScenes((state) => state.phase === "thinking");
  const isVisible = useScenes((state) => state.bar !== "hidden" && !state.isChatOpen);
  const isOffered = useScenes((state) => state.isOffered && state.scenes.length > 0);
  const text = useScenes((state) => state.text);
  const { write, openOrdinary, returnToScene } = useSceneCommands();
  const [isFocused, setIsFocused] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const barRef = useBarPresence();

  // biome-ignore lint/correctness/useExhaustiveDependencies: the place changes with the page
  useLayoutEffect(landBar, [isLive]);

  return (
    <div
      // The chat has the same field, and there must be only one.
      hidden={isChatOpen}
      // Between the title bar and the content of the page, see Page.
      className={cn(
        "-order-1",
        isLive
          ? // The strip above covers the page under the status bar of a phone.
            "sticky top-[env(safe-area-inset-top)] z-20 bg-canvas before:absolute before:inset-x-0 before:bottom-full before:h-[env(safe-area-inset-top)] before:bg-canvas lg:top-(--bar)"
          : "relative z-10",
      )}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-7xl px-4 lg:px-8",
          isLive ? "py-2 lg:py-3" : "pt-4 lg:pt-6 lg:pb-2",
        )}
      >
        {isLive ? null : <AddressButton className="mb-1 lg:hidden" />}
        <div className="flex w-full flex-col gap-2 lg:mx-auto lg:max-w-3xl">
          {/* biome-ignore lint/a11y/noStaticElementInteractions: closes the panel, has no action of its own */}
          <div
            ref={barRef}
            data-yuka-bar
            className="yuka-bar"
            onFocus={() => setIsFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setIsFocused(false);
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
            <YukaField
              id={INPUT_ID}
              onOpen={() => setIsPanelOpen(true)}
              className="h-14 gap-1 px-1.5"
              inputClassName="h-full bg-transparent px-2 outline-none"
              before={
                <label
                  htmlFor={INPUT_ID}
                  data-orb={isVisible || undefined}
                  className="shrink-0 cursor-text rounded-full"
                >
                  <Orb
                    state={isThinking ? "thinking" : isFocused ? "listening" : "calm"}
                    className="size-11"
                  />
                </label>
              }
              after={
                <>
                  {text ? (
                    <IconButton
                      label={t("Очистить")}
                      icon={<X />}
                      onClick={() => {
                        focusBar();
                        write("", true);
                      }}
                      // Narrow screens keep the room for words: there the switch clears the field.
                      className={cn("text-muted", isLive && "max-sm:hidden")}
                    />
                  ) : null}
                  {isLive ? (
                    <button
                      type="button"
                      onClick={() => void openOrdinary()}
                      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold text-accent"
                    >
                      <LayoutGrid aria-hidden="true" className="size-5" />
                      <span className="sr-only sm:not-sr-only">{t("Обычный вид")}</span>
                    </button>
                  ) : null}
                </>
              }
            />
            {isPanelOpen && text === "" ? <Panel barRef={barRef} /> : null}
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
      </div>
    </div>
  );
}

function Panel({ barRef }: { barRef: ReturnType<typeof useBarPresence> }) {
  const space = useSpaceBelow(barRef);
  return (
    <div
      className="yuka-panel"
      style={{ maxHeight: space && Math.max(MIN_PANEL, space - PANEL_GAP) }}
    >
      <Suggestions />
    </div>
  );
}
