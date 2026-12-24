import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import { Providers } from "~/providers";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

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
        <ScrollRestoration />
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

export function HydrateFallback() {
  return (
    <main className="grid flex-1 place-items-center p-6">
      <p role="status" className="text-muted">
        Загрузка…
      </p>
    </main>
  );
}

function describeError(error: unknown): { title: string; message: string } {
  if (isRouteErrorResponse(error) && error.status === 404) {
    return { title: "Страница не найдена", message: "Проверьте адрес или вернитесь на главную." };
  }

  return { title: "Что-то пошло не так", message: "Обновите страницу или попробуйте позже." };
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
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
        На главную
      </a>
      {stack ? (
        <pre className="max-w-full overflow-x-auto rounded-lg bg-surface p-4 text-left text-sm">
          {stack}
        </pre>
      ) : null}
    </main>
  );
}
