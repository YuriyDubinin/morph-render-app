import type {
  Option,
  ProviderService,
  RideOption,
  ScheduleDay,
  ServiceProvider,
} from "~/data/types";

export const serviceCategories: Option[] = [
  { id: "cleaning", name: "Уборка" },
  { id: "repair", name: "Ремонт" },
  { id: "beauty", name: "Красота" },
  { id: "tutors", name: "Репетиторы" },
];

type ServiceRow = [name: string, price: number, minutes: number];

const serviceRows: Record<string, ServiceRow[]> = {
  cleaning: [
    ["Поддерживающая уборка", 2400, 120],
    ["Генеральная уборка", 5200, 300],
    ["Мытьё окон", 1500, 90],
  ],
  repair: [
    ["Диагностика", 700, 60],
    ["Мелкий ремонт на час", 1600, 60],
    ["Сборка мебели", 2300, 120],
  ],
  beauty: [
    ["Стрижка", 1800, 60],
    ["Маникюр", 1900, 90],
    ["Укладка", 1500, 60],
  ],
  tutors: [
    ["Пробное занятие", 500, 30],
    ["Занятие", 1500, 60],
    ["Подготовка к экзамену", 2200, 90],
  ],
};

function servicesOf(categoryId: string): ProviderService[] {
  return (serviceRows[categoryId] ?? []).map(([name, price, minutes], index) => ({
    id: `s${index + 1}`,
    name,
    price: price * 100,
    minutes,
  }));
}

type ProviderRow = [
  id: string,
  name: string,
  profession: string,
  categoryId: string,
  rating: number,
  reviews: number,
];

const providerRows: ProviderRow[] = [
  ["clean-wave", "Чистая волна", "Клининговая команда", "cleaning", 4.9, 540],
  ["marina-k", "Марина К.", "Уборка квартир", "cleaning", 4.7, 182],
  ["pavel-s", "Павел С.", "Мастер на час", "repair", 4.8, 326],
  ["watt-team", "Бригада «Ватт»", "Электрика и сантехника", "repair", 4.6, 214],
  ["mirror-studio", "Студия «Зеркало»", "Салон красоты", "beauty", 4.8, 870],
  ["dasha-v", "Дарья В.", "Мастер маникюра", "beauty", 4.9, 415],
  ["ilya-m", "Илья М.", "Репетитор по математике", "tutors", 4.9, 98],
  ["word-club", "Клуб «Слово»", "Иностранные языки", "tutors", 4.5, 263],
];

export const providers: ServiceProvider[] = providerRows.map(
  ([id, name, profession, categoryId, rating, reviews]) => ({
    id,
    name,
    profession,
    categoryId,
    rating,
    reviews,
    about: "Работаем аккуратно и приезжаем вовремя. Стоимость согласуем до начала работ.",
    services: servicesOf(categoryId),
  }),
);

const SCHEDULE_DAYS = 7;
const SLOT_TIMES = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00", "19:30"];

/** Days start from tomorrow; the same slots stay busy, so the picture is stable. */
export function buildSchedule(now: Date): ScheduleDay[] {
  return Array.from({ length: SCHEDULE_DAYS }, (_, day) => {
    const date = new Date(now);
    date.setDate(date.getDate() + day + 1);
    date.setHours(12, 0, 0, 0);

    return {
      date: date.toISOString(),
      slots: SLOT_TIMES.map((time, slot) => ({ time, available: (day + slot) % 3 !== 0 })),
    };
  });
}

export const rideOptions: RideOption[] = [
  {
    id: "economy",
    name: "Эконом",
    description: "Доступные поездки",
    seats: 4,
    eta: 4,
    price: 320_00,
  },
  {
    id: "comfort",
    name: "Комфорт",
    description: "Новее и просторнее",
    seats: 4,
    eta: 6,
    price: 450_00,
  },
  {
    id: "business",
    name: "Бизнес",
    description: "Автомобили высокого класса",
    seats: 3,
    eta: 9,
    price: 890_00,
  },
  {
    id: "van",
    name: "Минивэн",
    description: "Для компании и багажа",
    seats: 6,
    eta: 11,
    price: 720_00,
  },
];
