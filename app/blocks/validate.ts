import {
  type Block,
  type BlockCatalog,
  type BlockType,
  MATCH_REASONS,
  SHORTCUT_IDS,
} from "~/blocks/types";
import { t } from "~/i18n/translate";

type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text: Check = (value) => typeof value === "string";
const count: Check = (value) => Number.isInteger(value) && Number(value) > 0;
const oneOf =
  (...options: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && options.includes(value);
const optional =
  (check: Check): Check =>
  (value) =>
    value === undefined || check(value);
const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
/** Every known field is right and there are no unknown ones. */
const shape =
  (fields: Record<string, Check>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => check(value[key]));

const service = oneOf("taxi", "food", "shop", "services", "stays");
const item = shape({ kind: oneOf("venue", "dish", "product", "provider", "stay"), id: text });
const photo = optional(isObject);

/** Allowed variants and props. A block type without an entry is a type error. */
const shapes: {
  [T in BlockType]: { variants: BlockCatalog[T]["variant"][]; props: Record<string, Check> };
} = {
  "search-entry": { variants: ["with-address", "plain"], props: { placeholder: text } },
  "yuka-bar": { variants: ["default"], props: {} },
  "active-order": { variants: ["default"], props: {} },
  "service-grid": { variants: ["tiles", "row"], props: { title: text } },
  "promo-carousel": {
    variants: ["default"],
    props: {
      title: text,
      items: list(shape({ id: text, title: text, text, href: text, tone: service, photo })),
    },
  },
  collection: {
    variants: ["default"],
    props: { title: text, text, tone: service, photo, items: list(item) },
  },
  "category-chips": {
    variants: ["links", "filter"],
    props: {
      title: text,
      source: oneOf("cuisines", "product-categories", "service-categories", "places"),
    },
  },
  "repeat-orders": { variants: ["default"], props: { title: text, limit: count } },
  "venue-list": {
    variants: ["carousel", "filtered-grid"],
    props: { title: text, moreHref: optional(text) },
  },
  "product-list": {
    variants: ["carousel", "grid"],
    props: { title: text, source: oneOf("deals", "top-rated", "full-price"), pageSize: count },
  },
  "provider-list": {
    variants: ["carousel", "filtered-grid"],
    props: { title: text, moreHref: optional(text) },
  },
  "dish-list": {
    variants: ["default"],
    props: { title: text, venueId: text, moreHref: optional(text) },
  },
  "stay-list": {
    variants: ["carousel", "filtered-grid"],
    props: { title: text, moreHref: optional(text) },
  },
  "trip-form": { variants: ["default"], props: { title: text } },
  "store-list": { variants: ["default"], props: { title: text } },
  picks: { variants: ["default"], props: { title: text, items: list(item) } },
  "best-match": {
    variants: ["default"],
    props: { item, reasons: list(oneOf(...MATCH_REASONS)), serviceIds: optional(list(text)) },
  },
  compare: { variants: ["default"], props: { title: text, items: list(item) } },
  "menu-picks": { variants: ["default"], props: { venueId: text, dishIds: list(text) } },
  booking: {
    variants: ["default"],
    props: { providerId: text, serviceIds: optional(list(text)), date: optional(text) },
  },
  "stay-offer": { variants: ["default"], props: { stayId: text } },
  ride: {
    variants: ["default"],
    props: { addressId: optional(text), addressLine: optional(text) },
  },
  "cart-summary": { variants: ["default"], props: {} },
  shortcuts: { variants: ["default"], props: { screens: list(oneOf(...SHORTCUT_IDS)) } },
};

/** What is wrong with a block description, or null when it can be shown. */
export function findBlockProblem(block: unknown): string | null {
  if (!(isObject(block) && typeof block.type === "string" && Object.hasOwn(shapes, block.type))) {
    return t("Неизвестный тип блока «{0}»", String(isObject(block) ? block.type : block));
  }
  const { variants, props } = shapes[block.type as BlockType];
  const isValid =
    text(block.id) &&
    (variants as string[]).includes(String(block.variant)) &&
    shape(props)(block.props);
  return isValid ? null : t("Блок «{0}» не удалось показать", String(block.id));
}

export function isBlock(value: unknown): value is Block {
  return findBlockProblem(value) === null;
}
