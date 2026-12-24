import { Check } from "lucide-react";
import * as m from "motion/react-m";
import { lazy, type ReactNode, Suspense, useState } from "react";
import { Link } from "react-router";
import { hrefOf } from "~/blocks/live-lists";
import type { Block, MatchReason } from "~/blocks/types";
import { type Item, keyOf, nameOf, priceOf, ratingOf, useItems } from "~/blocks/use-items";
import { Button } from "~/components/button";
import { Picture } from "~/components/picture";
import { Rating } from "~/components/rating";
import { Skeleton } from "~/components/states";
import { useStore, useVenue } from "~/data/queries";
import type { Dish, MenuItem, Product, Vertical } from "~/data/types";
import { verticals } from "~/data/verticals";
import { dishLine, productLine } from "~/features/cart/cart";
import { useAddToCart } from "~/features/cart/use-add-to-cart";
import { cheapestRoom, tripQuery } from "~/features/stays/trip";
import { useTrip } from "~/features/stays/use-trip";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { moveSpring } from "~/motion/tokens";

const DishSheet = lazy(async () => ({
  default: (await import("~/features/food/dish-sheet")).DishSheet,
}));

const TONES: Record<Item["kind"], Vertical> = {
  venue: "food",
  dish: "food",
  product: "shop",
  provider: "services",
  stay: "stays",
};

const REASONS: Record<MatchReason, string> = {
  words: "Совпадает с запросом",
  price: "Подходит по цене",
  rating: "Высокий рейтинг",
  time: "Быстрая доставка",
  guests: "Вместит всех гостей",
};

/** Opens the same sheet as the menu does: size, extras and quantity are the user's choice. */
export function useDishSheet(venueId: string): {
  open: (dish: Dish) => void;
  sheet: ReactNode;
} {
  const venue = useVenue(venueId).data;
  const { addToCart, confirmation } = useAddToCart();
  const [dish, setDish] = useState<Dish | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  return {
    open: (next) => {
      setDish(next);
      setIsOpen(true);
    },
    sheet: (
      <>
        {dish && venue ? (
          <Suspense fallback={null}>
            <DishSheet
              key={dish.id}
              dish={dish}
              open={isOpen}
              onOpenChange={setIsOpen}
              onAdd={(choice) => {
                setIsOpen(false);
                addToCart([dishLine(venue, dish, choice)]);
              }}
            />
          </Suspense>
        ) : null}
        {confirmation}
      </>
    ),
  };
}

function DishActions({ item }: { item: MenuItem }) {
  useI18n();
  const { open, sheet } = useDishSheet(item.venueId);

  return (
    <>
      <Button onClick={() => open(item.dish)}>{t("Добавить")}</Button>
      <Button asChild variant="secondary">
        <Link to={`/food/${item.venueId}`} viewTransition>
          {t("Всё меню")}
        </Link>
      </Button>
      {sheet}
    </>
  );
}

function ProductActions({ product }: { product: Product }) {
  useI18n();
  const store = useStore(product.storeId).data;
  const { addToCart } = useAddToCart();
  const href = `/shop/product/${product.id}`;

  if (!product.inStock || product.variants.length > 0) {
    return (
      <Button asChild>
        <Link to={href} viewTransition>
          {product.inStock ? t("Выбрать вариант") : t("Подробнее")}
        </Link>
      </Button>
    );
  }
  return (
    <>
      <Button
        disabled={!store}
        onClick={() => {
          if (store) {
            addToCart([productLine(store, product, undefined, 1)]);
          }
        }}
      >
        {t("В корзину")}
      </Button>
      <Button asChild variant="secondary">
        <Link to={href} viewTransition>
          {t("Подробнее")}
        </Link>
      </Button>
    </>
  );
}

function describe(item: Item): string {
  switch (item.kind) {
    case "venue":
      return item.data.about;
    case "dish":
      return `${item.data.venueName}. ${item.data.dish.description}`;
    case "product":
      return item.data.description;
    case "provider":
      return item.data.profession;
    case "stay":
      return item.data.location;
  }
}

function photoOf(item: Item) {
  switch (item.kind) {
    case "venue":
      return item.data.photo;
    case "dish":
      return item.data.dish.photo;
    default:
      return item.data.photos[0];
  }
}

export function BestMatchBlock({ block }: { block: Block<"best-match"> }) {
  useI18n();
  const items = useItems([block.props.item]);
  const { params } = useUrlState();
  const { trip } = useTrip();

  if (!items) {
    return <Skeleton className="h-80 rounded-3xl" />;
  }
  const [item] = items;
  if (!item) {
    return null;
  }

  const tone = TONES[item.kind];
  const withTrip = item.kind === "stay" && params.has("in");
  const price = withTrip
    ? cheapestRoom(item.data, trip)?.price
    : priceOf(item, block.props.serviceIds);
  const rating = ratingOf(item);
  const isFrom = item.kind === "provider" || item.kind === "stay";

  return (
    <m.article
      layoutId={keyOf(item)}
      layout="position"
      transition={{ layout: moveSpring }}
      data-tone={tone}
      className="best-match grid overflow-hidden rounded-3xl md:grid-cols-2"
    >
      <Picture
        photo={photoOf(item)}
        icon={verticals[tone].icon}
        tone={tone}
        sizes="(min-width: 80rem) 38rem, (min-width: 48rem) 50vw, 100vw"
        priority
        className="aspect-auto h-52 rounded-none md:h-full md:min-h-80"
      />
      <div className="flex flex-col items-start gap-3 p-5 md:justify-center md:p-8">
        <p className="text-sm font-semibold text-accent">{t("Самое подходящее")}</p>
        <h2 className="text-2xl leading-tight font-bold tracking-tight text-balance md:text-3xl">
          {nameOf(item)}
        </h2>
        <p className="line-clamp-3 max-w-prose">{describe(item)}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {price === undefined ? null : (
            <span className="text-xl font-bold">
              {isFrom ? t("от {0}", formatPrice(price)) : formatPrice(price)}
            </span>
          )}
          {rating === undefined ? null : <Rating value={rating} />}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {block.props.reasons.map((reason) => (
            <li key={reason} className="flex items-center gap-1.5">
              <Check aria-hidden="true" className="size-4 text-success" />
              {t(REASONS[reason])}
            </li>
          ))}
        </ul>
        <div className="mt-1 flex flex-wrap gap-3">
          {item.kind === "dish" ? <DishActions item={item.data} /> : null}
          {item.kind === "product" ? <ProductActions product={item.data} /> : null}
          {item.kind === "venue" || item.kind === "provider" || item.kind === "stay" ? (
            <Button asChild>
              <Link to={`${hrefOf(item)}${withTrip ? tripQuery(trip) : ""}`} viewTransition>
                {t("Подробнее")}
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </m.article>
  );
}
