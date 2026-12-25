import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { IconButton } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";
import { useKeyboardInset } from "~/scene/keyboard";
import { Orb } from "~/scene/orb";
import { useScenes } from "~/scene/store";
import { Suggestions } from "~/scene/suggestions";
import { YukaField } from "~/scene/yuka-field";

/** The same field for the pages without the line. The screen behind it follows the text. */
export default function Chat({ onClose }: { onClose: () => void }) {
  useI18n();
  const isThinking = useScenes((state) => state.phase === "thinking");
  const isEmpty = useScenes((state) => state.text === "");
  const inputRef = useRef<HTMLInputElement>(null);
  const keyboard = useKeyboardInset();

  useEffect(() => inputRef.current?.focus({ preventScroll: true }), []);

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
      {isEmpty ? (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pt-3">
          <p className="mb-2 px-3 text-sm text-muted">
            {t("Напишите, что нужно, и экран соберётся сам.")}
          </p>
          <Suggestions />
        </div>
      ) : null}
      <YukaField
        id="yuka-chat-input"
        ref={inputRef}
        className="shrink-0 gap-2 p-2"
        inputClassName="h-12 rounded-full border border-border bg-surface px-4"
        before={
          <span data-orb className="flex shrink-0">
            <Orb state={isThinking ? "thinking" : "listening"} className="size-11" />
          </span>
        }
        after={<IconButton label={t("Закрыть чат")} icon={<X />} onClick={onClose} />}
      />
    </div>
  );
}
