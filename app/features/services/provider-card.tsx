import { Wrench } from "lucide-react";

import { Card } from "~/components/card";
import { Rating } from "~/components/rating";
import type { ServiceProvider } from "~/data/types";
import { formatPrice } from "~/lib/format";

export function ProviderCard({ provider }: { provider: ServiceProvider }) {
  const minPrice = Math.min(...provider.services.map((service) => service.price));

  return (
    <Card
      to={`/services/${provider.id}`}
      id={`provider:${provider.id}`}
      title={`${provider.name}, ${provider.profession.toLowerCase()}`}
      tone="services"
      icon={Wrench}
    >
      <Rating value={provider.rating} reviews={provider.reviews} />
      <span className="text-sm text-muted">от {formatPrice(minPrice)}</span>
    </Card>
  );
}
