import { type ReactNode, useId } from "react";
import { Link } from "react-router";

interface SectionProps {
  title: string;
  moreHref?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function Section({ title, moreHref, actions, children }: SectionProps) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="min-w-0">
      <div className="mb-3 flex min-h-11 items-center gap-2">
        <h2 id={id} className="min-w-0 flex-1 text-xl font-bold tracking-tight">
          {title}
        </h2>
        {moreHref ? (
          <Link
            to={moreHref}
            viewTransition
            aria-label={`${title}: смотреть все`}
            className="inline-flex min-h-11 items-center px-2 font-medium text-accent"
          >
            Все
          </Link>
        ) : null}
        {actions}
      </div>
      {children}
    </section>
  );
}
