import { Check, Clock, MapPin, Wrench } from "lucide-react";
import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { FavoriteButton } from "~/components/favorite-button";
import { Gallery } from "~/components/gallery";
import { Picture } from "~/components/picture";
import { Rating } from "~/components/rating";
import { ReviewList } from "~/components/review-list";
import { Section } from "~/components/section";
import { QueryView, Skeleton } from "~/components/states";
import { useAddress, useCreateOrder, useProvider, useSchedule } from "~/data/queries";
import type { ServiceProvider } from "~/data/types";
import {
  type Booking,
  BookingForm,
  bookingTotals,
  type PreparedBooking,
} from "~/features/services/booking";
import { GlazingCalculator } from "~/features/services/glazing-calculator";
import { dayToken, t, useI18n } from "~/i18n/translate";
import { coverStyle } from "~/motion/use-morph";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page } from "~/shell/page";
import { usePreferences } from "~/stores/preferences";
import { useToast } from "~/stores/toast";

import type { Route } from "./+types/provider";

export default function ProviderPage({ params }: Route.ComponentProps) {
  useI18n();
  const provider = useProvider(params.providerId);

  return provider.data ? (
    <ProviderView key={provider.data.id} provider={provider.data} />
  ) : (
    <EntityFallback query={provider} backTo="/services" notFoundTitle={t("Мастер не найден")} />
  );
}

function ProviderView({ provider }: { provider: ServiceProvider }) {
  useI18n();
  const schedule = useSchedule(provider.id);
  const address = useAddress(usePreferences((state) => state.addressId)).data;
  const createOrder = useCreateOrder();
  const showToast = useToast((state) => state.show);
  const navigate = useNavigate();

  const prepared = (useLocation().state as { booking?: PreparedBooking } | null)?.booking;

  const [estimate, setEstimate] = useState("");
  const bookingRef = useRef<HTMLDivElement>(null);
  const [cover, ...works] = provider.photos;

  function book({ services, date, time }: Booking) {
    const visit = `${dayToken(date)}, ${time}`;
    createOrder.mutate(
      {
        kind: "services",
        title: provider.name,
        state: "active",
        step: 0,
        items: services.map((service, index) => ({
          id: service.id,
          title: service.name,
          details: index === 0 ? visit : "",
          quantity: 1,
          price: service.price,
          // One photo is enough: extras belong to the same visit.
          photo: index === 0 ? cover : undefined,
        })),
        total: bookingTotals(services).price,
        address: provider.address ?? address?.line ?? "",
        payment: "После выполнения",
        comment: estimate ? `Предварительный расчёт: ${estimate}` : "",
        repeatHref: `/services/${provider.id}`,
        lines: [],
      },
      {
        onSuccess: (order) => void navigate(`/orders/${order.id}`, { viewTransition: true }),
        onError: () => showToast(t("Не удалось записаться, попробуйте ещё раз")),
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
          <Picture
            photo={cover}
            icon={Wrench}
            tone="services"
            sizes="(min-width: 64rem) 50rem, 100vw"
            priority
            className="aspect-auto h-44 rounded-2xl lg:h-64"
            style={coverStyle(`provider-${provider.id}`)}
          />
          <div>
            <p className="font-medium">{provider.profession}</p>
            <Rating value={provider.rating} reviews={provider.reviews} />
            <p className="mt-3 max-w-prose">{provider.about}</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {provider.address ? (
                <li className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="size-4 shrink-0 text-muted" />
                  {provider.address}
                </li>
              ) : null}
              <li className="flex items-center gap-2">
                <Clock aria-hidden="true" className="size-4 shrink-0 text-muted" />
                {provider.hours}
              </li>
              {provider.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 shrink-0 text-muted" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          {works.length > 0 ? (
            <Section title={t("Работы")}>
              <Gallery
                title={t("{0}, работы", provider.name)}
                photos={works}
                icon={Wrench}
                tone="services"
              />
            </Section>
          ) : null}
          {provider.glazing ? (
            <GlazingCalculator
              catalog={provider.glazing}
              onRequest={(summary) => {
                setEstimate(summary);
                bookingRef.current?.focus({ preventScroll: true });
                bookingRef.current?.scrollIntoView({ block: "start" });
              }}
            />
          ) : null}
          <div className="hidden lg:block">
            <ReviewList topic={provider.categoryId} id={provider.id} />
          </div>
        </div>
        <div
          ref={bookingRef}
          tabIndex={-1}
          className="scroll-mt-(--bar) self-start outline-none lg:rounded-2xl lg:border lg:border-border lg:p-6"
        >
          <Section title={t("Запись")}>
            {estimate ? (
              <p className="mb-4 rounded-xl bg-tone-services p-3 text-sm">
                {t("Передадим замерщику: {0}", t(estimate))}
              </p>
            ) : null}
            <QueryView query={schedule} skeleton={<Skeleton className="h-96" />}>
              {(days) => (
                <BookingForm
                  services={provider.services}
                  extras={provider.extras}
                  schedule={days}
                  initial={prepared}
                  isPending={createOrder.isPending}
                  onBook={book}
                />
              )}
            </QueryView>
          </Section>
        </div>
        <div className="lg:hidden">
          <ReviewList topic={provider.categoryId} id={provider.id} />
        </div>
      </div>
    </Page>
  );
}
