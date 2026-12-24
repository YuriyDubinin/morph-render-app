import { Check } from "lucide-react";
import { Link } from "react-router";

import { Button } from "~/components/button";
import { Section } from "~/components/section";
import { useOrder } from "~/data/queries";
import type { Order } from "~/data/types";
import { ORDER_STEPS, orderStatus } from "~/data/verticals";
import { useAddToCart } from "~/features/cart/use-add-to-cart";
import { cn } from "~/lib/cn";
import { formatDateTime, formatPrice } from "~/lib/format";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page } from "~/shell/page";

import type { Route } from "./+types/order";

export default function OrderPage({ params }: Route.ComponentProps) {
  const order = useOrder(params.orderId);

  return order.data ? (
    <OrderView order={order.data} />
  ) : (
    <EntityFallback query={order} backTo="/orders" notFoundTitle="Заказ не найден" />
  );
}

function OrderView({ order }: { order: Order }) {
  const { addToCart, confirmation } = useAddToCart();

  return (
    <Page title={`Заказ № ${order.id}`} backTo="/orders">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-2xl font-bold tracking-tight">{orderStatus(order)}</p>
            <p className="text-muted">
              {order.title}, {formatDateTime(order.createdAt)}
            </p>
          </div>
          {order.state === "cancelled" ? null : <Progress order={order} />}
          <Section title="Состав">
            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-3">
                  <span>
                    <span className="block">
                      {item.title}
                      {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                    </span>
                    {item.details ? (
                      <span className="block text-sm text-muted">{item.details}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 font-medium">{formatPrice(item.price)}</span>
                </li>
              ))}
            </ul>
          </Section>
        </div>
        <div className="flex flex-col gap-4 self-start rounded-2xl bg-surface p-4 lg:p-6">
          <dl className="flex flex-col gap-3">
            <Detail label={order.kind === "taxi" ? "Маршрут" : "Адрес"} value={order.address} />
            <Detail label="Оплата" value={order.payment} />
            {order.comment ? <Detail label="Комментарий" value={order.comment} /> : null}
            <Detail label="Итого" value={formatPrice(order.total)} />
          </dl>
          {order.lines.length > 0 ? (
            <Button onClick={() => addToCart(order.lines)}>Повторить заказ</Button>
          ) : (
            <Button asChild>
              <Link to={order.repeatHref} viewTransition>
                Повторить заказ
              </Link>
            </Button>
          )}
          <Button asChild variant="secondary" className="bg-canvas">
            <Link to="/messages/support" viewTransition>
              Помощь с заказом
            </Link>
          </Button>
        </div>
      </div>
      {confirmation}
    </Page>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

function Progress({ order }: { order: Order }) {
  return (
    <ol aria-label="Ход заказа" className="flex flex-col gap-3">
      {ORDER_STEPS[order.kind].map((name, index) => {
        const isDone = index <= order.step;
        return (
          <li
            key={name}
            aria-current={index === order.step ? "step" : undefined}
            className={cn("flex items-center gap-3", isDone ? "font-medium" : "text-muted")}
          >
            <span
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full border",
                isDone ? "border-accent bg-accent text-on-accent" : "border-border",
              )}
            >
              {isDone ? <Check aria-hidden="true" className="size-4" /> : null}
            </span>
            {name}
          </li>
        );
      })}
    </ol>
  );
}
