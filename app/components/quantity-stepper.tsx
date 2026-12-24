import { Minus, Plus } from "lucide-react";
import { IconButton } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";

interface QuantityStepperProps {
  /** What is being counted, for screen readers. */
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function QuantityStepper({
  label,
  value,
  onChange,
  min = 1,
  max = 99,
}: QuantityStepperProps) {
  useI18n();
  return (
    <fieldset className="inline-flex items-center rounded-full border border-border bg-surface">
      <legend className="sr-only">{t("Количество: {0}", label)}</legend>
      <IconButton
        label={t("Уменьшить")}
        icon={<Minus />}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="[&_svg]:size-5"
      />
      <output className="min-w-6 text-center font-medium tabular-nums">{value}</output>
      <IconButton
        label={t("Увеличить")}
        icon={<Plus />}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="[&_svg]:size-5"
      />
    </fieldset>
  );
}
