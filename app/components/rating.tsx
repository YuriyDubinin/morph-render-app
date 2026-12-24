import { Star } from "lucide-react";
import { t, useI18n } from "~/i18n/translate";

import { formatNumber, plural } from "~/lib/format";

export function Rating({ value, reviews }: { value: number; reviews?: number }) {
  useI18n();
  const text = formatNumber(value, 1);

  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star aria-hidden="true" className="size-4 shrink-0 fill-current" />
      <span className="sr-only">{t("Рейтинг")}</span>
      <span className="font-medium">{text}</span>
      {reviews === undefined ? null : (
        <span className="text-muted">
          <span aria-hidden="true">({reviews})</span>
          <span className="sr-only">{plural(reviews, ["отзыв", "отзыва", "отзывов"])}</span>
        </span>
      )}
    </span>
  );
}
