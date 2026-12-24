import { Link } from "react-router";
import { Button } from "~/components/button";
import { type CartLine, linesPrice, missingForMinOrder } from "~/features/cart/cart";
import { LineRow } from "~/features/cart/line-row";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";

/** Desktop side column with the current order of the venue. */
export function VenueCart({ lines }: { lines: CartLine[] }) {
  useI18n();
  const missing = missingForMinOrder(lines);

  return (
    <aside
      aria-label={t("Ваш заказ")}
      className="sticky top-[calc(var(--bar)+1.5rem)] hidden max-h-[calc(100dvh-var(--bar)-3rem)] flex-col self-start rounded-2xl border border-border p-4 lg:flex"
    >
      <h2 className="text-lg font-bold">{t("Ваш заказ")}</h2>
      {lines.length === 0 ? (
        <p className="py-8 text-center text-muted">{t("Добавьте блюда из меню")}</p>
      ) : (
        <>
          <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
            {lines.map((line) => (
              <LineRow key={line.key} line={line} />
            ))}
          </ul>
          <div className="border-t border-border pt-4">
            {missing > 0 ? (
              <p className="text-center text-sm text-muted">
                {t("До минимального заказа не хватает {0}", formatPrice(missing))}
              </p>
            ) : (
              <Button asChild className="w-full">
                <Link to="/checkout?kind=food" viewTransition>
                  {t("Оформить")} · {formatPrice(linesPrice(lines))}
                </Link>
              </Button>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
