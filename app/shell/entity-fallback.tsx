import type { UseQueryResult } from "@tanstack/react-query";
import { Link } from "react-router";
import { Button } from "~/components/button";
import { EmptyState, ErrorState, Skeleton } from "~/components/states";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";

interface EntityFallbackProps {
  query: UseQueryResult<unknown>;
  backTo: string;
  notFoundTitle: string;
}

/** Shown while a detail page has no entity: loading, failed or unknown id. */
export function EntityFallback({ query, backTo, notFoundTitle }: EntityFallbackProps) {
  useI18n();
  if (query.isPending) {
    return (
      <Page title={t("Загрузка…")} backTo={backTo}>
        <Skeleton className="aspect-video max-h-80 w-full" />
        <Skeleton className="h-40" />
      </Page>
    );
  }

  if (query.isError) {
    return (
      <Page title={t("Ошибка")} backTo={backTo}>
        <ErrorState onRetry={() => void query.refetch()} />
      </Page>
    );
  }

  return (
    <Page title={notFoundTitle} backTo={backTo}>
      <EmptyState
        title={t("Здесь ничего нет")}
        text={t("Возможно, ссылка устарела.")}
        action={
          <Button asChild variant="secondary">
            <Link to={backTo} viewTransition>
              {t("Вернуться в раздел")}
            </Link>
          </Button>
        }
      />
    </Page>
  );
}
