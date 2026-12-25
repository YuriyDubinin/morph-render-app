import { Rating } from "~/components/rating";
import { Section } from "~/components/section";
import { QueryView, Skeleton } from "~/components/states";
import { useReviews } from "~/data/queries";
import { t, useI18n } from "~/i18n/translate";

interface ReviewListProps {
  /** Kind of things: "food", "product", "stays" and so on. */
  topic: string;
  /** Narrower than the topic: a cuisine, a category or a place. */
  subject?: string;
  /** The thing itself. */
  id: string;
}

export function ReviewList({ topic, subject = "", id }: ReviewListProps) {
  useI18n();
  const reviews = useReviews(topic, subject, id);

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
