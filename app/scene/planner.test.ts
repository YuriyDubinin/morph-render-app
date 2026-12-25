import { QueryClient } from "@tanstack/react-query";
import { beforeAll, expect, test } from "vitest";

import type { Block } from "~/blocks/types";
import { loadCatalog } from "~/data/queries";
import { SearchIndex } from "~/lib/search/search";
import type { IntentPart } from "~/lib/yuka-agent";
import { planScene } from "~/scene/planner";
import { isSameScreen, isScene, keepChoice } from "~/scene/scene";

let index: SearchIndex;

beforeAll(async () => {
  index = new SearchIndex([await loadCatalog(new QueryClient())]);
});

function plan(text: string, ...parts: Partial<IntentPart>[]) {
  return planScene({
    id: "test",
    text,
    intent: { parts: parts.map((part) => ({ service: null, words: [], ...part })) },
    index,
    today: "2026-12-24",
  });
}

const types = (blocks: Block[]) => blocks.map((block) => block.type);

test("one wish: the best match, the rest and where to get it", () => {
  const scene = plan("Хочу пиццу до 700 ₽", {
    service: "food",
    words: ["пиццу"],
    maxPrice: 700_00,
  });
  expect(scene.headline).toEqual(["Пицца"]);
  expect(types(scene.blocks)).toEqual(["best-match", "picks", "picks"]);
  expect(scene.blocks[0]?.props).toMatchObject({ reasons: ["words", "price"] });
  expect(isScene(JSON.parse(JSON.stringify(scene)))).toBe(true);
});

test("a service with a date brings the booking form for this day", () => {
  const scene = plan("Маникюр завтра", {
    service: "services",
    words: ["маникюр"],
    date: "2026-12-25",
  });
  expect(scene.blocks[1]).toMatchObject({
    type: "booking",
    props: { providerId: "nail-studio", date: "2026-12-25" },
  });
});

test("several wishes share the screen in the order of the phrase", () => {
  const scene = plan(
    "Ужин и такси домой",
    { service: "food" },
    { service: "taxi", destination: "Дом" },
  );
  expect(types(scene.blocks)).toEqual(["picks", "picks", "ride"]);
  expect(scene.blocks[2]?.props).toEqual({ addressId: "home" });

  const three = plan(
    "ужин, маникюр и отель",
    { service: "food" },
    { service: "services", words: ["маникюр"] },
    { service: "stays" },
  );
  expect(three.headline).toHaveLength(3);
  expect(three.blocks.length).toBeLessThanOrEqual(5);
});

test("an impossible condition is given up, and the screen says so", () => {
  const scene = plan("пицца до 100 ₽", { service: "food", words: ["пицца"], maxPrice: 100_00 });
  expect(scene.notes).toEqual([{ type: "relaxed", condition: "maxPrice", value: 100_00 }]);
  expect(scene.blocks[0]).toMatchObject({
    type: "best-match",
    props: { item: { kind: "dish" }, reasons: ["words"] },
  });
});

test("another street is not taken for a saved address", () => {
  const scene = plan("такси на улицу Ленина 5", {
    service: "taxi",
    destination: "улицу ленина 5",
  });
  expect(scene.blocks[0]?.props).toEqual({ addressLine: "Улица Ленина 5" });
});

test("nothing understood means an empty screen, not a random one", () => {
  expect(plan("абырвалг", { words: ["абырвалг"] }).blocks).toEqual([]);
  expect(plan("", {}).blocks).toEqual([]);
});

test("the choice of the user stays until the phrase changes it", () => {
  const sea: Partial<IntentPart> = { service: "stays", words: ["море"] };
  const first = plan("отель у моря", sea);
  const id = first.blocks.find((block) => block.type === "stay-offer")?.id ?? "";
  const chosen = { ...first, view: { ...first.view, [id]: "guests=4" } };

  const same = plan("отель у моря подешевле", { ...sea, sort: "rating" });
  expect(keepChoice(chosen, { ...same, blocks: first.blocks }).view[id]).toBe("guests=4");
  const forThree = plan("отель у моря на троих", { ...sea, guests: 3 });
  expect(keepChoice(chosen, { ...forThree, blocks: first.blocks }).view[id]).not.toBe("guests=4");
});

test("the same meaning in other words is the same screen", () => {
  const pizza = plan("пиццу", { service: "food", words: ["пиццу"] });
  expect(isSameScreen(pizza, plan("пицца", { service: "food", words: ["пицца"] }))).toBe(true);
  expect(
    isSameScreen(pizza, plan("пицца", { service: "food", words: ["пицца"], sort: "cheap" })),
  ).toBe(false);
});

test("the titles keep the user's words only when they read well", () => {
  const titleOf = (text: string, part: Partial<IntentPart>) => plan(text, part).headline[0];
  const sea = { service: "stays", words: ["море"] } as const;
  expect(titleOf("Отель у моря на двоих", { ...sea, words: ["моря"] })).toBe("Отель у моря");
  expect(titleOf("CRM для бизнеса", { service: "services", words: ["crm", "бизнеса"] })).toBe(
    "CRM для бизнеса",
  );
  expect(titleOf("нушники", { service: "shop", words: ["нушники"] })).toBe("Наушники");
  expect(titleOf("а с грибами?", { service: "food", words: ["пицца", "грибами"] })).toBe("Пицца");
});
