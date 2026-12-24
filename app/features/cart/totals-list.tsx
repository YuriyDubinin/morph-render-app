import type { CartTotals } from "~/features/cart/cart";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";

export function TotalsList({ totals }: { totals: CartTotals }) {
  useI18n();
  return (
    <dl className="flex flex-col gap-2">
      <Row label={t("Товары и блюда")} value={formatPrice(totals.items)} />
      <Row
        label={t("Доставка")}
        value={totals.delivery === 0 ? t("Бесплатно") : formatPrice(totals.delivery)}
      />
      {totals.discount > 0 ? (
        <Row label={t("Скидка по промокоду")} value={`−${formatPrice(totals.discount)}`} />
      ) : null}
      <div className="mt-2 flex justify-between gap-4 border-t border-border pt-4 text-lg font-bold">
        <dt>{t("Итого")}</dt>
        <dd>{formatPrice(totals.total)}</dd>
      </div>
    </dl>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
