import { BedDouble, MapPin } from "lucide-react";
import { useId, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Button } from "~/components/button";
import { FavoriteButton } from "~/components/favorite-button";
import { Gallery } from "~/components/gallery";
import { Picture } from "~/components/picture";
import { Rating } from "~/components/rating";
import { ReviewList } from "~/components/review-list";
import { Section } from "~/components/section";
import { useCreateOrder, useStay } from "~/data/queries";
import type { Room, Stay } from "~/data/types";
import { amenities } from "~/features/stays/amenities";
import { countNights, fits, freeCancelUntil, roomTotal } from "~/features/stays/trip";
import { TripForm } from "~/features/stays/trip-form";
import { useTrip } from "~/features/stays/use-trip";
import { MapView } from "~/features/taxi/map-view";
import { dateToken, t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { formatDate, formatPrice, plural, pluralSource } from "~/lib/format";
import { coverStyle } from "~/motion/use-morph";
import { EntityFallback } from "~/shell/entity-fallback";
import { Page, StickyBar } from "~/shell/page";
import { useToast } from "~/stores/toast";

import type { Route } from "./+types/stay";

const NIGHTS: [string, string, string] = ["ночь", "ночи", "ночей"];
const GUESTS: [string, string, string] = ["гость", "гостя", "гостей"];

export default function StayPage({ params }: Route.ComponentProps) {
  useI18n();
  const stay = useStay(params.stayId);

  return stay.data ? (
    <StayView key={stay.data.id} stay={stay.data} />
  ) : (
    <EntityFallback query={stay} backTo="/stays" notFoundTitle={t("Отель не найден")} />
  );
}

function StayView({ stay }: { stay: Stay }) {
  useI18n();
  const { trip, today } = useTrip();
  // The room may be already chosen on the live screen.
  const prepared = (useLocation().state as { roomId?: string } | null)?.roomId;
  const [roomId, setRoomId] = useState<string | null>(prepared ?? null);
  const createOrder = useCreateOrder();
  const showToast = useToast((state) => state.show);
  const navigate = useNavigate();
  // Changing the guests may rule the chosen room out: fall back to one that fits.
  const available = stay.rooms.filter((room) => fits(room, trip));
  const room = available.find((item) => item.id === roomId) ?? available[0];
  const cancelUntil = freeCancelUntil(stay, trip, today);
  const nights = plural(countNights(trip), NIGHTS);
  const isBusy = createOrder.isPending || createOrder.isSuccess;

  function book(chosen: Room) {
    if (isBusy) {
      return;
    }

    const total = roomTotal(chosen, trip);
    createOrder.mutate(
      {
        kind: "stays",
        title: stay.name,
        state: "active",
        step: 0,
        items: [
          {
            id: chosen.id,
            title: chosen.name,
            details: [
              `${dateToken(trip.checkIn)} – ${dateToken(trip.checkOut)}`,
              pluralSource(countNights(trip), NIGHTS),
              pluralSource(trip.guests, GUESTS),
            ].join(", "),
            quantity: 1,
            price: total,
            photo: chosen.photo ?? stay.photos[0],
          },
        ],
        total,
        address: stay.location,
        payment: "При заселении",
        comment: "",
        repeatHref: `/stays/${stay.id}`,
        lines: [],
        // The whole last day still counts.
        cancelUntil: cancelUntil ? `${cancelUntil}T23:59:59` : undefined,
      },
      {
        onSuccess: (order) =>
          void navigate(`/orders/${order.id}`, { replace: true, viewTransition: true }),
        onError: () => showToast(t("Не удалось забронировать, попробуйте ещё раз")),
      },
    );
  }

  const submit = (
    <Button
      className="flex-1"
      disabled={!room || isBusy}
      onClick={() => {
        if (room) {
          book(room);
        }
      }}
    >
      {room
        ? t("Забронировать · {0}", formatPrice(roomTotal(room, trip)))
        : t("Нет подходящих номеров")}
    </Button>
  );

  return (
    <Page
      title={stay.name}
      backTo="/stays"
      actions={<FavoriteButton id={`stay:${stay.id}`} name={stay.name} />}
    >
      <Picture
        photo={stay.photos[0]}
        icon={BedDouble}
        tone="stays"
        sizes="(min-width: 80rem) 76rem, 100vw"
        priority
        className="aspect-auto h-56 rounded-2xl lg:h-96"
        style={coverStyle(`stay-${stay.id}`)}
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-8">
          <div>
            <p className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="size-5 shrink-0 text-muted" />
              {stay.location}
            </p>
            <Rating value={stay.rating} reviews={stay.reviews} />
            <p className="mt-3 max-w-prose">{stay.about}</p>
          </div>
          <Section title={t("Удобства")}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {stay.amenities.map((id) => {
                const amenity = amenities[id];
                return amenity ? (
                  <li key={id} className="flex items-center gap-3 text-sm">
                    <amenity.icon aria-hidden="true" className="size-5 shrink-0 text-muted" />
                    {t(amenity.name)}
                  </li>
                ) : null;
              })}
            </ul>
          </Section>
          <div className="lg:hidden">
            <Section title={t("Даты и гости")}>
              <TripForm />
            </Section>
          </div>
          <RoomList stay={stay} selectedId={room?.id} onSelect={setRoomId} />
          {stay.photos.length > 1 ? (
            <Section title={t("Фотографии")}>
              <Gallery title={stay.name} photos={stay.photos} icon={BedDouble} tone="stays" />
            </Section>
          ) : null}
          <Section title={t("Правила")}>
            <ul className="flex list-disc flex-col gap-2 pl-5">
              <li>{t("Заезд с {0}, выезд до {1}", stay.checkInFrom, stay.checkOutUntil)}</li>
              <li>
                {t(
                  "Бесплатная отмена за {0} до заезда",
                  plural(stay.freeCancelDays, ["день", "дня", "дней"]),
                )}
              </li>
              {stay.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </Section>
          <Section title={t("Расположение")}>
            <div className="h-56 overflow-hidden rounded-2xl">
              <MapView to={stay.point} label={t("Схема: {0}, {1}", stay.name, stay.location)} />
            </div>
          </Section>
          <ReviewList topic="stays" subject={stay.placeId} id={stay.id} />
        </div>
        <aside
          aria-label={t("Бронирование")}
          className="sticky top-[calc(var(--bar)+1.5rem)] hidden flex-col gap-5 self-start rounded-2xl border border-border p-6 lg:flex"
        >
          <TripForm />
          {room ? (
            <div className="flex justify-between gap-4">
              <span>
                <span className="block font-medium">{room.name}</span>
                <span className="block text-sm text-muted">
                  {formatPrice(room.price)} × {nights}
                </span>
              </span>
              <span className="font-semibold">{formatPrice(roomTotal(room, trip))}</span>
            </div>
          ) : null}
          <CancelText until={cancelUntil} />
          <div className="flex">{submit}</div>
        </aside>
      </div>
      <div className="lg:hidden">
        <CancelText until={cancelUntil} />
      </div>
      <StickyBar>{submit}</StickyBar>
    </Page>
  );
}

function CancelText({ until }: { until: string | null }) {
  useI18n();
  return (
    <p className="text-sm text-muted">
      {until
        ? t("Бесплатная отмена до {0} включительно.", formatDate(until))
        : t("На эти даты бесплатной отмены уже нет.")}{" "}
      {t("Оплата при заселении.")}
    </p>
  );
}

interface RoomListProps {
  stay: Stay;
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}

function RoomList({ stay, selectedId, onSelect }: RoomListProps) {
  useI18n();
  const { trip } = useTrip();
  const name = useId();

  return (
    <Section title={t("Номера")}>
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">{t("Выберите номер")}</legend>
        {stay.rooms.map((room) => {
          const isAvailable = fits(room, trip);
          return (
            <label
              key={room.id}
              className={cn(
                "flex cursor-pointer flex-col gap-4 rounded-2xl border border-border p-3 sm:flex-row",
                "has-checked:border-accent has-checked:ring-1 has-checked:ring-accent",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
                "has-disabled:cursor-not-allowed has-disabled:border-dashed",
              )}
            >
              {room.photo ? (
                <Picture
                  photo={room.photo}
                  icon={BedDouble}
                  tone="stays"
                  sizes="(min-width: 40rem) 14rem, 100vw"
                  className={cn("sm:w-56 sm:shrink-0", !isAvailable && "opacity-60")}
                />
              ) : null}
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-start justify-between gap-3">
                  <span className="text-lg font-semibold">{room.name}</span>
                  <input
                    type="radio"
                    name={name}
                    checked={room.id === selectedId}
                    disabled={!isAvailable}
                    onChange={() => onSelect(room.id)}
                    className="mt-1 size-5 shrink-0 accent-accent outline-none"
                  />
                </span>
                <span className="text-sm text-muted">
                  {t("{0} м²", room.area)} · {t("до {0} гостей", room.guests)} · {room.beds}
                </span>
                <span className="text-sm">{room.features.join(" · ")}</span>
                <span className="mt-auto pt-2">
                  {isAvailable ? (
                    <>
                      <span className="text-lg font-semibold">{formatPrice(room.price)}</span>{" "}
                      <span className="text-sm text-muted">{t("за ночь")}</span>
                    </>
                  ) : (
                    <span className="text-sm font-medium">
                      {t("Не вместит {0}", plural(trip.guests, ["гостя", "гостей", "гостей"]))}
                    </span>
                  )}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>
    </Section>
  );
}
