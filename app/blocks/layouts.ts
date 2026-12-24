import type { Block, ScreenId, ScreenLayout } from "~/blocks/types";
import type { Photo } from "~/data/types";
import { localize } from "~/i18n/translate";

/**
 * Layouts carry their own photos, so a banner does not wait for another request.
 * layouts.test.ts checks that these files really exist.
 */
function photo(id: string, widths = [320, 640, 1280]): Photo {
  return {
    src: `/images/${id}`,
    width: 1280,
    height: 853,
    widths,
    color: "#57534e",
  };
}

/** Example companies worth a closer look. Home shows all of them, Services only its own. */
const showcaseServices: Block<"promo-carousel">["props"]["items"] = [
  {
    id: "nail-studio",
    title: "Студия «Глянец»",
    text: "Маникюр и педикюр, 17 услуг",
    href: "/services/nail-studio",
    tone: "services",
    photo: photo("provider-nail-studio", [320, 640]),
  },
  {
    id: "window-light",
    title: "Окно и свет",
    text: "Остекление балконов с расчётом цены",
    href: "/services/window-light",
    tone: "services",
    photo: photo("provider-window-light", [320, 640]),
  },
  {
    id: "order-crm",
    title: "Система «Порядок»",
    text: "Клиенты, сделки и задачи в одном месте",
    href: "/services/order-crm",
    tone: "services",
    photo: photo("store-north-light"),
  },
  {
    id: "bay-spa",
    title: "Спа «Тихая бухта»",
    text: "Массаж и уход у моря",
    href: "/services/bay-spa",
    tone: "services",
    photo: photo("provider-bay-spa"),
  },
  {
    id: "warm-balcony",
    title: "Балкон под ключ",
    text: "Отделка внутри и снаружи",
    href: "/services/warm-balcony",
    tone: "services",
    photo: photo("provider-warm-balcony", [320, 640]),
  },
  {
    id: "bay-packages",
    title: "Пакеты «Тихая бухта»",
    text: "Три ночи у моря, велнес и семейный отдых",
    href: "/services/bay-packages",
    tone: "services",
    photo: photo("stay-quiet-bay-4"),
  },
  {
    id: "bay-events",
    title: "Праздники у моря",
    text: "Свадьбы, юбилеи и деловые встречи",
    href: "/services/bay-events",
    tone: "services",
    photo: photo("provider-bay-events"),
  },
  {
    id: "bay-activities",
    title: "Клуб «Тихая бухта»",
    text: "Йога, гольф, сапборд и детский клуб",
    href: "/services/bay-activities",
    tone: "services",
    photo: photo("stay-quiet-bay"),
  },
  {
    id: "bay-care",
    title: "Сервис «Тихая бухта»",
    text: "Завтрак в номер и помощь гостям",
    href: "/services/bay-care",
    tone: "services",
    photo: photo("dish-pancakes", [320, 640]),
  },
];

const showcase: Block<"promo-carousel">["props"]["items"] = [
  {
    id: "even-day",
    title: "Ровный день",
    text: "Рационы на день и расчёт калорий",
    href: "/food/even-day",
    tone: "food",
    photo: photo("ration-fitness"),
  },
  ...showcaseServices.slice(0, 3),
  {
    id: "quiet-bay",
    title: "Отель «Тихая бухта»",
    text: "11 номеров: от стандарта до виллы",
    href: "/stays/quiet-bay",
    tone: "stays",
    photo: photo("stay-quiet-bay-2"),
  },
  ...showcaseServices.slice(3),
];

export const defaultLayouts: Record<ScreenId, ScreenLayout> = {
  home: {
    screen: "home",
    blocks: [
      {
        id: "search",
        type: "search-entry",
        variant: "with-address",
        props: { placeholder: "Еда, товары, услуги, отели" },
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
              id: "free-delivery",
              title: "Доставка за 0 ₽",
              text: "Заведения, которые привезут бесплатно",
              href: "/food?filters=free",
              tone: "food",
              photo: photo("venue-olive-yard"),
            },
            {
              id: "promo-code",
              title: "Скидка 10% по коду MORPH10",
              text: "На блюда и товары. Введите код в корзине",
              href: "/cart",
              tone: "shop",
              photo: photo("store-home-shelf"),
            },
            {
              id: "sea",
              title: "Выходные у моря",
              text: "Отели на побережье, от 7 900 ₽ за ночь",
              href: "/stays?place=sea",
              tone: "stays",
              photo: photo("stay-quiet-bay"),
            },
            {
              id: "cleaning",
              title: "Уборка без хлопот",
              text: "Выберите удобный день и время",
              href: "/services?category=cleaning",
              tone: "services",
              photo: photo("provider-clean-wave"),
            },
          ],
        },
      },
      {
        id: "showcase",
        type: "promo-carousel",
        variant: "default",
        props: { title: "Стоит попробовать", items: showcase },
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
        id: "rations",
        type: "dish-list",
        variant: "default",
        props: { title: "Рационы на день", venueId: "even-day", moreHref: "/food/even-day" },
      },
      {
        id: "deals",
        type: "product-list",
        variant: "carousel",
        props: { title: "Выгодные товары", source: "deals", pageSize: 10 },
      },
      {
        id: "stays",
        type: "stay-list",
        variant: "carousel",
        props: { title: "Куда поехать", moreHref: "/stays" },
      },
      {
        id: "cozy-evening",
        type: "collection",
        variant: "default",
        props: {
          title: "Вечер дома",
          text: "Пицца, тёплый плед и ничего не нужно мыть: завтра придёт уборка.",
          tone: "shop",
          photo: photo("product-p12"),
          items: [
            { kind: "venue", id: "dough-lab" },
            { kind: "product", id: "p12" },
            { kind: "product", id: "p10" },
            { kind: "provider", id: "clean-wave" },
          ],
        },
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
        props: { title: "Рекомендуем вам", source: "full-price", pageSize: 8 },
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
              id: "rations",
              title: "Еда на весь день",
              text: "Готовые рационы от 1 290 ₽ в день",
              href: "/food/even-day",
              tone: "food",
              photo: photo("ration-balanced"),
            },
            {
              id: "fast",
              title: "Привезём за полчаса",
              text: "Заведения с доставкой до 30 минут",
              href: "/food?filters=fast",
              tone: "food",
              photo: photo("venue-bun-station"),
            },
            {
              id: "healthy",
              title: "Лёгкие завтраки",
              text: "Боулы, сырники и смузи",
              href: "/food?cuisine=healthy",
              tone: "food",
              photo: photo("venue-morning-bowl"),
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
        id: "promos",
        type: "promo-carousel",
        variant: "default",
        props: {
          title: "Акции",
          items: [
            {
              id: "audio",
              title: "Скидки на аудио",
              text: "Наушники и колонка дешевле, чем обычно",
              href: "/shop/category/electronics?sub=audio",
              tone: "shop",
              photo: photo("product-p1"),
            },
            {
              id: "outdoor",
              title: "Собраться в поход",
              text: "Рюкзак, термос и всё для прогулки",
              href: "/shop/category/sport?sub=outdoor",
              tone: "shop",
              photo: photo("product-p19"),
            },
            {
              id: "kids",
              title: "Дождливый день с детьми",
              text: "Конструктор, пазл, карандаши и пластилин",
              href: "/shop/category/kids",
              tone: "shop",
              photo: photo("product-p23"),
            },
          ],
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
        id: "showcase",
        type: "promo-carousel",
        variant: "default",
        props: { title: "Стоит попробовать", items: showcaseServices },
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
  stays: {
    screen: "stays",
    blocks: [
      { id: "trip", type: "trip-form", variant: "default", props: { title: "Даты и гости" } },
      {
        id: "places",
        type: "category-chips",
        variant: "filter",
        props: { title: "Куда", source: "places" },
      },
      {
        id: "stays",
        type: "stay-list",
        variant: "filtered-grid",
        props: { title: "Отели и домики" },
      },
    ],
  },
};

/**
 * The single place screens get their layout from.
 * The future layout adapter plugs in here: return its layout instead of the default one.
 */
export function resolveLayout(screen: ScreenId): ScreenLayout {
  return localize(defaultLayouts[screen]);
}
