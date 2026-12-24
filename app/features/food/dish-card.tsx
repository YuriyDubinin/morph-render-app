import { UtensilsCrossed } from "lucide-react";
import { Card } from "~/components/card";
import type { MenuItem } from "~/data/types";
import { useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";

/** Opens the venue page with this dish already selected. */
export function DishCard({ item }: { item: MenuItem }) {
  useI18n();
  return (
    <Card
      to={`/food/${item.venueId}?dish=${item.dish.id}`}
      id={`dish:${item.id}`}
      photo={item.dish.photo}
      hasFavorite={false}
      title={item.dish.name}
      tone="food"
      icon={UtensilsCrossed}
    >
      <span className="font-semibold">{formatPrice(item.dish.price)}</span>
      <span className="line-clamp-1 text-sm text-muted">{item.venueName}</span>
    </Card>
  );
}
