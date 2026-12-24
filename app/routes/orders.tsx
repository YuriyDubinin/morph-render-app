import { ChevronRight, ReceiptText } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "~/components/badge";
import { Button } from "~/components/button";
import { ChipGroup } from "~/components/chip-group";
import { Picture } from "~/components/picture";
import { EmptyState, QueryView, Skeleton } from "~/components/states";
import { Tabs } from "~/components/tabs";
import { useOrders } from "~/data/queries";
import type { Order } from "~/data/types";
import { orderStatus, VERTICAL_IDS, verticals } from "~/data/verticals";
import { t, useI18n } from "~/i18n/translate";
import { formatDateTime, formatPrice } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { Page } from "~/shell/page";

export default function Orders() {
  useI18n();
  const { params, set } = useUrlState();
  const kind = params.get("kind");

  return (
    <Page title={t("Заказы")}>
      <ChipGroup
        label={t("Тип заказа")}
        options={VERTICAL_IDS.map((id) => ({ value: id, label: t(verticals[id].name) }))}
        value={kind ? [kind] : []}
        onChange={([value]) => set({ kind: value ?? null })}
      />
      <Tabs
        label={t("Состояние заказов")}
        value={params.get("tab") === "history" ? "history" : "active"}
        onChange={(value) => set({ tab: value === "history" ? value : null })}
        items={[
          { value: "active", label: t("Активные"), content: <OrderList kind={kind} isActive /> },
          {
            value: "history",
            label: t("История"),
            content: <OrderList kind={kind} isActive={false} />,
          },
        ]}
      />
    </Page>
  );
}

function OrderList({ kind, isActive }: { kind: string | null; isActive: boolean }) {
  useI18n();
  const orders = useOrders();

  return (
    <QueryView query={orders} skeleton={<Skeleton className="h-64" />}>
      {(list) => {
        const visible = list.filter(
          (order) => (order.state === "active") === isActive && (!kind || order.kind === kind),
        );

        return visible.length > 0 ? (
          <ul className="grid gap-3 lg:grid-cols-2">
            {visible.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={ReceiptText}
            title={isActive ? t("Нет активных заказов") : t("История пуста")}
            action={
              <Button asChild variant="secondary">
                <Link to="/catalog" viewTransition>
                  {t("Выбрать сервис")}
                </Link>
              </Button>
            }
          />
        );
      }}
    </QueryView>
  );
}

function OrderCard({ order }: { order: Order }) {
  useI18n();
  return (
    <Link
      to={`/orders/${order.id}`}
      viewTransition
      className="flex items-center gap-3 rounded-2xl border border-border p-4"
    >
      <Picture
        photo={order.items.find((item) => item.photo)?.photo}
        icon={verticals[order.kind].icon}
        tone={order.kind}
        ratio="square"
        sizes="4rem"
        className="size-16 shrink-0"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{order.title}</span>
        <span className="block text-sm text-muted">{formatDateTime(order.createdAt)}</span>
        <span className="mt-1 flex flex-wrap items-center gap-2">
          <Badge variant={order.state === "cancelled" ? "danger" : "neutral"}>
            {orderStatus(order)}
          </Badge>
          <span className="text-sm font-medium">{formatPrice(order.total)}</span>
        </span>
      </span>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
    </Link>
  );
}
