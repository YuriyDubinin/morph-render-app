import { splitWords, stem } from "~/lib/search/words";
import type { AccountScreen, IntentSort, Service } from "~/lib/yuka-agent/intent";

const THAI = /[\u0e00-\u0e7f]/;

const MIN_THAI_START = 3;

/** Words in any form → meaning. Thai words are looked up as parts of the phrase. */
class Vocabulary<T> {
  readonly #stems = new Map<string, T>();
  readonly thai: [word: string, meaning: T][] = [];

  constructor(entries: [meaning: T, words: string][]) {
    for (const [meaning, words] of entries) {
      for (const word of words.trim().split(/\s+/)) {
        if (THAI.test(word)) {
          this.thai.push([word, meaning]);
        } else {
          for (const part of splitWords(word)) {
            this.#stems.set(stem(part), meaning);
          }
        }
      }
    }
    // "แท็กซี่" before its possible parts.
    this.thai.sort(([a], [b]) => b.length - a.length);
  }

  get(word: string): T | undefined {
    return this.#stems.get(stem(word));
  }

  /** Thai has no spaces, so the end of a phrase can be a half of a word: "โรงแร". */
  isCutAtEnd(phrase: string): boolean {
    return this.thai.some(([word]) => {
      for (let length = word.length - 1; length >= MIN_THAI_START; length--) {
        if (phrase.endsWith(word.slice(0, length))) {
          return true;
        }
      }
      return false;
    });
  }

  /** Meanings of the words that start like this one. */
  startingWith(start: string): T[] {
    const own = stem(start);
    return [...this.#stems, ...this.thai].flatMap(([word, meaning]) =>
      word === own || word.startsWith(start) ? [meaning] : [],
    );
  }
}

/** Words that name a whole section. They are not searched for. */
export const serviceWords = new Vocabulary<Service>([
  [
    "taxi",
    `такси машина машину поездка поехать доехать довези довезите отвези отвезите подвези трансфер ехать водитель водителя
    taxi cab ride drive driver แท็กซี่ เรียกรถ`,
  ],
  [
    "food",
    `еда еду поесть покушать кушать голоден голодна голодный проголодался проголодалась ужин поужинать обед
    пообедать завтрак позавтракать перекус перекусить ресторан рестораны кафе доставка блюдо блюда
    food eat hungry dinner lunch breakfast snack restaurant restaurants cafe meal
    อาหาร ร้านอาหาร หิว กินข้าว มื้อเย็น มื้อเที่ยง อาหารเช้า`,
  ],
  [
    "shop",
    `товар товары магазин магазины вещи шопинг shop store goods shopping product products
    สินค้า ร้านค้า ช้อปปิ้ง`,
  ],
  [
    "services",
    `услуга услуги мастер мастера записаться запись специалист service services master appointment booking
    บริการ นัดหมาย ช่าง`,
  ],
  [
    "stays",
    `отель отели гостиница гостиницы номер номера ночлег переночевать остановиться отпуск заселиться
    жилье hotel hotels stay room rooms vacation overnight accommodation โรงแรม ที่พัก ห้องพัก`,
  ],
]);

/** Decide the section but stay in the search: a hotel by the sea is found by the word "sea". */
export const serviceHints = new Vocabulary<Service>([
  ["stays", "море моря пляж горы горах озеро sea seaside beach mountains lake ทะเล ชายหาด ภูเขา"],
  ["taxi", "аэропорт посылка airport parcel สนามบิน พัสดุ"],
]);

/** What is taken along or needed on the way → the car for it, see app/mocks/rides.ts. */
export const rideWords = new Vocabulary<string>([
  ["kids", "ребенок ребенком детское кресло малышом child children kids baby เด็ก"],
  ["pets", "собака собакой кошка кошкой кот котом питомец питомцем dog cat pet หมา แมว"],
  ["access", "инвалидной инвалидная пандус wheelchair วีลแชร์"],
  [
    "cargo",
    `чемодан чемоданы чемоданами багаж багажом лыжи лыжами велосипед велосипедом
    luggage suitcase suitcases skis bike กระเป๋า สัมภาระ`,
  ],
  ["van", "минивэн компанией van minivan"],
  ["electric", "электромобиль электромобиле electric"],
  ["courier", "посылка посылку документы parcel package พัสดุ"],
  ["hourly", "почасовой почасовая hourly"],
  ["intercity", "межгород междугороднее intercity"],
]);

export const screenWords = new Vocabulary<AccountScreen>([
  ["cart", "корзина cart basket ตะกร้า"],
  ["orders", "заказы orders คำสั่งซื้อ"],
  ["messages", "сообщения переписка поддержка messages support ข้อความ"],
  ["favorites", "избранное favorites favourites รายการโปรด"],
  ["profile", "профиль аккаунт profile account โปรไฟล์"],
  ["addresses", "адреса addresses ที่อยู่"],
  ["payments", "оплаты карты payments ชำระเงิน"],
  ["catalog", "каталог категории catalog categories หมวดหมู่"],
]);

export const sortWords = new Vocabulary<IntentSort>([
  [
    "cheap",
    `дешевле подешевле дешевый дешево недорогой недорого бюджетный бюджетно выгодно экономно
    cheap cheaper cheapest budget affordable inexpensive ถูก ประหยัด`,
  ],
  ["expensive", "дорогой дороже подороже премиальный люкс роскошный luxury expensive premium หรู"],
  [
    "rating",
    `лучше лучший получше рейтинг рейтингом популярный популярное популярные
    better top rated popular rating ยอดนิยม คะแนนสูง`,
  ],
  [
    "fast",
    `быстро быстрее побыстрее быстрый быстрая быструю срочно скорее fast faster quick quickly urgent
    เร็ว ด่วน`,
  ],
]);

export const compareWords = new Vocabulary<true>([
  [true, "сравни сравнить сравнение compare comparison เปรียบเทียบ"],
]);

/** Home is said without naming the address: "домой". */
export const homeWords = new Vocabulary<string>([["Дом", "домой дом дома home บ้าน กลับบ้าน"]]);

/** Words of dates and limits. They say nothing alone, but an unfinished word can become one. */
export const CONDITION_WORDS =
  `завтра послезавтра сегодня понедельник вторник среду четверг пятницу субботу
  воскресенье выходные рейтингом дешевле дороже максимум полчаса неделю гостей человек ночей
  tomorrow today tonight monday tuesday wednesday thursday friday saturday sunday weekend week under
  below within over above between guests people nights rated`.split(/\s+/);

export const NUMBER_WORDS: Record<string, number> = {
  один: 1,
  одного: 1,
  одну: 1,
  одна: 1,
  one: 1,
  два: 2,
  две: 2,
  двоих: 2,
  двое: 2,
  двух: 2,
  вдвоем: 2,
  пару: 2,
  two: 2,
  couple: 2,
  три: 3,
  троих: 3,
  трое: 3,
  трех: 3,
  втроем: 3,
  three: 3,
  четыре: 4,
  четверых: 4,
  четверо: 4,
  четырех: 4,
  вчетвером: 4,
  four: 4,
  пять: 5,
  пятерых: 5,
  five: 5,
  шесть: 6,
  шестерых: 6,
  six: 6,
  семь: 7,
  семерых: 7,
  seven: 7,
  สอง: 2,
  สาม: 3,
  สี่: 4,
  ห้า: 5,
};
