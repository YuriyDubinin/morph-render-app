import { OptionRow } from "~/components/option-row";
import { QueryView, Skeleton } from "~/components/states";
import { usePaymentMethods } from "~/data/queries";
import { t, useI18n } from "~/i18n/translate";
import { usePreferences } from "~/stores/preferences";

/** Demo methods only: the skeleton must never ask for real card details. */
export function PaymentOptions() {
  useI18n();
  const payments = usePaymentMethods();
  const paymentId = usePreferences((state) => state.paymentId);
  const setPayment = usePreferences((state) => state.setPayment);

  return (
    <QueryView query={payments} skeleton={<Skeleton className="h-44" />}>
      {(methods) => (
        <fieldset>
          <legend className="mb-1 text-sm text-muted">
            {t("Демонстрация: деньги не списываются")}
          </legend>
          {methods.map((method) => (
            <OptionRow
              key={method.id}
              type="radio"
              name="payment"
              checked={method.id === paymentId}
              onChange={() => setPayment(method.id)}
            >
              {method.name}
            </OptionRow>
          ))}
        </fieldset>
      )}
    </QueryView>
  );
}
