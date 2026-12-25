import { BedDouble } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { Link, useNavigate } from "react-router";
import type { Block } from "~/blocks/types";
import { Button } from "~/components/button";
import { OptionRow } from "~/components/option-row";
import { Picture } from "~/components/picture";
import { Section } from "~/components/section";
import { QueryView, Skeleton } from "~/components/states";
import {
  useAddress,
  useAddresses,
  useProvider,
  useRideOptions,
  useSchedule,
  useStay,
} from "~/data/queries";
import type { Address } from "~/data/types";
import { BookingForm, type PreparedBooking } from "~/features/services/booking";
import { fits, roomTotal, tripQuery } from "~/features/stays/trip";
import { TripForm } from "~/features/stays/trip-form";
import { useTrip } from "~/features/stays/use-trip";
import { MapView } from "~/features/taxi/map-view";
import type { PreparedRide } from "~/features/taxi/ride";
import { customAddress, RideOptionList, ridePrice } from "~/features/taxi/steps";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";
import { AddressButton } from "~/shell/address-button";
import { usePreferences } from "~/stores/preferences";

/*
 * These blocks only prepare a choice. The order itself is always confirmed
 * by the user on the ordinary screen, where the choice is already filled in.
 */

function Panel({ children }: { children: ReactNode }) {
  return <div className="rounded-3xl border border-border p-3 sm:p-4 md:p-6">{children}</div>;
}

export function BookingBlock({ block }: { block: Block<"booking"> }) {
  useI18n();
  const { providerId, serviceIds, date } = block.props;
  const provider = useProvider(providerId).data;
  const schedule = useSchedule(providerId);
  const navigate = useNavigate();

  if (provider === null) {
    return null;
  }

  const services =
    provider?.services.filter((service) => !serviceIds || serviceIds.includes(service.id)) ?? [];

  return (
    <Section title={provider ? t("Запись: {0}", provider.name) : t("Запись")}>
      <Panel>
        {provider ? (
          <QueryView query={schedule} skeleton={<Skeleton className="h-80" />}>
            {(days) => (
              <BookingForm
                isInline
                services={services}
                schedule={days}
                // Noon, so the day is the same in every time zone.
                initial={date ? { date: `${date}T12:00:00` } : undefined}
                submitLabel={t("Продолжить запись")}
                isPending={false}
                onBook={({ services: [service], date: day, time }) => {
                  if (service) {
                    const booking: PreparedBooking = {
                      serviceId: service.id,
                      extraIds: [],
                      date: day,
                      time,
                    };
                    void navigate(`/services/${providerId}`, {
                      state: { booking },
                      viewTransition: true,
                    });
                  }
                }}
              />
            )}
          </QueryView>
        ) : (
          <Skeleton className="h-80" />
        )}
      </Panel>
    </Section>
  );
}

const MAX_ROOMS = 3;

export function StayOfferBlock({ block }: { block: Block<"stay-offer"> }) {
  useI18n();
  const stay = useStay(block.props.stayId).data;
  const { trip } = useTrip();
  const name = useId();
  const [roomId, setRoomId] = useState<string | null>(null);

  if (!stay) {
    return stay === null ? null : <Skeleton className="h-96 rounded-3xl" />;
  }

  const rooms = stay.rooms
    .filter((room) => fits(room, trip))
    .sort((a, b) => a.price - b.price)
    .slice(0, MAX_ROOMS);
  const chosen = rooms.find((room) => room.id === roomId) ?? rooms[0];

  return (
    <Section title={t("Даты и номер: {0}", stay.name)}>
      <Panel>
        <div className="grid grid-cols-1 gap-6 max-[23rem]:[&_input[type=date]]:px-2 md:grid-cols-2 md:gap-8">
          <TripForm />
          <div className="flex min-w-0 flex-col gap-3">
            <fieldset>
              <legend className="font-semibold">{t("Номера")}</legend>
              {rooms.map((room) => (
                <OptionRow
                  key={room.id}
                  type="radio"
                  name={name}
                  checked={room.id === chosen?.id}
                  onChange={() => setRoomId(room.id)}
                  trailing={
                    <span className="font-semibold text-foreground">{formatPrice(room.price)}</span>
                  }
                >
                  <span className="flex items-center gap-3">
                    <Picture
                      photo={room.photo}
                      icon={BedDouble}
                      tone="stays"
                      ratio="square"
                      sizes="3rem"
                      className="size-12 shrink-0"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium">{room.name}</span>
                      <span className="block text-sm text-muted">
                        {t("до {0} гостей", room.guests)}
                      </span>
                    </span>
                  </span>
                </OptionRow>
              ))}
            </fieldset>
            {chosen ? (
              <Button asChild className="w-full">
                <Link
                  to={`/stays/${stay.id}${tripQuery(trip)}`}
                  state={{ roomId: chosen.id }}
                  viewTransition
                >
                  {t("Продолжить · {0}", formatPrice(roomTotal(chosen, trip)))}
                </Link>
              </Button>
            ) : (
              <p className="text-muted">{t("Нет подходящих номеров")}</p>
            )}
          </div>
        </div>
      </Panel>
    </Section>
  );
}

export function RideBlock({ block }: { block: Block<"ride"> }) {
  useI18n();
  const { addressId, addressLine } = block.props;
  const from = useAddress(usePreferences((state) => state.addressId)).data;
  const addresses = useAddresses();
  const options = useRideOptions();
  const [chosen, setChosen] = useState<Address | null>(null);
  const [optionId, setOptionId] = useState(block.props.optionId ?? "economy");
  const [showsAll, setShowsAll] = useState(false);

  if (!from) {
    return <Skeleton className="h-96 rounded-3xl" />;
  }

  const others = addresses.data?.filter((address) => address.id !== from.id) ?? [];
  const wanted = addressLine
    ? customAddress(t(addressLine))
    : others.find((address) => address.id === addressId);
  const to = chosen ?? wanted;
  const option = options.data?.find((item) => item.id === optionId);
  const near = others.filter((address) => !address.isPlace || address === wanted);

  return (
    <Section
      title={to ? t("Поездка: {0}", to.id === "custom" ? to.line : to.label) : t("Куда едем?")}
    >
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-border md:grid-cols-2">
        <div className="h-52 md:h-full md:min-h-80">
          <MapView from={from.point} to={to?.point} />
        </div>
        <div className="flex min-w-0 flex-col gap-2 p-4 md:p-6">
          <p className="text-sm text-muted">{t("Откуда")}</p>
          <AddressButton className="w-full" />
          {addressId === from.id && !chosen ? (
            <p className="text-sm">
              {t("Это и есть ваш адрес отправления. Измените его или выберите, куда едем.")}
            </p>
          ) : null}
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-2 text-sm text-muted">{t("Куда")}</legend>
            {wanted?.id === "custom" ? (
              <DestinationChip
                address={wanted}
                isChosen={to === wanted || to?.id === "custom"}
                onChoose={setChosen}
              />
            ) : null}
            {(showsAll ? others : near).map((address) => (
              <DestinationChip
                key={address.id}
                address={address}
                isChosen={address.id === to?.id}
                onChoose={setChosen}
              />
            ))}
            {showsAll || near.length === others.length ? null : (
              <button
                type="button"
                onClick={() => setShowsAll(true)}
                className="min-h-11 rounded-full px-4 text-sm font-medium text-accent"
              >
                {t("Ещё места")}
              </button>
            )}
          </fieldset>
          <QueryView query={options} skeleton={<Skeleton className="h-64" />}>
            {(list) => <RideOptionList options={list} value={optionId} onChange={setOptionId} />}
          </QueryView>
          {to && option ? (
            <Button asChild className="w-full">
              <Link
                to="/taxi"
                state={{ ride: { from, to, optionId } satisfies PreparedRide }}
                viewTransition
              >
                {t("Продолжить · {0}", ridePrice(option))}
              </Link>
            </Button>
          ) : (
            <Button disabled className="w-full">
              {t("Выберите, куда едем")}
            </Button>
          )}
        </div>
      </div>
    </Section>
  );
}

interface DestinationChipProps {
  address: Address;
  isChosen: boolean;
  onChoose: (address: Address) => void;
}

function DestinationChip({ address, isChosen, onChoose }: DestinationChipProps) {
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      onClick={() => onChoose(address)}
      className="min-h-11 rounded-full border border-border bg-surface px-4 text-sm font-medium aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
    >
      {address.id === "custom" ? address.line : address.label}
    </button>
  );
}
