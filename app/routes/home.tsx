import { BlockRenderer } from "~/blocks/block-renderer";
import { resolveLayout } from "~/blocks/layouts";
import { t, useI18n } from "~/i18n/translate";
import { LocaleButton } from "~/shell/locale-button";
import { Page } from "~/shell/page";

import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { name: "description", content: t("Такси, еда, товары, услуги и отели в одном приложении.") },
];

export default function Home() {
  useI18n();
  return (
    <Page title="MorphRender" hideTitleOnDesktop actions={<LocaleButton />}>
      <BlockRenderer layout={resolveLayout("home")} />
    </Page>
  );
}
