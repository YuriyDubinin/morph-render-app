import type { UseQueryResult } from "@tanstack/react-query";
import { Link } from "react-router";

import { Button } from "~/components/button";
import { EmptyState, ErrorState, Skeleton } from "~/components/states";
import { Page } from "~/shell/page";

interface EntityFallbackProps {
  query: UseQueryResult<unknown>;
  backTo: string;
  notFoundTitle: string;
}

/** Shown while a detail page has no entity: loading, failed or unknown id. */
export function EntityFallback({ query, backTo, notFoundTitle }: EntityFallbackProps) {
  if (query.isPending) {
    return (
      <Page title="Загрузка…" backTo={backTo}>
        <Skeleton className="aspect-video max-h-80 w-full" />
        <Skeleton className="h-40" />
      </Page>
    );
  }

  if (query.isError) {
    return (
      <Page title="Ошибка" backTo={backTo}>
        <ErrorState onRetry={() => void query.refetch()} />
      </Page>
    );
  }

  return (
    <Page title={notFoundTitle} backTo={backTo}>
      <EmptyState
        title="Здесь ничего нет"
        text="Возможно, ссылка устарела."
        action={
          <Button asChild variant="secondary">
            <Link to={backTo} viewTransition>
              Вернуться в раздел
            </Link>
          </Button>
        }
      />
    </Page>
  );
}
