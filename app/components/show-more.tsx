import type { ReactNode } from "react";
import { Button } from "~/components/button";
import { t, useI18n } from "~/i18n/translate";
import { useUrlState } from "~/lib/use-url-state";

interface ShowMoreProps<T> {
  /** Name of the URL parameter; two lists on one page need different ones. */
  param?: string;
  list: T[];
  pageSize?: number;
  children: (visible: T[]) => ReactNode;
}

/** A long list in parts. The number of shown items is in the URL, so "back" finds the same place. */
export function ShowMore<T>({ param = "show", list, pageSize = 12, children }: ShowMoreProps<T>) {
  useI18n();
  const { params, set } = useUrlState();
  const visible = Math.max(pageSize, Math.trunc(Number(params.get(param))) || 0);

  return (
    <>
      {children(list.slice(0, visible))}
      {visible < list.length ? (
        <Button
          variant="secondary"
          className="mt-6 w-full"
          onClick={() => set({ [param]: String(visible + pageSize) })}
        >
          {t("Показать ещё")}
        </Button>
      ) : null}
    </>
  );
}
