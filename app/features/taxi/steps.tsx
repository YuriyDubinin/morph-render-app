import { Car, MapPin, MessageCircle, Phone, Star, Users } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";

import { Button } from "~/components/button";
import { IconButton } from "~/components/icon-button";
import { OptionRow } from "~/components/option-row";
import { SearchField } from "~/components/search-field";
import { ErrorState, QueryView, Skeleton } from "~/components/states";
import { useAddress, useAddresses, usePaymentMethods, useRideOptions } from "~/data/queries";
import type { Address, RideOption } from "~/data/types";
import type { Trip } from "~/features/taxi/ride";
import { cn } from "~/lib/cn";
import { formatPrice } from "~/lib/format";
import { AddressButton } from "~/shell/address-button";
import { usePreferences } from "~/stores/preferences";
import { showSoon } from "~/stores/toast";

const demoDriver = {
  name: "Сергей",
  rating: "4.9",
  car: "Белый седан",
  plate: "А\u00a0000\u00a0АА",
};

/** The map is a drawing, so a typed address gets a fixed point in the city center. */
function customAddress(line: string): Address {
  return { id: "custom", label: "Другой адрес", line, point: { lat: 0.55, lng: 0.5 } };
}

export function DestinationStep({ onChoose }: { onChoose: (from: Address, to: Address) => void }) {
  const [text, setText] = useState("");
  const addresses = useAddresses();
  const from = useAddress(usePreferences((state) => state.addressId)).data;
  const query = text.trim().toLocaleLowerCase("ru");

  return (
    <>
      <p className="text-sm text-muted">Откуда</p>
      <AddressButton className="w-full" />
      <SearchField
        label="Куда едем"
        placeholder="Куда едем?"
        value={text}
        onChange={setText}
        className="my-3"
      />
      <QueryView query={addresses} skeleton={<Skeleton className="h-48" />}>
        {(list) => {
          if (!from) {
            return <ErrorState onRetry={() => void addresses.refetch()} />;
          }

          const options = list.filter(
            (address) =>
              address.id !== from.id &&
              `${address.label} ${address.line}`.toLocaleLowerCase("ru").includes(query),
          );

          return (
            <ul>
              {options.map((address) => (
                <DestinationRow
                  key={address.id}
                  title={address.label}
                  text={address.line}
                  onClick={() => onChoose(from, address)}
                />
              ))}
              {query ? (
                <DestinationRow
                  title={text.trim()}
                  text="Поехать по этому адресу"
                  onClick={() => onChoose(from, customAddress(text.trim()))}
                />
              ) : null}
            </ul>
          );
        }}
      </QueryView>
    </>
  );
}

interface DestinationRowProps {
  title: string;
  text: string;
  onClick: () => void;
}

function DestinationRow({ title, text, onClick }: DestinationRowProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-14 w-full items-center gap-3 rounded-lg text-left -outline-offset-2"
      >
        <MapPin aria-hidden="true" className="size-5 shrink-0 text-muted" />
        <span className="min-w-0">
          <span className="block truncate font-medium">{title}</span>
          <span className="block truncate text-sm text-muted">{text}</span>
        </span>
      </button>
    </li>
  );
}

interface OptionsStepProps {
  from: Address;
  to: Address;
  onChangeDestination: () => void;
  onOrder: (option: RideOption) => void;
}

export function OptionsStep({ from, to, onChangeDestination, onOrder }: OptionsStepProps) {
  const options = useRideOptions();
  const payments = usePaymentMethods();
  const paymentId = usePreferences((state) => state.paymentId);
  const setPayment = usePreferences((state) => state.setPayment);
  const [optionId, setOptionId] = useState("economy");
  const selected = options.data?.find((option) => option.id === optionId);

  return (
    <>
      <div className="flex items-center gap-2 text-sm">
        <p className="min-w-0 flex-1">
          <span className="block truncate text-muted">{from.line}</span>
          <span className="block truncate font-medium">{to.line}</span>
        </p>
        <button
          type="button"
          onClick={onChangeDestination}
          className="min-h-11 px-2 font-medium text-accent"
        >
          Изменить
        </button>
      </div>
      <QueryView query={options} skeleton={<Skeleton className="h-64" />}>
        {(list) => (
          <fieldset className="my-2">
            <legend className="sr-only">Тариф</legend>
            {list.map((option) => (
              <OptionRow
                key={option.id}
                type="radio"
                name="ride-option"
                checked={option.id === optionId}
                onChange={() => setOptionId(option.id)}
                trailing={
                  <span className="font-semibold text-foreground">{formatPrice(option.price)}</span>
                }
              >
                <span className="flex items-center gap-2 font-medium">
                  {option.name}
                  <span className="inline-flex items-center gap-1 text-sm font-normal text-muted">
                    <Users aria-hidden="true" className="size-4" />
                    <span className="sr-only">Мест:</span>
                    {option.seats}
                  </span>
                </span>
                <span className="block text-sm text-muted">
                  {option.eta} мин · {option.description}
                </span>
              </OptionRow>
            ))}
          </fieldset>
        )}
      </QueryView>
      <label className="mb-3 flex items-center gap-3 text-sm">
        Оплата
        <select
          value={paymentId}
          onChange={(event) => setPayment(event.target.value)}
          className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-base"
        >
          {payments.data?.map((method) => (
            <option key={method.id} value={method.id}>
              {method.name}
            </option>
          ))}
        </select>
      </label>
      <Button
        className="w-full"
        disabled={!selected}
        onClick={() => {
          if (selected) {
            onOrder(selected);
          }
        }}
      >
        {selected ? `Заказать «${selected.name}»` : "Выберите тариф"}
      </Button>
    </>
  );
}

function Status({ title, text }: { title: string; text: string }) {
  return (
    <div role="status" className="mb-4">
      <p className="text-lg font-semibold">{title}</p>
      <p className="text-muted">{text}</p>
    </div>
  );
}

export function SearchingStep({ trip, onCancel }: { trip: Trip; onCancel: () => void }) {
  return (
    <>
      <Status title="Ищем машину" text={`Тариф «${trip.option.name}», обычно это быстро`} />
      <div aria-hidden="true" className="mb-4 grid h-20 place-items-center">
        <span className="grid size-16 place-items-center rounded-full bg-tone-taxi motion-safe:animate-pulse">
          <Car className="size-8" strokeWidth={1.5} />
        </span>
      </div>
      <Button variant="secondary" className="w-full" onClick={onCancel}>
        Отменить поиск
      </Button>
    </>
  );
}

function DriverCard() {
  return (
    <div className="mb-4 flex items-center gap-3 rounded-xl border border-border p-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-tone-taxi">
        <Car aria-hidden="true" className="size-6" strokeWidth={1.5} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">
          {demoDriver.name}, {demoDriver.rating}
        </p>
        <p className="text-sm text-muted">
          {demoDriver.car}, {demoDriver.plate}
        </p>
        <p className="text-xs text-muted">Демонстрационные данные</p>
      </div>
      <IconButton label="Написать водителю" icon={<MessageCircle />} onClick={showSoon} />
      <IconButton label="Позвонить водителю" icon={<Phone />} onClick={showSoon} />
    </div>
  );
}

export function ArrivingStep({ trip, onCancel }: { trip: Trip; onCancel: () => void }) {
  return (
    <>
      <Status title="Водитель едет к вам" text={`Подача: ${trip.from.line}`} />
      <DriverCard />
      <Button variant="secondary" className="w-full" onClick={onCancel}>
        Отменить поездку
      </Button>
    </>
  );
}

export function RidingStep({ trip }: { trip: Trip }) {
  return (
    <>
      <Status title="Вы в пути" text={`Едем: ${trip.to.line}`} />
      <DriverCard />
    </>
  );
}

const STARS = [1, 2, 3, 4, 5];

export function CompletedStep({ trip, onReset }: { trip: Trip; onReset: () => void }) {
  const [rating, setRating] = useState(0);

  return (
    <>
      <Status title="Поездка завершена" text={`${trip.option.name}, ${trip.to.line}`} />
      <p className="mb-4 text-3xl font-bold">{formatPrice(trip.option.price)}</p>
      <RatingField value={rating} onChange={setRating} />
      {rating > 0 ? <p role="status">Спасибо за оценку!</p> : null}
      <div className="mt-4 flex gap-3">
        <Button variant="secondary" className="flex-1 px-3" onClick={onReset}>
          Новая поездка
        </Button>
        <Button asChild className="flex-1 px-3">
          <Link to="/" viewTransition>
            На главную
          </Link>
        </Button>
      </div>
    </>
  );
}

function RatingField({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}): ReactNode {
  return (
    <fieldset className="-ml-2 flex">
      <legend className="sr-only">Оцените поездку</legend>
      {STARS.map((star) => (
        <IconButton
          key={star}
          label={`Оценка ${star}`}
          aria-pressed={star === value}
          onClick={() => onChange(star)}
          icon={<Star className={cn(star <= value && "fill-current text-accent")} />}
        />
      ))}
    </fieldset>
  );
}
