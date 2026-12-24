import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { Button } from "~/components/button";
import { Field } from "~/components/field";
import { Section } from "~/components/section";
import { EmptyState } from "~/components/states";
import {
  type CartGroup,
  type CartLine,
  cartTotals,
  checkoutLines,
  groupLines,
  missingForMinOrder,
} from "~/features/cart/cart";
import { LineRow } from "~/features/cart/line-row";
import { TotalsList } from "~/features/cart/totals-list";
import { formatPrice } from "~/lib/format";
import { Page } from "~/shell/page";
import { useCart } from "~/stores/cart";

export default function Cart() {
  const lines = useCart((state) => state.lines);
  const food = lines.filter((line) => line.group.kind === "food");
  const goods = lines.filter((line) => line.group.kind === "shop");

  return (
    <Page title="Корзина" backTo="/">
      {lines.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="В корзине пусто"
          text="Добавьте блюда или товары, и они появятся здесь."
          action={
            <Button asChild>
              <Link to="/catalog" viewTransition>
                Перейти в каталог
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <PromoForm />
          {food.length > 0 ? <CartPart title="Еда" kind="food" lines={food} /> : null}
          {goods.length > 0 ? <CartPart title="Товары" kind="shop" lines={goods} /> : null}
        </>
      )}
    </Page>
  );
}

function PromoForm() {
  const promoCode = useCart((state) => state.promoCode);
  const applyPromo = useCart((state) => state.applyPromo);
  const [code, setCode] = useState(promoCode);
  const [error, setError] = useState<string>();

  return (
    <form
      className="max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        const isValid = applyPromo(code);
        setError(isValid || !code.trim() ? undefined : "Такого промокода нет");
      }}
    >
      <div className="flex items-start gap-3">
        <Field
          label="Промокод"
          placeholder="Например, MORPH10"
          autoComplete="off"
          value={code}
          error={error}
          onChange={(event) => setCode(event.target.value)}
        />
        <Button type="submit" variant="secondary" className="mt-6 min-h-12">
          Применить
        </Button>
      </div>
      <p role="status" className="mt-1 text-sm text-success">
        {promoCode ? `Код ${promoCode} применён` : ""}
      </p>
    </form>
  );
}

interface CartPartProps {
  title: string;
  kind: CartGroup["kind"];
  lines: CartLine[];
}

/** Food and goods are delivered differently, so each part has its own checkout. */
function CartPart({ title, kind, lines }: CartPartProps) {
  const promoCode = useCart((state) => state.promoCode);
  const setSelected = useCart((state) => state.setSelected);
  const chosen = checkoutLines(lines, kind);
  const missing = missingForMinOrder(chosen);

  return (
    <Section title={title}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
        <div className="flex flex-col gap-4">
          {groupLines(lines).map(({ group, lines: groupItems }) => (
            <div key={group.id} className="rounded-2xl border border-border p-4">
              <h3 className="font-semibold">
                <Link
                  to={kind === "food" ? `/food/${group.id}` : `/shop/store/${group.id}`}
                  viewTransition
                  className="inline-flex min-h-11 items-center"
                >
                  {group.name}
                </Link>
              </h3>
              <ul className="divide-y divide-border">
                {groupItems.map((line) => (
                  <LineRow
                    key={line.key}
                    line={line}
                    leading={
                      kind === "shop" ? (
                        <label className="-mt-2 -ml-2 grid size-11 shrink-0 cursor-pointer place-items-center">
                          <span className="sr-only">Выбрать: {line.title}</span>
                          <input
                            type="checkbox"
                            checked={line.selected}
                            onChange={(event) => setSelected(line.key, event.target.checked)}
                            className="size-5 accent-accent"
                          />
                        </label>
                      ) : null
                    }
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="self-start rounded-2xl bg-surface p-4">
          <TotalsList totals={cartTotals(chosen, promoCode)} />
          <div className="mt-4">
            {chosen.length === 0 || missing > 0 ? (
              <>
                <Button disabled className="w-full">
                  Оформить
                </Button>
                <p className="mt-2 text-center text-sm text-muted">
                  {missing > 0
                    ? `До минимального заказа не хватает ${formatPrice(missing)}`
                    : "Выберите хотя бы один товар"}
                </p>
              </>
            ) : (
              <Button asChild className="w-full">
                <Link to={`/checkout?kind=${kind}`} viewTransition>
                  Оформить
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
