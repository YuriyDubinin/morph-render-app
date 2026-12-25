import type { Address, Option } from "~/data/types";

export const addresses: Address[] = [
  { id: "home", label: "Дом", line: "Садовая улица, 12, кв. 48", point: { lat: 0.28, lng: 0.24 } },
  { id: "work", label: "Работа", line: "Проспект Инженеров, 5", point: { lat: 0.72, lng: 0.7 } },
  {
    id: "parents",
    label: "Родители",
    line: "Озёрный переулок, 3",
    point: { lat: 0.35, lng: 0.82 },
  },
  {
    id: "station",
    label: "Вокзал",
    line: "Привокзальная площадь, 1",
    point: { lat: 0.8, lng: 0.3 },
    isPlace: true,
  },
  {
    id: "park",
    label: "Парк",
    line: "Липовая аллея, главный вход",
    point: { lat: 0.15, lng: 0.6 },
    isPlace: true,
  },
  {
    id: "airport",
    label: "Аэропорт",
    line: "Терминал A, вылет",
    point: { lat: 0.95, lng: 0.12 },
    isPlace: true,
  },
  {
    id: "mall",
    label: "Торговый центр",
    line: "Кольцевая улица, 40",
    point: { lat: 0.55, lng: 0.78 },
    isPlace: true,
  },
  {
    id: "hospital",
    label: "Больница",
    line: "Больничный проезд, 2, приёмное отделение",
    point: { lat: 0.4, lng: 0.42 },
    isPlace: true,
  },
  {
    id: "school",
    label: "Школа",
    line: "Школьная улица, 10",
    point: { lat: 0.22, lng: 0.4 },
    isPlace: true,
  },
  {
    id: "gym",
    label: "Спортзал",
    line: "Олимпийская улица, 18",
    point: { lat: 0.62, lng: 0.3 },
    isPlace: true,
  },
  {
    id: "theatre",
    label: "Театр",
    line: "Театральная улица, 1",
    point: { lat: 0.48, lng: 0.6 },
    isPlace: true,
  },
  {
    id: "stadium",
    label: "Стадион",
    line: "Спортивная набережная, вход 3",
    point: { lat: 0.85, lng: 0.55 },
    isPlace: true,
  },
  {
    id: "market",
    label: "Рынок",
    line: "Рыночная улица, 12",
    point: { lat: 0.38, lng: 0.64 },
    isPlace: true,
  },
  {
    id: "university",
    label: "Университет",
    line: "Академический проспект, 25",
    point: { lat: 0.66, lng: 0.88 },
    isPlace: true,
  },
  {
    id: "beach",
    label: "Пляж",
    line: "Морской бульвар, спасательная вышка",
    point: { lat: 0.92, lng: 0.8 },
    isPlace: true,
  },
];

export const paymentMethods: Option[] = [
  { id: "demo-card", name: "Демо-карта" },
  { id: "wallet", name: "Баланс приложения" },
  { id: "cash", name: "Наличные при получении" },
];
