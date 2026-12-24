import type { ReactNode } from "react";

import { cn } from "~/lib/cn";

const variants = {
  neutral: "bg-surface text-foreground",
  accent: "bg-accent text-on-accent",
  success: "bg-surface text-success",
  danger: "bg-surface text-danger",
} as const;

interface BadgeProps {
  variant?: keyof typeof variants;
  className?: string;
  children: ReactNode;
}

export function Badge({ variant = "neutral", className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
