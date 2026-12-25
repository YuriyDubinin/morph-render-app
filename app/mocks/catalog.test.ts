import { expect, test } from "vitest";
import type { Photo } from "~/data/types";
import { amenities } from "~/features/stays/amenities";
import { addresses } from "~/mocks/account";
import { buildConversations } from "~/mocks/conversations";
import { allDishes, cuisines, menuOf, venues } from "~/mocks/food";
import credits from "~/mocks/image-credits.json";
import manifest from "~/mocks/images.json";
import { buildOrders } from "~/mocks/orders";
import { reviewsOf } from "~/mocks/reviews";
import { rideOptions } from "~/mocks/rides";
import { buildSchedule, providers, serviceCategories } from "~/mocks/services";
import { categories, products, stores } from "~/mocks/shop";
import { places, stays } from "~/mocks/stays";

const dishes = allDishes();
const lists = {
  venues,
  dishes,
  products,
  stores,
  providers,
  stays,
  addresses,
  rideOptions,
  orders: buildOrders(),
  conversations: buildConversations(),
};
const ids = (list: { id: string }[]) => list.map(({ id }) => id);
const repeated = (values: string[]) =>
  values.filter((value, index) => values.indexOf(value) !== index);

test.each(Object.entries(lists))("%s have different ids", (_, list) => {
  expect(list.length).toBeGreaterThan(0);
  expect(repeated(ids(list))).toEqual([]);
});

test("everything refers to what exists", () => {
  for (const venue of venues) {
    expect(ids(cuisines), venue.id).toContain(venue.cuisineId);
  }
  for (const product of products) {
    const category = categories.find(({ id }) => id === product.categoryId);
    expect(ids(category?.subcategories ?? []), product.id).toContain(product.subcategoryId);
    expect(ids(stores), product.id).toContain(product.storeId);
  }
  for (const provider of providers) {
    expect(ids(serviceCategories), provider.id).toContain(provider.categoryId);
  }
  for (const stay of stays) {
    expect(ids(places), stay.id).toContain(stay.placeId);
    expect(Object.keys(amenities), stay.id).toEqual(expect.arrayContaining(stay.amenities));
  }
});

test("no section, subcategory or store is empty", () => {
  const used = {
    cuisines: new Set(venues.map((venue) => venue.cuisineId)),
    subcategories: new Set(products.map((product) => product.subcategoryId)),
    stores: new Set(products.map((product) => product.storeId)),
    services: new Set(providers.map((provider) => provider.categoryId)),
    places: new Set(stays.map((stay) => stay.placeId)),
  };
  const subcategories = categories.flatMap((category) => category.subcategories);
  expect(ids(cuisines).filter((id) => !used.cuisines.has(id))).toEqual([]);
  expect(ids(subcategories).filter((id) => !used.subcategories.has(id))).toEqual([]);
  expect(ids(stores).filter((id) => !used.stores.has(id))).toEqual([]);
  expect(ids(serviceCategories).filter((id) => !used.services.has(id))).toEqual([]);
  expect(ids(places).filter((id) => !used.places.has(id))).toEqual([]);
});

test("everything with a picture has a prepared photo with an author", () => {
  const withPhotos: [id: string, photos: (Photo | undefined)[]][] = [
    ...venues.map((venue): [string, (Photo | undefined)[]] => [venue.id, [venue.photo]]),
    ...dishes.map(({ id, dish }): [string, (Photo | undefined)[]] => [id, [dish.photo]]),
    ...stores.map((store): [string, (Photo | undefined)[]] => [store.id, [store.photo]]),
    ...[...products, ...providers].map((item): [string, Photo[]] => [item.id, item.photos]),
    ...stays.map((stay): [string, (Photo | undefined)[]] => [
      stay.id,
      // Only the first rooms have photos of their own.
      [stay.photos[0], ...stay.rooms.slice(0, 3).map((room) => room.photo)],
    ]),
  ];
  expect(withPhotos.filter(([, photos]) => !photos[0] || photos.includes(undefined))).toEqual([]);

  const credited = new Set(ids(credits));
  expect(Object.keys(manifest).filter((id) => !credited.has(id))).toEqual([]);
  expect(repeated(ids(credits))).toEqual([]);
});

test("prices are positive, and a discount is really a discount", () => {
  const prices = [
    ...dishes.map(({ id, dish }) => [id, dish.price] as const),
    ...products.map((product) => [product.id, product.price] as const),
    ...stays.flatMap((stay) => stay.rooms.map((room) => [stay.id, room.price] as const)),
    ...rideOptions.map((option) => [option.id, option.price] as const),
  ];
  expect(prices.filter(([, price]) => !(Number.isInteger(price) && price > 0))).toEqual([]);
  expect(products.filter(({ price, oldPrice }) => oldPrice && oldPrice <= price)).toEqual([]);
  // A consultation can be free, but not everything a provider does.
  expect(
    providers.filter((item) => !item.glazing && !item.services.some(({ price }) => price > 0)),
  ).toEqual([]);
});

test("names do not repeat where people choose between them", () => {
  for (const venue of venues) {
    expect(repeated(menuOf(venue).map((dish) => dish.name)), venue.id).toEqual([]);
  }
  for (const list of [venues, products, stores, providers, stays]) {
    expect(repeated(list.map((item) => item.name))).toEqual([]);
  }
  for (const item of [...stays.map((stay) => stay.rooms), ...providers.map((it) => it.services)]) {
    expect(repeated(item.map(({ name }) => name))).toEqual([]);
  }
});

test("texts are never empty", () => {
  const findEmpty = (value: unknown, path: string): string[] => {
    if (typeof value === "string") {
      return value.trim() ? [] : [path];
    }
    return typeof value === "object" && value !== null
      ? Object.entries(value).flatMap(([key, item]) => findEmpty(item, `${path}.${key}`))
      : [];
  };
  const { orders: _, conversations: __, ...catalog } = lists;
  expect(findEmpty(catalog, "catalog")).toEqual([]);
});

test("every provider has a day with free time", () => {
  for (const provider of providers) {
    const days = buildSchedule(new Date("2026-12-25T12:00:00"), provider.hours);
    expect(
      days.some((day) => day.slots.some((slot) => slot.available)),
      provider.id,
    ).toBe(true);
  }
});

test("a person has a few orders under way, and each of them can be repeated", () => {
  const orders = buildOrders();
  expect(orders.filter((order) => order.state === "active").length).toBeLessThanOrEqual(3);
  for (const order of orders) {
    expect(order.total, order.id).toBe(order.items.reduce((sum, item) => sum + item.price, 0));
    const [, section, last] = /^\/(\w+)(?:.*\/)?([\w-]*)$/.exec(order.repeatHref) ?? [];
    const known = { food: venues, shop: stores, services: providers, stays, taxi: null }[
      section ?? ""
    ];
    expect(known ? ids(known) : [""], order.id).toContain(known ? last : "");
  }
});

test("neighbouring pages do not show the same reviews", () => {
  const textsOf = (topic: string, subject: string, id: string) =>
    reviewsOf(topic, subject, id).map((review) => review.text);
  for (const provider of providers) {
    expect(reviewsOf(provider.categoryId, "", provider.id).length, provider.id).toBeGreaterThan(1);
  }
  for (const [topic, list] of [
    ["food", venues.filter((venue) => venue.cuisineId === "italian")],
    ["stays", stays.filter((stay) => stay.placeId === "sea")],
  ] as const) {
    const pages = new Set(
      list.map((item) => {
        const subject = "cuisineId" in item ? item.cuisineId : item.placeId;
        return textsOf(topic, subject, item.id).join();
      }),
    );
    expect(pages.size, topic).toBeGreaterThan(1);
  }
});
