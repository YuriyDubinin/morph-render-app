import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  type Location,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { t, useI18n } from "~/i18n/translate";

import { Providers } from "~/providers";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

/** An assembled screen keeps its scroll position whichever way the user returns to it. */
function scrollKey({ pathname, key }: Location): string {
  return pathname.startsWith("/live/") ? pathname : key;
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0f0f12" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration getKey={scrollKey} />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <Providers>
      <Outlet />
    </Providers>
  );
}

/** Prerendered before the language is known, so it has no words to translate. */
export function HydrateFallback() {
  return (
    <main className="grid flex-1 place-items-center p-6">
      <p role="status" className="text-xl font-bold tracking-tight text-muted">
        MorphRender
      </p>
    </main>
  );
}

function describeError(error: unknown): { title: string; message: string } {
  if (isRouteErrorResponse(error) && error.status === 404) {
    return {
      title: t("Страница не найдена"),
      message: t("Проверьте адрес или вернитесь на главную."),
    };
  }

  return { title: t("Что-то пошло не так"), message: t("Обновите страницу или попробуйте позже.") };
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  useI18n();
  const { title, message } = describeError(error);
  const stack = import.meta.env.DEV && error instanceof Error ? error.stack : undefined;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <title>{`${title} — MorphRender`}</title>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted">{message}</p>
      <a
        href="/"
        className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
      >
        {t("На главную")}
      </a>
      {stack ? (
        <pre className="max-w-full overflow-x-auto rounded-lg bg-surface p-4 text-left text-sm">
          {stack}
        </pre>
      ) : null}
    </main>
  );
}
