import { ChevronRight, ReceiptText } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "~/components/badge";
import { Button } from "~/components/button";
import { ChipGroup } from "~/components/chip-group";
import { tones } from "~/components/placeholder";
import { EmptyState, QueryView, Skeleton } from "~/components/states";
import { Tabs } from "~/components/tabs";
import { useOrders } from "~/data/queries";
import type { Order } from "~/data/types";
import { orderStatus, VERTICAL_IDS, verticals } from "~/data/verticals";
import { cn } from "~/lib/cn";
import { formatDateTime, formatPrice } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { Page } from "~/shell/page";

export default function Orders() {
  const { params, set } = useUrlState();
  const kind = params.get("kind");

  return (
    <Page title="Заказы">
      <ChipGroup
        label="Тип заказа"
        options={VERTICAL_IDS.map((id) => ({ value: id, label: verticals[id].name }))}
        value={kind ? [kind] : []}
        onChange={([value]) => set({ kind: value ?? null })}
      />
      <Tabs
        label="Состояние заказов"
        value={params.get("tab") === "history" ? "history" : "active"}
        onChange={(value) => set({ tab: value === "history" ? value : null })}
        items={[
          { value: "active", label: "Активные", content: <OrderList kind={kind} isActive /> },
          {
            value: "history",
            label: "История",
            content: <OrderList kind={kind} isActive={false} />,
          },
        ]}
      />
    </Page>
  );
}

function OrderList({ kind, isActive }: { kind: string | null; isActive: boolean }) {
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
            title={isActive ? "Нет активных заказов" : "История пуста"}
            action={
              <Button asChild variant="secondary">
                <Link to="/catalog" viewTransition>
                  Выбрать сервис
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
  const { icon: Icon } = verticals[order.kind];

  return (
    <Link
      to={`/orders/${order.id}`}
      viewTransition
      className="flex items-center gap-3 rounded-2xl border border-border p-4"
    >
      <span
        className={cn("grid size-12 shrink-0 place-items-center rounded-xl", tones[order.kind])}
      >
        <Icon aria-hidden="true" className="size-6" strokeWidth={1.5} />
      </span>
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
