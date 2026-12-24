import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "MorphRender" },
  { name: "description", content: "MorphRender — магазины и услуги в одном приложении." },
];

export default function Home() {
  return (
    <main>
      <h1>MorphRender</h1>
    </main>
  );
}
