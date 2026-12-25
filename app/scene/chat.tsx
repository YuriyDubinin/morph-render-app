import { ArrowUp, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { PrefetchPageLinks } from "react-router";
import { IconButton } from "~/components/icon-button";
import { localize, t, useI18n } from "~/i18n/translate";
import { EXAMPLES } from "~/scene/examples";
import { isPhone, useKeyboardInset } from "~/scene/keyboard";
import { Orb } from "~/scene/orb";
import { Phrase } from "~/scene/phrase";
import { updateScenes, useScenes } from "~/scene/store";
import { MAX_LENGTH, useYukaInput } from "~/scene/use-yuka-input";

interface ChatProps {
  onClose: () => void;
}

/** Yuka listens and answers with the screen, not with words, so all the messages are the user's. */
export default function Chat({ onClose }: ChatProps) {
  useI18n();
  const messages = useScenes((state) => state.messages);
  const isThinking = useScenes((state) => state.phase === "thinking");
  const { text, setText, prepare, submit } = useYukaInput();
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLLIElement>(null);
  const keyboard = useKeyboardInset();
  const lastId = messages.at(-1)?.id;

  // biome-ignore lint/correctness/useExhaustiveDependencies: once, when the chat opens
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    prepare();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new message scrolls the chat down
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [lastId]);

  function sendPhrase(value?: string) {
    // On a phone the chat gives way to the screen that is being assembled.
    if (submit(value) && isPhone()) {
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
                    onClick={() => sendPhrase(example)}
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
        data-yuka-field
        className="flex items-center gap-2 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          sendPhrase();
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
