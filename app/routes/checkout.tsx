import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "~/components/button";
import { Field } from "~/components/field";
import { RadioChips } from "~/components/radio-chips";
import { Section } from "~/components/section";
import { EmptyState } from "~/components/states";
import { useAddress, useCreateOrder, usePaymentMethods } from "~/data/queries";
import { AddressOptions } from "~/features/account/address-options";
import { PaymentOptions } from "~/features/account/payment-options";
import {
  type CartGroup,
  cartTotals,
  checkoutLines,
  groupLines,
  missingForMinOrder,
} from "~/features/cart/cart";
import { TotalsList } from "~/features/cart/totals-list";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";
import { Page, StickyBar } from "~/shell/page";
import { useCart, useCartLines } from "~/stores/cart";
import { usePreferences } from "~/stores/preferences";
import { useToast } from "~/stores/toast";

const DELIVERY_SLOTS: Record<CartGroup["kind"], string[]> = {
  food: ["Как можно скорее", "Через час", "Через два часа"],
  shop: ["Завтра, 10–14", "Завтра, 14–18", "Послезавтра, 10–18"],
};

export default function Checkout() {
  useI18n();
  const [searchParams] = useSearchParams();
  const kind: CartGroup["kind"] = searchParams.get("kind") === "food" ? "food" : "shop";
  const cart = useCartLines();
  const promoCode = useCart((state) => state.promoCode);
  const lines = checkoutLines(cart, kind);
  const totals = cartTotals(lines, promoCode);

  const address = useAddress(usePreferences((state) => state.addressId)).data;
  const payments = usePaymentMethods();
  const paymentId = usePreferences((state) => state.paymentId);
  const payment = payments.data?.find((method) => method.id === paymentId);
  const slots = DELIVERY_SLOTS[kind];
  const [slot, setSlot] = useState(slots[0] ?? "");
  const [comment, setComment] = useState("");

  const createOrder = useCreateOrder();
  const showToast = useToast((state) => state.show);
  const navigate = useNavigate();
  // Stays busy after success too, until the order page replaces this one.
  const isBusy = createOrder.isPending || createOrder.isSuccess;

  if (!isBusy && (lines.length === 0 || missingForMinOrder(lines) > 0)) {
    return (
      <Page title={t("Оформление")} backTo="/cart">
        <EmptyState
          title={t("Пока нечего оформлять")}
          text={t("Проверьте корзину: возможно, товары не выбраны или сумма меньше минимальной.")}
          action={
            <Button asChild>
              <Link to="/cart" viewTransition>
                {t("Открыть корзину")}
              </Link>
            </Button>
          }
        />
      </Page>
    );
  }

  function placeOrder() {
    if (isBusy || !address || !payment) {
      return;
    }

    const groups = groupLines(lines);
    const [firstGroup] = groups;

    createOrder.mutate(
      {
        kind,
        title:
          groups.length === 1 && firstGroup
            ? firstGroup.group.name
            : `Заказ из ${groups.length} магазинов`,
        state: "active",
        step: 0,
        items: lines.map((line) => ({
          id: line.key,
          title: line.title,
          details: line.details,
          quantity: line.quantity,
          price: line.unitPrice * line.quantity,
          photo: line.photo,
        })),
        total: totals.total,
        address: address.line,
        payment: payment.name,
        comment: [slot, comment.trim()].filter(Boolean).join(" · "),
        repeatHref: kind === "food" ? `/food/${firstGroup?.group.id}` : "/shop",
        lines,
      },
      {
        onSuccess: async (order) => {
          await navigate(`/orders/${order.id}`, { replace: true, viewTransition: true });
          // Only what was ordered leaves the cart.
          useCart.getState().remove(lines.map((line) => line.key));
        },
        onError: () => showToast(t("Не удалось оформить заказ, попробуйте ещё раз")),
      },
    );
  }

  const submit = (
    <Button className="flex-1" disabled={isBusy || !address || !payment} onClick={placeOrder}>
      {isBusy ? t("Оформляем…") : t("Заказать · {0}", formatPrice(totals.total))}
    </Button>
  );

  return (
    <Page title={t("Оформление")} backTo="/cart">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-6">
          <Section title={t("Адрес")}>
            <AddressOptions />
          </Section>
          <Section title={t("Время доставки")}>
            <RadioChips
              label={t("Время доставки")}
              hideLabel
              options={slots.map((item) => ({ value: item, label: t(item) }))}
              value={slot}
              onChange={setSlot}
            />
          </Section>
          <Section title={t("Оплата")}>
            <PaymentOptions />
          </Section>
          <Field
            label={t("Комментарий")}
            placeholder={t("Подъезд, этаж, домофон")}
            maxLength={200}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>
        <aside
          aria-label={t("Ваш заказ")}
          className="self-start rounded-2xl bg-surface p-4 lg:sticky lg:top-[calc(var(--bar)+1.5rem)] lg:p-6"
        >
          <h2 className="mb-3 text-lg font-bold">{t("Ваш заказ")}</h2>
          <ul className="mb-4 flex flex-col gap-2">
            {lines.map((line) => (
              <li key={line.key} className="flex justify-between gap-4 text-sm">
                <span>
                  {line.title} × {line.quantity}
                </span>
                <span className="shrink-0">{formatPrice(line.unitPrice * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <TotalsList totals={totals} />
          <div className="mt-6 hidden lg:flex">{submit}</div>
        </aside>
      </div>
      <StickyBar>{submit}</StickyBar>
    </Page>
  );
}
