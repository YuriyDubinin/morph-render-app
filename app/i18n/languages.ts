/** Russian text → translation. Plural forms are joined with "|". */
export type Dictionary = Readonly<Record<string, string>>;

/** Russian is the source language, so it needs no dictionary. Others load when chosen. */
export const languages = {
  ru: { name: "Русский", code: "RU", sample: "Аа", locale: "ru-RU", load: null },
  en: {
    name: "English",
    code: "EN",
    sample: "Aa",
    locale: "en-US",
    load: () => import("~/i18n/en.json"),
  },
  th: {
    name: "ไทย",
    code: "TH",
    sample: "กข",
    locale: "th-TH",
    load: () => import("~/i18n/th.json"),
  },
} as const;

export type Language = keyof typeof languages;

export const LANGUAGE_IDS = Object.keys(languages) as Language[];
