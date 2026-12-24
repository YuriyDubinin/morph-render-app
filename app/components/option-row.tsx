import type { ComponentProps, ReactNode } from "react";

import { cn } from "~/lib/cn";

interface OptionRowProps extends Omit<ComponentProps<"input">, "type" | "children"> {
  type: "radio" | "checkbox";
  /** Right-aligned content, usually a price. */
  trailing?: ReactNode;
  children: ReactNode;
}

/** Full-width radio or checkbox with a comfortable touch area. */
export function OptionRow({ type, trailing, children, className, ...props }: OptionRowProps) {
  return (
    <label
      className={cn(
        "flex min-h-12 cursor-pointer items-center gap-3 py-2 has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <input type={type} className="size-5 shrink-0 accent-accent" {...props} />
      <span className="min-w-0 flex-1">{children}</span>
      {trailing ? <span className="shrink-0 text-muted">{trailing}</span> : null}
    </label>
  );
}
