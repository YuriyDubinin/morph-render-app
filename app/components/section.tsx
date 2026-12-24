import { type ReactNode, useId } from "react";
import { Link } from "react-router";
import { t, useI18n } from "~/i18n/translate";

interface SectionProps {
  title: string;
  moreHref?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function Section({ title, moreHref, actions, children }: SectionProps) {
  useI18n();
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
            aria-label={t("{0}: смотреть все", title)}
            className="inline-flex min-h-11 items-center px-2 font-medium text-accent"
          >
            {t("Все")}
          </Link>
        ) : null}
        {actions}
      </div>
      {children}
    </section>
  );
}
