import type { Category, Product, Store } from "~/data/types";
import { photo, photoSeries } from "~/mocks/photo";
import { productDetails } from "~/mocks/product-details";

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
];

export const categories: Category[] = [
  {
    id: "electronics",
    name: "Электроника",
    photo: photo("product-p1"),
    subcategories: [
      { id: "audio", name: "Аудио", photo: photo("product-p2") },
      { id: "gadgets", name: "Гаджеты", photo: photo("product-p3") },
    ],
  },
  {
    id: "fashion",
    name: "Одежда и обувь",
    photo: photo("product-p7"),
    subcategories: [
      { id: "clothes", name: "Одежда", photo: photo("product-p5") },
      { id: "shoes", name: "Обувь", photo: photo("product-p8") },
    ],
  },
  {
    id: "home",
    name: "Дом",
    photo: photo("product-p10"),
    subcategories: [
      { id: "kitchen", name: "Кухня", photo: photo("product-p9") },
      { id: "textile", name: "Текстиль", photo: photo("product-p12") },
    ],
  },
  {
    id: "beauty",
    name: "Красота",
    photo: photo("product-p14"),
    subcategories: [
      { id: "skin", name: "Уход за кожей", photo: photo("product-p13") },
      { id: "hair", name: "Волосы", photo: photo("product-p15") },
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
    ],
  },
];

const COLORS = ["Графит", "Молочный", "Синий"];
const CLOTHES_SIZES = ["S", "M", "L", "XL"];
const SHOE_SIZES = ["38", "40", "42", "44"];

type ProductRow = [
  name: string,
  categoryId: string,
  subcategoryId: string,
  storeId: string,
  price: number,
  oldPrice: number | null,
  rating: number,
  reviews: number,
  variants: string[],
];

const rows: ProductRow[] = [
  [
    "Беспроводные наушники с шумоподавлением",
    "electronics",
    "audio",
    "north-light",
    5490,
    7990,
    4.8,
    912,
    COLORS,
  ],
  ["Портативная колонка", "electronics", "audio", "north-light", 2990, 3990, 4.6, 455, COLORS],
  ["Фитнес-браслет", "electronics", "gadgets", "north-light", 3490, null, 4.4, 388, COLORS],
  [
    "Внешний аккумулятор 10 000 мА·ч",
    "electronics",
    "gadgets",
    "north-light",
    1890,
    2490,
    4.7,
    1204,
    [],
  ],
  [
    "Тёплый свитер с орнаментом",
    "fashion",
    "clothes",
    "thread-room",
    3490,
    null,
    4.5,
    670,
    CLOTHES_SIZES,
  ],
  ["Джинсовая куртка", "fashion", "clothes", "thread-room", 5490, 7990, 4.7, 214, CLOTHES_SIZES],
  ["Кожаные кеды", "fashion", "shoes", "thread-room", 5990, 7490, 4.6, 530, SHOE_SIZES],
  ["Замшевые ботинки", "fashion", "shoes", "thread-room", 7490, null, 4.3, 97, SHOE_SIZES],
  [
    "Сковорода с антипригарным покрытием",
    "home",
    "kitchen",
    "home-shelf",
    2190,
    2990,
    4.8,
    860,
    [],
  ],
  ["Набор керамических кружек", "home", "kitchen", "home-shelf", 1490, null, 4.9, 341, []],
  ["Комплект постельного белья", "home", "textile", "home-shelf", 4290, 5490, 4.7, 412, COLORS],
  ["Мягкий плед", "home", "textile", "home-shelf", 1990, null, 4.8, 655, COLORS],
  ["Увлажняющий крем для лица", "beauty", "skin", "play-field", 890, 1190, 4.5, 720, []],
  ["Сыворотка с витамином C", "beauty", "skin", "play-field", 1290, null, 4.4, 268, []],
  ["Фен с ионизацией", "beauty", "hair", "north-light", 3990, 4990, 4.6, 190, []],
  ["Восстанавливающий шампунь", "beauty", "hair", "play-field", 690, null, 4.3, 510, []],
  ["Коврик для йоги", "sport", "fitness", "play-field", 1690, 2190, 4.7, 433, COLORS],
  ["Набор эспандеров", "sport", "fitness", "play-field", 990, null, 4.5, 610, []],
  ["Походный рюкзак 30 л", "sport", "outdoor", "play-field", 4490, null, 4.8, 156, COLORS],
  ["Термос 1 л", "sport", "outdoor", "home-shelf", 1590, 1990, 4.6, 704, []],
  ["Деревянный конструктор", "kids", "toys", "play-field", 1890, 2390, 4.9, 280, []],
  ["Пазл «Летний луг», 500 деталей", "kids", "toys", "play-field", 1190, null, 4.8, 366, []],
  ["Набор для рисования", "kids", "creative", "play-field", 1390, null, 4.7, 199, []],
  ["Пластилин, 24 цвета", "kids", "creative", "play-field", 590, 790, 4.6, 845, []],
];

/** Every seventh product is sold out, so the "out of stock" state is easy to find. */
const OUT_OF_STOCK_STEP = 7;

export const products: Product[] = rows.map(
  (
    [name, categoryId, subcategoryId, storeId, price, oldPrice, rating, reviews, variants],
    index,
  ) => ({
    id: `p${index + 1}`,
    name,
    categoryId,
    subcategoryId,
    storeId,
    price: price * 100,
    ...(oldPrice === null ? {} : { oldPrice: oldPrice * 100 }),
    rating,
    reviews,
    inStock: (index + 1) % OUT_OF_STOCK_STEP !== 0,
    description: productDetails[`p${index + 1}`]?.description ?? "",
    specs: (productDetails[`p${index + 1}`]?.specs ?? []).map(([label, value]) => ({
      name: label,
      value,
    })),
    photos: photoSeries(`product-p${index + 1}`),
    variants: variants.map((variant, position) => ({
      id: `v${position + 1}`,
      name: variant,
      // The last variant is unavailable to demonstrate the disabled state.
      available: position !== variants.length - 1,
    })),
  }),
);
