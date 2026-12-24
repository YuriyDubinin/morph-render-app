import { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeAll, expect, test, vi } from "vitest";

import { loadCatalog } from "~/data/queries";
import en from "~/i18n/en.json";
import th from "~/i18n/th.json";
import { localize } from "~/i18n/translate";
import { SearchIndex } from "~/lib/search/search";
import { understand } from "~/lib/yuka-agent/agent";
import { compareIntent, phrases } from "~/lib/yuka-agent/phrases";
import type { AgentContext } from "~/lib/yuka-agent/rules";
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

function contextWith(previous?: AgentContext["previous"]): AgentContext {
  return {
    currency: "RUB",
    rates: { RUB: 1, USD: 82.3316, THB: 2.41413 },
    today: "2026-12-24",
    previous,
    lookup: (word) =>
      index.verticalsOf(word).map(({ vertical, score }) => ({ service: vertical, score })),
  };
}

const never = new AbortController().signal;

function stubModel(content: unknown) {
  const fetchMock = vi.fn(async () => Response.json({ message: { content } }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

test.each(phrases.filter((phrase) => !phrase.needsModel))(
  "understands without the model: $text",
  async (phrase) => {
    const fetchMock = stubModel("");
    const { intent } = await understand(phrase.text, contextWith(phrase.previous), never);
    expect(compareIntent(intent, phrase)).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

test("the model chooses the words, the rules read the numbers", async () => {
  stubModel('{"parts":[{"service":"services","words":["массаж"]}]}');
  const { intent, source } = await understand(
    "ломит поясницу, до 5000 рублей",
    contextWith(),
    never,
  );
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
  const { source } = await understand("ломит поясницу", contextWith(), never);
  expect(source).toBe("rules");
});

test("works when the model is off", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  const { intent, source } = await understand("грибная пицца абырвалг", contextWith(), never);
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
  await expect(
    understand("ломит поясницу", contextWith(), controller.signal),
  ).rejects.toMatchObject({ name: "AbortError" });
});

test("words after «без» are not searched for", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  const { intent } = await understand("пицца без мяса", contextWith(), never);
  expect(intent.parts[0]?.words).toEqual(["пицца"]);
});
