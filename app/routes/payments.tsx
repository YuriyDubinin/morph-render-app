import { Button } from "~/components/button";
import { PaymentOptions } from "~/features/account/payment-options";
import { Page } from "~/shell/page";
import { showSoon } from "~/stores/toast";

export default function Payments() {
  return (
    <Page title="Способы оплаты" backTo="/profile" className="max-w-3xl">
      <PaymentOptions />
      <Button variant="secondary" onClick={showSoon}>
        Добавить способ оплаты
      </Button>
    </Page>
  );
}
