import { matchPath, Outlet, useLocation } from "react-router";
import { t, useI18n } from "~/i18n/translate";

import { cn } from "~/lib/cn";
import { YukaDock } from "~/scene/dock";
import { hasBar, useSceneRoute } from "~/scene/use-scene-commands";
import { YukaBar } from "~/scene/yuka-bar";
import { BottomNav, DesktopHeader } from "~/shell/navigation";
import { Toaster } from "~/shell/toaster";

/** Screens with their own main action at the bottom instead of the navigation bar. */
const FOCUSED_SCREENS = [
  "/taxi",
  "/checkout",
  "/shop/product/:productId",
  "/services/:providerId",
  "/stays/:stayId",
  "/messages/:conversationId",
];

export default function Shell() {
  useI18n();
  const { pathname } = useLocation();
  useSceneRoute();
  const isFocused = FOCUSED_SCREENS.some((pattern) => matchPath(pattern, pathname));

  return (
    <>
      <a
        href="#content"
        className="sr-only z-60 rounded-lg bg-accent font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-3"
      >
        {t("Перейти к содержимому")}
      </a>
      <DesktopHeader />
      <main
        id="content"
        tabIndex={-1}
        className={cn("flex min-w-0 flex-1 flex-col outline-none", !isFocused && "pb-16 lg:pb-0")}
      >
        {hasBar(pathname) ? <YukaBar /> : null}
        <Outlet />
      </main>
      {isFocused ? null : <BottomNav />}
      <YukaDock />
      <Toaster />
    </>
  );
}
