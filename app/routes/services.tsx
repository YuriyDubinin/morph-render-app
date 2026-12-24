import { BlockRenderer } from "~/blocks/block-renderer";
import { resolveLayout } from "~/blocks/layouts";
import { Page } from "~/shell/page";

export default function Services() {
  return (
    <Page title="Услуги" backTo="/">
      <BlockRenderer layout={resolveLayout("services")} />
    </Page>
  );
}
