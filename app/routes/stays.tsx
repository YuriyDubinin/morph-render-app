import { BlockRenderer } from "~/blocks/block-renderer";
import { resolveLayout } from "~/blocks/layouts";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";

// Blocks are lazy for other screens; here they come with the page, so nothing jumps in later.
import "~/blocks/stay-blocks";

export default function Stays() {
  useI18n();
  return (
    <Page title={t("Отели")} backTo="/">
      <BlockRenderer layout={resolveLayout("stays")} />
    </Page>
  );
}
