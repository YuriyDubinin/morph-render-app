import { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeAll, expect, test, vi } from "vitest";

import { loadCatalog } from "~/data/queries";
import en from "~/i18n/en.json";
import th from "~/i18n/th.json";
import { localize } from "~/i18n/translate";
import { SearchIndex } from "~/lib/search/search";
import { understand, withoutCondition } from "~/lib/yuka-agent/agent";
import { compareIntent, phrases } from "~/lib/yuka-agent/phrases";
import { type AgentContext, readUnfinished } from "~/lib/yuka-agent/rules";
import { useLocale } from "~/stores/locale";

let index: SearchIndex;

beforeAll(async () => {
  const initial = useLocale.getState();
  const catalog = await loadCatalog(new QueryClient());
  useLocale.setState({ language: "en", dictionary: en });
  const english = localize(catalog);
  useLocale.setState({ language: "th", dictionary: th });
  index = new SearchIndex([catalog, english, localize(catalog)]);
  useLocale.setState(initial, true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const context: AgentContext = {
  currency: "RUB",
  rates: { RUB: 1, USD: 82.3316, THB: 2.41413 },
  today: "2026-12-24",
  lookup: (word) =>
    index.verticalsOf(word).map(({ vertical, score }) => ({ service: vertical, score })),
  complete: (start) => index.verticalsStartingWith(start),
  finish: (start, service) => (service === "account" ? start : index.finish(start, service)),
};

const never = new AbortController().signal;

async function ask(text: string) {
  const answer = await understand(text, context, never);
  if (!answer) {
    throw new Error("Nothing was said");
  }
  return answer;
}

function stubModel(content: unknown) {
  const fetchMock = vi.fn(async () => Response.json({ message: { content } }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

test.each(phrases.filter((phrase) => !phrase.needsModel))(
  "understands without the model: $text",
  async (phrase) => {
    const fetchMock = stubModel("");
    const { intent } = await ask(phrase.text);
    expect(compareIntent(intent, phrase)).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

test("the model chooses the words, the rules read the numbers", async () => {
  stubModel('{"parts":[{"service":"services","words":["массаж"]}]}');
  const { intent, source } = await ask("ломит поясницу, до 5000 рублей");
  expect(source).toBe("model");
  expect(intent.parts).toEqual([
    expect.objectContaining({ service: "services", words: ["массаж"], maxPrice: 5000_00 }),
  ]);
});

test.each([
  ["is not JSON", "Конечно! Вот ваш заказ"],
  ["has an unknown section", '{"parts":[{"service":"payment","words":["оплатить"]}]}'],
  ["is empty", '{"parts":[]}'],
])("an answer that %s is ignored", async (_, content) => {
  stubModel(content);
  const { source } = await ask("ломит поясницу");
  expect(source).toBe("rules");
});

test("works when the model is off", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  const { intent, source } = await ask("грибная пицца абырвалг");
  expect(source).toBe("rules");
  expect(intent.parts[0]).toMatchObject({ service: "food" });
});

test("a cancelled phrase does not become a wish", async () => {
  const controller = new AbortController();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      controller.abort();
      throw new DOMException("Aborted", "AbortError");
    }),
  );
  await expect(understand("ломит поясницу", context, controller.signal)).rejects.toMatchObject({
    name: "AbortError",
  });
});

test("words after «без» are not searched for", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  const { intent } = await ask("пицца без мяса");
  expect(intent.parts[0]?.words).toEqual(["пицца"]);
});

test("a phrase without a subject is not a reason to ask the model", async () => {
  const fetchMock = stubModel("");
  for (const text of ["хочу", "до 700 ₽", "подешевле", "на двоих"]) {
    expect(await understand(text, context, never)).toBeNull();
  }
  expect(fetchMock).not.toHaveBeenCalled();
});

test.each([
  ["хочу", null],
  ["хочу пи", null],
  ["хочу пиц", { service: "food", words: ["пицца"] }],
  ["хочу мор", null],
  ["пицца до 7", { service: "food", maxPrice: undefined }],
  ["пицца до 700", { service: "food", maxPrice: undefined }],
  ["пицца до 700 ", { service: "food", maxPrice: 700_00 }],
  ["пицца до 700₽", { service: "food", maxPrice: 700_00 }],
  ["суп за 40 м", { service: "food", maxPrice: undefined }],
  ["суп за 40 мин", { service: "food", maxMinutes: 40 }],
  ["пицца подеш", { service: "food", sort: undefined }],
  ["пицца гор", { service: "food", words: ["пицца"] }],
  ["отель гор", { service: "stays" }],
  ["такси до вок", { service: "taxi", destination: undefined }],
  ["такси до вокзала ", { service: "taxi", destination: "вокзала" }],
])("while «%s» is being typed", (text, expected) => {
  const part = readUnfinished(text, context)?.intent.parts.at(-1);
  expect(part === undefined).toBe(expected === null);
  expect({ ...part, ...expected }).toEqual({ ...part });
});

test.each([
  ["Хочу пиццу до 700 ₽ подешевле", "food", "maxPrice", "Хочу пиццу подешевле"],
  ["Хочу пиццу до 700 ₽ подешевле", "food", "sort", "Хочу пиццу до 700 ₽"],
  ["кеды от 5000 до 8000 рублей", "shop", "maxPrice", "кеды от 5000"],
  ["кеды от 5000 до 8000 рублей", "shop", "minPrice", "кеды до 8000 рублей"],
  ["гостиница в горах с 3 января на 4 ночи", "stays", "date", "гостиница в горах на 4 ночи"],
  ["Маникюр, завтра", "services", "date", "Маникюр"],
  ["бургер с рейтингом от 4.5", "food", "minRating", "бургер"],
  ["ужин и отель на двоих", "stays", "guests", "ужин и отель"],
  ["ทำเล็บพรุ่งนี้", "services", "date", "ทำเล็บ"],
] as const)("«%s» without %s %s", (text, service, condition, expected) => {
  expect(withoutCondition(text, service, condition, context)).toBe(expected);
});

/** What the screen would show if the user paused after every letter. */
function sectionsWhileTyping(text: string): string[] {
  const seen: string[] = [];
  for (let length = 1; length <= text.length; length++) {
    const sections = readUnfinished(text.slice(0, length), context)
      ?.intent.parts.map((part) => part.service)
      .join("+");
    if (sections && sections !== seen.at(-1)) {
      seen.push(sections);
    }
  }
  return seen;
}

test.each(phrases.filter((phrase) => !phrase.needsModel))(
  "does not jump to other sections while typing: $text",
  ({ text, expected }) => {
    const wanted = expected.map((part) => part.service);
    // The sections only add up: "food", then "food+taxi".
    for (const [step, sections] of sectionsWhileTyping(text).entries()) {
      expect(sections).toBe(wanted.slice(0, step + 1).join("+"));
    }
  },
);
