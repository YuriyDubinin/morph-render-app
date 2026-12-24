import { UtensilsCrossed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { Button } from "~/components/button";
import { FavoriteButton } from "~/components/favorite-button";
import { Placeholder } from "~/components/placeholder";
import { Rating } from "~/components/rating";
import { QueryView, Skeleton } from "~/components/states";
import { useCuisines, useMenu, useVenue } from "~/data/queries";
import type { Dish, Venue } from "~/data/types";
import { countItems, dishLine, linesPrice } from "~/features/cart/cart";
import { useAddToCart } from "~/features/cart/use-add-to-cart";
import { DishSheet } from "~/features/food/dish-sheet";
import { useActiveSection } from "~/features/food/use-active-section";
import { deliveryText } from "~/features/food/venue-card";
import { VenueCart } from "~/features/food/venue-cart";
import { formatPrice, plural } from "~/lib/format";
import { coverStyle } from "~/motion/use-morph";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page, StickyBar } from "~/shell/page";
import { useCart } from "~/stores/cart";

import type { Route } from "./+types/venue";

export default function VenuePage({ params }: Route.ComponentProps) {
  const venue = useVenue(params.venueId);

  return venue.data ? (
    <VenueView key={venue.data.id} venue={venue.data} />
  ) : (
    <EntityFallback query={venue} backTo="/food" notFoundTitle="Заведение не найдено" />
  );
}

function VenueView({ venue }: { venue: Venue }) {
  const menu = useMenu(venue.id);
  const cuisines = useCuisines();
  const cart = useCart((state) => state.lines);
  const [dish, setDish] = useState<Dish | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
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
          <Placeholder
            icon={UtensilsCrossed}
            tone="food"
            className="aspect-auto h-44 rounded-2xl lg:h-64"
            style={coverStyle(`venue-${venue.id}`)}
          />
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Rating value={venue.rating} reviews={venue.reviews} />
            {cuisine ? <span>{cuisine}</span> : null}
            <span>{venue.minutes.join("–")} мин</span>
            <span>{deliveryText(venue)}</span>
            <span>Заказ от {formatPrice(venue.minOrder)}</span>
          </div>
          <QueryView query={menu} skeleton={<Skeleton className="mt-6 h-96" />}>
            {(dishes) => (
              <Menu
                dishes={dishes}
                onSelect={(selected) => {
                  setDish(selected);
                  setIsSheetOpen(true);
                }}
              />
            )}
          </QueryView>
        </div>
        <VenueCart lines={lines} />
        {lines.length > 0 ? (
          <StickyBar aboveNav>
            <Button asChild className="flex-1 justify-between">
              <Link to="/cart" viewTransition>
                <span>{plural(countItems(lines), ["блюдо", "блюда", "блюд"])}</span>
                <span>Корзина</span>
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
          open={isSheetOpen}
          onOpenChange={setIsSheetOpen}
          onAdd={(choice) => {
            setIsSheetOpen(false);
            addToCart([dishLine(venue, dish, choice)]);
          }}
        />
      ) : null}
      {confirmation}
    </Page>
  );
}

function Menu({ dishes, onSelect }: { dishes: Dish[]; onSelect: (dish: Dish) => void }) {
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
      <nav
        aria-label="Разделы меню"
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
                      <span className="mt-2 block font-semibold">{formatPrice(dish.price)}</span>
                    </span>
                    <Placeholder
                      icon={UtensilsCrossed}
                      tone="food"
                      ratio="square"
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
