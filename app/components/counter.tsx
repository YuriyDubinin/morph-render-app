import { cn } from "~/lib/cn";

/** Small number over an icon. Decorative: put the count into the control's accessible name. */
export function Counter({ value, className }: { value: number; className?: string }) {
  if (value === 0) {
    return null;
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute top-0.5 right-0 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-semibold text-on-accent",
        className,
      )}
    >
      {value > 99 ? "99+" : value}
    </span>
  );
}
