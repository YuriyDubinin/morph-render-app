import type {
  Photo,
  PhotoOption,
  ProviderService,
  ScheduleDay,
  ServiceProvider,
} from "~/data/types";
import { alternate } from "~/mocks/alternate";
import { photo, photoSeries } from "~/mocks/photo";
import { beauty } from "~/mocks/services/beauty";
import { business } from "~/mocks/services/business";
import { cleaning } from "~/mocks/services/cleaning";
import { leisure } from "~/mocks/services/leisure";
import { repair } from "~/mocks/services/repair";
import type { ServiceRow } from "~/mocks/services/source";
import { tutors } from "~/mocks/services/tutors";

export const serviceCategories: PhotoOption[] = [
  { id: "cleaning", name: "Уборка", photo: photo("provider-clean-wave") },
  { id: "repair", name: "Ремонт", photo: photo("provider-pavel-s") },
  { id: "beauty", name: "Красота", photo: photo("provider-nail-studio") },
  { id: "leisure", name: "Отдых", photo: photo("provider-bay-spa") },
  { id: "tutors", name: "Репетиторы", photo: photo("provider-ilya-m") },
  { id: "business", name: "Бизнес", photo: photo("store-north-light") },
];

function toServices(prefix: string, rows: ServiceRow[]): ProviderService[] {
  return rows.map(([name, price, minutes, note, group], index) => ({
    id: `${prefix}${index + 1}`,
    name,
    price: price * 100,
    minutes,
    note,
    group,
  }));
}

/** Providers without photos of their own borrow suitable ones. */
const SHARED_PHOTOS: Readonly<Record<string, string[]>> = {
  "bay-activities": ["stay-quiet-bay"],
  "bay-care": ["dish-pancakes"],
  "bay-packages": ["stay-quiet-bay-4", "stay-quiet-bay-2", "stay-quiet-bay-3"],
  "order-crm": ["store-north-light"],
};

function providerPhotos(id: string): Photo[] {
  return SHARED_PHOTOS[id]?.flatMap((name) => photo(name) ?? []) ?? photoSeries(`provider-${id}`);
}

const byCategory = { cleaning, repair, beauty, leisure, tutors, business };

export const providers: ServiceProvider[] = alternate(
  Object.entries(byCategory).map(([categoryId, list]) =>
    list.map(({ services, extras, ...source }) => ({
      ...source,
      categoryId,
      services: toServices("s", services),
      extras: toServices("e", extras ?? []),
      photos: providerPhotos(source.id),
    })),
  ),
);

const SCHEDULE_DAYS = 7;
const SLOT_TIMES = [
  "09:00",
  "10:30",
  "12:00",
  "13:30",
  "15:00",
  "16:30",
  "18:00",
  "19:30",
  "21:00",
];

const WEEKDAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

/** Reads working hours like "Пн–Сб, 09:00–19:00". */
function isOpen(hours: string, weekday: number, time: string): boolean {
  const [, from = "", until = ""] = /(\d\d:\d\d)–(\d\d:\d\d)/.exec(hours) ?? [];
  const [, first = "Пн", last = "Вс"] = /^(..)–(..),/.exec(hours) ?? [];
  // The week starts on Monday, and Sunday is the seventh day.
  const numberOf = (name: string) => WEEKDAYS.indexOf(name) || WEEKDAYS.length;
  const day = weekday || WEEKDAYS.length;
  return day >= numberOf(first) && day <= numberOf(last) && time >= from && time < until;
}

/** Days start from tomorrow; the same slots stay busy, so the picture is stable. */
export function buildSchedule(now: Date, hours: string): ScheduleDay[] {
  return Array.from({ length: SCHEDULE_DAYS }, (_, day) => {
    const date = new Date(now);
    date.setDate(date.getDate() + day + 1);
    date.setHours(12, 0, 0, 0);

    return {
      date: date.toISOString(),
      slots: SLOT_TIMES.map((time, slot) => ({
        time,
        available: (day + slot) % 3 !== 0 && isOpen(hours, date.getDay(), time),
      })),
    };
  }).filter((day) => day.slots.some((slot) => slot.available));
}
