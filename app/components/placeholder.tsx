import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

export const ratios = {
  square: "aspect-square",
  photo: "aspect-4/3",
  wide: "aspect-video",
} as const;

export const tones = {
  taxi: "bg-tone-taxi",
  food: "bg-tone-food",
  shop: "bg-tone-shop",
  services: "bg-tone-services",
  stays: "bg-tone-stays",
} as const;

interface PlaceholderProps extends ComponentProps<"div"> {
  icon: LucideIcon;
  tone: keyof typeof tones;
  ratio?: keyof typeof ratios;
}

/** Stands in for a missing photo and keeps its space, so nothing jumps. */
export function Placeholder({
  icon: Icon,
  tone,
  ratio = "photo",
  className,
  ...props
}: PlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex w-full items-center justify-center overflow-hidden rounded-xl",
        ratios[ratio],
        tones[tone],
        className,
      )}
      {...props}
    >
      <Icon className="size-1/4 max-h-16 max-w-16 opacity-50" strokeWidth={1.5} />
    </div>
  );
}
