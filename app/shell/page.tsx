import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { useBack } from "~/lib/use-back";
import { CartButton } from "~/shell/cart-button";

interface PageProps {
  title: string;
  /** Parent section. Shows the back button. */
  backTo?: string;
  actions?: ReactNode;
  /** The desktop header already shows the brand, so home hides its heading there. */
  hideTitleOnDesktop?: boolean;
  /** The content has its own large heading, so the bar holds only the buttons. */
  isTitleInContent?: boolean;
  /** Stays at the top of the screen instead of the title bar. */
  toolbar?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Page({
  title,
  backTo,
  actions,
  hideTitleOnDesktop = false,
  isTitleInContent = false,
  toolbar,
  className,
  children,
}: PageProps) {
  return (
    <>
      <title>{title === "MorphRender" ? title : `${title} — MorphRender`}</title>
      <div
        className={cn(
          "bg-canvas pt-[env(safe-area-inset-top)] lg:static lg:border-0",
          toolbar ? "" : "sticky top-0 z-20 border-b border-border",
        )}
      >
        <div
          className={cn(
            "mx-auto flex h-14 w-full max-w-7xl items-center gap-1 px-4 lg:h-auto lg:gap-2 lg:px-8 lg:pt-6",
            hideTitleOnDesktop && "lg:sr-only",
            isTitleInContent && "lg:hidden",
          )}
        >
          {backTo ? <BackButton fallback={backTo} /> : null}
          {isTitleInContent ? (
            <span className="flex-1" />
          ) : (
            <h1 className="min-w-0 flex-1 truncate text-lg font-bold tracking-tight lg:text-3xl">
              {title}
            </h1>
          )}
          {actions}
          <CartButton className="-mr-2 lg:hidden" />
        </div>
      </div>
      {toolbar ? (
        // The strip above covers the page under the status bar of a phone.
        <div className="sticky top-[env(safe-area-inset-top)] z-20 bg-canvas before:absolute before:inset-x-0 before:bottom-full before:h-[env(safe-area-inset-top)] before:bg-canvas lg:top-(--bar)">
          <div className="mx-auto w-full max-w-7xl px-4 py-2 lg:px-8 lg:py-3">{toolbar}</div>
        </div>
      ) : null}
      <div
        data-page-body
        className={cn(
          "mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-4 lg:px-8 lg:py-6",
          className,
        )}
      >
        {children}
      </div>
    </>
  );
}

export function BackButton({ fallback, className }: { fallback: string; className?: string }) {
  useI18n();
  const goBack = useBack(fallback);

  return (
    <IconButton
      label={t("Назад")}
      icon={<ChevronLeft />}
      onClick={goBack}
      className={cn("-ml-3", className)}
    />
  );
}

/** Main action pinned to the bottom of phone screens; hidden where a side column has it. */
export function StickyBar({
  aboveNav = false,
  children,
}: {
  aboveNav?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-bottom-bar={aboveNav ? "above-nav" : "edge"}
      className={cn(
        "sticky z-10 -mx-4 mt-auto flex items-center gap-3 border-t border-border bg-canvas px-4 py-3 lg:hidden",
        aboveNav
          ? "bottom-[calc(4rem+env(safe-area-inset-bottom))]"
          : "bottom-0 pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
      )}
    >
      {children}
    </div>
  );
}
