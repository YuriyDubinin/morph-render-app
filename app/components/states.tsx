import type { UseQueryResult } from "@tanstack/react-query";
import { CircleAlert, type LucideIcon, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "~/components/button";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-xl bg-surface motion-safe:animate-pulse", className)}
    />
  );
}

interface StateProps {
  icon?: LucideIcon;
  title: string;
  text?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon = SearchX, title, text, action }: StateProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <Icon aria-hidden="true" className="mb-2 size-10 text-muted" strokeWidth={1.5} />
      <p className="text-lg font-semibold">{title}</p>
      {text ? <p className="max-w-sm text-muted">{text}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  useI18n();
  return (
    <div role="alert">
      <EmptyState
        icon={CircleAlert}
        title={t("Не удалось загрузить")}
        text={t("Проверьте соединение и попробуйте ещё раз.")}
        action={
          <Button variant="secondary" onClick={onRetry}>
            {t("Повторить")}
          </Button>
        }
      />
    </div>
  );
}

interface QueryViewProps<T> {
  query: UseQueryResult<T>;
  skeleton: ReactNode;
  isEmpty?: (data: T) => boolean;
  empty?: ReactNode;
  children: (data: T) => ReactNode;
}

/** Renders exactly one of the four query states, so no screen forgets one. */
export function QueryView<T>({ query, skeleton, isEmpty, empty, children }: QueryViewProps<T>) {
  useI18n();
  if (query.isPending) {
    return (
      <div aria-busy="true">
        <span className="sr-only">{t("Загрузка…")}</span>
        {skeleton}
      </div>
    );
  }

  if (query.isError) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  return isEmpty?.(query.data) ? empty : children(query.data);
}
