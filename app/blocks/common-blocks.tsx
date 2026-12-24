import { ChevronRight, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";

import type { Block } from "~/blocks/types";
import { Button } from "~/components/button";
import { Carousel, CarouselItem } from "~/components/carousel";
import { ChipGroup } from "~/components/chip-group";
import { tones } from "~/components/placeholder";
import { Section } from "~/components/section";
import { Skeleton } from "~/components/states";
import { useCategories, useCuisines, useOrders, useServiceCategories } from "~/data/queries";
import { orderStatus, VERTICAL_IDS, verticals } from "~/data/verticals";
import { useAddToCart } from "~/features/cart/use-add-to-cart";
import { cn } from "~/lib/cn";
import { formatPrice } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { AddressButton } from "~/shell/address-button";

/** Phones only: the desktop header has both the address and the search field. */
export function SearchEntryBlock({ block }: { block: Block<"search-entry"> }) {
  return (
    <div className="-mb-4 flex flex-col gap-1 lg:hidden">
      {block.variant === "with-address" ? <AddressButton /> : null}
      <Link
        to="/search"
        viewTransition
        className="flex h-12 items-center gap-3 rounded-xl border border-border bg-surface px-3 text-muted"
      >
        <Search aria-hidden="true" className="size-5" />
        {block.props.placeholder}
      </Link>
    </div>
  );
}

export function ActiveOrderBlock(_: { block: Block<"active-order"> }) {
  const orders = useOrders();

  if (orders.isPending) {
    return <Skeleton className="h-18" />;
  }

  const order = orders.data?.find((item) => item.state === "active");
  if (!order) {
    return null;
  }

  const { icon: Icon } = verticals[order.kind];

  return (
    <Link
      to={`/orders/${order.id}`}
      viewTransition
      className="flex h-18 items-center gap-3 rounded-xl border border-accent px-4"
    >
      <Icon aria-hidden="true" className="size-6 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{orderStatus(order)}</span>
        <span className="block truncate text-sm text-muted">{order.title}</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
    </Link>
  );
}

export function ServiceGridBlock({ block }: { block: Block<"service-grid"> }) {
  const isRow = block.variant === "row";

  return (
    <section aria-label={block.props.title}>
      <ul
        className={cn("grid gap-3 lg:grid-cols-4 lg:gap-4", isRow ? "grid-cols-4" : "grid-cols-2")}
      >
        {VERTICAL_IDS.map((id) => {
          const { name, href, icon: Icon } = verticals[id];
          return (
            <li key={id}>
              <Link
                to={href}
                viewTransition
                className={cn(
                  "flex rounded-2xl font-semibold transition-opacity hover:opacity-80",
                  isRow
                    ? "h-20 flex-col items-center justify-center gap-1 text-sm"
                    : "h-24 items-end justify-between p-4 text-lg",
                  tones[id],
                )}
              >
                {isRow ? null : name}
                <Icon
                  aria-hidden="true"
                  className={isRow ? "size-6" : "size-9"}
                  strokeWidth={1.5}
                />
                {isRow ? name : null}
              </Link>
            </li>
          );
        })}
      </ul>
      <Button asChild variant="secondary" className="mt-3 w-full lg:hidden">
        <Link to="/catalog" viewTransition>
          Все сервисы и категории
        </Link>
      </Button>
    </section>
  );
}

export function PromoCarouselBlock({ block }: { block: Block<"promo-carousel"> }) {
  return (
    <Carousel title={block.props.title}>
      {block.props.items.map((item) => (
        <CarouselItem key={item.id} className="w-72 lg:w-[25rem]">
          <Link
            to={item.href}
            viewTransition
            className={cn(
              "flex h-36 flex-col justify-between rounded-2xl p-4 -outline-offset-2",
              tones[item.tone],
            )}
          >
            <span className="text-xl font-bold tracking-tight">{item.title}</span>
            <span className="text-sm">{item.text}</span>
          </Link>
        </CarouselItem>
      ))}
    </Carousel>
  );
}

function formatCountdown(seconds: number): string {
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return parts.map((part) => String(part).padStart(2, "0")).join(":");
}

export function CountdownPromoBlock({ block }: { block: Block<"countdown-promo"> }) {
  const { title, text, href, durationMinutes } = block.props;
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);
  const isOver = secondsLeft <= 0;

  useEffect(() => {
    if (isOver) {
      return;
    }

    const timer = setInterval(() => setSecondsLeft((value) => value - 1), 1000);
    return () => clearInterval(timer);
  }, [isOver]);

  if (isOver) {
    return null;
  }

  return (
    <Link
      to={href}
      viewTransition
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-tone-shop p-4"
    >
      <span>
        <span className="block text-xl font-bold tracking-tight">{title}</span>
        <span className="block text-sm">{text}</span>
      </span>
      <span role="timer" className="text-2xl font-bold tabular-nums">
        {formatCountdown(secondsLeft)}
      </span>
    </Link>
  );
}

const chipSources = {
  cuisines: {
    useOptions: useCuisines,
    param: "cuisine",
    href: (id: string) => `/food?cuisine=${id}`,
  },
  "product-categories": {
    useOptions: useCategories,
    param: "category",
    href: (id: string) => `/shop/category/${id}`,
  },
  "service-categories": {
    useOptions: useServiceCategories,
    param: "category",
    href: (id: string) => `/services?category=${id}`,
  },
} as const;

export function CategoryChipsBlock({ block }: { block: Block<"category-chips"> }) {
  const { useOptions, param, href } = chipSources[block.props.source];
  const options = useOptions();
  const { params, set } = useUrlState();
  const selected = params.get(param);
  const listClass = "flex flex-wrap gap-2";

  return (
    <Section title={block.props.title}>
      {options.data ? (
        block.variant === "filter" ? (
          <ChipGroup
            label={block.props.title}
            options={options.data.map((option) => ({ value: option.id, label: option.name }))}
            value={selected ? [selected] : []}
            onChange={([value]) => set({ [param]: value ?? null })}
          />
        ) : (
          <ul className={listClass}>
            {options.data.map((option) => (
              <li key={option.id}>
                <Link
                  to={href(option.id)}
                  viewTransition
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-sm font-medium"
                >
                  {option.name}
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : (
        <Skeleton className="h-24 lg:h-11" />
      )}
    </Section>
  );
}

export function RepeatOrdersBlock({ block }: { block: Block<"repeat-orders"> }) {
  const orders = useOrders();
  const { addToCart, confirmation } = useAddToCart();
  const finished = orders.data
    ?.filter((order) => order.state === "completed")
    .slice(0, block.props.limit);

  if (finished?.length === 0 || orders.isError) {
    return null;
  }

  return (
    <Carousel title={block.props.title} moreHref="/orders?tab=history">
      {finished ? (
        finished.map((order) => {
          const { icon: Icon } = verticals[order.kind];
          const isCartOrder = order.lines.length > 0;

          return (
            <CarouselItem key={order.id} className="w-72">
              <div className="flex h-36 flex-col justify-between rounded-2xl border border-border p-4">
                <div className="flex gap-3">
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-muted" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{order.title}</p>
                    <p className="truncate text-sm text-muted">
                      {order.items.map((item) => item.title).join(", ")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{formatPrice(order.total)}</span>
                  {isCartOrder ? (
                    <Button
                      variant="secondary"
                      aria-label={`Повторить: ${order.title}`}
                      onClick={() => addToCart(order.lines)}
                    >
                      Повторить
                    </Button>
                  ) : (
                    <Button asChild variant="secondary">
                      <Link
                        to={order.repeatHref}
                        viewTransition
                        aria-label={`Повторить: ${order.title}`}
                      >
                        Повторить
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </CarouselItem>
          );
        })
      ) : (
        <CarouselItem className="w-72">
          <Skeleton className="h-36" />
        </CarouselItem>
      )}
      {confirmation}
    </Carousel>
  );
}
