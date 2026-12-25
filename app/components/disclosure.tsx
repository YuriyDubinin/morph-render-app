import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

interface DisclosureProps {
  title: string;
  /** Open from the start, for example when the chosen option is inside. */
  open: boolean;
  children: ReactNode;
}

/** A line that hides less common options. */
export function Disclosure({ title, open, children }: DisclosureProps) {
  return (
    <details open={open} className="group border-t border-border">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      {children}
    </details>
  );
}
