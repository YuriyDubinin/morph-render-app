import { BedDouble } from "lucide-react";
import { Card } from "~/components/card";
import { Rating } from "~/components/rating";
import type { Stay } from "~/data/types";
import { cheapestRoom, type Trip, tripQuery } from "~/features/stays/trip";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";

/** With a trip the price is for its guests, and the hotel opens with the same dates. */
export function StayCard({ stay, trip }: { stay: Stay; trip?: Trip }) {
  useI18n();
  const price = trip
    ? cheapestRoom(stay, trip)?.price
    : Math.min(...stay.rooms.map((room) => room.price));

  return (
    <Card
      to={`/stays/${stay.id}${trip ? tripQuery(trip) : ""}`}
      id={`stay:${stay.id}`}
      photo={stay.photos[0]}
      title={stay.name}
      tone="stays"
      icon={BedDouble}
    >
      <span className="line-clamp-1 text-sm text-muted">{stay.location}</span>
      <Rating value={stay.rating} reviews={stay.reviews} />
      {price === undefined ? null : (
        <span className="text-sm">
          {t("от")} <span className="font-semibold">{formatPrice(price)}</span> {t("за ночь")}
        </span>
      )}
    </Card>
  );
}
