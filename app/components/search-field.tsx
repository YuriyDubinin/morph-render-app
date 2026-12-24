import { Search, X } from "lucide-react";
import { useId, useRef } from "react";
import { IconButton } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";

interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchField({ label, value, onChange, placeholder, className }: SearchFieldProps) {
  useI18n();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={cn(
        "flex h-12 items-center rounded-xl border border-border bg-surface pl-3 focus-within:outline-2 focus-within:outline-focus",
        className,
      )}
    >
      <Search aria-hidden="true" className="size-5 shrink-0 text-muted" />
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <IconButton
          label={t("Очистить")}
          icon={<X />}
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          className="[&_svg]:size-5"
        />
      ) : null}
    </div>
  );
}
