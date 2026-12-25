import type { IntentConditions } from "~/lib/yuka-agent/intent";
import { NUMBER_WORDS } from "~/lib/yuka-agent/vocabulary";

export type MoneyUnit = "RUB" | "USD" | "THB";

export interface NumberContext {
  /** Currency of a price without a sign. */
  currency: MoneyUnit;
  /** Rubles for one unit of the currency. */
  rates: Record<MoneyUnit, number>;
  /** "YYYY-MM-DD" */
  today: string;
}

const MINOR_UNITS = 100;
const DAY_MS = 86_400_000;
const LONGEST_STAY = 30;

const NUMBER = String.raw`(\d[\d ]*(?:[.,]\d+)?)`;
const THOUSAND = String.raw`\s*(тыс\p{L}*|к(?!\p{L})|k(?!\p{L}))?`;
const UNIT = String.raw`\s*(₽|руб\p{L}*|р(?!\p{L})|rub\p{L}*|\$|usd|долл\p{L}*|бакс\p{L}*|dollars?|bucks|฿|thb|бат\p{L}*|baht|บาท)?`;
const NOT_MONEY = String.raw`(?!\s*(?:\d|[.,]\d|мин|час|ноч|гост|чел|дн|день|min|hour|night|guest|people|person|day|นาที|คน|คืน))`;
const AMOUNT = NUMBER + THOUSAND + UNIT + NOT_MONEY;

const pattern = (source: string) => new RegExp(source, "diu");

const RANGE = pattern(
  `(?:от|from|between)?\\s*${NUMBER}${THOUSAND}\\s*(?:до|to|and|-|–|—)\\s*${AMOUNT}`,
);
const MAX_PRICE = pattern(
  `(?:до|дешевле|не дороже|не больше|максимум|в пределах|за|under|below|up to|less than|within|max|for|ไม่เกิน|ต่ำกว่า)\\s*\\$?\\s*${AMOUNT}`,
);
const MIN_PRICE = pattern(
  `(?:от|дороже|не дешевле|больше|over|above|from|more than|มากกว่า)\\s*\\$?\\s*${AMOUNT}`,
);
const RATING = pattern(
  String.raw`(?:рейтинг\p{L}*|оценк\p{L}*|rating|rated|คะแนน)\s*(?:от|выше|не ниже|above|over|at least|from|มากกว่า)?\s*([1-5](?:[.,]\d)?)(?![\d])\+?`,
);
const GOOD_RATING = pattern(
  String.raw`(?:с )?(?:хорош\p{L}*|высок\p{L}*|отличн\p{L}*)\s+(?:рейтинг|оценк|отзыв)\p{L}*|(?:high|highly|good|well)[ -](?:rating|rated|reviews)`,
);
const MINUTES = pattern(
  String.raw`(?:до|за|в течение|within|under|in|ภายใน)?\s*(\d+)\s*(?:мин\p{L}*|min\p{L}*|นาที)`,
);
const HALF_HOUR = pattern(String.raw`(?:за|within|in)\s+(?:полчаса|half an hour)`);
const COUNT = String.raw`(\d+|\p{L}[\p{L}\p{M}]*)`;
const GUESTS = pattern(
  String.raw`(?:на|для|for)?\s*(?<![\p{L}\d])${COUNT}\s*(?:гост\p{L}*|челов\p{L}*|чел(?!\p{L})|взросл\p{L}*|guests?|people|persons?|adults?|คน)`,
);
const FOR_SEVERAL = pattern(
  String.raw`(?:на |для )?(?<!\p{L})(двоих|троих|четверых|пятерых|шестерых|вдвоем|втроем|вчетвером)|for (two|three|four|five|six)(?!\s*(?:night|day|\p{L}*uesday))`,
);
const NIGHTS = pattern(String.raw`(?:на|for)?\s*(?<![\p{L}\d])${COUNT}\s*(?:ноч\p{L}*|nights?|คืน)`);
const DAYS = pattern(String.raw`(?:на|for)\s+${COUNT}\s*(?:дн\p{L}*|день|days?)`);
const WEEK = pattern(String.raw`(?:на|for)\s+(?:недел\p{L}*|a week)`);

const RELATIVE_DAYS: [RegExp, number][] = [
  [/послезавтра|day after tomorrow|มะรืนนี้/iu, 2],
  [/завтра|tomorrow|พรุ่งนี้/iu, 1],
  [/сегодня|today|tonight|วันนี้/iu, 0],
];
const WEEKEND = /(?:на |в |on |this )?(?:the )?(?:выходны\p{L}*|weekend|สุดสัปดาห์)/iu;
const WEEKDAYS: [RegExp, number][] = [
  [/(?:в |on )?(?:понедельник|monday|วันจันทร์)/iu, 1],
  [/(?:во |on )?(?:вторник|tuesday|วันอังคาร)/iu, 2],
  [/(?:в |on )?(?:сред[ау]|wednesday|วันพุธ)/iu, 3],
  [/(?:в |on )?(?:четверг|thursday|วันพฤหัส\p{M}*\p{L}*)/iu, 4],
  [/(?:в |on )?(?:пятниц[ау]|friday|วันศุกร์)/iu, 5],
  [/(?:в |on )?(?:суббот[ау]|saturday|วันเสาร์)/iu, 6],
  [/(?:в |on )?(?:воскресенье|sunday|วันอาทิตย์)/iu, 0],
];
const MONTHS = [
  /янв|jan/iu,
  /фев|feb/iu,
  /мар|mar/iu,
  /апр|apr/iu,
  /ма[йя]|may/iu,
  /июн|jun/iu,
  /июл|jul/iu,
  /авг|aug/iu,
  /сен|sep/iu,
  /окт|oct/iu,
  /ноя|nov/iu,
  /дек|dec/iu,
];
const MONTH_NAME = String.raw`((?:янв|фев|мар|апр|мая|май|июн|июл|авг|сен|окт|ноя|дек|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\p{L}*)`;
const DAY_MONTH = pattern(String.raw`(?:с |на |from |on )?(?<!\d)(\d{1,2})\s+${MONTH_NAME}`);
const MONTH_DAY = pattern(String.raw`(?:from |on )?(?<!\p{L})${MONTH_NAME}\s+(\d{1,2})(?!\d)`);

const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);

function countOf(text: string | undefined): number | undefined {
  const value = Number(text);
  return Number.isInteger(value) && value > 0 ? value : NUMBER_WORDS[text ?? ""];
}

type Condition = keyof IntentConditions;

/** A piece of the phrase: from the first letter to the one after the last. */
export type Span = [start: number, end: number];

/** Which words of the phrase set each condition. */
export type Spans = Partial<Record<Condition, Span[]>>;

/** Neither a letter nor a space, so nothing is read across a piece that is already used. */
const USED = "\uE000";
export const USED_PIECES = new RegExp(`${USED}+`, "g");

/** Marks the piece as used. The rest keeps its place, so the positions stay true. */
export function markUsed(text: string, [start, end]: Span): string {
  return text.slice(0, start) + USED.repeat(end - start) + text.slice(end);
}

/** Reads the numbers of a phrase and returns what is left of it. */
export function readConditions(
  phrase: string,
  { currency, rates, today }: NumberContext,
): { conditions: IntentConditions; spans: Spans; rest: string } {
  const conditions: IntentConditions = {};
  const spans: Spans = {};
  let rest = phrase;

  /** Every piece is used once, so the same number is not read twice. */
  function take(
    condition: Condition,
    regexp: RegExp,
    use: (match: RegExpExecArray) => boolean | undefined,
  ): void {
    const match = regexp.exec(rest);
    if (match && use(match) !== false) {
      const span: Span = [match.index, match.index + match[0].length];
      spans[condition] ??= [span];
      rest = markUsed(rest, span);
    }
  }

  function unitOf(text: string | undefined, whole: string): MoneyUnit {
    const sign = `${text ?? ""}${whole.includes("$") ? "$" : ""}`;
    if (/\$|usd|долл|бакс|dollar|buck/iu.test(sign)) {
      return "USD";
    }
    if (/฿|thb|бат|baht|บาท/iu.test(sign)) {
      return "THB";
    }
    return /₽|р|rub/iu.test(sign) ? "RUB" : currency;
  }

  function money(amount: string | undefined, thousand: string | undefined, unit: MoneyUnit) {
    const value = Number(amount?.replace(/ /g, "").replace(",", ".")) * (thousand ? 1000 : 1);
    return Math.round(value * rates[unit] * MINOR_UNITS);
  }

  function readDate(): void {
    const start = Date.parse(today);
    const weekday = new Date(start).getUTCDay();
    const byName = (day: number) => toDate(start + ((day - weekday + 7) % 7) * DAY_MS);
    const byMonth = (day: string | undefined, name: string | undefined) => {
      const month = MONTHS.findIndex((regexp) => regexp.test(name ?? ""));
      const year = new Date(start).getUTCFullYear();
      const time = Date.UTC(year, month, Number(day));
      if (month < 0 || new Date(time).getUTCMonth() !== month) {
        return false;
      }
      // "3 января" said in December is about the next year.
      conditions.date = toDate(time < start ? Date.UTC(year + 1, month, Number(day)) : time);
    };

    take("date", DAY_MONTH, ([, day, name]) => byMonth(day, name));
    if (!conditions.date) {
      take("date", MONTH_DAY, ([, name, day]) => byMonth(day, name));
    }
    for (const [regexp, days] of RELATIVE_DAYS) {
      if (!conditions.date) {
        take("date", regexp, () => {
          conditions.date = toDate(start + days * DAY_MS);
          return true;
        });
      }
    }
    if (!conditions.date) {
      take("date", WEEKEND, () => {
        conditions.date = byName(6);
        return true;
      });
    }
    for (const [regexp, day] of WEEKDAYS) {
      if (!conditions.date) {
        take("date", regexp, () => {
          conditions.date = byName(day);
          return true;
        });
      }
    }
  }

  take("minRating", RATING, ([, value]) => {
    conditions.minRating = Number(value?.replace(",", "."));
    return true;
  });
  take("minRating", GOOD_RATING, () => {
    conditions.minRating ??= 4.7;
    return true;
  });
  take("maxMinutes", HALF_HOUR, () => {
    conditions.maxMinutes = 30;
    return true;
  });
  take("maxMinutes", MINUTES, ([, value]) => {
    conditions.maxMinutes = Number(value);
    return true;
  });
  take("nights", WEEK, () => {
    conditions.nights = 7;
    return true;
  });
  for (const regexp of [NIGHTS, DAYS]) {
    take("nights", regexp, ([, value]) => {
      const nights = countOf(value);
      if (nights === undefined || nights > LONGEST_STAY) {
        return false;
      }
      conditions.nights = nights;
    });
  }
  take("guests", GUESTS, ([, value]) => {
    const guests = countOf(value);
    if (guests === undefined) {
      return false;
    }
    conditions.guests = guests;
  });
  if (!conditions.guests) {
    take("guests", FOR_SEVERAL, ([, russian, english]) => {
      conditions.guests = countOf(russian ?? english);
      return true;
    });
  }
  readDate();
  take("maxPrice", RANGE, (match) => {
    const [whole, from, fromThousand, to, toThousand, unitText] = match;
    const unit = unitOf(unitText, whole);
    const end = match.index + whole.length;
    const middle = match.indices?.[1]?.[1] ?? end;
    // "от 5000 до 8000" can lose one of its halves, "5000–8000" cannot.
    const isDivisible = !toThousand && /^\s*(?:до|to)\s/u.test(rest.slice(middle));
    spans.minPrice = [[match.index, isDivisible ? middle : end]];
    spans.maxPrice = [[isDivisible ? middle : match.index, end]];
    // "from 1 to 2 thousand": the word belongs to both numbers.
    conditions.minPrice = money(from, fromThousand ?? toThousand, unit);
    conditions.maxPrice = money(to, toThousand, unit);
    return true;
  });
  if (conditions.maxPrice === undefined) {
    take("maxPrice", MAX_PRICE, ([whole, amount, thousand, unit]) => {
      conditions.maxPrice = money(amount, thousand, unitOf(unit, whole));
      return true;
    });
    take("minPrice", MIN_PRICE, ([whole, amount, thousand, unit]) => {
      conditions.minPrice = money(amount, thousand, unitOf(unit, whole));
      return true;
    });
  }
  // "pizza 700 ₽" means a budget, "headphones 700" can be a model.
  if (conditions.maxPrice === undefined && conditions.minPrice === undefined) {
    take("maxPrice", pattern(`\\$?\\s*${AMOUNT}`), ([whole, amount, thousand, unit]) => {
      if (!(unit || whole.includes("$"))) {
        return false;
      }
      conditions.maxPrice = money(amount, thousand, unitOf(unit, whole));
    });
  }

  return { conditions, spans, rest };
}
