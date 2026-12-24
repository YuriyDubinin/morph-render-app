import { BlockRenderer } from "~/blocks/block-renderer";
import { resolveLayout } from "~/blocks/layouts";
import { Page } from "~/shell/page";

export default function Shop() {
  return (
    <Page title="Товары" backTo="/">
      <BlockRenderer layout={resolveLayout("shop")} />
    </Page>
  );
}
