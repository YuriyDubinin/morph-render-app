import type { Address, Conversation, Dish, Option, Order, Product, Venue } from "~/data/types";
import { type CartLine, dishLine, linesPrice, productLine } from "~/features/cart/cart";
import { menuOf, venues } from "~/mocks/food";
import { photo } from "~/mocks/photo";
import { products, stores } from "~/mocks/shop";

export const addresses: Address[] = [
  { id: "home", label: "Дом", line: "Садовая улица, 12, кв. 48", point: { lat: 0.28, lng: 0.24 } },
  { id: "work", label: "Работа", line: "Проспект Инженеров, 5", point: { lat: 0.72, lng: 0.7 } },
  {
    id: "parents",
    label: "Родители",
    line: "Озёрный переулок, 3",
    point: { lat: 0.35, lng: 0.82 },
  },
  {
    id: "station",
    label: "Вокзал",
    line: "Привокзальная площадь, 1",
    point: { lat: 0.8, lng: 0.3 },
  },
  {
    id: "park",
    label: "Парк",
    line: "Липовая аллея, главный вход",
    point: { lat: 0.15, lng: 0.6 },
  },
];

export const paymentMethods: Option[] = [
  { id: "demo-card", name: "Демо-карта" },
  { id: "wallet", name: "Баланс приложения" },
  { id: "cash", name: "Наличные при получении" },
];

function venueLines(venue: Venue, dishes: (Dish | undefined)[]): CartLine[] {
  return dishes.flatMap((dish) =>
    dish ? [dishLine(venue, dish, { size: dish.sizes[0], extras: [], note: "", quantity: 1 })] : [],
  );
}

function storeLines(items: (Product | undefined)[]): CartLine[] {
  return items.flatMap((product) => {
    const store = stores.find((item) => item.id === product?.storeId);
    return product && store ? [productLine(store, product, product.variants[0], 1)] : [];
  });
}

function itemsOf(lines: CartLine[]): Order["items"] {
  return lines.map((line) => ({
    id: line.key,
    title: line.title,
    details: line.details,
    quantity: line.quantity,
    price: line.unitPrice * line.quantity,
    photo: line.photo,
  }));
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

export function buildOrders(): Order[] {
  const common = {
    address: "Садовая улица, 12, кв. 48",
    payment: "Демо-карта",
    comment: "",
  };
  const [firstVenue, , asianVenue] = venues;
  const pizza = firstVenue ? venueLines(firstVenue, menuOf(firstVenue).slice(0, 2)) : [];
  const soup = asianVenue ? venueLines(asianVenue, menuOf(asianVenue).slice(0, 1)) : [];
  const goods = storeLines([products[0], products[3]]);
  const mugs = storeLines([products[9]]);

  return [
    {
      ...common,
      id: "1006",
      kind: "food",
      title: firstVenue?.name ?? "",
      state: "active",
      step: 1,
      createdAt: hoursAgo(0.3),
      items: itemsOf(pizza),
      total: linesPrice(pizza),
      repeatHref: `/food/${firstVenue?.id}`,
      lines: pizza,
    },
    {
      ...common,
      id: "1005",
      kind: "shop",
      title: "Северный свет",
      state: "active",
      step: 2,
      createdAt: hoursAgo(26),
      items: itemsOf(goods),
      total: linesPrice(goods),
      repeatHref: "/shop/store/north-light",
      lines: goods,
    },
    {
      ...common,
      id: "1004",
      kind: "taxi",
      title: "Поездка: Работа",
      state: "completed",
      step: 3,
      createdAt: hoursAgo(50),
      items: [{ id: "ride", title: "Комфорт", details: "", quantity: 1, price: 450_00 }],
      total: 450_00,
      address: "Садовая улица, 12 → Проспект Инженеров, 5",
      repeatHref: "/taxi",
      lines: [],
    },
    {
      ...common,
      id: "1003",
      kind: "food",
      title: asianVenue?.name ?? "",
      state: "completed",
      step: 3,
      createdAt: hoursAgo(98),
      items: itemsOf(soup),
      total: linesPrice(soup),
      repeatHref: `/food/${asianVenue?.id}`,
      lines: soup,
    },
    {
      ...common,
      id: "1002",
      kind: "services",
      title: "Чистая волна",
      state: "completed",
      step: 3,
      createdAt: hoursAgo(170),
      items: [
        {
          id: "s1",
          title: "Поддерживающая уборка",
          details: "",
          quantity: 1,
          price: 2400_00,
          photo: photo("provider-clean-wave"),
        },
      ],
      total: 2400_00,
      repeatHref: "/services/clean-wave",
      lines: [],
    },
    {
      ...common,
      id: "1001",
      kind: "stays",
      title: "Дом на набережной",
      state: "completed",
      step: 3,
      createdAt: hoursAgo(320),
      items: [
        {
          id: "room-1",
          title: "Стандарт",
          details: "2 ночи, 2 гостя",
          quantity: 1,
          price: 9800_00,
          photo: photo("stay-embankment-house"),
        },
      ],
      total: 9800_00,
      address: "Центр города, 5 минут до метро",
      repeatHref: "/stays/embankment-house",
      lines: [],
    },
    {
      ...common,
      id: "1000",
      kind: "shop",
      title: "Домашняя полка",
      state: "cancelled",
      step: 0,
      createdAt: hoursAgo(400),
      items: itemsOf(mugs),
      total: linesPrice(mugs),
      repeatHref: "/shop/store/home-shelf",
      lines: mugs,
    },
  ];
}

export function buildConversations(): Conversation[] {
  return [
    {
      id: "courier",
      name: "Курьер Артём",
      role: "Доставка еды",
      unread: 1,
      messages: [
        { id: "m1", own: true, text: "Здравствуйте! Домофон не работает.", time: "12:04" },
        { id: "m2", own: false, text: "Понял, позвоню, когда буду у подъезда.", time: "12:05" },
      ],
    },
    {
      id: "store",
      name: "Северный свет",
      role: "Магазин",
      unread: 1,
      messages: [
        { id: "m1", own: true, text: "Есть ли гарантия на наушники?", time: "Вчера" },
        { id: "m2", own: false, text: "Да, один год со дня покупки.", time: "Вчера" },
      ],
    },
    {
      id: "master",
      name: "Чистая волна",
      role: "Уборка",
      unread: 0,
      messages: [{ id: "m1", own: false, text: "Спасибо, что выбрали нас!", time: "Пн" }],
    },
    {
      id: "support",
      name: "Поддержка",
      role: "MorphRender",
      unread: 0,
      messages: [
        { id: "m1", own: false, text: "Здравствуйте! Опишите вопрос, и мы поможем.", time: "Пн" },
      ],
    },
  ];
}
