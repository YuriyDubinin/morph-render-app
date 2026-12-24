import { BlockRenderer } from "~/blocks/block-renderer";
import { resolveLayout } from "~/blocks/layouts";
import { Page } from "~/shell/page";

export default function Food() {
  return (
    <Page title="Еда" backTo="/">
      <BlockRenderer layout={resolveLayout("food")} />
    </Page>
  );
}
