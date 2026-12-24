import type { ScreenId, ScreenLayout } from "~/blocks/types";

const defaultLayouts: Record<ScreenId, ScreenLayout> = {
  home: {
    screen: "home",
    blocks: [
      {
        id: "search",
        type: "search-entry",
        variant: "with-address",
        props: { placeholder: "Еда, товары, услуги" },
      },
      { id: "active-order", type: "active-order", variant: "default", props: {} },
      { id: "services", type: "service-grid", variant: "tiles", props: { title: "Сервисы" } },
      {
        id: "promos",
        type: "promo-carousel",
        variant: "default",
        props: {
          title: "Акции",
          items: [
            {
              id: "promo-code",
              title: "Скидка 10% по коду MORPH10",
              text: "Введите код в корзине",
              href: "/cart",
              tone: "shop",
            },
            {
              id: "free-delivery",
              title: "Доставка за 0 ₽",
              text: "Выбирайте заведения с бесплатной доставкой",
              href: "/food?filters=free",
              tone: "food",
            },
            {
              id: "cleaning",
              title: "Уборка без хлопот",
              text: "Запишитесь на удобное время",
              href: "/services?category=cleaning",
              tone: "services",
            },
            {
              id: "ride",
              title: "Поездка по городу",
              text: "Четыре тарифа на любой случай",
              href: "/taxi",
              tone: "taxi",
            },
          ],
        },
      },
      {
        id: "repeat",
        type: "repeat-orders",
        variant: "default",
        props: { title: "Повторить заказ", limit: 5 },
      },
      {
        id: "venues",
        type: "venue-list",
        variant: "carousel",
        props: { title: "Рестораны рядом", moreHref: "/food" },
      },
      {
        id: "deals",
        type: "product-list",
        variant: "carousel",
        props: { title: "Выгодные товары", source: "deals", pageSize: 10 },
      },
      {
        id: "providers",
        type: "provider-list",
        variant: "carousel",
        props: { title: "Популярные услуги", moreHref: "/services" },
      },
      {
        id: "recommendations",
        type: "product-list",
        variant: "grid",
        props: { title: "Рекомендуем вам", source: "all", pageSize: 8 },
      },
    ],
  },
  food: {
    screen: "food",
    blocks: [
      {
        id: "search",
        type: "search-entry",
        variant: "with-address",
        props: { placeholder: "Блюдо или заведение" },
      },
      {
        id: "cuisines",
        type: "category-chips",
        variant: "filter",
        props: { title: "Кухни", source: "cuisines" },
      },
      {
        id: "promos",
        type: "promo-carousel",
        variant: "default",
        props: {
          title: "Акции",
          items: [
            {
              id: "free",
              title: "Доставка за 0 ₽",
              text: "Заведения с бесплатной доставкой",
              href: "/food?filters=free",
              tone: "food",
            },
            {
              id: "fast",
              title: "Привезём за полчаса",
              text: "Когда хочется поесть прямо сейчас",
              href: "/food?filters=fast",
              tone: "taxi",
            },
            {
              id: "healthy",
              title: "Лёгкие завтраки",
              text: "Боулы, сырники и смузи",
              href: "/food?cuisine=healthy",
              tone: "services",
            },
          ],
        },
      },
      {
        id: "venues",
        type: "venue-list",
        variant: "filtered-grid",
        props: { title: "Все заведения" },
      },
    ],
  },
  shop: {
    screen: "shop",
    blocks: [
      {
        id: "search",
        type: "search-entry",
        variant: "plain",
        props: { placeholder: "Найти товар" },
      },
      {
        id: "categories",
        type: "category-chips",
        variant: "links",
        props: { title: "Категории", source: "product-categories" },
      },
      {
        id: "flash-sale",
        type: "countdown-promo",
        variant: "default",
        props: {
          title: "Скидки на аудио",
          text: "До конца акции осталось",
          href: "/shop/category/electronics?sub=audio",
          durationMinutes: 180,
        },
      },
      {
        id: "deals",
        type: "product-list",
        variant: "carousel",
        props: { title: "Со скидкой", source: "deals", pageSize: 12 },
      },
      { id: "stores", type: "store-list", variant: "default", props: { title: "Магазины" } },
      {
        id: "top",
        type: "product-list",
        variant: "grid",
        props: { title: "Высокий рейтинг", source: "top-rated", pageSize: 8 },
      },
    ],
  },
  services: {
    screen: "services",
    blocks: [
      {
        id: "search",
        type: "search-entry",
        variant: "with-address",
        props: { placeholder: "Какая услуга нужна?" },
      },
      {
        id: "popular",
        type: "provider-list",
        variant: "carousel",
        props: { title: "Популярное" },
      },
      {
        id: "categories",
        type: "category-chips",
        variant: "filter",
        props: { title: "Категории", source: "service-categories" },
      },
      {
        id: "providers",
        type: "provider-list",
        variant: "filtered-grid",
        props: { title: "Мастера рядом" },
      },
    ],
  },
};

/**
 * The single place screens get their layout from.
 * The future layout adapter plugs in here: return its layout instead of the default one.
 */
export function resolveLayout(screen: ScreenId): ScreenLayout {
  return defaultLayouts[screen];
}
