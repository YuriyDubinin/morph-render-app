import { Button } from "~/components/button";
import { PaymentOptions } from "~/features/account/payment-options";
import { t, useI18n } from "~/i18n/translate";
import { Page } from "~/shell/page";
import { showSoon } from "~/stores/toast";

export default function Payments() {
  useI18n();
  return (
    <Page title={t("Способы оплаты")} backTo="/profile" className="max-w-3xl">
      <PaymentOptions />
      <Button variant="secondary" onClick={showSoon}>
        {t("Добавить способ оплаты")}
      </Button>
    </Page>
  );
}
