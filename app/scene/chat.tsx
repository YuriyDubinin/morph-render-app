import { useQueryClient } from "@tanstack/react-query";
import { ArrowUp, LayoutGrid, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PrefetchPageLinks } from "react-router";
import { IconButton } from "~/components/icon-button";
import { getSearchIndex } from "~/features/search/use-search-index";
import { localize, t, useI18n } from "~/i18n/translate";
import { warmUpModel } from "~/lib/yuka-agent";
import { EXAMPLES } from "~/scene/examples";
import { Orb } from "~/scene/orb";
import { Phrase } from "~/scene/phrase";
import { updateScenes, useScenes } from "~/scene/store";
import { useSceneCommands } from "~/scene/use-scene-commands";

const MAX_LENGTH = 200;

const isPhone = () => !window.matchMedia?.("(min-width: 48rem)").matches;

/** Height of the on-screen keyboard: fixed elements do not know about it. */
function useKeyboardInset() {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) {
      return;
    }
    const update = () =>
      setInset(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop));
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, []);

  return inset;
}

interface ChatProps {
  isLive: boolean;
  onClose: () => void;
  onOpenOrdinary: () => void;
}

/** Yuka listens and answers with the screen, not with words, so all the messages are the user's. */
export default function Chat({ isLive, onClose, onOpenOrdinary }: ChatProps) {
  useI18n();
  const messages = useScenes((state) => state.messages);
  const isThinking = useScenes((state) => state.phase === "thinking");
  const { send } = useSceneCommands();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLLIElement>(null);
  const keyboard = useKeyboardInset();
  const lastId = messages.at(-1)?.id;

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    warmUpModel();
    // While the user is typing, so the screen has everything to appear at once.
    void import("~/motion/layout-features");
    void import("~/scene/compose").then(() => getSearchIndex(queryClient));
  }, [queryClient]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new message scrolls the chat down
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [lastId]);

  function submit(phrase: string) {
    if (!phrase.trim()) {
      return;
    }
    setText("");
    void send(phrase);
    // On a phone the chat gives way to the screen that is being assembled.
    if (isPhone()) {
      onClose();
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape works from any field inside
    <div
      className="yuka-chat"
      style={keyboard > 0 ? { marginBottom: keyboard } : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <PrefetchPageLinks page="/live" />
      <header className="flex items-center gap-2 py-2 pr-2 pl-3">
        <span data-orb className="flex">
          <Orb state={isThinking ? "thinking" : "listening"} className="size-9" />
        </span>
        <h2 className="min-w-0 flex-1 pl-1 font-semibold">{t("Юка")}</h2>
        {isLive ? (
          <button
            type="button"
            onClick={onOpenOrdinary}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-accent"
          >
            <LayoutGrid aria-hidden="true" className="size-5" />
            {t("Обычный вид")}
          </button>
        ) : null}
        <IconButton label={t("Закрыть чат")} icon={<X />} onClick={onClose} />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4">
        {messages.length > 0 ? (
          <>
            <ul aria-label={t("Ваши запросы")} className="flex flex-col items-end gap-2 py-2">
              {messages.map((message) => (
                <li
                  key={message.id}
                  ref={message.id === lastId ? endRef : undefined}
                  className="max-w-[88%] rounded-2xl rounded-br-md bg-accent px-4 py-2 text-on-accent motion-safe:animate-message-in"
                >
                  <Phrase text={message.text} />
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                updateScenes(() => ({ messages: [] }));
                inputRef.current?.focus();
              }}
              className="min-h-11 text-sm font-medium text-muted"
            >
              {t("Очистить")}
            </button>
          </>
        ) : (
          <div className="pb-3">
            <p className="mb-3 text-sm text-muted">
              {t("Напишите, что нужно, и экран соберётся сам.")}
            </p>
            <ul className="flex flex-col items-start gap-2">
              {localize(EXAMPLES).map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => submit(example)}
                    className="min-h-11 rounded-2xl border border-border bg-surface px-4 text-left text-sm font-medium"
                  >
                    {example}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <form
        className="flex items-center gap-2 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          submit(text);
        }}
      >
        <input
          ref={inputRef}
          aria-label={t("Что нужно?")}
          placeholder={t("Что нужно?")}
          autoComplete="off"
          enterKeyHint="send"
          maxLength={MAX_LENGTH}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="h-12 min-w-0 flex-1 rounded-full border border-border bg-surface px-4 text-base placeholder:text-muted"
        />
        <IconButton
          type="submit"
          label={t("Отправить")}
          icon={<ArrowUp />}
          disabled={!text.trim()}
          className="size-12 bg-accent text-on-accent"
        />
      </form>
    </div>
  );
}
