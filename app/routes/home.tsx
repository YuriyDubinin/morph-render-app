import { ArrowUpRight } from "lucide-react";
import * as m from "motion/react-m";

import { Button } from "~/components/button";

import type { Route } from "./+types/home";

const description = "Магазины и услуги в одном приложении.";

export const meta: Route.MetaFunction = () => [
  { title: "MorphRender" },
  { name: "description", content: description },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {/* Only the position is animated: text stays readable before the engine loads. */}
      <m.div
        initial={{ y: 16 }}
        animate={{ y: 0 }}
        className="flex flex-col items-center gap-4 motion-reduce:transform-none!"
      >
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">MorphRender</h1>
        <p className="max-w-prose text-lg text-muted">{description}</p>
        <Button asChild className="mt-4">
          <a href="https://github.com/YuriyDubinin/morph-render-app">
            Репозиторий проекта
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </m.div>
    </main>
  );
}
