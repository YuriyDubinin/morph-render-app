import { LayoutGrid, Sparkles, X } from "lucide-react";
import { lazy, Suspense, useRef } from "react";
import { useLocation } from "react-router";
import { IconButton } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";
import { Orb } from "~/scene/orb";
import { Phrase } from "~/scene/phrase";
import { updateScenes, useScenes } from "~/scene/store";
import { isLivePath, useSceneCommands } from "~/scene/use-scene-commands";

// The chat is loaded on the first tap and does not slow down the first screen.
const Chat = lazy(() => import("~/scene/chat"));

/**
 * One capsule in one place: the orb opens the chat, and next to it is the switch
 * between the assembled screen and the ordinary one.
 */
export function YukaDock() {
  useI18n();
  const { pathname } = useLocation();
  const isLive = isLivePath(pathname);
  const isChatOpen = useScenes((state) => state.isChatOpen);
  const isThinking = useScenes((state) => state.phase === "thinking");
  const isOffered = useScenes((state) => state.isOffered && state.scenes.length > 0);
  const lastMessage = useScenes((state) => state.messages.at(-1)?.text);
  const status = useScenes((state) => state.status);
  const { openOrdinary, returnToScene } = useSceneCommands();
  const orbRef = useRef<HTMLButtonElement>(null);

  function open() {
    useScenes.setState({ isChatOpen: true });
  }

  function close() {
    useScenes.setState({ isChatOpen: false });
    // The orb is hidden while the chat is open.
    requestAnimationFrame(() => orbRef.current?.focus({ preventScroll: true }));
  }

  const isPhraseShown = (isLive || isThinking) && lastMessage !== undefined;

  return (
    <aside aria-label={t("Юка")} className="yuka-dock">
      <p role="status" className="sr-only">
        {status}
      </p>
      {isChatOpen ? (
        <Suspense fallback={<Orb state="listening" className="size-14" />}>
          <Chat isLive={isLive} onClose={close} onOpenOrdinary={() => void openOrdinary()} />
        </Suspense>
      ) : (
        <div className="yuka-capsule" data-wide={isPhraseShown || isLive || isOffered || undefined}>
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
          {isLive ? (
            <button
              type="button"
              onClick={() => void openOrdinary()}
              className="ml-1 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold text-accent"
            >
              <LayoutGrid aria-hidden="true" className="size-5" />
              <span className="sr-only sm:not-sr-only">{t("Обычный вид")}</span>
            </button>
          ) : null}
          {!isLive && !isThinking && isOffered ? (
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
            aria-label={t("Открыть чат с Юкой")}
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
