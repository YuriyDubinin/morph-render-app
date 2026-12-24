import { Button } from "~/components/button";
import { AddressOptions } from "~/features/account/address-options";
import { Page } from "~/shell/page";
import { showSoon } from "~/stores/toast";

export default function Addresses() {
  return (
    <Page title="Адреса" backTo="/profile" className="max-w-3xl">
      <AddressOptions />
      <Button variant="secondary" onClick={showSoon}>
        Добавить адрес
      </Button>
    </Page>
  );
}
