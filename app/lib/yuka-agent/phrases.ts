import type { Intent, IntentPart } from "~/lib/yuka-agent/intent";

/**
 * Phrases with the expected meaning, to measure every change of the rules and the prompt.
 * Today is Thursday, 24 December 2026. Used only by tests.
 */
export interface PhraseCase {
  text: string;
  language?: "en" | "th";
  /** One item per wish. `find` lists acceptable stems of the words to look for. */
  expected: (Partial<IntentPart> & { find?: RegExp })[];
  previous?: Intent;
  /** The words are not in the catalog, so the rules alone are not expected to manage. */
  needsModel?: boolean;
}

const pizza: Intent = {
  type: "new",
  parts: [{ service: "food", words: ["пицца"], maxPrice: 700_00 }],
};
const seaside: Intent = { type: "new", parts: [{ service: "stays", words: ["море"], guests: 2 }] };

export const phrases: PhraseCase[] = [
  { text: "Хочу пиццу до 700 ₽", expected: [{ service: "food", find: /пицц/, maxPrice: 700_00 }] },
  { text: "пицца", expected: [{ service: "food", find: /пицц/ }] },
  { text: "Такси до вокзала", expected: [{ service: "taxi", destination: "вокзала" }] },
  { text: "отвези меня домой", expected: [{ service: "taxi", destination: "Дом" }] },
  {
    text: "Маникюр завтра",
    expected: [{ service: "services", find: /маникюр/, date: "2026-12-25" }],
  },
  {
    text: "Отель у моря на двоих",
    expected: [{ service: "stays", find: /мор/, guests: 2 }],
  },
  {
    text: "ужин и такси домой",
    expected: [{ service: "food" }, { service: "taxi", destination: "Дом" }],
  },
  {
    text: "маникюр и педикюр в субботу",
    expected: [{ service: "services", find: /маникюр/, date: "2026-12-26" }],
  },
  {
    text: "беспроводные наушники дешевле 6 тысяч",
    expected: [{ service: "shop", find: /наушник/, maxPrice: 6000_00 }],
  },
  {
    text: "суп, доставка за 40 минут",
    expected: [{ service: "food", find: /суп/, maxMinutes: 40 }],
  },
  {
    text: "гостиница в горах с 3 января на 4 ночи для троих",
    expected: [{ service: "stays", find: /гор/, date: "2027-01-03", nights: 4, guests: 3 }],
  },
  {
    text: "кеды или ботинки от 5000 до 8000 рублей",
    expected: [{ service: "shop", find: /кед/, minPrice: 5000_00, maxPrice: 8000_00 }],
  },
  {
    text: "подешевле",
    previous: pizza,
    expected: [{ service: "food", find: /пицц/, sort: "cheap" }],
  },
  {
    text: "а теперь на троих",
    previous: seaside,
    expected: [{ service: "stays", find: /мор/, guests: 3 }],
  },
  {
    text: "а с грибами?",
    previous: pizza,
    expected: [{ service: "food", find: /гриб/, maxPrice: 700_00 }],
  },
  {
    text: "генеральная уборка на выходных",
    expected: [{ service: "services", find: /уборк/, date: "2026-12-26" }],
  },
  { text: "мои заказы", expected: [{ service: "account", screen: "orders" }] },
  { text: "что у меня в корзине", expected: [{ service: "account", screen: "cart" }] },
  { text: "сравни отели у моря", expected: [{ service: "stays", find: /мор/, compare: true }] },
  {
    text: "бургер с рейтингом от 4.5",
    expected: [{ service: "food", find: /бургер/, minRating: 4.5 }],
  },
  { text: "нушники", expected: [{ service: "shop", find: /ушник/ }] },
  { text: "репетитор по математике", expected: [{ service: "services", find: /репетитор|матем/ }] },
  { text: "CRM для бизнеса", expected: [{ service: "services", find: /crm/ }] },
  {
    text: "массаж за 50 баксов",
    expected: [{ service: "services", find: /массаж/, maxPrice: 4116_58 }],
  },
  { text: "йога", expected: [{ service: "shop", find: /йог/ }] },
  {
    text: "I want a pizza under $10",
    language: "en",
    expected: [{ service: "food", find: /pizza/, maxPrice: 823_32 }],
  },
  {
    text: "hotel by the sea for two",
    language: "en",
    expected: [{ service: "stays", find: /sea/, guests: 2 }],
  },
  { text: "taxi to work", language: "en", expected: [{ service: "taxi", destination: "work" }] },
  {
    text: "ทำเล็บพรุ่งนี้",
    language: "th",
    expected: [{ service: "services", find: /เล็บ/, date: "2026-12-25" }],
  },
  {
    text: "โรงแรมริมทะเลสำหรับ 2 คน",
    language: "th",
    expected: [{ service: "stays", find: /ทะเล/, guests: 2 }],
  },
  {
    text: "протекает труба под раковиной",
    needsModel: true,
    expected: [{ service: "services", find: /ремонт|сантехн/ }],
  },
  {
    text: "промок и замёрз",
    needsModel: true,
    expected: [{ service: "shop", find: /плед|свитер|термос/ }],
  },
  {
    text: "телефон всё время разряжается",
    needsModel: true,
    expected: [{ service: "shop", find: /аккумулятор|заряд/ }],
  },
  {
    text: "отросла чёлка",
    needsModel: true,
    expected: [{ service: "services", find: /стриж|парикмах/ }],
  },
  {
    text: "сын не понимает алгебру",
    needsModel: true,
    expected: [{ service: "services", find: /репетитор|матем/ }],
  },
  { text: "ломит поясницу", needsModel: true, expected: [{ service: "services", find: /массаж/ }] },
  {
    text: "нечем занять малыша дома",
    needsModel: true,
    expected: [{ service: "shop", find: /игруш|конструктор|пазл|рисован|пластилин/ }],
  },
  {
    text: "душно в городе, хочу к воде",
    needsModel: true,
    expected: [{ service: "stays", find: /мор|озер|природ/ }],
  },
  { text: "утром бы чего-то горяченького", needsModel: true, expected: [{ service: "food" }] },
  { text: "абырвалг фыва", needsModel: true, expected: [] },
];

/** What is wrong with the understanding of a phrase; an empty list means it is right. */
export function compareIntent(intent: Intent, { expected }: PhraseCase): string[] {
  const parts = intent.parts.filter((part) => part.service !== null);
  if (parts.length !== expected.length) {
    return [`${parts.length} parts instead of ${expected.length}`];
  }
  return expected.flatMap(({ find, ...fields }, index) => {
    const part = parts[index];
    const problems = Object.entries(fields)
      .filter(([key, value]) => part?.[key as keyof IntentPart] !== value)
      .map(([key, value]) => `${key}: ${part?.[key as keyof IntentPart]} instead of ${value}`);
    const isFound = !find || part?.words.some((word) => find.test(word.toLowerCase()));
    return isFound ? problems : [...problems, `words: ${part?.words}`];
  });
}
