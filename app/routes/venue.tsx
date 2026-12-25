import { UtensilsCrossed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Button } from "~/components/button";
import { FavoriteButton } from "~/components/favorite-button";
import { Picture } from "~/components/picture";
import { Rating } from "~/components/rating";
import { ReviewList } from "~/components/review-list";
import { QueryView, Skeleton } from "~/components/states";
import { useCuisines, useMenu, useVenue } from "~/data/queries";
import type { Dish, Venue } from "~/data/types";
import { countItems, dishLine, linesPrice } from "~/features/cart/cart";
import { useAddToCart } from "~/features/cart/use-add-to-cart";
import { CalorieCalculator } from "~/features/food/calorie-calculator";
import { DishSheet } from "~/features/food/dish-sheet";
import { useActiveSection } from "~/features/food/use-active-section";
import { deliveryText } from "~/features/food/venue-card";
import { VenueCart } from "~/features/food/venue-cart";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice, plural } from "~/lib/format";
import { useUrlState } from "~/lib/use-url-state";
import { coverStyle } from "~/motion/use-morph";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page, StickyBar } from "~/shell/page";
import { useCartLines } from "~/stores/cart";

import type { Route } from "./+types/venue";

export default function VenuePage({ params }: Route.ComponentProps) {
  useI18n();
  const venue = useVenue(params.venueId);

  return venue.data ? (
    <VenueView key={venue.data.id} venue={venue.data} />
  ) : (
    <EntityFallback query={venue} backTo="/food" notFoundTitle={t("Заведение не найдено")} />
  );
}

function VenueView({ venue }: { venue: Venue }) {
  useI18n();
  const menu = useMenu(venue.id);
  const cuisines = useCuisines();
  const cart = useCartLines();
  // The open dish lives in the URL, so search and home can link straight to it.
  const { params, set } = useUrlState();
  const selected = menu.data?.find((item) => item.id === params.get("dish"));
  // Keeps the content in place while the closed sheet slides away.
  const [dish, setDish] = useState(selected);
  if (selected && selected !== dish) {
    setDish(selected);
  }
  const { addToCart, confirmation } = useAddToCart();
  const lines = cart.filter((line) => line.group.kind === "food" && line.group.id === venue.id);
  const cuisine = cuisines.data?.find((item) => item.id === venue.cuisineId)?.name;

  return (
    <Page
      title={venue.name}
      backTo="/food"
      actions={<FavoriteButton id={`venue:${venue.id}`} name={venue.name} />}
    >
      <div className="flex flex-1 flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
        <div className="min-w-0">
          <Picture
            photo={venue.photo}
            icon={UtensilsCrossed}
            tone="food"
            sizes="(min-width: 64rem) 54rem, 100vw"
            priority
            className="aspect-auto h-44 rounded-2xl lg:h-64"
            style={coverStyle(`venue-${venue.id}`)}
          />
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Rating value={venue.rating} reviews={venue.reviews} />
            {cuisine ? <span>{cuisine}</span> : null}
            <span>{t("{0} мин", venue.minutes.join("–"))}</span>
            <span>{deliveryText(venue)}</span>
            <span>{t("Заказ от {0}", formatPrice(venue.minOrder))}</span>
            <span>{t("Открыто {0}", venue.hours)}</span>
          </div>
          <p className="mt-3 max-w-prose text-muted">{venue.about}</p>
          <QueryView query={menu} skeleton={<Skeleton className="mt-6 h-96" />}>
            {(dishes) => (
              <>
                <Menu dishes={dishes} onSelect={(item) => set({ dish: item.id })} />
                {venue.hasCalorieCalculator ? (
                  <div className="mt-8">
                    <CalorieCalculator
                      rations={dishes}
                      onSelect={(item) => set({ dish: item.id })}
                    />
                  </div>
                ) : null}
              </>
            )}
          </QueryView>
          <div className="mt-8">
            <ReviewList
              topic={venue.hasCalorieCalculator ? "rations" : "food"}
              subject={venue.cuisineId}
              id={venue.id}
            />
          </div>
        </div>
        <VenueCart lines={lines} />
        {lines.length > 0 ? (
          <StickyBar aboveNav>
            <Button asChild className="flex-1 justify-between">
              <Link to="/cart" viewTransition>
                <span>{plural(countItems(lines), ["блюдо", "блюда", "блюд"])}</span>
                <span>{t("Корзина")}</span>
                <span>{formatPrice(linesPrice(lines))}</span>
              </Link>
            </Button>
          </StickyBar>
        ) : null}
      </div>
      {dish ? (
        <DishSheet
          key={dish.id}
          dish={dish}
          open={selected !== undefined}
          onOpenChange={(open) => {
            if (!open) {
              set({ dish: null });
            }
          }}
          onAdd={(choice) => {
            set({ dish: null });
            addToCart([dishLine(venue, dish, choice)]);
          }}
        />
      ) : null}
      {confirmation}
    </Page>
  );
}

function Menu({ dishes, onSelect }: { dishes: Dish[]; onSelect: (dish: Dish) => void }) {
  useI18n();
  const sections = [...new Set(dishes.map((dish) => dish.section))].map((name, index) => ({
    id: `menu-${index + 1}`,
    name,
  }));
  const activeId = useActiveSection(sections.map((section) => section.id));
  const navRef = useRef<HTMLUListElement>(null);

  // Keep the highlighted chip visible when the row is wider than the screen.
  useEffect(() => {
    const list = navRef.current;
    const link = list?.querySelector<HTMLElement>(`[href="#${activeId}"]`);
    if (list && link) {
      list.scrollTo({ left: link.offsetLeft - list.clientWidth / 2 + link.offsetWidth / 2 });
    }
  }, [activeId]);

  return (
    <>
      {sections.length > 1 ? (
        <nav
          aria-label={t("Разделы меню")}
          className="sticky top-(--bar) z-10 -mx-4 mt-4 bg-canvas py-2 lg:mx-0"
        >
          <ul
            ref={navRef}
            className="relative flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] motion-safe:scroll-smooth lg:px-1"
          >
            {sections.map((section) => (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  aria-current={section.id === activeId ? "true" : undefined}
                  onClick={(event) => {
                    // Scroll without adding a history entry for every tap.
                    event.preventDefault();
                    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
                    document
                      .getElementById(section.id)
                      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
                  }}
                  className="inline-flex min-h-11 items-center rounded-full bg-surface px-4 text-sm font-medium -outline-offset-2 aria-[current=true]:bg-accent aria-[current=true]:text-on-accent"
                >
                  {section.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      {sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
          className="scroll-mt-[calc(var(--bar)+4rem)] pt-4"
        >
          <h2 id={`${section.id}-title`} className="text-xl font-bold tracking-tight">
            {section.name}
          </h2>
          <ul className="grid lg:grid-cols-2 lg:gap-x-8">
            {dishes
              .filter((dish) => dish.section === section.name)
              .map((dish) => (
                <li key={dish.id} className="border-b border-border">
                  <button
                    type="button"
                    onClick={() => onSelect(dish)}
                    className="flex w-full items-center gap-4 py-4 text-left -outline-offset-2"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{dish.name}</span>
                      <span className="mt-1 line-clamp-2 block text-sm text-muted">
                        {dish.description}
                      </span>
                      <span className="mt-2 block font-semibold">
                        {formatPrice(dish.price)}
                        <span className="ml-2 text-sm font-normal text-muted">{dish.weight}</span>
                      </span>
                    </span>
                    <Picture
                      photo={dish.photo}
                      icon={UtensilsCrossed}
                      tone="food"
                      ratio="square"
                      sizes="6rem"
                      className="w-24 shrink-0"
                    />
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
