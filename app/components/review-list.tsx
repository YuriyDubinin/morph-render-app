import { Rating } from "~/components/rating";
import { Section } from "~/components/section";
import { QueryView, Skeleton } from "~/components/states";
import { useReviews } from "~/data/queries";
import { t, useI18n } from "~/i18n/translate";

export function ReviewList({ topic }: { topic: string }) {
  useI18n();
  const reviews = useReviews(topic);

  return (
    <Section title={t("Отзывы")}>
      <p className="-mt-2 mb-2 text-sm text-muted">{t("Демонстрационные отзывы")}</p>
      <QueryView query={reviews} skeleton={<Skeleton className="h-48" />}>
        {(list) => (
          <ul className="divide-y divide-border">
            {list.map((review) => (
              <li key={review.id} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{review.author}</span>
                  <Rating value={review.rating} />
                </div>
                <p className="mt-1 text-muted">{review.text}</p>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </Section>
  );
}
