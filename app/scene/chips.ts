import { t } from "~/i18n/translate";
import { formatDate, formatNumber, formatPrice, plural } from "~/lib/format";
import type { Intent, IntentSort, Service } from "~/lib/yuka-agent";
import type { RemovableCondition } from "~/scene/planner";
import type { SceneNote } from "~/scene/scene";

const SORTS: Record<IntentSort, string> = {
  cheap: "Сначала дешевле",
  expensive: "Сначала дороже",
  rating: "Сначала с высоким рейтингом",
  fast: "Сначала быстрее",
};

export interface ConditionChip {
  id: string;
  service: Service | null;
  condition: RemovableCondition;
  label: string;
}

const LABELS: { [K in RemovableCondition]-?: (value: never) => string } = {
  minPrice: (value: number) => t("от {0}", formatPrice(value)),
  maxPrice: (value: number) => t("до {0}", formatPrice(value)),
  minRating: (value: number) => t("рейтинг от {0}", formatNumber(value)),
  maxMinutes: (value: number) => t("до {0} мин", value),
  guests: (value: number) => plural(value, ["гость", "гостя", "гостей"]),
  date: (value: string) => formatDate(value),
  nights: (value: number) => plural(value, ["ночь", "ночи", "ночей"]),
  sort: (value: IntentSort) => t(SORTS[value]),
};

/** Only what was really understood. A tap on a chip gives the condition up. */
export function chipsOf(intent: Intent): ConditionChip[] {
  return intent.parts.flatMap((part) =>
    (Object.keys(LABELS) as RemovableCondition[]).flatMap((condition) => {
      const value = part[condition];
      return value === undefined
        ? []
        : [
            {
              id: `${part.service}-${condition}`,
              service: part.service,
              condition,
              label: LABELS[condition](value as never),
            },
          ];
    }),
  );
}

export function noteText(note: SceneNote): string {
  if (note.type === "not-found") {
    return t("По запросу «{0}» ничего не нашлось, вот что есть в этом разделе.", note.words);
  }
  const label = LABELS[note.condition as RemovableCondition](note.value as never);
  return t("С условием «{0}» ничего не нашлось, показываем ближайшее.", label);
}
