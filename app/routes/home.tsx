import type { Route } from "./+types/home";

const description = "Магазины и услуги в одном приложении.";

export const meta: Route.MetaFunction = () => [
  { title: "MorphRender" },
  { name: "description", content: description },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">MorphRender</h1>
      <p className="max-w-prose text-lg text-muted">{description}</p>
    </main>
  );
}
