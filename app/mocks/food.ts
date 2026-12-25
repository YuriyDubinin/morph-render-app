import type { Dish, MenuItem, PhotoOption, PricedOption, Venue } from "~/data/types";
import { alternate } from "~/mocks/alternate";
import { asian } from "~/mocks/food/asian";
import { burgers } from "~/mocks/food/burgers";
import { healthy } from "~/mocks/food/healthy";
import { italian } from "~/mocks/food/italian";
import { rations } from "~/mocks/food/rations";
import type { DishRow, RationRow, VenueSource } from "~/mocks/food/source";
import { photo } from "~/mocks/photo";

export const cuisines: PhotoOption[] = [
  { id: "italian", name: "Итальянская", photo: photo("dish-pizza-margherita") },
  { id: "asian", name: "Азиатская", photo: photo("dish-ramen") },
  { id: "burgers", name: "Бургеры", photo: photo("dish-burger-classic") },
  { id: "healthy", name: "Здоровая еда", photo: photo("dish-bowl-veggie") },
  { id: "rations", name: "Рационы", photo: photo("ration-balanced") },
];

const byCuisine = { italian, asian, burgers, healthy, rations };

/** Venues with their menus. Neighbours in the list are from different cuisines. */
const sources = alternate(
  Object.entries(byCuisine).map(([cuisineId, list]) =>
    list.map((source) => ({ ...source, cuisineId })),
  ),
);
const sourceOf = new Map(sources.map((source) => [source.id, source]));

export const venues: Venue[] = sources.map((source) => ({
  id: source.id,
  name: source.name,
  cuisineId: source.cuisineId,
  rating: source.rating,
  reviews: source.reviews,
  minutes: source.minutes,
  deliveryFee: source.deliveryFee * 100,
  minOrder: source.minOrder * 100,
  hours: source.hours,
  about: source.about,
  photo: photo(`venue-${source.id}`),
  hasCalorieCalculator: source.rations !== undefined,
}));

const PORTIONS: PricedOption[] = [
  { id: "regular", name: "Стандартная порция", price: 0 },
  { id: "large", name: "Большая порция", price: 150_00 },
];

const extrasByCuisine: Record<string, PricedOption[]> = {
  italian: [
    { id: "cheese", name: "Больше сыра", price: 80_00 },
    { id: "basil", name: "Свежий базилик", price: 40_00 },
    { id: "chili", name: "Перец чили", price: 30_00 },
  ],
  asian: [
    { id: "egg", name: "Яйцо", price: 60_00 },
    { id: "greens", name: "Кинза и зелёный лук", price: 40_00 },
    { id: "chili", name: "Острый соус", price: 30_00 },
  ],
  burgers: [
    { id: "cheese", name: "Ломтик сыра", price: 60_00 },
    { id: "bacon", name: "Бекон", price: 90_00 },
    { id: "sauce", name: "Дополнительный соус", price: 50_00 },
  ],
  healthy: [
    { id: "avocado", name: "Авокадо", price: 110_00 },
    { id: "egg", name: "Яйцо", price: 60_00 },
    { id: "seeds", name: "Семечки и кунжут", price: 40_00 },
  ],
};

/** Sections where portions and toppings make no sense. */
const SIMPLE_SECTIONS = new Set(["Напитки", "Десерты", "Выпечка", "Сеты", "Наборы"]);

const TEN_ROUBLES = 10_00;

/** Longer terms are cheaper per day. */
const TERMS = [
  { id: "day-1", name: "1 день", days: 1, rate: 1 },
  { id: "day-5", name: "5 дней", days: 5, rate: 0.95 },
  { id: "day-7", name: "7 дней", days: 7, rate: 0.9 },
];

function toRation([id, name, description, pricePerDay, kcal, weight, allergens]: RationRow): Dish {
  const price = pricePerDay * 100;
  return {
    id,
    section: "Рационы на день",
    name,
    description,
    price,
    weight,
    kcal,
    allergens,
    photo: photo(`ration-${id}`),
    sizeLabel: "Срок",
    sizes: TERMS.map((term) => ({
      id: term.id,
      name: term.name,
      // Sizes are surcharges, so the first day is already in the base price.
      price: Math.round((price * term.days * term.rate) / TEN_ROUBLES) * TEN_ROUBLES - price,
    })),
    extras: [{ id: "cutlery", name: "Приборы на каждый день", price: 30_00 }],
  };
}

function toDish(row: DishRow, { extras, pizzaSizes }: VenueSource, cuisineId: string): Dish {
  const [section, photoName, name, description, price, weight, kcal, allergens] = row;
  const isSimple = SIMPLE_SECTIONS.has(section);
  const sizes =
    section === "Пицца" && pizzaSizes
      ? pizzaSizes.map(([size, surcharge], index) => ({
          id: `size-${index + 1}`,
          name: size,
          price: surcharge * 100,
        }))
      : PORTIONS;
  const toppings =
    extras?.map(([id, topping, surcharge]) => ({ id, name: topping, price: surcharge * 100 })) ??
    extrasByCuisine[cuisineId] ??
    [];

  return {
    id: photoName,
    section,
    name,
    description,
    price: price * 100,
    weight,
    kcal,
    allergens,
    photo: photo(`dish-${photoName}`),
    sizeLabel: "Размер",
    sizes: isSimple ? [] : sizes,
    extras: isSimple ? [] : toppings,
  };
}

export function menuOf(venue: Venue): Dish[] {
  const source = sourceOf.get(venue.id);
  if (!source) {
    return [];
  }
  return (
    source.rations?.map(toRation) ??
    source.menu?.map((row) => toDish(row, source, venue.cuisineId)) ??
    []
  );
}

export function allDishes(): MenuItem[] {
  return venues.flatMap((venue) =>
    menuOf(venue).map((dish) => ({
      id: `${venue.id}:${dish.id}`,
      venueId: venue.id,
      venueName: venue.name,
      dish,
    })),
  );
}
