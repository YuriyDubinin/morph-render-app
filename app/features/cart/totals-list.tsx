import type { CartTotals } from "~/features/cart/cart";
import { formatPrice } from "~/lib/format";

export function TotalsList({ totals }: { totals: CartTotals }) {
  return (
    <dl className="flex flex-col gap-2">
      <Row label="Товары и блюда" value={formatPrice(totals.items)} />
      <Row
        label="Доставка"
        value={totals.delivery === 0 ? "Бесплатно" : formatPrice(totals.delivery)}
      />
      {totals.discount > 0 ? (
        <Row label="Скидка по промокоду" value={`−${formatPrice(totals.discount)}`} />
      ) : null}
      <div className="mt-2 flex justify-between gap-4 border-t border-border pt-4 text-lg font-bold">
        <dt>Итого</dt>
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
