import { ChevronDown } from "lucide-react";
import { lazy, type ReactNode, Suspense, useState } from "react";
import { currencies } from "~/i18n/currencies";
import { languages } from "~/i18n/languages";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { useLocale } from "~/stores/locale";

// Dialog code is needed only after a tap, so it stays out of the first load.
const LocaleSheet = lazy(() => import("~/shell/locale-sheet"));

/** `open` shows the language and currency dialog; render `sheet` next to the button. */
export function useLocaleSheet(): { open: () => void; sheet: ReactNode } {
  const [isOpen, setIsOpen] = useState(false);
  const [wasOpened, setWasOpened] = useState(false);

  return {
    open: () => {
      setWasOpened(true);
      setIsOpen(true);
    },
    sheet: wasOpened ? (
      <Suspense fallback={null}>
        <LocaleSheet open={isOpen} onOpenChange={setIsOpen} />
      </Suspense>
    ) : null,
  };
}

/** Compact pill with the current choice: "RU · ₽". */
export function LocaleButton({ className }: { className?: string }) {
  useI18n();
  const language = useLocale((state) => state.language);
  const currency = useLocale((state) => state.currency);
  const { open, sheet } = useLocaleSheet();

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className={cn("group flex min-h-11 shrink-0 items-center", className)}
      >
        <span className="sr-only">{t("Язык и валюта")}: </span>
        <span className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface pr-2 pl-3 text-sm font-semibold transition-colors group-hover:border-accent">
          {languages[language].code}
          <span aria-hidden="true" className="h-3.5 w-px bg-border" />
          <span className="text-accent">{currencies[currency].symbol}</span>
          <ChevronDown aria-hidden="true" className="size-3.5 text-muted" />
        </span>
      </button>
      {sheet}
    </>
  );
}
