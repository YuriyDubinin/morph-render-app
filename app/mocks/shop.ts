import type { Category, Product, Store } from "~/data/types";
import { alternate } from "~/mocks/alternate";
import { photo, photoSeries } from "~/mocks/photo";
import { beauty } from "~/mocks/shop/beauty";
import { electronics } from "~/mocks/shop/electronics";
import { fashion } from "~/mocks/shop/fashion";
import { home } from "~/mocks/shop/home";
import { kids } from "~/mocks/shop/kids";
import { sport } from "~/mocks/shop/sport";

export const stores: Store[] = [
  {
    id: "north-light",
    name: "Северный свет",
    rating: 4.8,
    reviews: 3120,
    description: "Техника и аксессуары для дома и работы. Отправляем заказы в день оформления.",
    deliveryFee: 199_00,
    freeDeliveryFrom: 3000_00,
    photo: photo("store-north-light"),
  },
  {
    id: "thread-room",
    name: "Комната ниток",
    rating: 4.6,
    reviews: 1480,
    description: "Одежда и обувь на каждый день. Возврат в течение 14 дней.",
    deliveryFee: 249_00,
    freeDeliveryFrom: 4000_00,
    photo: photo("store-thread-room"),
  },
  {
    id: "home-shelf",
    name: "Домашняя полка",
    rating: 4.7,
    reviews: 2050,
    description: "Посуда, текстиль и мелочи, которые делают дом уютным.",
    deliveryFee: 199_00,
    freeDeliveryFrom: 2500_00,
    photo: photo("store-home-shelf"),
  },
  {
    id: "play-field",
    name: "Игровое поле",
    rating: 4.5,
    reviews: 740,
    description: "Спорт, игрушки и товары для ухода за собой.",
    deliveryFee: 149_00,
    freeDeliveryFrom: 2000_00,
    photo: photo("store-play-field"),
  },
  {
    id: "desk-lab",
    name: "Рабочий стол",
    rating: 4.7,
    reviews: 890,
    description:
      "Всё для удалённой работы: клавиатуры, камеры, свет. Поможем подобрать к вашему компьютеру.",
    deliveryFee: 14900,
    freeDeliveryFrom: 250000,
    photo: photo("store-desk-lab"),
  },
  {
    id: "warm-wardrobe",
    name: "Тёплый шкаф",
    rating: 4.5,
    reviews: 1260,
    description:
      "Базовая одежда и верх на любую погоду. Можно заказать два размера и вернуть лишний.",
    deliveryFee: 19900,
    freeDeliveryFrom: 500000,
    photo: photo("store-warm-wardrobe"),
  },
  {
    id: "step-step",
    name: "Шаг за шагом",
    rating: 4.4,
    reviews: 520,
    description: "Обувь для города, бега и дождя. В карточке есть длина стопы для каждого размера.",
    deliveryFee: 24900,
    freeDeliveryFrom: 600000,
    photo: photo("store-step-step"),
  },
  {
    id: "kitchen-island",
    name: "Кухонный остров",
    rating: 4.8,
    reviews: 1730,
    description:
      "Посуда и техника для кухни. Доставка всегда бесплатная, хрупкое пакуем в два слоя.",
    deliveryFee: 0,
    freeDeliveryFrom: 0,
    photo: photo("store-kitchen-island"),
  },
  {
    id: "clear-skin",
    name: "Полка ухода",
    rating: 4.6,
    reviews: 980,
    description:
      "Уход за кожей и волосами. У каждого средства указан полный состав и срок после вскрытия.",
    deliveryFee: 12900,
    freeDeliveryFrom: 150000,
    photo: photo("store-clear-skin"),
  },
  {
    id: "trail-post",
    name: "Тропа",
    rating: 4.9,
    reviews: 670,
    description:
      "Снаряжение для походов и велосипеда. Проверяем палатки сами, прежде чем взять их в продажу.",
    deliveryFee: 29900,
    freeDeliveryFrom: 700000,
    photo: photo("store-trail-post"),
  },
  {
    id: "cat-in-box",
    name: "Кот в коробке",
    rating: 4.8,
    reviews: 1410,
    description: "Игрушки, книги и вещи для детской. Подскажем подарок по возрасту.",
    deliveryFee: 9900,
    freeDeliveryFrom: 150000,
    photo: photo("store-cat-in-box"),
  },
  {
    id: "with-bow",
    name: "С бантом",
    rating: 4.7,
    reviews: 340,
    description:
      "Подарки, которые не нужно упаковывать: завернём, положим открытку и привезём к нужному часу.",
    deliveryFee: 19900,
    freeDeliveryFrom: 300000,
    photo: photo("store-with-bow"),
  },
];

export const categories: Category[] = [
  {
    id: "electronics",
    name: "Электроника",
    photo: photo("product-p1"),
    subcategories: [
      { id: "audio", name: "Аудио", photo: photo("product-p2") },
      { id: "gadgets", name: "Гаджеты", photo: photo("product-p3") },
      { id: "computer", name: "Для компьютера", photo: photo("product-p28") },
    ],
  },
  {
    id: "fashion",
    name: "Одежда и обувь",
    photo: photo("product-p7"),
    subcategories: [
      { id: "clothes", name: "Одежда", photo: photo("product-p5") },
      { id: "shoes", name: "Обувь", photo: photo("product-p8") },
      { id: "accessories", name: "Аксессуары", photo: photo("product-p40") },
    ],
  },
  {
    id: "home",
    name: "Дом",
    photo: photo("product-p10"),
    subcategories: [
      { id: "kitchen", name: "Кухня", photo: photo("product-p9") },
      { id: "textile", name: "Текстиль", photo: photo("product-p12") },
      { id: "appliances", name: "Техника для дома", photo: photo("product-p42") },
      { id: "decor", name: "Свет и декор", photo: photo("product-p43") },
    ],
  },
  {
    id: "beauty",
    name: "Красота",
    photo: photo("product-p14"),
    subcategories: [
      { id: "skin", name: "Уход за кожей", photo: photo("product-p13") },
      { id: "hair", name: "Волосы", photo: photo("product-p15") },
      { id: "gifts", name: "Ароматы и подарки", photo: photo("product-p54") },
    ],
  },
  {
    id: "sport",
    name: "Спорт",
    photo: photo("product-p19"),
    subcategories: [
      { id: "fitness", name: "Фитнес", photo: photo("product-p17") },
      { id: "outdoor", name: "Активный отдых", photo: photo("product-p20") },
    ],
  },
  {
    id: "kids",
    name: "Детям",
    photo: photo("product-p21"),
    subcategories: [
      { id: "toys", name: "Игрушки", photo: photo("product-p22") },
      { id: "creative", name: "Творчество", photo: photo("product-p23") },
      { id: "study", name: "Книги и учёба", photo: photo("product-p68") },
      { id: "room", name: "Детская комната", photo: photo("product-p69") },
    ],
  },
];

const byCategory = { electronics, fashion, home, beauty, sport, kids };

export const products: Product[] = alternate(
  Object.entries(byCategory).map(([categoryId, list]) =>
    list.map(({ price, oldPrice, isSoldOut, specs, variants = [], ...source }) => ({
      ...source,
      categoryId,
      price: price * 100,
      ...(oldPrice === undefined ? {} : { oldPrice: oldPrice * 100 }),
      inStock: !isSoldOut,
      specs: specs.map(([name, value]) => ({ name, value })),
      photos: photoSeries(`product-${source.id}`),
      variants: variants.map((name, index) => ({
        id: `v${index + 1}`,
        name,
        // The last variant is unavailable to demonstrate the disabled state.
        available: index !== variants.length - 1,
      })),
    })),
  ),
);
