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
  /** The words are not in the catalog, so the rules alone are not expected to manage. */
  needsModel?: boolean;
}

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
    text: "пицца до 700 подешевле",
    expected: [{ service: "food", find: /пицц/, maxPrice: 700_00, sort: "cheap" }],
  },
  {
    text: "отель у моря на троих",
    expected: [{ service: "stays", find: /мор/, guests: 3 }],
  },
  {
    text: "пицца до 700 ₽ с грибами",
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
  { text: "Роллы до 700", expected: [{ service: "food", find: /рол/, maxPrice: 700_00 }] },
  { text: "суши на вечер", expected: [{ service: "food", find: /суш/ }] },
  { text: "Том ям и лапша", expected: [{ service: "food", find: /ям/ }] },
  { text: "карри с курицей", expected: [{ service: "food", find: /карри/ }] },
  { text: "рамен до 600 рублей", expected: [{ service: "food", find: /рамен/, maxPrice: 600_00 }] },
  { text: "яичница с беконом", expected: [{ service: "food", find: /яичн/ }] },
  {
    text: "бульон, доставка за 50 минут",
    expected: [{ service: "food", find: /бульон/, maxMinutes: 50 }],
  },
  { text: "торт с ягодами", expected: [{ service: "food", find: /торт/ }] },
  { text: "крылышки", expected: [{ service: "food", find: /крыл/ }] },
  { text: "шашлык", expected: [{ service: "food", find: /шашлык/ }] },
  { text: "веганский бургер", expected: [{ service: "food", find: /веган/ }] },
  { text: "еда без глютена", expected: [{ service: "food", find: /глютен/ }] },
  { text: "картофель фри", expected: [{ service: "food", find: /картоф/ }] },
  { text: "капучино и круассан", expected: [{ service: "food", find: /капуч/ }] },
  { text: "мороженое", expected: [{ service: "food", find: /морож/ }] },
  { text: "салат с креветками", expected: [{ service: "food", find: /салат/ }] },
  { text: "мини-бургеры", expected: [{ service: "food", find: /бургер/ }] },
  { text: "смузи подешевле", expected: [{ service: "food", find: /смуз/, sort: "cheap" }] },
  { text: "веганский рацион", expected: [{ service: "food", find: /рацион/ }] },
  { text: "паста болоньезе", expected: [{ service: "food", find: /паст/ }] },
  { text: "течёт кран", expected: [{ service: "services", find: /кран/ }] },
  { text: "сломался холодильник", expected: [{ service: "services", find: /холодильник/ }] },
  { text: "сломалась стиральная машина", expected: [{ service: "services", find: /стирал/ }] },
  { text: "захлопнулась дверь", expected: [{ service: "services", find: /двер/ }] },
  { text: "поклеить обои", expected: [{ service: "services", find: /обо/ }] },
  { text: "уложить плитку в ванной", expected: [{ service: "services", find: /плитк/ }] },
  { text: "установить кондиционер", expected: [{ service: "services", find: /кондиц/ }] },
  { text: "разбит экран телефона", expected: [{ service: "services", find: /экран/ }] },
  { text: "ремонт квартиры под ключ", expected: [{ service: "services", find: /ремонт/ }] },
  {
    text: "химчистка дивана завтра",
    expected: [{ service: "services", find: /диван/, date: "2026-12-25" }],
  },
  { text: "уборка после ремонта", expected: [{ service: "services", find: /уборк/ }] },
  { text: "уборка офиса", expected: [{ service: "services", find: /офис/ }] },
  { text: "срочная уборка", expected: [{ service: "services", find: /уборк/, sort: "fast" }] },
  { text: "подровнять бороду", expected: [{ service: "services", find: /бород/ }] },
  { text: "оформить брови", expected: [{ service: "services", find: /бров/ }] },
  { text: "макияж на свадьбу", expected: [{ service: "services", find: /макияж/ }] },
  {
    text: "чистка лица до 4000 рублей",
    expected: [{ service: "services", find: /лиц/, maxPrice: 4000_00 }],
  },
  {
    text: "фотограф на выходных",
    expected: [{ service: "services", find: /фотограф/, date: "2026-12-26" }],
  },
  { text: "экскурсия по городу", expected: [{ service: "services", find: /экскурс/ }] },
  { text: "прогулка на яхте", expected: [{ service: "services", find: /яхт/ }] },
  { text: "покататься на лошадях", expected: [{ service: "services", find: /лошад/ }] },
  { text: "гончарный мастер-класс", expected: [{ service: "services", find: /гончар/ }] },
  { text: "аниматор на день рождения", expected: [{ service: "services", find: /аниматор/ }] },
  { text: "квест на четверых", expected: [{ service: "services", find: /квест/, guests: 4 }] },
  { text: "баня в субботу", expected: [{ service: "services", find: /бан/, date: "2026-12-26" }] },
  { text: "уроки танцев", expected: [{ service: "services", find: /танц/ }] },
  { text: "репетитор по физике", expected: [{ service: "services", find: /физик/ }] },
  { text: "подготовка к школе", expected: [{ service: "services", find: /школ/ }] },
  { text: "уроки гитары", expected: [{ service: "services", find: /гитар/ }] },
  { text: "бухгалтер", expected: [{ service: "services", find: /бухг/ }] },
  { text: "логотип для кафе", expected: [{ service: "services", find: /логотип/ }] },
  { text: "кроссовки для бега", expected: [{ service: "shop", find: /кроссовк/ }] },
  { text: "летнее платье", expected: [{ service: "shop", find: /плать/ }] },
  {
    text: "пуховик до 10 тысяч",
    expected: [{ service: "shop", find: /пуховик/, maxPrice: 10000_00 }],
  },
  { text: "робот-пылесос", expected: [{ service: "shop", find: /пылесос/ }] },
  { text: "чайник", expected: [{ service: "shop", find: /чайник/ }] },
  { text: "механическая клавиатура", expected: [{ service: "shop", find: /клавиатур/ }] },
  { text: "палатка на троих", expected: [{ service: "shop", find: /палатк/, guests: 3 }] },
  { text: "гантели", expected: [{ service: "shop", find: /гантел/ }] },
  { text: "школьный рюкзак", expected: [{ service: "shop", find: /рюкзак/ }] },
  { text: "настольная игра", expected: [{ service: "shop", find: /игр/ }] },
  { text: "подарок маме", expected: [{ service: "shop", find: /подар/ }] },
  {
    text: "подарок до 2000 рублей",
    expected: [{ service: "shop", find: /подар/, maxPrice: 2000_00 }],
  },
  { text: "мыло ручной работы", expected: [{ service: "shop", find: /мыл/ }] },
  { text: "набор ножей", expected: [{ service: "shop", find: /нож/ }] },
  { text: "плюшевый медведь", expected: [{ service: "shop", find: /медвед/ }] },
  { text: "хостел", expected: [{ service: "stays", find: /хостел/ }] },
  { text: "капсульный отель", expected: [{ service: "stays", find: /капсул/ }] },
  { text: "шале на шестерых", expected: [{ service: "stays", find: /шале/, guests: 6 }] },
  { text: "отель с собакой", expected: [{ service: "stays", find: /собак/ }] },
  {
    text: "глэмпинг на выходных",
    expected: [{ service: "stays", find: /глэмп/, date: "2026-12-26" }],
  },
  { text: "кемпинг у моря", expected: [{ service: "stays", find: /мор/ }] },
  { text: "номер с камином", expected: [{ service: "stays", find: /камин/ }] },
  { text: "ферма с козами", expected: [{ service: "stays", find: /ферм/ }] },
  { text: "апартаменты с кухней", expected: [{ service: "stays", find: /кухн/ }] },
  { text: "дом на воде", expected: [{ service: "stays", find: /вод/ }] },
  {
    text: "в аэропорт с чемоданами",
    expected: [{ service: "taxi", destination: "аэропорт", ride: "cargo" }],
  },
  {
    text: "такси с собакой до парка",
    expected: [{ service: "taxi", destination: "парка", ride: "pets" }],
  },
  {
    text: "такси до школы с ребёнком",
    expected: [{ service: "taxi", destination: "школы", ride: "kids" }],
  },
  { text: "такси в больницу", expected: [{ service: "taxi", destination: "больницу" }] },
  { text: "отвези на пляж", expected: [{ service: "taxi", destination: "пляж" }] },
  { text: "такси до театра", expected: [{ service: "taxi", destination: "театра" }] },
  {
    text: "sushi under $15",
    language: "en",
    expected: [{ service: "food", find: /sushi/, maxPrice: 1234_97 }],
  },
  { text: "gluten free food", language: "en", expected: [{ service: "food", find: /gluten/ }] },
  { text: "chicken wings", language: "en", expected: [{ service: "food", find: /wing/ }] },
  { text: "leaking tap", language: "en", expected: [{ service: "services", find: /tap/ }] },
  {
    text: "photographer tomorrow",
    language: "en",
    expected: [{ service: "services", find: /photograph/, date: "2026-12-25" }],
  },
  {
    text: "escape room for four",
    language: "en",
    expected: [{ service: "services", find: /escape/, guests: 4 }],
  },
  { text: "running shoes", language: "en", expected: [{ service: "shop", find: /shoe/ }] },
  { text: "robot vacuum", language: "en", expected: [{ service: "shop", find: /vacuum/ }] },
  { text: "gift for mom", language: "en", expected: [{ service: "shop", find: /gift/ }] },
  { text: "capsule hotel", language: "en", expected: [{ service: "stays", find: /capsule/ }] },
  {
    text: "chalet for six",
    language: "en",
    expected: [{ service: "stays", find: /chalet/, guests: 6 }],
  },
  {
    text: "taxi to the airport",
    language: "en",
    expected: [{ service: "taxi", destination: "airport" }],
  },
  { text: "ซูชิ", language: "th", expected: [{ service: "food", find: /ซูชิ/ }] },
  {
    text: "ช่างภาพพรุ่งนี้",
    language: "th",
    expected: [{ service: "services", find: /ภาพ/, date: "2026-12-25" }],
  },
  { text: "รองเท้าวิ่ง", language: "th", expected: [{ service: "shop", find: /รองเท้า/ }] },
  { text: "ไปสนามบิน", language: "th", expected: [{ service: "taxi", destination: "สนามบิน" }] },
  {
    text: "протекает труба под раковиной",
    expected: [{ service: "services", find: /труб|ремонт|сантехн/ }],
  },
  { text: "промок и замёрз", expected: [{ service: "shop", find: /замерз/ }] },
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
