import { Check } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { Sheet } from "~/components/sheet";
import { CURRENCY_IDS, currencies, RATES_DATE } from "~/i18n/currencies";
import { LANGUAGE_IDS, languages } from "~/i18n/languages";
import { t, useI18n } from "~/i18n/translate";
import { formatDate, formatNumber } from "~/lib/format";
import { setCurrency, setLanguage, useLocale } from "~/stores/locale";
import { useToast } from "~/stores/toast";

interface LocaleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function LocaleSheet({ open, onOpenChange }: LocaleSheetProps) {
  useI18n();
  const language = useLocale((state) => state.language);
  const currency = useLocale((state) => state.currency);

  // Dictionaries are fetched ahead, so the switch itself is instant.
  useEffect(() => {
    for (const id of LANGUAGE_IDS) {
      languages[id].load?.().catch(() => {
        // The error is reported when this language is chosen.
      });
    }
  }, []);

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t("Язык и валюта")}>
      <ChoiceGroup title={t("Язык")}>
        {LANGUAGE_IDS.map((id) => (
          <ChoiceCard
            key={id}
            name="language"
            isChecked={id === language}
            onSelect={() =>
              setLanguage(id).catch(() => useToast.getState().show(t("Не удалось загрузить язык")))
            }
            sign={languages[id].sample}
            title={languages[id].name}
            lang={id}
          />
        ))}
      </ChoiceGroup>
      <ChoiceGroup title={t("Валюта")}>
        {CURRENCY_IDS.map((id) => {
          const { name, symbol, rubles } = currencies[id];
          return (
            <ChoiceCard
              key={id}
              name="currency"
              isChecked={id === currency}
              onSelect={() => setCurrency(id)}
              sign={symbol}
              title={t(name)}
              text={id === "RUB" ? id : `${formatNumber(Number(rubles.toFixed(2)))} ₽`}
            />
          );
        })}
      </ChoiceGroup>
      <p className="mt-4 text-sm text-muted">
        {t("Курс Банка России на {0}", formatDate(RATES_DATE))}.{" "}
        {t("Цены пересчитаны для удобства, расчёт идёт в рублях.")}
      </p>
    </Sheet>
  );
}

function ChoiceGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-5 first:mt-0">
      <legend className="mb-2 text-sm font-medium text-muted">{title}</legend>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">{children}</div>
    </fieldset>
  );
}

interface ChoiceCardProps {
  name: string;
  isChecked: boolean;
  onSelect: () => void;
  /** Big letters or a currency symbol. */
  sign: string;
  title: string;
  text?: string;
  lang?: string;
}

function ChoiceCard({ name, isChecked, onSelect, sign, title, text, lang }: ChoiceCardProps) {
  return (
    <label className="choice-card relative flex min-h-28 cursor-pointer flex-col justify-between rounded-2xl border border-border p-3 has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
      <input type="radio" name={name} checked={isChecked} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden="true"
        className="choice-sign self-start text-4xl leading-tight font-bold tracking-tight"
      >
        {sign}
      </span>
      <span className="min-w-0">
        <span lang={lang} className="block truncate text-sm font-semibold">
          {title}
        </span>
        {text ? <span className="block truncate text-xs text-muted">{text}</span> : null}
      </span>
      {isChecked ? (
        <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-accent text-on-accent">
          <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
        </span>
      ) : null}
    </label>
  );
}
