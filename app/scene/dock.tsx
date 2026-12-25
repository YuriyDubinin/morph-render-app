import { Sparkles, X } from "lucide-react";
import { lazy, Suspense, useRef } from "react";
import { IconButton } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";
import { focusBar } from "~/scene/bar-focus";
import { Orb } from "~/scene/orb";
import { Phrase } from "~/scene/phrase";
import { updateScenes, useScenes } from "~/scene/store";
import { useSceneCommands } from "~/scene/use-scene-commands";

// The chat is loaded on the first tap and does not slow down the first screen.
const Chat = lazy(() => import("~/scene/chat"));

/**
 * The floating orb. On the pages without the line it opens a small chat; where the line has
 * been scrolled away, it leads back to it.
 */
export function YukaDock() {
  useI18n();
  const bar = useScenes((state) => state.bar);
  const isChatOpen = useScenes((state) => state.isChatOpen);
  const isThinking = useScenes((state) => state.phase === "thinking");
  const isOffered = useScenes((state) => state.isOffered && state.scenes.length > 0);
  const lastMessage = useScenes((state) => state.messages.at(-1)?.text);
  const status = useScenes((state) => state.status);
  const { returnToScene } = useSceneCommands();
  const orbRef = useRef<HTMLButtonElement>(null);

  function open() {
    if (bar === "hidden") {
      // The focus goes first: phones open the keyboard only right after a tap.
      focusBar();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      useScenes.setState({ isChatOpen: true });
    }
  }

  function close() {
    useScenes.setState({ isChatOpen: false });
    // The orb is hidden while the chat is open.
    requestAnimationFrame(() => orbRef.current?.focus({ preventScroll: true }));
  }

  const isPhraseShown = isThinking && lastMessage !== undefined;

  return (
    <aside aria-label={t("Юка")} className="yuka-dock">
      <p role="status" className="sr-only">
        {status}
      </p>
      {bar === "visible" ? null : isChatOpen && bar === "none" ? (
        <Suspense fallback={<Orb state="listening" className="size-14" />}>
          <Chat onClose={close} />
        </Suspense>
      ) : (
        <div className="yuka-capsule" data-wide={isPhraseShown || isOffered || undefined}>
          {isPhraseShown ? (
            <button
              type="button"
              onClick={open}
              className="min-h-11 min-w-0 pl-4 text-left text-sm font-medium"
            >
              <span className="sr-only">{t("Последний запрос: ")}</span>
              <Phrase text={lastMessage} className="line-clamp-1" />
            </button>
          ) : null}
          {!isThinking && isOffered ? (
            <>
              <IconButton
                label={t("Убрать предложение вернуться")}
                icon={<X />}
                onClick={() => updateScenes(() => ({ isOffered: false }))}
                className="text-muted [&_svg]:size-4"
              />
              <button
                type="button"
                onClick={() => void returnToScene()}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full pr-3 text-sm font-semibold text-accent"
              >
                <Sparkles aria-hidden="true" className="size-5" />
                <span className="sr-only sm:not-sr-only">{t("Вернуться к сборке")}</span>
              </button>
            </>
          ) : null}
          <button
            ref={orbRef}
            type="button"
            data-orb
            aria-expanded={false}
            aria-label={bar === "hidden" ? t("Написать Юке") : t("Открыть чат с Юкой")}
            onClick={open}
            className="yuka-orb-button"
          >
            <Orb state={isThinking ? "thinking" : "calm"} className="size-12" />
          </button>
        </div>
      )}
    </aside>
  );
}
