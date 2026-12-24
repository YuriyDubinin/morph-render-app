import { Rating } from "~/components/rating";
import { Section } from "~/components/section";
import { QueryView, Skeleton } from "~/components/states";
import { useReviews } from "~/data/queries";

export function ReviewList() {
  const reviews = useReviews();

  return (
    <Section title="Отзывы">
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
