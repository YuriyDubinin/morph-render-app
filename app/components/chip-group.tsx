import { cn } from "~/lib/cn";

interface ChipGroupProps {
  /** Accessible name of the group. */
  label: string;
  options: readonly { value: string; label: string }[];
  /** Selected values. With `multiple` off it holds at most one. */
  value: readonly string[];
  onChange: (value: string[]) => void;
  multiple?: boolean;
  className?: string;
}

export function ChipGroup({
  label,
  options,
  value,
  onChange,
  multiple = false,
  className,
}: ChipGroupProps) {
  function toggle(option: string) {
    if (value.includes(option)) {
      onChange(value.filter((item) => item !== option));
    } else {
      onChange(multiple ? [...value, option] : [option]);
    }
  }

  return (
    <fieldset className={cn("flex min-w-0 flex-wrap gap-2", className)}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value.includes(option.value)}
          onClick={() => toggle(option.value)}
          className="min-h-11 shrink-0 rounded-full border border-border bg-surface px-4 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-80 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}
