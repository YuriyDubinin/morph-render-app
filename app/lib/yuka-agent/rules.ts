import { isStopWord, locateWords, normalize, splitWords, startsStopWord } from "~/lib/search/words";
import {
  markUsed,
  type NumberContext,
  readConditions,
  type Span,
  type Spans,
  USED_PIECES,
} from "~/lib/yuka-agent/conditions";
import { type Intent, type IntentPart, MAX_PARTS, type Service } from "~/lib/yuka-agent/intent";
import {
  CONDITION_WORDS,
  compareWords,
  homeWords,
  NUMBER_WORDS,
  rideWords,
  screenWords,
  serviceHints,
  serviceWords,
  sortWords,
} from "~/lib/yuka-agent/vocabulary";

export interface AgentContext extends NumberContext {
  /** Sections where the catalog knows the word, the most likely first. */
  lookup: (word: string) => { service: Service; score: number }[];
  /** Sections of the catalog with words that start like this one. */
  complete: (start: string) => Service[];
  /** The likely end of an unfinished word in this section: "пиц" → "пицца". */
  finish: (start: string, service: Service) => string;
}

const SEPARATORS =
  /(?<!\d)[.,;!?]|[.,;!?](?!\d)|(?<!\p{L})(?:и|а также|потом|затем|плюс|and|then|plus)(?!\p{L})|แล้วก็|และ/giu;
const DESTINATION = /(?:^|\s)(?:до|в|во|на|к|to)\s+(.+)$|(?:ไป)(.+)$/iu;

/** "Есть" alone is too common a word to mean food. */
const HUNGRY = /(?:хочу|хочется|охота)\s+есть(?!\p{L})/u;
/**
 * The rules cannot search for what must not be there, the model can: "без мяса" → "овощная".
 * Food without gluten or lactose is different: it says so about itself.
 */
const EXCLUSION = /(?<!\p{L})(?:без|without)\s+(?!глютен|лактоз|gluten|lactose)\p{L}+/gu;

/** "аэропорт с чемоданами" → where to go and the car for it. */
function cutRide(said: string, phrase: string): { ride: string | undefined; rest: string } {
  const thai = rideWords.thai.find(([word]) => phrase.includes(word));
  const ride =
    thai?.[1] ??
    splitWords(phrase)
      .map((word) => rideWords.get(word))
      .find(Boolean);
  const rest = said
    .replace(/(?:(?<!\p{L})(?:с|со|на|with|a|an|the)\s+)?\p{L}+/gu, (piece) =>
      splitWords(piece).some((word) => rideWords.get(word)) ? " " : piece,
    )
    .replace(thai?.[0] ?? "", "")
    .replace(/\s+/g, " ")
    .trim();
  return { ride, rest: (ride ? rest : said.trim()).replace(/^the\s+/, "") };
}

/** Words that name a section, but not here: a washing machine is not a car. */
const MISLEADING =
  /(?<=(?:стиральн|посудомоечн|сушильн)\p{L}*\s+)машин\p{L}*|(?<=для\s+)(?:каф|ресторан|отел|гостиниц|магазин)\p{L}*|(?<=escape\s+)rooms?/gu;

interface ReadPart {
  part: IntentPart;
  /** Words nobody knows. */
  unknown: string[];
  spans: Spans;
}

function readPart(phrase: string, context: AgentContext): ReadPart {
  const { conditions, spans, rest: withoutNumbers } = readConditions(phrase, context);
  const part: IntentPart = { service: null, words: [], ...conditions };
  let rest = withoutNumbers;

  // Thai words are not separated, so they are found and cut out right in the phrase.
  function cutThai<T>(entries: [string, T][], use: (meaning: T, span: Span) => void): void {
    for (const [word, meaning] of entries) {
      const start = rest.indexOf(word);
      if (start >= 0) {
        const span: Span = [start, start + word.length];
        rest = markUsed(rest, span);
        use(meaning, span);
      }
    }
  }
  cutThai(serviceWords.thai, (service) => {
    part.service ??= service;
  });
  for (const [word, service] of serviceHints.thai) {
    if (rest.includes(word)) {
      part.service ??= service;
    }
  }
  if (part.service === "taxi") {
    cutThai(homeWords.thai, (address) => {
      part.destination = address;
    });
  }
  cutThai(screenWords.thai, (screen) => {
    part.service ??= "account";
    part.screen ??= screen;
  });
  cutThai(sortWords.thai, (sort, span) => {
    part.sort ??= sort;
    spans.sort = [...(spans.sort ?? []), span];
  });
  cutThai(compareWords.thai, () => {
    part.compare = true;
  });

  const unknown: string[] = rest.match(EXCLUSION) ?? [];
  rest = rest.replace(EXCLUSION, " ");
  if (HUNGRY.test(rest)) {
    part.service ??= "food";
  }
  rest = rest.replace(MISLEADING, (word) => " ".repeat(word.length));
  const votes = new Map<Service, number>();
  let screen: IntentPart["screen"];
  let hint: Service | undefined;

  for (const { word, index } of locateWords(rest)) {
    const service = serviceWords.get(word);
    if (service) {
      part.service ??= service;
    } else if (screenWords.get(word)) {
      screen ??= screenWords.get(word);
    } else if (sortWords.get(word)) {
      part.sort ??= sortWords.get(word);
      spans.sort = [...(spans.sort ?? []), [index, index + word.length]];
    } else if (compareWords.get(word)) {
      part.compare = true;
    } else if (!isStopWord(word)) {
      const matches = context.lookup(word);
      hint ??= serviceHints.get(word);
      part.words.push(word);
      if (matches.length === 0) {
        unknown.push(word);
      }
      for (const match of matches) {
        votes.set(match.service, (votes.get(match.service) ?? 0) + match.score);
      }
    }
  }

  if (screen && !part.service && part.words.length === 0) {
    part.service = "account";
    part.screen = screen;
  }
  const isHome = splitWords(rest).some((word) => homeWords.get(word) && word.startsWith("домо"));
  if (!part.service && isHome) {
    part.service = "taxi";
  }
  part.service ??= hint ?? [...votes].sort(([, a], [, b]) => b - a)[0]?.[0] ?? null;

  if (part.service === "taxi") {
    const [, russian, thai] = DESTINATION.exec(rest) ?? [];
    const { ride, rest: said } = cutRide(
      (russian ?? thai ?? part.words.join(" ")).replace(USED_PIECES, ""),
      rest,
    );
    part.ride = ride;
    const home = splitWords(said)
      .map((word) => homeWords.get(word))
      .find(Boolean);
    part.destination ??= home ?? (said || undefined);
    return { part: { ...part, words: [] }, unknown: [], spans };
  }
  return { part, unknown, spans };
}

/** The second part adds its words and conditions to the first one. */
function join(a: ReadPart, b: ReadPart): ReadPart {
  const spans = { ...a.spans };
  for (const [condition, pieces] of Object.entries(b.spans) as [keyof Spans, Span[]][]) {
    spans[condition] = [...(spans[condition] ?? []), ...pieces];
  }
  return {
    part: {
      ...a.part,
      ...b.part,
      service: a.part.service ?? b.part.service,
      words: [...a.part.words, ...b.part.words],
    },
    unknown: [...a.unknown, ...b.unknown],
    spans,
  };
}

const shift = (spans: Spans, by: number): Spans =>
  Object.fromEntries(
    Object.entries(spans).map(([condition, pieces]) => [
      condition,
      pieces.map(([start, end]) => [start + by, end + by]),
    ]),
  );

/** Pieces between commas and words like "and", with their places in the phrase. */
function splitPieces(phrase: string): { text: string; start: number }[] {
  const pieces: { text: string; start: number }[] = [];
  let start = 0;
  for (const separator of phrase.matchAll(SEPARATORS)) {
    pieces.push({ text: phrase.slice(start, separator.index), start });
    start = separator.index + separator[0].length;
  }
  pieces.push({ text: phrase.slice(start), start });
  return pieces.filter(({ text }) => text.trim());
}

export interface RulesResult {
  intent: Intent;
  /** Where the conditions of each wish are in the phrase, in the same order. */
  spans: Spans[];
  /** False when some words were not understood, so it is worth asking the model. */
  isCertain: boolean;
  /** False for "хочу до 700": there is nothing to look for yet, and the model cannot help. */
  hasSubject: boolean;
}

/** Understands a phrase without a model: at once, offline and always the same way. */
export function readByRules(text: string, context: AgentContext): RulesResult {
  const wishes: ReadPart[] = [];

  for (const { text: piece, start } of splitPieces(normalize(text))) {
    const read = readPart(piece, context);
    const next = { ...read, spans: shift(read.spans, start) };
    const last = wishes.at(-1);
    // "маникюр и педикюр" is one wish, and so is "пицца, до 700".
    const isSame =
      last !== undefined &&
      (!next.part.service || !last.part.service || next.part.service === last.part.service);
    if (isSame) {
      wishes[wishes.length - 1] = join(last, next);
    } else {
      wishes.push(next);
    }
  }

  const unknown = wishes.flatMap((wish) => wish.unknown);
  const isKnown = wishes.some(({ part }) => part.service !== null);
  const shown = wishes.slice(0, MAX_PARTS);
  return {
    intent: { parts: shown.map(({ part }) => part) },
    spans: shown.map(({ spans }) => spans),
    isCertain: unknown.length === 0 && isKnown,
    hasSubject: isKnown || unknown.length > 0,
  };
}

const NUMBER_AT_END = /[$]?\d[\d ]*(?:[.,]\d*)?\s*$/u;
const THAI = /[\u0e00-\u0e7f]/;
/** Two letters can turn into anything. */
const MIN_START = 3;

/** Sections an unfinished word can lead to. */
function sectionsAhead(start: string, context: AgentContext): Set<Service> {
  return new Set([
    ...context.complete(start),
    ...serviceWords.startingWith(start),
    ...serviceHints.startingWith(start),
    ...screenWords.startingWith(start).map((): Service => "account"),
  ]);
}

/** "под" is going to be "подешевле" rather than a thing to look for. */
const canBeCondition = (start: string): boolean =>
  startsStopWord(start) ||
  [...CONDITION_WORDS, ...Object.keys(NUMBER_WORDS)].some((word) => word.startsWith(start)) ||
  sortWords.startingWith(start).length > 0 ||
  compareWords.startingWith(start).length > 0;

const sectionsOf = ({ intent }: RulesResult) =>
  intent.parts.map(({ service }) => service ?? "?").join("+");

export interface UnfinishedReading {
  intent: Intent;
  /** How much of the phrase the meaning was taken from. */
  used: number;
  /** The same without the word that was finished for the user. */
  written: number;
}

/**
 * Understands a phrase that is still being typed. The last word may be cut in the middle and the
 * last number may still grow, so they count only when their meaning is not going to change.
 * Null means that it is better to wait.
 */
export function readUnfinished(text: string, context: AgentContext): UnfinishedReading | null {
  const phrase = normalize(text);
  const last = locateWords(phrase).at(-1);
  if (
    !last ||
    [serviceWords, serviceHints, screenWords, sortWords].some((words) => words.isCutAtEnd(phrase))
  ) {
    return null;
  }

  const { word, index } = last;
  const isNumberOpen = /\d[.,]?$/.test(phrase);
  const isWordOpen = phrase.endsWith(word);
  const all = readByRules(phrase, context);
  // "до 7" can become "до 700", and "за 40 м" is not about money.
  const start = phrase.slice(0, index).replace(NUMBER_AT_END, "");
  const before = readByRules(start, context);

  function leadsOnlyTo(section: Service | null): boolean {
    const ahead = sectionsAhead(word, context);
    return ahead.size === 1 && section !== null && ahead.has(section);
  }

  function isClear(): boolean {
    const part = all.intent.parts.at(-1);
    if (isNumberOpen || !all.isCertain || !part) {
      return false;
    }
    // "на 4": four of what?
    const known = before.intent.parts.flatMap(({ words }) => words);
    if (part.words.some((it) => /^\d+$/.test(it) && !known.includes(it))) {
      return false;
    }
    if (!isWordOpen) {
      return true;
    }
    if (part.service === "taxi") {
      return !part.destination?.endsWith(word);
    }
    if (part.service === "account") {
      // "карт" is both payment cards and potatoes.
      return leadsOnlyTo("account");
    }
    if (!part.words.includes(word)) {
      return true;
    }
    if (word.length < MIN_START || canBeCondition(word)) {
      return false;
    }
    // "мор" is both the sea and ice cream until the section is known from the other words.
    const isOnlyOne = leadsOnlyTo(part.service);
    if (!before.isCertain) {
      return isOnlyOne;
    }
    const [from, to] = [sectionsOf(before), sectionsOf(all)];
    return from === to || (isOnlyOne && to.startsWith(`${from}+`));
  }

  if (!isClear()) {
    const { length } = start;
    // Thai has no spaces, so what stands before can be a part of the same word: "field" of "airport".
    const isSameWord = THAI.test(word) && sectionsOf(before) !== sectionsOf(all);
    return before.isCertain && !isSameWord
      ? { intent: before.intent, used: length, written: length }
      : null;
  }
  // "пиц", "пицц" and "пиццу" are the same screen.
  const parts = all.intent.parts.map((part, position) =>
    isWordOpen && part.service && position === all.intent.parts.length - 1
      ? {
          ...part,
          words: part.words.map((it) =>
            it === word && part.service ? context.finish(word, part.service) : it,
          ),
        }
      : part,
  );
  const isFinishedForUser = isWordOpen && !parts.at(-1)?.words.includes(word);
  return {
    intent: { parts },
    used: phrase.length,
    written:
      isFinishedForUser && all.intent.parts.at(-1)?.words.includes(word) ? index : phrase.length,
  };
}
