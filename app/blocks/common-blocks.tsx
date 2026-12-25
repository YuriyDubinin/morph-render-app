import { ChevronRight, Search } from "lucide-react";
import { Link } from "react-router";
import type { Block } from "~/blocks/types";
import { Button } from "~/components/button";
import { Carousel, CarouselItem } from "~/components/carousel";
import { ChipGroup } from "~/components/chip-group";
import { PhotoBanner } from "~/components/photo-banner";
import { Picture } from "~/components/picture";
import { Section } from "~/components/section";
import { ServiceTile } from "~/components/service-tile";
import { Skeleton } from "~/components/states";
import {
  useCategories,
  useCuisines,
  useOrders,
  usePlaces,
  useServiceCategories,
} from "~/data/queries";
import type { PhotoOption, Vertical } from "~/data/types";
import { orderStatus, VERTICAL_IDS, verticals } from "~/data/verticals";
import { useAddToCart } from "~/features/cart/use-add-to-cart";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { formatPrice } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { YukaBar } from "~/scene/yuka-bar";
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

export function YukaBarBlock(_: { block: Block<"yuka-bar"> }) {
  return (
    // Above the neighbours: the panel under the line covers them.
    <div className="relative z-10 -mb-4 flex flex-col gap-1 lg:mb-0">
      <AddressButton className="lg:hidden" />
      <YukaBar />
    </div>
  );
}

export function ActiveOrderBlock(_: { block: Block<"active-order"> }) {
  useI18n();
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

/** Five tiles without a gap: two wide ones and three narrow ones on phones, one row on desktop. */
const WIDE_TILES = 2;

export function ServiceGridBlock({ block }: { block: Block<"service-grid"> }) {
  useI18n();
  const isRow = block.variant === "row";

  return (
    <section aria-label={block.props.title}>
      <ul
        className={cn(
          "grid lg:grid-cols-5 lg:gap-4",
          isRow ? "grid-cols-5 gap-2" : "grid-cols-6 gap-3",
        )}
      >
        {VERTICAL_IDS.map((id, index) => {
          const isWide = index < WIDE_TILES;
          return (
            <li
              key={id}
              className={cn(!isRow && (isWide ? "col-span-3" : "col-span-2"), "lg:col-span-1")}
            >
              <ServiceTile id={id} size={isRow ? "mini" : isWide ? "wide" : "small"} />
            </li>
          );
        })}
      </ul>
      <Button asChild variant="secondary" className="mt-3 w-full lg:hidden">
        <Link to="/catalog" viewTransition>
          {t("Все сервисы и категории")}
        </Link>
      </Button>
    </section>
  );
}

export function PromoCarouselBlock({ block }: { block: Block<"promo-carousel"> }) {
  return (
    <Carousel title={block.props.title}>
      {block.props.items.map((item, index) => (
        <CarouselItem key={item.id} className="w-72 lg:w-[25rem]">
          <Link to={item.href} viewTransition className="block rounded-2xl">
            <PhotoBanner
              photo={item.photo}
              tone={item.tone}
              sizes="(min-width: 64rem) 25rem, 18rem"
              // Only the first banner is surely on the first screen.
              priority={index === 0}
              className="h-48 lg:h-56"
            >
              <span className="block text-lg leading-tight font-bold tracking-tight">
                {item.title}
              </span>
              <span className="mt-1 block text-sm">{item.text}</span>
            </PhotoBanner>
          </Link>
        </CarouselItem>
      ))}
    </Carousel>
  );
}

/** `skeleton` is the usual height of the chips, so the list below does not jump. */
const chipSources = {
  cuisines: {
    useOptions: useCuisines,
    param: "cuisine",
    skeleton: "h-37 md:h-11",
    tone: "food",
    href: (id: string) => `/food?cuisine=${id}`,
  },
  "product-categories": {
    useOptions: useCategories,
    param: "category",
    tone: "shop",
    skeleton: "h-37 md:h-11",
    href: (id: string) => `/shop/category/${id}`,
  },
  "service-categories": {
    useOptions: useServiceCategories,
    param: "category",
    tone: "services",
    skeleton: "h-37 md:h-11",
    href: (id: string) => `/services?category=${id}`,
  },
  places: {
    useOptions: usePlaces,
    param: "place",
    tone: "stays",
    skeleton: "h-24 md:h-11",
    href: (id: string) => `/stays?place=${id}`,
  },
} as const;

function ChipPhoto({ option, tone }: { option: PhotoOption; tone: Vertical }) {
  return (
    <Picture
      photo={option.photo}
      icon={verticals[tone].icon}
      tone={tone}
      ratio="square"
      sizes="2rem"
      className="-ml-2.5 size-8 shrink-0 rounded-full"
    />
  );
}

export function CategoryChipsBlock({ block }: { block: Block<"category-chips"> }) {
  const { useOptions, param, tone, skeleton, href } = chipSources[block.props.source];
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
            options={options.data.map((option) => ({
              value: option.id,
              label: option.name,
              leading: <ChipPhoto option={option} tone={tone} />,
            }))}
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
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium"
                >
                  <ChipPhoto option={option} tone={tone} />
                  {option.name}
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : (
        <Skeleton className={skeleton} />
      )}
    </Section>
  );
}

export function RepeatOrdersBlock({ block }: { block: Block<"repeat-orders"> }) {
  useI18n();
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
          const isCartOrder = order.lines.length > 0;

          return (
            <CarouselItem key={order.id} className="w-72">
              <div className="flex h-36 flex-col justify-between rounded-2xl border border-border p-4">
                <div className="flex gap-3">
                  <Picture
                    photo={order.items.find((item) => item.photo)?.photo}
                    icon={verticals[order.kind].icon}
                    tone={order.kind}
                    ratio="square"
                    sizes="3rem"
                    className="size-12 shrink-0"
                  />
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
                      aria-label={t("Повторить: {0}", order.title)}
                      onClick={() => addToCart(order.lines)}
                    >
                      {t("Повторить")}
                    </Button>
                  ) : (
                    <Button asChild variant="secondary">
                      <Link
                        to={order.repeatHref}
                        viewTransition
                        aria-label={t("Повторить: {0}", order.title)}
                      >
                        {t("Повторить")}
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
