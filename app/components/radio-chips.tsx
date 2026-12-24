import { useId } from "react";
import { t, useI18n } from "~/i18n/translate";

import { cn } from "~/lib/cn";

interface RadioChipsProps {
  label: string;
  /** Hides the visible caption when a heading above already explains the group. */
  hideLabel?: boolean;
  options: readonly { value: string; label: string; disabled?: boolean }[];
  value: string | null;
  onChange: (value: string) => void;
  className?: string;
}

/** Required choice of exactly one value, with unavailable options shown but disabled. */
export function RadioChips({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
  className,
}: RadioChipsProps) {
  useI18n();
  const name = useId();

  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? "sr-only" : "mb-2 font-semibold"}>{label}</legend>
      <div className={cn("flex flex-wrap gap-2", className)}>
        {options.map((option) => (
          <label
            key={option.value}
            className="relative inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-3 text-sm font-medium has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-disabled:cursor-not-allowed has-disabled:border-dashed has-disabled:text-muted"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              disabled={option.disabled}
              onChange={() => onChange(option.value)}
              className="absolute inset-0 cursor-[inherit] opacity-0"
            />
            <span className={cn(option.disabled && "line-through")}>{option.label}</span>
            {option.disabled ? <span className="sr-only">{`, ${t("недоступно")}`}</span> : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
