import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Link } from "react-router";
import type { Block } from "~/blocks/types";
import { type Item, keyOf, nameOf, priceOf, ratingOf, useItems } from "~/blocks/use-items";
import { CardGridSkeleton, GRID_CLASS } from "~/components/card-grid";
import { ChipGroup } from "~/components/chip-group";
import { Rating } from "~/components/rating";
import { Section } from "~/components/section";
import { DishCard } from "~/features/food/dish-card";
import { VenueCard } from "~/features/food/venue-card";
import { ProviderCard } from "~/features/services/provider-card";
import { ProductCard } from "~/features/shop/product-card";
import { StayCard } from "~/features/stays/stay-card";
import { useTrip } from "~/features/stays/use-trip";
import { localize, t, useI18n } from "~/i18n/translate";
import { formatMinutes, formatPrice } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { appear, moveSpring } from "~/motion/tokens";
import { useEntrance } from "~/motion/wave";

const ORDERS = [
  { value: "cheap", label: "Дешевле" },
  { value: "rating", label: "Выше рейтинг" },
];
/** A shorter list is seen whole anyway. */
const MIN_TO_ORDER = 4;

function ItemCard({ item }: { item: Item }) {
  const { params } = useUrlState();
  const { trip } = useTrip();

  switch (item.kind) {
    case "venue":
      return <VenueCard venue={item.data} />;
    case "dish":
      return <DishCard item={item.data} />;
    case "product":
      return <ProductCard product={item.data} />;
    case "provider":
      return <ProviderCard provider={item.data} />;
    case "stay":
      return <StayCard stay={item.data} trip={params.has("in") ? trip : undefined} />;
  }
}

function sortItems(items: Item[], order: string | null): Item[] {
  if (order === "cheap") {
    const last = Number.POSITIVE_INFINITY;
    return [...items].sort((a, b) => (priceOf(a) ?? last) - (priceOf(b) ?? last));
  }
  return order === "rating"
    ? [...items].sort((a, b) => (ratingOf(b) ?? 0) - (ratingOf(a) ?? 0))
    : items;
}

export function PicksBlock({ block }: { block: Block<"picks"> }) {
  useI18n();
  const items = useItems(block.props.items);
  const { params, set } = useUrlState();
  const enter = useEntrance();

  if (!items) {
    return <CardGridSkeleton />;
  }
  if (items.length === 0) {
    return null;
  }

  const has = { cheap: priceOf, rating: ratingOf };
  const orders = ORDERS.filter(({ value }) =>
    items.every((item) => has[value as keyof typeof has](item) !== undefined),
  );
  const order = params.get("order");

  return (
    <Section title={block.props.title}>
      {items.length >= MIN_TO_ORDER && orders.length > 0 ? (
        <ChipGroup
          label={t("Порядок")}
          options={localize(orders)}
          value={order ? [order] : []}
          onChange={([value]) => set({ order: value ?? null })}
          className="mb-4"
        />
      ) : null}
      <ul className={GRID_CLASS}>
        <AnimatePresence mode="popLayout">
          {sortItems(items, order).map((item, index) => (
            <m.li
              key={keyOf(item)}
              // The same thing on the next screen flies to its new place.
              layoutId={keyOf(item)}
              layout="position"
              variants={appear}
              initial="hidden"
              animate="shown"
              exit="gone"
              custom={enter(index)}
              transition={{ layout: moveSpring }}
            >
              <ItemCard item={item} />
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    </Section>
  );
}

const HREFS = { venue: "/food", product: "/shop/product", provider: "/services", stay: "/stays" };

export function hrefOf(item: Item): string {
  return item.kind === "dish"
    ? `/food/${item.data.venueId}?dish=${item.data.dish.id}`
    : `${HREFS[item.kind]}/${item.data.id}`;
}

function factsOf(item: Item): [name: string, value: string][] {
  const price = priceOf(item);
  const facts: [string, string | undefined][] = [
    [t("Цена"), price === undefined ? undefined : formatPrice(price)],
  ];
  switch (item.kind) {
    case "venue":
      facts.push(
        [t("Доставка"), t("{0} мин", item.data.minutes.join("–"))],
        [t("Минимальный заказ"), formatPrice(item.data.minOrder)],
      );
      break;
    case "dish":
      facts.push([t("Порция"), item.data.dish.weight], [t("Заведение"), item.data.venueName]);
      break;
    case "product":
      facts.push([t("Наличие"), item.data.inStock ? t("Есть") : t("Нет в наличии")]);
      break;
    case "provider":
      facts.push(
        [t("Время"), formatMinutes(Math.min(...item.data.services.map((it) => it.minutes)))],
        [t("Часы работы"), item.data.hours],
      );
      break;
    case "stay":
      facts.push([t("Расположение"), item.data.location]);
  }
  return facts.flatMap(([name, value]) => (value ? [[name, value]] : []));
}

/** Two or three things side by side: the facts stand in rows, so they are easy to compare. */
export function CompareBlock({ block }: { block: Block<"compare"> }) {
  useI18n();
  const items = useItems(block.props.items);

  if (!items) {
    return <CardGridSkeleton />;
  }

  return (
    <Section title={block.props.title}>
      <ul className="grid gap-3 sm:auto-cols-fr sm:grid-flow-col sm:gap-4">
        {items.map((item) => {
          const rating = ratingOf(item);
          return (
            <li
              key={keyOf(item)}
              className="flex flex-col gap-3 rounded-2xl border border-border p-4"
            >
              <h3 className="text-lg leading-snug font-semibold">
                <Link
                  to={hrefOf(item)}
                  viewTransition
                  className="inline-flex min-h-11 items-center text-accent sm:min-h-14"
                >
                  {nameOf(item)}
                </Link>
              </h3>
              {rating === undefined ? null : <Rating value={rating} />}
              <dl className="flex flex-col gap-2 text-sm">
                {factsOf(item).map(([name, value]) => (
                  <div key={name} className="flex justify-between gap-4 sm:flex-col sm:gap-0">
                    <dt className="text-muted">{name}</dt>
                    <dd className="text-right font-medium sm:text-left">{value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
