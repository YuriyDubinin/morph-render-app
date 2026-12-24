import { Wrench } from "lucide-react";
import { useNavigate } from "react-router";

import { FavoriteButton } from "~/components/favorite-button";
import { Placeholder } from "~/components/placeholder";
import { Rating } from "~/components/rating";
import { ReviewList } from "~/components/review-list";
import { Section } from "~/components/section";
import { QueryView, Skeleton } from "~/components/states";
import { useAddress, useCreateOrder, useProvider, useSchedule } from "~/data/queries";
import type { ServiceProvider } from "~/data/types";
import { type Booking, BookingForm } from "~/features/services/booking";
import { formatDay } from "~/lib/format";
import { coverStyle } from "~/motion/use-morph";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page } from "~/shell/page";
import { usePreferences } from "~/stores/preferences";
import { useToast } from "~/stores/toast";

import type { Route } from "./+types/provider";

export default function ProviderPage({ params }: Route.ComponentProps) {
  const provider = useProvider(params.providerId);

  return provider.data ? (
    <ProviderView key={provider.data.id} provider={provider.data} />
  ) : (
    <EntityFallback query={provider} backTo="/services" notFoundTitle="Мастер не найден" />
  );
}

function ProviderView({ provider }: { provider: ServiceProvider }) {
  const schedule = useSchedule(provider.id);
  const address = useAddress(usePreferences((state) => state.addressId)).data;
  const createOrder = useCreateOrder();
  const showToast = useToast((state) => state.show);
  const navigate = useNavigate();

  function book({ service, date, time }: Booking) {
    createOrder.mutate(
      {
        kind: "services",
        title: provider.name,
        state: "active",
        step: 0,
        items: [
          {
            id: service.id,
            title: service.name,
            details: `${formatDay(date)}, ${time}`,
            quantity: 1,
            price: service.price,
          },
        ],
        total: service.price,
        address: address?.line ?? "",
        payment: "После выполнения",
        comment: "",
        repeatHref: `/services/${provider.id}`,
        lines: [],
      },
      {
        onSuccess: (order) => void navigate(`/orders/${order.id}`, { viewTransition: true }),
        onError: () => showToast("Не удалось записаться, попробуйте ещё раз"),
      },
    );
  }

  return (
    <Page
      title={provider.name}
      backTo="/services"
      actions={<FavoriteButton id={`provider:${provider.id}`} name={provider.name} />}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Placeholder
            icon={Wrench}
            tone="services"
            className="aspect-auto h-44 rounded-2xl lg:h-64"
            style={coverStyle(`provider-${provider.id}`)}
          />
          <div>
            <p className="font-medium">{provider.profession}</p>
            <Rating value={provider.rating} reviews={provider.reviews} />
            <p className="mt-3 max-w-prose text-muted">{provider.about}</p>
          </div>
          <div className="hidden lg:block">
            <ReviewList />
          </div>
        </div>
        <div className="self-start lg:rounded-2xl lg:border lg:border-border lg:p-6">
          <Section title="Запись">
            <QueryView query={schedule} skeleton={<Skeleton className="h-96" />}>
              {(days) => (
                <BookingForm
                  services={provider.services}
                  schedule={days}
                  isPending={createOrder.isPending}
                  onBook={book}
                />
              )}
            </QueryView>
          </Section>
        </div>
        <div className="lg:hidden">
          <ReviewList />
        </div>
      </div>
    </Page>
  );
}
