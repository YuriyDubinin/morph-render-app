import { UtensilsCrossed } from "lucide-react";
import { Badge } from "~/components/badge";
import { Card } from "~/components/card";
import { Rating } from "~/components/rating";
import type { Venue } from "~/data/types";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";

export function deliveryText(venue: Venue): string {
  return venue.deliveryFee === 0
    ? t("Бесплатная доставка")
    : t("Доставка {0}", formatPrice(venue.deliveryFee));
}

export function VenueCard({ venue }: { venue: Venue }) {
  useI18n();
  return (
    <Card
      to={`/food/${venue.id}`}
      id={`venue:${venue.id}`}
      photo={venue.photo}
      title={venue.name}
      tone="food"
      icon={UtensilsCrossed}
      badge={venue.deliveryFee === 0 ? <Badge variant="success">{t("Доставка 0 ₽")}</Badge> : null}
    >
      <Rating value={venue.rating} reviews={venue.reviews} />
      <span className="text-sm text-muted">
        {t("{0} мин", venue.minutes.join("–"))} · {t("от {0}", formatPrice(venue.minOrder))}
      </span>
    </Card>
  );
}
