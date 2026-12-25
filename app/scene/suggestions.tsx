import { History, Sparkles } from "lucide-react";
import { localize, t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { EXAMPLES } from "~/scene/examples";
import { isPhone } from "~/scene/keyboard";
import { updateScenes, useScenes } from "~/scene/store";
import { useSceneCommands } from "~/scene/use-scene-commands";

/** For an empty field: what was said before, or examples for those who have not said anything. */
export function Suggestions() {
  useI18n();
  const recent = useScenes((state) => state.recent);
  const { write } = useSceneCommands();
  const hasRecent = recent.length > 0;
  const Icon = hasRecent ? History : Sparkles;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only keeps the focus in the field
    <div
      // Otherwise the field loses the focus first and the list closes before the click.
      onMouseDown={(event) => event.preventDefault()}
    >
      <ul aria-label={hasRecent ? t("Недавние запросы") : t("Например")}>
        {(hasRecent ? recent : localize(EXAMPLES)).map((phrase) => (
          <li key={phrase}>
            <button
              type="button"
              onClick={() => {
                write(phrase, true);
                if (isPhone() && document.activeElement instanceof HTMLElement) {
                  document.activeElement.blur();
                }
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-surface"
            >
              <Icon
                aria-hidden="true"
                className={cn("size-5 shrink-0", hasRecent ? "text-muted" : "text-accent")}
              />
              <span className="min-w-0 flex-1 truncate">{phrase}</span>
            </button>
          </li>
        ))}
      </ul>
      {hasRecent ? (
        <button
          type="button"
          onClick={() => updateScenes(() => ({ recent: [] }))}
          className="min-h-11 px-3 text-sm font-medium text-muted"
        >
          {t("Очистить")}
        </button>
      ) : null}
    </div>
  );
}
