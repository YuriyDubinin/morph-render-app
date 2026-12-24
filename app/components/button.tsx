import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

const variants = {
  primary: "bg-accent text-on-accent",
  secondary: "border border-border bg-surface text-foreground",
} as const;

interface ButtonProps extends ComponentProps<"button"> {
  variant?: keyof typeof variants;
  /** Renders the child element (for example, a link) with button styles. */
  asChild?: boolean;
}

export function Button({
  variant = "primary",
  asChild = false,
  type,
  className,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : "button";

  return (
    <Component
      // `type` is meaningless on slotted elements such as links.
      type={asChild ? type : (type ?? "button")}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-5 font-medium",
        "transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:size-5 [&_svg]:shrink-0",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
