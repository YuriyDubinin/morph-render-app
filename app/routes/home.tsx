import { BlockRenderer } from "~/blocks/block-renderer";
import { resolveLayout } from "~/blocks/layouts";
import { Page } from "~/shell/page";

import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { name: "description", content: "Такси, еда, товары и услуги в одном приложении." },
];

export default function Home() {
  return (
    <Page title="MorphRender" hideTitleOnDesktop>
      <BlockRenderer layout={resolveLayout("home")} />
    </Page>
  );
}
