import { Check } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "~/components/button";
import { ConfirmSheet } from "~/components/lazy-sheet";
import { Picture } from "~/components/picture";
import { Section } from "~/components/section";
import { useCancelOrder, useOrder } from "~/data/queries";
import type { Order } from "~/data/types";
import { ORDER_STEPS, orderStatus, verticals } from "~/data/verticals";
import { useAddToCart } from "~/features/cart/use-add-to-cart";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { formatDate, formatDateTime, formatPrice } from "~/lib/format";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page } from "~/shell/page";
import { useToast } from "~/stores/toast";

import type { Route } from "./+types/order";

export default function OrderPage({ params }: Route.ComponentProps) {
  useI18n();
  const order = useOrder(params.orderId);

  return order.data ? (
    <OrderView order={order.data} />
  ) : (
    <EntityFallback query={order} backTo="/orders" notFoundTitle={t("Заказ не найден")} />
  );
}

function OrderView({ order }: { order: Order }) {
  useI18n();
  const { addToCart, confirmation } = useAddToCart();

  return (
    <Page title={t("Заказ № {0}", order.id)} backTo="/orders">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-2xl font-bold tracking-tight">{orderStatus(order)}</p>
            <p className="text-muted">
              {order.title}, {formatDateTime(order.createdAt)}
            </p>
          </div>
          {order.state === "cancelled" ? null : <Progress order={order} />}
          <Section title={t("Состав")}>
            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-start gap-4 py-3">
                  {item.photo ? (
                    <Picture
                      photo={item.photo}
                      icon={verticals[order.kind].icon}
                      tone={order.kind}
                      ratio="square"
                      sizes="3.5rem"
                      className="size-14 shrink-0"
                    />
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="block">
                      {item.title}
                      {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                    </span>
                    {item.details ? (
                      <span className="block text-sm text-muted">{item.details}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 font-medium">
                    {item.price > 0 ? formatPrice(item.price) : t("Бесплатно")}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        </div>
        <div className="flex flex-col gap-4 self-start rounded-2xl bg-surface p-4 lg:p-6">
          <dl className="flex flex-col gap-3">
            <Detail
              label={order.kind === "taxi" ? t("Маршрут") : t("Адрес")}
              value={order.address}
            />
            <Detail label={t("Оплата")} value={order.payment} />
            {order.comment ? <Detail label={t("Комментарий")} value={order.comment} /> : null}
            <Detail
              label={t("Итого")}
              value={order.total > 0 ? formatPrice(order.total) : t("Бесплатно")}
            />
          </dl>
          {order.lines.length > 0 ? (
            <Button onClick={() => addToCart(order.lines)}>{t("Повторить заказ")}</Button>
          ) : (
            <Button asChild>
              <Link to={order.repeatHref} viewTransition>
                {t("Повторить заказ")}
              </Link>
            </Button>
          )}
          <Button asChild variant="secondary" className="bg-canvas">
            <Link to="/messages/support" viewTransition>
              {t("Помощь с заказом")}
            </Link>
          </Button>
          <CancelBooking order={order} />
        </div>
      </div>
      {confirmation}
    </Page>
  );
}

/** Only bookings with free cancellation have `cancelUntil`. */
function CancelBooking({ order }: { order: Order }) {
  useI18n();
  const [isAsking, setIsAsking] = useState(false);
  const cancelOrder = useCancelOrder();
  const showToast = useToast((state) => state.show);

  if (order.state !== "active" || !order.cancelUntil) {
    return null;
  }

  const until = formatDate(order.cancelUntil.slice(0, 10));

  return (
    <>
      <p className="text-sm text-muted">{t("Бесплатная отмена до {0} включительно.", until)}</p>
      <Button
        variant="secondary"
        className="bg-canvas text-danger"
        disabled={cancelOrder.isPending}
        onClick={() => setIsAsking(true)}
      >
        {t("Отменить бронь")}
      </Button>
      {isAsking ? (
        <ConfirmSheet
          open
          onOpenChange={setIsAsking}
          title={t("Отменить бронь?")}
          description={t("{0}: номер освободится сразу, вернуть бронь будет нельзя.", order.title)}
          confirmLabel={t("Да, отменить")}
          onConfirm={() =>
            cancelOrder.mutate(order.id, {
              onSuccess: () => showToast(t("Бронь отменена")),
              onError: () => showToast(t("Отменить уже нельзя, напишите в поддержку")),
            })
          }
        />
      ) : null}
    </>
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
  useI18n();
  return (
    <ol aria-label={t("Ход заказа")} className="flex flex-col gap-3">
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
            {t(name)}
          </li>
        );
      })}
    </ol>
  );
}
