/** Lowercase, "ё" as "е", accents composed. */
export function normalize(text: string): string {
  return text.normalize("NFC").toLowerCase().replaceAll("ё", "е");
}

const THAI = /[\u0e00-\u0e7f]/;
let thaiWords: Intl.Segmenter | undefined;

/** Thai is written without spaces between words, so the browser's own dictionary splits it. */
function splitThai(text: string): LocatedWord[] {
  thaiWords ??= new Intl.Segmenter("th", { granularity: "word" });
  return [...thaiWords.segment(text)]
    .filter((part) => part.isWordLike)
    .map(({ segment, index }) => ({ word: segment, index }));
}

export interface LocatedWord {
  word: string;
  /** Where it starts in the normalized text. */
  index: number;
}

export function locateWords(text: string): LocatedWord[] {
  return [...normalize(text).matchAll(/[\p{L}\p{M}\p{N}]+/gu)].flatMap(({ 0: word, index }) =>
    THAI.test(word)
      ? splitThai(word).map((part) => ({ ...part, index: index + part.index }))
      : [{ word, index }],
  );
}

export function splitWords(text: string): string[] {
  return locateWords(text).map(({ word }) => word);
}

const RUSSIAN_ENDING =
  /(?:иями|ями|ами|его|ого|ему|ому|ыми|ими|ией|иям|ием|иях|ах|ях|ов|ев|ей|ой|ый|ий|ая|яя|ое|ее|ую|юю|ые|ие|ых|их|ым|им|ом|ем|ам|ям|ию|ия|ии|а|я|о|е|у|ю|ы|и|ь|й)$/;
const ENGLISH_ENDING = /(?:ing|es|s|e)$/;
const MIN_STEM = 3;

/** Cuts the ending, so "пицца", "пиццу" and "пиццы" are one word. */
export function stem(word: string): string {
  if (/\d/.test(word) || THAI.test(word)) {
    return word;
  }
  const cut = word.replace(/[а-я]/.test(word) ? RUSSIAN_ENDING : ENGLISH_ENDING, "");
  return cut.length >= MIN_STEM ? cut : word;
}

const STOP_WORDS = new Set(
  `и в во на с со у к ко по за из от до для или но а же ли бы не ни что чтобы как так это этот эта эти
  я мне меня мы нам нас ты тебе вы вам он она они их мой моя мое мои наш свой себя себе
  хочу хочется хотел хотела хотелось бы нужен нужна нужно нужны надо найди найти найдите ищу покажи
  покажите показать подбери подберите посоветуй подскажи дай дайте закажи заказать заказ купить куплю
  купи взять возьми выбрать можно пожалуйста привет здравствуйте юка какой какая какое какие какой-нибудь
  нибудь что-нибудь где есть чего очень просто сейчас теперь еще уже тоже также потом только вот там тут
  самый самая самое самые самую хороший хорошая хорошую хорошие хорошее пару штук вариант варианты
  маме папе жене мужу другу подруге коллеге вызвать сделать установить поклеить уложить оформить
  подровнять покататься сходить
  рядом поблизости недалеко под над при все всё время весь вся сам
  a an the and or to for of in on at with my me i we us you please want need would like some any find
  show get buy order looking near now then also more just give is are can could what where
  mom dad wife husband friend
  good nice best very hi hello
  ฉัน ผม เรา อยาก อยากได้ ต้องการ ขอ หา ค้นหา ให้ หน่อย ครับ ค่ะ คะ ที่ ใน และ กับ แล้ว ของ เป็น มี
  สำหรับ ได้ ไป จะ ซื้อ สั่ง ดี ๆ`
    .split(/\s+/)
    .filter(Boolean),
);

export const startsStopWord = (start: string): boolean =>
  [...STOP_WORDS].some((word) => word.startsWith(start));

export function isStopWord(word: string): boolean {
  return STOP_WORDS.has(word);
}

/** One wrong, missing, extra or swapped letter. */
export function isOneTypoAway(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1 || a === b) {
    return false;
  }
  let start = 0;
  while (start < a.length && a[start] === b[start]) {
    start++;
  }
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const restA = a.slice(start, endA);
  const restB = b.slice(start, endB);
  return (
    (restA.length <= 1 && restB.length <= 1) ||
    (restA.length === 2 && restA[0] === restB[1] && restA[1] === restB[0])
  );
}
