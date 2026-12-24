import type { ComponentProps, ReactNode } from "react";

import { cn } from "~/lib/cn";

interface IconButtonProps extends Omit<ComponentProps<"button">, "aria-label" | "children"> {
  /** Accessible name; the icon itself is decorative. */
  label: string;
  icon: ReactNode;
}

export const iconButtonClass =
  "relative inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-70 disabled:opacity-40 [&_svg]:size-6";

export function IconButton({ label, icon, className, ...props }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} className={cn(iconButtonClass, className)} {...props}>
      {icon}
    </button>
  );
}
