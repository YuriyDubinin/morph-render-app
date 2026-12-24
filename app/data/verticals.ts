import {
  BedDouble,
  Car,
  type LucideIcon,
  ShoppingBag,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";

import type { Order, Vertical } from "~/data/types";
import { t } from "~/i18n/translate";

export const verticals: Record<Vertical, { name: string; href: string; icon: LucideIcon }> = {
  taxi: { name: "Такси", href: "/taxi", icon: Car },
  food: { name: "Еда", href: "/food", icon: UtensilsCrossed },
  shop: { name: "Товары", href: "/shop", icon: ShoppingBag },
  services: { name: "Услуги", href: "/services", icon: Wrench },
  stays: { name: "Отели", href: "/stays", icon: BedDouble },
};

export const VERTICAL_IDS = [
  "taxi",
  "food",
  "shop",
  "services",
  "stays",
] as const satisfies Vertical[];

export const ORDER_STEPS: Record<Vertical, [string, ...string[]]> = {
  taxi: ["Ищем машину", "Водитель едет", "В пути", "Поездка завершена"],
  food: ["Заказ принят", "Готовится", "Курьер в пути", "Доставлено"],
  shop: ["Заказ принят", "Собирается", "В доставке", "Получено"],
  services: ["Запись создана", "Подтверждено", "Мастер работает", "Выполнено"],
  stays: ["Бронь создана", "Подтверждено", "Вы заселились", "Поездка завершена"],
};

export function orderStatus(order: Pick<Order, "kind" | "state" | "step">): string {
  if (order.state === "cancelled") {
    return t("Отменён");
  }

  const steps = ORDER_STEPS[order.kind];
  return t(steps[order.step] ?? steps[0]);
}
