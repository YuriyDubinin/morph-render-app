import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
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
  return <Outlet />;
}

export function HydrateFallback() {
  return (
    <main>
      <p role="status">Загрузка…</p>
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
    <main>
      <title>{`${title} — MorphRender`}</title>
      <h1>{title}</h1>
      <p>{message}</p>
      <a href="/">На главную</a>
      {stack ? <pre>{stack}</pre> : null}
    </main>
  );
}
