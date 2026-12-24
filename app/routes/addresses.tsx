import { Button } from "~/components/button";
import { AddressOptions } from "~/features/account/address-options";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";
import { showSoon } from "~/stores/toast";

export default function Addresses() {
  useI18n();
  return (
    <Page title={t("Адреса")} backTo="/profile" className="max-w-3xl">
      <AddressOptions />
      <Button variant="secondary" onClick={showSoon}>
        {t("Добавить адрес")}
      </Button>
    </Page>
  );
}
