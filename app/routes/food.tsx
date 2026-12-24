import { BlockRenderer } from "~/blocks/block-renderer";
import { resolveLayout } from "~/blocks/layouts";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";

export default function Food() {
  useI18n();
  return (
    <Page title={t("Еда")} backTo="/">
      <BlockRenderer layout={resolveLayout("food")} />
    </Page>
  );
}
