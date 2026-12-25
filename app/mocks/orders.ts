import type { Order, Vertical } from "~/data/types";
import { type CartLine, dishLine, linesPrice, productLine } from "~/features/cart/cart";
import { addresses } from "~/mocks/account";
import { menuOf, venues } from "~/mocks/food";
import { rideOptions } from "~/mocks/rides";
import { providers } from "~/mocks/services";
import { products, stores } from "~/mocks/shop";
import { stays } from "~/mocks/stays";

type OrderRow = [
  kind: Vertical,
  /** Venue, store, provider or hotel; for a ride, where to. */
  id: string,
  /** Dishes, goods, services or a room with nights; for a ride, the car. */
  what: string[],
  hoursAgo: number,
  /** The current step of an active order. */
  state?: number | "cancelled",
];

/** Names and prices come from the catalog, so an order can always be repeated. The newest first. */
const orderRows: OrderRow[] = [
  ["food", "olive-yard", ["pizza-margherita", "pizza-cheese"], 0.3, 1],
  ["shop", "north-light", ["p1", "p4"], 26, 2],
  ["services", "second-life", ["s1"], 30, 1],
  ["taxi", "work", ["comfort"], 50],
  ["food", "steam-lantern", ["tom-yum"], 98],
  ["services", "clean-wave", ["s1"], 170],
  ["food", "even-day", ["fitness"], 214],
  ["stays", "embankment-house", ["room-1", "2"], 320],
  ["taxi", "airport", ["cargo"], 343],
  ["shop", "home-shelf", ["p10"], 400, "cancelled"],
  ["food", "smash-corner", ["smash-double", "cheese-fries", "cola"], 456],
  ["services", "blue-pipe", ["s1"], 520],
  ["shop", "step-step", ["p39"], 610],
  ["taxi", "theatre", ["electric"], 655],
  ["services", "beard-room", ["s1"], 742],
  ["food", "sweet-dawn", ["birthday-cake"], 860],
  ["stays", "first-lift", ["room-1", "3"], 1010],
  ["taxi", "hospital", ["access"], 1105],
  ["shop", "cat-in-box", ["p65"], 1240],
  ["services", "confetti", ["s1"], 1390],
  ["taxi", "beach", ["pets"], 1512, "cancelled"],
];

const HOME = "Садовая улица, 12, кв. 48";
const LAST_STEP = 3;

type Contents = Pick<Order, "title" | "items" | "total" | "address" | "repeatHref" | "lines">;

function find<T extends { id: string }>(list: T[], id: string): T {
  const found = list.find((item) => item.id === id);
  if (!found) {
    throw new Error(`An order refers to "${id}", which is not in the catalog`);
  }
  return found;
}

/** An order made in the cart: it can be put there again as it is. */
function cartOrder(title: string, repeatHref: string, lines: CartLine[]): Contents {
  return {
    title,
    items: lines.map((line) => ({
      id: line.key,
      title: line.title,
      details: line.details,
      quantity: line.quantity,
      price: line.unitPrice * line.quantity,
      photo: line.photo,
    })),
    total: linesPrice(lines),
    address: HOME,
    repeatHref,
    lines,
  };
}

const contentsOf: Record<Vertical, (id: string, what: string[]) => Contents> = {
  food(id, dishIds) {
    const venue = find(venues, id);
    const menu = menuOf(venue);
    const lines = dishIds.map((dishId) => {
      const dish = find(menu, dishId);
      return dishLine(venue, dish, { size: dish.sizes[0], extras: [], note: "", quantity: 1 });
    });
    return cartOrder(venue.name, `/food/${id}`, lines);
  },
  shop(id, productIds) {
    const store = find(stores, id);
    const lines = productIds.map((productId) => {
      const product = find(products, productId);
      return productLine(store, product, product.variants[0], 1);
    });
    return cartOrder(store.name, `/shop/store/${id}`, lines);
  },
  services(id, serviceIds) {
    const provider = find(providers, id);
    const items = serviceIds.map((serviceId) => {
      const { name, price } = find(provider.services, serviceId);
      return {
        id: serviceId,
        title: name,
        details: "",
        quantity: 1,
        price,
        photo: provider.photos[0],
      };
    });
    return {
      title: provider.name,
      items,
      total: items.reduce((sum, item) => sum + item.price, 0),
      address: provider.address ?? HOME,
      repeatHref: `/services/${id}`,
      lines: [],
    };
  },
  stays(id, [roomId = "", nights = "1"]) {
    const stay = find(stays, id);
    const { name, price } = find(stay.rooms, roomId);
    const total = price * Number(nights);
    return {
      title: stay.name,
      items: [
        {
          id: roomId,
          title: name,
          details: `${nights} ночи, 2 гостя`,
          quantity: 1,
          price: total,
          photo: stay.photos[0],
        },
      ],
      total,
      address: stay.location,
      repeatHref: `/stays/${id}`,
      lines: [],
    };
  },
  taxi(addressId, [optionId = ""]) {
    const { label, line } = find(addresses, addressId);
    const { name, price } = find(rideOptions, optionId);
    return {
      title: `Поездка: ${label}`,
      items: [{ id: "ride", title: name, details: "", quantity: 1, price }],
      total: price,
      address: `Садовая улица, 12 → ${line}`,
      repeatHref: "/taxi",
      lines: [],
    };
  },
};

export function buildOrders(): Order[] {
  return orderRows.map(([kind, id, what, hoursAgo, state], index) => ({
    id: String(1000 + orderRows.length - index),
    kind,
    state: state === undefined ? "completed" : state === "cancelled" ? state : "active",
    step: state === undefined ? LAST_STEP : state === "cancelled" ? 0 : state,
    createdAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
    payment: "Демо-карта",
    comment: "",
    ...contentsOf[kind](id, what),
  }));
}
