import { Wrench } from "lucide-react";
import { Card } from "~/components/card";
import { Rating } from "~/components/rating";
import type { ServiceProvider } from "~/data/types";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";

/** "Hair salon" → "hair salon", while "CRM for business" keeps its capitals. */
function lowerFirst(text: string): string {
  return /^\p{Lu}{2}/u.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1);
}

export function ProviderCard({ provider }: { provider: ServiceProvider }) {
  useI18n();
  const prices = provider.glazing
    ? provider.glazing.types.flatMap((type) => Object.values(type.prices))
    : provider.services.map((service) => service.price);
  // A free consultation says nothing about the price of the work.
  const minPrice = Math.min(...prices.filter((price) => price > 0));

  return (
    <Card
      to={`/services/${provider.id}`}
      id={`provider:${provider.id}`}
      photo={provider.photos[0]}
      title={`${provider.name}, ${lowerFirst(provider.profession)}`}
      tone="services"
      icon={Wrench}
    >
      <Rating value={provider.rating} reviews={provider.reviews} />
      <span className="text-sm text-muted">
        {t(provider.glazing ? "от {0} за м²" : "от {0}", formatPrice(minPrice))}
      </span>
    </Card>
  );
}
