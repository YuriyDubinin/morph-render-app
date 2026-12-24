import { isStopWord, normalize, splitWords } from "~/lib/search/words";
import { type NumberContext, readConditions } from "~/lib/yuka-agent/conditions";
import { type Intent, type IntentPart, MAX_PARTS, type Service } from "~/lib/yuka-agent/intent";
import {
  compareWords,
  homeWords,
  screenWords,
  serviceHints,
  serviceWords,
  sortWords,
} from "~/lib/yuka-agent/vocabulary";

export interface AgentContext extends NumberContext {
  previous?: Intent;
  /** Sections where the catalog knows the word, the most likely first. */
  lookup: (word: string) => { service: Service; score: number }[];
}

const SEPARATOR =
  /(?<!\d)[.,;!?]|[.,;!?](?!\d)|(?<!\p{L})(?:и|а также|потом|затем|плюс|and|then|plus)(?!\p{L})|แล้วก็|และ/iu;
const DESTINATION = /(?:^|\s)(?:до|в|во|на|к|to)\s+(.+)$|(?:ไป)(.+)$/iu;
/** The phrase goes on with the previous one: "а с грибами?", "only vegetarian". */
const CONTINUATION = /^\s*(?:а|но|только|лишь|еще|only|but|and|also)\s/iu;

/** "Есть" alone is too common a word to mean food. */
const HUNGRY = /(?:хочу|хочется|охота)\s+есть(?!\p{L})/u;
/** The rules cannot search for what must not be there, the model can: "без мяса" → "овощная". */
const EXCLUSION = /(?<!\p{L})(?:без|without)\s+\p{L}+/gu;

interface ReadPart {
  part: IntentPart;
  /** Words nobody knows. */
  unknown: string[];
}

function readPart(phrase: string, context: AgentContext): ReadPart {
  const { conditions, rest: withoutNumbers } = readConditions(phrase, context);
  const part: IntentPart = { service: null, words: [], ...conditions };
  let rest = withoutNumbers;

  // Thai words are not separated, so they are found and cut out right in the phrase.
  function cutThai<T>(entries: [string, T][], use: (meaning: T) => void): void {
    for (const [word, meaning] of entries) {
      if (rest.includes(word)) {
        rest = rest.replace(word, " ");
        use(meaning);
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
  cutThai(sortWords.thai, (sort) => {
    part.sort ??= sort;
  });
  cutThai(compareWords.thai, () => {
    part.compare = true;
  });

  const unknown: string[] = rest.match(EXCLUSION) ?? [];
  rest = rest.replace(EXCLUSION, " ");
  if (HUNGRY.test(rest)) {
    part.service ??= "food";
  }
  const votes = new Map<Service, number>();
  let screen: IntentPart["screen"];
  let hint: Service | undefined;

  for (const word of splitWords(rest)) {
    const service = serviceWords.get(word);
    if (service) {
      part.service ??= service;
    } else if (screenWords.get(word)) {
      screen ??= screenWords.get(word);
    } else if (sortWords.get(word)) {
      part.sort ??= sortWords.get(word);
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
    const said = (russian ?? thai ?? part.words.join(" ")).trim();
    const home = splitWords(said)
      .map((word) => homeWords.get(word))
      .find(Boolean);
    part.destination ??= home ?? (said || undefined);
    return { part: { ...part, words: [] }, unknown: [] };
  }
  return { part, unknown };
}

const hasMeaning = ({ service, words }: IntentPart) => service !== null || words.length > 0;

function join(a: IntentPart, b: IntentPart): IntentPart {
  return { ...a, ...b, service: a.service ?? b.service, words: [...a.words, ...b.words] };
}

export interface RulesResult {
  intent: Intent;
  /** False when some words were not understood, so it is worth asking the model. */
  isCertain: boolean;
}

/** Understands a phrase without a model: at once, offline and always the same way. */
export function readByRules(text: string, context: AgentContext): RulesResult {
  const phrase = normalize(text);
  const parts: IntentPart[] = [];
  const unknown: string[] = [];

  for (const piece of phrase.split(SEPARATOR)) {
    if (!piece?.trim()) {
      continue;
    }
    const result = readPart(piece, context);
    const last = parts.at(-1);
    unknown.push(...result.unknown);
    // "маникюр и педикюр" is one wish, and so is "пицца, до 700".
    if (last && (!result.part.service || result.part.service === last.service)) {
      parts[parts.length - 1] = join(last, result.part);
    } else if (last && !last.service) {
      parts[parts.length - 1] = join(last, result.part);
    } else {
      parts.push(result.part);
    }
  }

  const { previous } = context;
  const [first] = parts;
  const isRefinement =
    previous !== undefined &&
    first !== undefined &&
    parts.length === 1 &&
    (!hasMeaning(first) ||
      (CONTINUATION.test(phrase) &&
        previous.parts.some((part) => !first.service || part.service === first.service)));

  return {
    intent: { type: isRefinement ? "refine" : "new", parts: parts.slice(0, MAX_PARTS) },
    isCertain:
      unknown.length === 0 && (isRefinement || parts.some((part) => part.service !== null)),
  };
}
