import type { Money, Vertical } from "~/data/types";
import { type Catalog, type Entity, type EntityKind, listEntities } from "~/lib/search/catalog";
import { synonyms } from "~/lib/search/synonyms";
import { isOneTypoAway, isStopWord, splitWords, stem } from "~/lib/search/words";

export interface Conditions {
  minPrice?: Money;
  maxPrice?: Money;
  minRating?: number;
  /** Delivery within this time. */
  maxMinutes?: number;
  guests?: number;
}

export type Sort = "relevance" | "cheap" | "expensive" | "rating" | "fast";

export interface SearchRequest extends Conditions {
  /** Free text. Empty means "everything that fits the conditions". */
  text?: string;
  verticals?: Vertical[];
  kinds?: EntityKind[];
  sort?: Sort;
}

export interface Hit {
  kind: EntityKind;
  id: string;
  vertical: Vertical;
  score: number;
  /** Price that fits the conditions: the cheapest offer or the price of the thing itself. */
  price: Money | undefined;
  rating: number;
  minutes: number | undefined;
  inStock: boolean;
  /** Offers that match both the words and the conditions, for example certain services. */
  offerIds: string[];
}

interface Term {
  /** Entity number → importance of the best field with this word. */
  weights: Map<number, number>;
}

const EXACT = 1;
const SYNONYM = 0.8;
const PART = 0.7;
const TYPO = 0.5;
/** Only settles a tie. */
const FIRST_WORD = 0.5;
const MIN_PART = 3;
const MIN_TYPO = 5;
/** Weak matches next to strong ones are noise. */
const NOISE = 0.25;
/** Descriptions have too many words: one of them always looks like a misspelled one. */
const NAME_LIKE = 5;
/** A section with words almost as important as the best one could be meant too. */
const RIVAL = 0.6;

export class SearchIndex {
  readonly #entities: Entity[];
  readonly #terms = new Map<string, Term>();
  readonly #labels = new Map<string, string>();
  /** Stem → a full word with it, in the source language. */
  readonly #spellings = new Map<string, string>();
  /** Stem → a full word with it, in any language. */
  readonly #written = new Map<string, string>();
  readonly #forms = new Set<string>();
  readonly #cache = new Map<string, Map<number, number>>();

  /**
   * Takes the same catalog in several languages, the source one first:
   * a word is found in any of them.
   */
  constructor(catalogs: Catalog[]) {
    const versions = catalogs.map(listEntities);
    this.#entities = versions[0] ?? [];

    for (const entities of versions) {
      entities.forEach((entity, number) => {
        for (const [text, weight] of entity.fields) {
          const words = splitWords(text);
          for (const [position, word] of words.entries()) {
            const key = stem(word);
            const term = this.#terms.get(key) ?? { weights: new Map() };
            // "Бургер с грибами" is more of a burger than "Набор бургеров".
            const value = weight + (position === 0 ? FIRST_WORD : 0);
            term.weights.set(number, Math.max(term.weights.get(number) ?? 0, value));
            this.#terms.set(key, term);
            this.#forms.add(word);
            if (!this.#written.has(key)) {
              this.#written.set(key, word);
            }
            if (entities === versions[0] && !this.#spellings.has(key)) {
              this.#spellings.set(key, word);
            }
          }
          if (words.length === 1 && words[0] && entities === versions[0]) {
            this.#labels.set(stem(words[0]), text);
          }
        }
      });
    }
  }

  /** The word as the catalog writes it, in the source language: "пиццу" → "Пицца". */
  label(word: string): string | undefined {
    const key = stem(word);
    if (this.#labels.has(key) || this.#terms.has(key) || key.length < MIN_TYPO) {
      return this.#labels.get(key);
    }
    // A misspelled word gets the right spelling.
    const [corrected] = [...this.#spellings].find(([other]) => isOneTypoAway(key, other)) ?? [];
    return corrected && (this.#labels.get(corrected) ?? this.#spellings.get(corrected));
  }

  /** Matches of one word: entity number → score. */
  #match(word: string): Map<number, number> {
    const key = stem(word);
    const cached = this.#cache.get(key);
    if (cached) {
      return cached;
    }

    const result = new Map<number, number>();
    const add = (term: Term | undefined, factor: number, minWeight = 0) => {
      if (term) {
        // Rare words say more than common ones.
        const rarity = Math.log(1 + this.#entities.length / term.weights.size);
        for (const [number, weight] of term.weights) {
          if (weight >= minWeight) {
            result.set(number, Math.max(result.get(number) ?? 0, weight * factor * rarity));
          }
        }
      }
    };

    add(this.#terms.get(key), EXACT);
    for (const synonym of synonyms.get(key) ?? []) {
      add(this.#terms.get(synonym), SYNONYM);
    }
    const isKnown = result.size > 0;
    if (key.length >= MIN_PART) {
      for (const [other, term] of this.#terms) {
        // "гриб" also means "грибная", but "рис" does not mean "рисование".
        const isClose = key.length > MIN_PART && other.length - key.length <= 2;
        if (other !== key && other.startsWith(key) && (!isKnown || isClose)) {
          add(term, PART);
        }
      }
    }
    if (result.size === 0 && key.length >= MIN_TYPO) {
      for (const [other, term] of this.#terms) {
        if (other.length >= MIN_TYPO - 1 && isOneTypoAway(key, other)) {
          add(term, TYPO, NAME_LIKE);
        }
      }
    }

    this.#cache.set(key, result);
    return result;
  }

  /**
   * Services where the word means something, the most likely first. Addresses do not count.
   * With equal scores the section with more such things wins: cleaning is a service,
   * even though one vacuum cleaner has it in the name.
   */
  verticalsOf(word: string): { vertical: Vertical; score: number }[] {
    const best = new Map<Vertical, { score: number; count: number }>();
    for (const [number, score] of this.#match(word)) {
      const entity = this.#entities[number];
      if (entity && entity.kind !== "address") {
        const known = best.get(entity.vertical) ?? { score: 0, count: 0 };
        const isBetter = score > known.score;
        best.set(entity.vertical, {
          score: Math.max(known.score, score),
          count: isBetter ? 1 : known.count + Number(score === known.score),
        });
      }
    }
    return [...best]
      .sort(([, a], [, b]) => b.score - a.score || b.count - a.count)
      .map(([vertical, { score }]) => ({ vertical, score }));
  }

  /**
   * Services with words that start like this one. A weak match does not count: "пиц" is pizza,
   * not a knife whose description mentions it.
   */
  verticalsStartingWith(start: string): Vertical[] {
    const best = new Map<Vertical, number>();
    const own = stem(start);
    const isAhead = (word: string) => word === own || word.startsWith(start);
    const meant = new Set([...synonyms].flatMap(([said, words]) => (isAhead(said) ? words : [])));
    for (const [term, { weights }] of this.#terms) {
      if (isAhead(term) || meant.has(term)) {
        for (const [number, weight] of weights) {
          const entity = this.#entities[number];
          if (entity && entity.kind !== "address") {
            best.set(entity.vertical, Math.max(best.get(entity.vertical) ?? 0, weight));
          }
        }
      }
    }
    const top = Math.max(0, ...best.values());
    return [...best].filter(([, weight]) => weight >= top * RIVAL).map(([vertical]) => vertical);
  }

  /** The most important word of the section that starts like this one: "пиц" → "пицца". */
  finish(start: string, vertical: Vertical): string {
    if (this.#forms.has(start)) {
      return start;
    }
    let best = { word: start, weight: 0 };
    for (const [term, { weights }] of this.#terms) {
      const word = term === stem(start) || term.startsWith(start) ? this.#written.get(term) : null;
      for (const [number, weight] of word ? weights : []) {
        const isBetter =
          weight > best.weight ||
          (weight === best.weight && word && word.length < best.word.length);
        if (word && isBetter && this.#entities[number]?.vertical === vertical) {
          best = { word, weight };
        }
      }
    }
    return best.word;
  }

  search({ text = "", verticals, kinds, sort = "relevance", ...conditions }: SearchRequest): Hit[] {
    const words = [...new Set(splitWords(text))].filter((word) => !isStopWord(word));
    // A search for stop words alone finds nothing, unlike an empty search.
    if (words.length === 0 && text.trim() !== "") {
      return [];
    }

    const matches = words.map((word) => this.#match(word));
    const found: (Hit & { coverage: number })[] = [];

    this.#entities.forEach((entity, number) => {
      if (
        (verticals && !verticals.includes(entity.vertical)) ||
        (kinds && !kinds.includes(entity.kind))
      ) {
        return;
      }
      const scores = matches.map((match) => match.get(number) ?? 0).filter((score) => score > 0);
      if (words.length > 0 && scores.length === 0) {
        return;
      }
      const offers = this.#matchingOffers(entity, matches, words);
      const fit = checkConditions(entity, offers, conditions);
      if (fit) {
        found.push({
          kind: entity.kind,
          id: entity.id,
          vertical: entity.vertical,
          score: scores.reduce((sum, score) => sum + score, 0),
          coverage: scores.length,
          rating: entity.rating,
          minutes: entity.minutes,
          inStock: entity.inStock,
          ...fit,
        });
      }
    });

    const coverage = Math.max(0, ...found.map((hit) => hit.coverage));
    const score = Math.max(0, ...found.map((hit) => hit.score));
    return found
      .filter((hit) => hit.coverage === coverage && hit.score >= score * NOISE)
      .sort((a, b) => compareHits(a, b, sort))
      .map(({ coverage: _, ...hit }) => hit);
  }

  /** Things of the same kind and group, for a short list of results. */
  similar({ kind, id }: Pick<Hit, "kind" | "id">, conditions: Conditions = {}): Hit[] {
    const tags = this.#entities.find((item) => item.kind === kind && item.id === id)?.tags ?? [];
    const alike = new Set(
      this.#entities
        .filter((item) => item.kind === kind && item.tags.some((tag) => tags.includes(tag)))
        .map((item) => item.id),
    );
    return this.search({ ...conditions, kinds: [kind] }).filter(
      (hit) => hit.id !== id && alike.has(hit.id),
    );
  }

  /** Services whose own names have the words; all of them when the words are about the master. */
  #matchingOffers(entity: Entity, matches: Map<number, number>[], words: string[]) {
    const offers = entity.offers ?? [];
    if (entity.kind !== "provider" || matches.length === 0) {
      return offers;
    }
    const wanted = words.flatMap((word) => [stem(word), ...(synonyms.get(stem(word)) ?? [])]);
    const named = offers.filter((offer) =>
      splitWords(offer.name).some((word) => wanted.includes(stem(word))),
    );
    return named.length > 0 ? named : offers;
  }
}

function checkConditions(
  entity: Entity,
  offers: NonNullable<Entity["offers"]>,
  {
    minPrice = 0,
    maxPrice = Number.POSITIVE_INFINITY,
    minRating = 0,
    maxMinutes,
    guests = 1,
  }: Conditions,
): Pick<Hit, "price" | "offerIds"> | null {
  const isAffordable = (price: Money) => price >= minPrice && price <= maxPrice;

  if (
    entity.rating < minRating ||
    (maxMinutes !== undefined && entity.minutes !== undefined && entity.minutes > maxMinutes)
  ) {
    return null;
  }
  if (!entity.offers) {
    return entity.price === undefined || isAffordable(entity.price)
      ? { price: entity.price, offerIds: [] }
      : null;
  }

  const fitting = offers.filter(
    (offer) => isAffordable(offer.price) && (offer.guests ?? guests) >= guests,
  );
  // A free consultation says nothing about the price of the work.
  const paid = fitting.filter((offer) => offer.price > 0);
  const prices = (paid.length > 0 ? paid : fitting).map((offer) => offer.price);
  return fitting.length > 0
    ? { price: Math.min(...prices), offerIds: fitting.map((offer) => offer.id) }
    : null;
}

function compareHits(a: Hit, b: Hit, sort: Sort): number {
  const last = Number.POSITIVE_INFINITY;
  const bySort = {
    relevance: 0,
    cheap: (a.price ?? last) === (b.price ?? last) ? 0 : (a.price ?? last) - (b.price ?? last),
    expensive: (b.price ?? 0) - (a.price ?? 0),
    rating: b.rating - a.rating,
    fast:
      (a.minutes ?? last) === (b.minutes ?? last) ? 0 : (a.minutes ?? last) - (b.minutes ?? last),
  }[sort];

  return (
    Number(b.inStock) - Number(a.inStock) ||
    bySort ||
    b.score - a.score ||
    b.rating - a.rating ||
    // The same data always gives the same order.
    `${a.kind}:${a.id}`.localeCompare(`${b.kind}:${b.id}`)
  );
}
