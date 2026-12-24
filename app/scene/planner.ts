import type { Block, ItemKind, ItemRef, MatchReason } from "~/blocks/types";
import type { Vertical } from "~/data/types";
import { verticals } from "~/data/verticals";
import { addDays, tripQuery } from "~/features/stays/trip";
import type { EntityKind } from "~/lib/search/catalog";
import type { Hit, SearchIndex, SearchRequest } from "~/lib/search/search";
import { isStopWord, normalize, splitWords, stem } from "~/lib/search/words";
import type { Intent, IntentConditions, IntentPart } from "~/lib/yuka-agent";
import { serviceWords } from "~/lib/yuka-agent/vocabulary";
import { SCENE_VERSION, type Scene, type SceneNote } from "~/scene/scene";

const MAX_BLOCKS = 5;
const MAX_PICKS = 8;
/** When the screen is shared by several wishes. */
const MAX_SHARED_PICKS = 4;
/** A dinner to choose from is not a menu of one place. */
const MAX_FROM_VENUE = 2;
const MAX_COMPARED = 3;
const MAX_SERVICES = 6;
const DEFAULT_GUESTS = 2;

const KINDS: Record<Exclude<Vertical, "taxi">, ItemKind[]> = {
  food: ["dish", "venue"],
  shop: ["product"],
  services: ["provider"],
  stays: ["stay"],
};
type Shelf = keyof typeof KINDS;

/** Which condition to give up first when nothing fits all of them. */
const RELAX_ORDER = ["maxMinutes", "minRating", "maxPrice", "minPrice", "guests"] as const;

interface Section {
  headline: string;
  blocks: Block[];
  notes: SceneNote[];
  view: Record<string, string>;
}

interface Found {
  shelf: Shelf;
  /** The phrase really had words, and these are their matches. */
  isByWords: boolean;
  request: SearchRequest;
  notes: SceneNote[];
}

/** A dish of a burger place is not a burger: such matches are not worth showing. */
const STRONG = 0.5;

function strongOnly(hits: Hit[]): Hit[] {
  const top = Math.max(0, ...hits.map((hit) => hit.score));
  return hits.filter((hit) => hit.score >= top * STRONG);
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const refOf = ({ kind, id }: Hit): ItemRef => ({ kind: kind as ItemKind, id });

function requestOf(part: IntentPart, shelf: Shelf, text: string): SearchRequest {
  const { minPrice, maxPrice, minRating, maxMinutes, guests, sort } = part;
  return {
    text,
    verticals: [shelf],
    kinds: KINDS[shelf],
    minPrice,
    maxPrice,
    minRating,
    maxMinutes,
    guests: shelf === "stays" ? (guests ?? DEFAULT_GUESTS) : undefined,
    sort: sort ?? (text ? "relevance" : "rating"),
  };
}

/** Finds a request that gives at least something and tells what had to be changed. */
function findSomething(part: IntentPart, index: SearchIndex): Found | null {
  const text = part.words.join(" ");
  const own = part.service && part.service in KINDS ? (part.service as Shelf) : null;
  const others = (Object.keys(KINDS) as Shelf[]).filter((shelf) => shelf !== own);

  const topScore = (request: SearchRequest) =>
    Math.max(-1, ...index.search(request).map((hit) => hit.score));

  function relax(shelf: Shelf, words: string): Pick<Found, "request" | "notes"> | null {
    const request = requestOf(part, shelf, words);
    const notes: SceneNote[] = [];
    // Pizza is found, but not under this price: a pizzeria's cola is not an answer.
    const best = topScore({ text: words, verticals: request.verticals, kinds: request.kinds });
    const isFound = () => {
      const score = topScore(request);
      return score >= 0 && score >= best * STRONG;
    };
    if (isFound()) {
      return { request, notes };
    }
    for (const condition of RELAX_ORDER) {
      const value = part[condition];
      if (value !== undefined) {
        request[condition] = undefined;
        notes.push({ type: "relaxed", condition, value });
        if (isFound()) {
          return { request, notes };
        }
      }
    }
    return null;
  }

  if (text) {
    for (const shelf of own ? [own, ...others] : others) {
      const found = relax(shelf, text);
      if (found) {
        return { shelf, isByWords: true, ...found };
      }
    }
  }
  const all = own && relax(own, "");
  return all
    ? {
        shelf: own,
        isByWords: false,
        request: all.request,
        notes: text ? [{ type: "not-found", words: text }, ...all.notes] : all.notes,
      }
    : null;
}

const MAX_GAP = 2;

/**
 * The user's own words when they read well as a title: "Отель у моря", "CRM для бизнеса".
 * Null when the words are far apart or start in a wrong form: "сырную пиццу".
 */
function quote(text: string, words: string[], shelf: Shelf, index: SearchIndex): string | null {
  const stems = new Set(words.map(stem));
  const tokens = [...text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)];
  const positions = tokens.flatMap(([token], position) => {
    const word = normalize(token);
    return stems.has(stem(word)) || serviceWords.get(word) === shelf ? [position] : [];
  });
  const first = tokens[positions[0] ?? -1];
  const last = tokens[positions.at(-1) ?? -1];
  if (!first || !last || positions.length < 2) {
    return null;
  }

  const phrase = text.slice(first.index, last.index + last[0].length);
  const isClose = positions.every(
    (position, order) => order === 0 || position - (positions[order - 1] ?? 0) <= MAX_GAP,
  );
  const word = normalize(first[0]);
  const isBaseForm =
    !/(?:[ую]|(?<![ыиое])е)$/.test(word) || normalize(index.label(word) ?? "") === word;
  return isClose && isBaseForm && !/[\d.,;!?]/.test(phrase) ? capitalize(phrase) : null;
}

function titleOf(words: string[], shelf: Shelf, index: SearchIndex, text: string): string {
  const known = splitWords(words.join(" ")).filter((word) =>
    index.verticalsOf(word).some(({ vertical }) => vertical === shelf),
  );
  if (known.length === 0) {
    return verticals[shelf].name;
  }
  // Thai is written without spaces: the words are cut back out of the phrase as one piece.
  const [first = "", last = ""] = [known[0], known.at(-1)];
  const start = text.indexOf(first);
  if (/[\u0e00-\u0e7f]/.test(first) && start >= 0) {
    return text.slice(start, text.indexOf(last, start) + last.length);
  }
  // "пиццу" becomes "Пицца".
  const labels = [...new Set(known.flatMap((word) => index.label(word) ?? []))];
  return (
    quote(text, known, shelf, index) ??
    capitalize(labels.join(", ").toLowerCase() || known.join(", "))
  );
}

function reasonsOf(found: Found, hit: Hit): MatchReason[] {
  const { request } = found;
  const reasons: [MatchReason, boolean][] = [
    ["words", found.isByWords],
    [
      "price",
      hit.price !== undefined && (request.maxPrice !== undefined || request.sort === "cheap"),
    ],
    ["rating", request.minRating !== undefined || request.sort === "rating"],
    ["time", request.maxMinutes !== undefined || request.sort === "fast"],
    ["guests", request.guests !== undefined],
  ];
  return reasons.flatMap(([reason, isTrue]) => (isTrue ? [reason] : []));
}

function fromDifferentVenues(dishes: Hit[]): Hit[] {
  const taken = new Map<string, number>();
  return dishes.filter(({ id }) => {
    const venueId = id.split(":")[0] ?? "";
    const count = (taken.get(venueId) ?? 0) + 1;
    taken.set(venueId, count);
    return count <= MAX_FROM_VENUE;
  });
}

function planShelf(
  part: IntentPart,
  found: Found,
  { index, today, text, intent }: PlanRequest,
): Section {
  const maxPicks = intent.parts.length > 1 ? MAX_SHARED_PICKS : MAX_PICKS;
  const { shelf, request, notes, isByWords } = found;
  const search = (kind: EntityKind, changes: SearchRequest = {}) =>
    index.search({ ...request, ...changes, kinds: [kind] });
  const blocks: Block[] = [];
  const view: Record<string, string> = {};

  function addPicks(name: string, title: string, hits: Hit[]) {
    if (hits.length > 0) {
      blocks.push({
        id: `${shelf}-${name}`,
        type: "picks",
        variant: "default",
        props: { title, items: hits.slice(0, maxPicks).map(refOf) },
      });
    }
  }
  function addBest(hit: Hit) {
    blocks.push({
      id: `${shelf}-best-${hit.id}`,
      type: "best-match",
      variant: "default",
      props: {
        item: refOf(hit),
        reasons: reasonsOf(found, hit),
        ...(isByWords && hit.kind === "provider" && hit.price ? { serviceIds: hit.offerIds } : {}),
      },
    });
  }
  /** The rest of the matches; when there are none, something alike. */
  function addRest(hits: Hit[]) {
    const [best, ...rest] = hits;
    if (rest.length > 0) {
      addPicks("picks", "Ещё варианты", rest);
    } else if (best) {
      const { maxPrice, minPrice } = request;
      addPicks("picks", "Похожее", index.similar(best, { maxPrice, minPrice }));
    }
  }

  const main = strongOnly(index.search(request));
  const [best] = main;
  const comparable = main.filter((hit) => hit.kind === best?.kind);
  const section = { headline: titleOf(part.words, shelf, index, text), blocks, notes, view };

  if (part.compare && comparable.length > 1) {
    blocks.push({
      id: `${shelf}-compare`,
      type: "compare",
      variant: "default",
      props: { title: "Сравнение", items: comparable.slice(0, MAX_COMPARED).map(refOf) },
    });
    addPicks("picks", "Ещё варианты", comparable.slice(MAX_COMPARED));
    return section;
  }

  if (shelf === "food") {
    const dishes = isByWords ? main.filter((hit) => hit.kind === "dish") : search("dish");
    const venues = isByWords ? main.filter((hit) => hit.kind === "venue") : search("venue");
    if (!isByWords) {
      addPicks("venues", "Рестораны рядом", venues);
      addPicks("picks", "Блюда на выбор", fromDifferentVenues(dishes));
      return section;
    }
    if (!best) {
      return section;
    }

    addBest(best);
    const venueId = best.kind === "venue" ? best.id : (best.id.split(":")[0] ?? "");
    const isMenuFirst = best.kind === "venue" || dishes.length < 2;
    if (isMenuFirst) {
      const { maxPrice, minPrice } = request;
      const menu = index
        .search({ kinds: ["dish"], maxPrice, minPrice })
        .filter((hit) => hit.id.startsWith(`${venueId}:`) && hit.id !== best.id);
      if (menu.length > 0) {
        blocks.push({
          id: `food-menu-${venueId}`,
          type: "menu-picks",
          variant: "default",
          props: {
            venueId,
            dishIds: menu.slice(0, MAX_SERVICES).map((hit) => hit.id.slice(venueId.length + 1)),
          },
        });
      }
    }
    addPicks(
      "picks",
      "Ещё варианты",
      dishes.filter((hit) => hit.id !== best.id),
    );
    // Restaurants of the dishes above, in the same order, and the ones found by themselves.
    const cooks = new Set(dishes.map((hit) => hit.id.split(":")[0]));
    const all = index.search({ kinds: ["venue"] });
    const places = [...venues, ...all.filter((hit) => cooks.has(hit.id))];
    const unique = places.filter(
      (hit, position) =>
        hit.id !== best.id && places.findIndex((other) => other.id === hit.id) === position,
    );
    addPicks("venues", "Где приготовят", unique);
    return section;
  }

  if (!best) {
    return section;
  }
  addBest(best);

  if (shelf === "services" && (isByWords || part.date)) {
    blocks.push({
      id: `services-booking-${best.id}`,
      type: "booking",
      variant: "default",
      props: {
        providerId: best.id,
        serviceIds: best.offerIds.slice(0, MAX_SERVICES),
        ...(part.date ? { date: part.date } : {}),
      },
    });
  }
  if (shelf === "stays") {
    const checkIn = part.date ?? addDays(today, 1);
    const trip = tripQuery({
      checkIn,
      checkOut: addDays(checkIn, part.nights ?? 1),
      guests: request.guests ?? DEFAULT_GUESTS,
    }).slice(1);
    const id = `stays-offer-${best.id}`;
    blocks.push({ id, type: "stay-offer", variant: "default", props: { stayId: best.id } });
    view[id] = trip;
    view["stays-picks"] = trip;
    view[`stays-best-${best.id}`] = trip;
  }
  addRest(main);
  return section;
}

/** The address the words are about. "Улица Ленина" must not become another street. */
function findAddress(destination: string, index: SearchIndex): Hit | undefined {
  const words = splitWords(destination).filter((word) => !isStopWord(word));
  const matches = words.map((text) => index.search({ text, kinds: ["address"] }));
  return matches[0]?.find((hit) =>
    matches.every((hits) => hits.some((other) => other.id === hit.id)),
  );
}

/** The understood phrase is in lowercase, but names of streets are not. */
function asWritten(words: string, text: string): string {
  const start = normalize(text).indexOf(words);
  const line = start < 0 ? words : text.slice(start, start + words.length);
  return capitalize(line.replace(/^(улиц)у(?=\s)/i, `$1а`));
}

function planTaxi({ destination }: IntentPart, index: SearchIndex, text: string): Section {
  const address = destination ? findAddress(destination, index) : undefined;
  const line = destination ? asWritten(destination, text) : undefined;
  const words = splitWords(destination ?? "");
  const label = words.map((word) => index.label(word)).find(Boolean);

  return {
    headline: line ? `Такси → ${address ? (label ?? line) : line}` : "Такси",
    blocks: [
      {
        id: `taxi-${address?.id ?? line ?? "ask"}`,
        type: "ride",
        variant: "default",
        props: address ? { addressId: address.id } : line ? { addressLine: line } : {},
      },
    ],
    notes: [],
    view: {},
  };
}

const SCREEN_TITLES: Record<NonNullable<IntentPart["screen"]>, string> = {
  catalog: "Каталог",
  cart: "Корзина",
  orders: "Заказы",
  messages: "Сообщения",
  favorites: "Избранное",
  profile: "Профиль",
  addresses: "Мои адреса",
  payments: "Способы оплаты",
  credits: "Авторы фотографий",
};

function planAccount({ screen = "profile" }: IntentPart): Section {
  const blocks: Block[] = [];
  if (screen === "cart") {
    blocks.push({ id: "cart-summary", type: "cart-summary", variant: "default", props: {} });
  }
  if (screen === "orders") {
    blocks.push(
      { id: "active-order", type: "active-order", variant: "default", props: {} },
      {
        id: "repeat-orders",
        type: "repeat-orders",
        variant: "default",
        props: { title: "Повторить заказ", limit: 5 },
      },
    );
  }
  blocks.push({
    id: `shortcuts-${screen}`,
    type: "shortcuts",
    variant: "default",
    props: { screens: [screen] },
  });
  return { headline: SCREEN_TITLES[screen], blocks, notes: [], view: {} };
}

function planPart(part: IntentPart, request: PlanRequest): Section | null {
  if (part.service === "taxi") {
    return planTaxi(part, request.index, request.text);
  }
  if (part.service === "account") {
    return planAccount(part);
  }
  const found = findSomething(part, request.index);
  return found && planShelf(part, found, request);
}

interface PlanRequest {
  id: string;
  text: string;
  intent: Intent;
  index: SearchIndex;
  /** "YYYY-MM-DD" */
  today: string;
}

/** The same wish and the same data always give the same screen: there is no model here. */
export function planScene(request: PlanRequest): Scene {
  const { id, text, intent } = request;
  const sections = intent.parts.flatMap((part) => planPart(part, request) ?? []);
  // Several wishes share the screen, and the first of them does not take it all.
  const perSection = Math.max(1, Math.floor(MAX_BLOCKS / Math.max(1, sections.length)));
  const blocks = sections.flatMap((section) => section.blocks.slice(0, perSection));

  return {
    version: SCENE_VERSION,
    id,
    text,
    intent,
    headline: sections.map((section) => section.headline),
    notes: sections.flatMap((section) => section.notes),
    blocks: blocks.filter(
      (block, position) => blocks.findIndex((other) => other.id === block.id) === position,
    ),
    view: Object.assign({}, ...sections.map((section) => section.view)),
  };
}

export type RemovableCondition = Exclude<keyof IntentConditions, "compare">;

/** The wish without one of its conditions, for a tap on its chip. */
export function withoutCondition(
  intent: Intent,
  position: number,
  condition: RemovableCondition,
): Intent {
  return {
    ...intent,
    parts: intent.parts.map((part, index) =>
      index === position ? { ...part, [condition]: undefined } : part,
    ),
  };
}
