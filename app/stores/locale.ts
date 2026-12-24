import { create } from "zustand";

import { type Currency, currencies } from "~/i18n/currencies";
import { type Dictionary, type Language, languages } from "~/i18n/languages";
import { smoothUpdate } from "~/lib/smooth-update";

const STORAGE_KEY = "morph-render:locale";

interface LocaleState {
  language: Language;
  currency: Currency;
  /** Null for Russian: the source text is shown as is. */
  dictionary: Dictionary | null;
}

export const useLocale = create<LocaleState>()(() => ({
  language: "ru",
  currency: "RUB",
  dictionary: null,
}));

function save(choice: Partial<Pick<LocaleState, "language" | "currency">>) {
  const { language, currency } = useLocale.getState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ language, currency, ...choice }));
  } catch {
    // Storage can be blocked; the choice then lasts until the page is closed.
  }
}

let requested: Language = "ru";

/** Loads the dictionary first, so the screen never shows a mix of languages. */
export async function setLanguage(language: Language): Promise<void> {
  requested = language;
  const load = languages[language].load;
  const dictionary = load ? (await load()).default : null;
  // Another language was chosen while this one was loading.
  if (requested === language) {
    smoothUpdate(() => {
      useLocale.setState({ language, dictionary });
      document.documentElement.lang = language;
    });
    save({ language });
  }
}

export function setCurrency(currency: Currency) {
  smoothUpdate(() => useLocale.setState({ currency }));
  save({ currency });
}

/** Applies the saved choice. Runs in the browser before the first render. */
export async function restoreLocale(): Promise<void> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (typeof saved !== "object" || saved === null) {
      return;
    }
    if ("currency" in saved && Object.hasOwn(currencies, String(saved.currency))) {
      useLocale.setState({ currency: saved.currency as Currency });
    }
    if ("language" in saved && Object.hasOwn(languages, String(saved.language))) {
      await setLanguage(saved.language as Language);
    }
  } catch {
    // A broken value or a failed download must not stop the app: it starts in Russian.
  }
}
