import { BlockRenderer } from "~/blocks/block-renderer";
import { resolveLayout } from "~/blocks/layouts";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";

export default function Shop() {
  useI18n();
  return (
    <Page title={t("Товары")} backTo="/">
      <BlockRenderer layout={resolveLayout("shop")} />
    </Page>
  );
}
