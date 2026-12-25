import { useState } from "react";
import { Button } from "~/components/button";
import { OptionRow } from "~/components/option-row";
import { RadioChips } from "~/components/radio-chips";
import type { ProviderService, ScheduleDay } from "~/data/types";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { formatDay, formatMinutes, formatPrice } from "~/lib/format";

export interface Booking {
  /** The main service first, then the extras. */
  services: ProviderService[];
  date: string;
  time: string;
}

/** A choice made on another screen. It travels in the history state. */
export interface PreparedBooking {
  serviceId: string;
  extraIds: string[];
  date: string;
  time: string;
}

export function bookingTotals(services: ProviderService[]) {
  return {
    price: services.reduce((sum, service) => sum + service.price, 0),
    minutes: services.reduce((sum, service) => sum + service.minutes, 0),
  };
}

function isSameDay(iso: string, other: string | undefined): boolean {
  return other !== undefined && new Date(iso).toDateString() === new Date(other).toDateString();
}

interface BookingFormProps {
  services: ProviderService[];
  extras?: ProviderService[];
  schedule: ScheduleDay[];
  initial?: Partial<PreparedBooking>;
  /** Text of the button. Off the provider page it leads to the next step. */
  submitLabel?: string;
  /** The form is a part of a longer screen, so its button is not pinned to the edge. */
  isInline?: boolean;
  isPending: boolean;
  onBook: (booking: Booking) => void;
}

export function BookingForm({
  services,
  extras = [],
  schedule,
  initial,
  submitLabel,
  isInline = false,
  isPending,
  onBook,
}: BookingFormProps) {
  useI18n();
  const [serviceId, setServiceId] = useState(
    (services.find((item) => item.id === initial?.serviceId) ?? services[0])?.id,
  );
  const [extraIds, setExtraIds] = useState<string[]>(initial?.extraIds ?? []);
  // Days are compared by the calendar: the time part depends on when the schedule was made.
  const initialDay = schedule.find((item) => isSameDay(item.date, initial?.date));
  const [date, setDate] = useState((initialDay ?? schedule[0])?.date ?? null);
  const [time, setTime] = useState<string | null>(() => {
    const slot = initialDay?.slots.find((item) => item.time === initial?.time);
    return slot?.available ? slot.time : null;
  });
  // On the live screen the phrase can ask for another day while the form is already open.
  const [wantedDate, setWantedDate] = useState(initial?.date);
  if (initial?.date !== wantedDate) {
    setWantedDate(initial?.date);
    if (initialDay) {
      setDate(initialDay.date);
      setTime(null);
    }
  }
  const service = services.find((item) => item.id === serviceId) ?? services[0];
  const day = schedule.find((item) => item.date === date);
  const chosen = service ? [service, ...extras.filter((item) => extraIds.includes(item.id))] : [];
  const totals = bookingTotals(chosen);
  const booking = service && date && time ? { services: chosen, date, time } : null;
  const groups = [...new Set(services.map((item) => item.group ?? t("Услуга")))];

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (booking) {
          onBook(booking);
        }
      }}
    >
      {groups.map((group) => (
        <fieldset key={group}>
          <legend className="font-semibold">{group}</legend>
          {services
            .filter((item) => (item.group ?? t("Услуга")) === group)
            .map((item) => (
              <OptionRow
                key={item.id}
                type="radio"
                name="service"
                checked={item.id === service?.id}
                onChange={() => setServiceId(item.id)}
                trailing={<ServicePrice service={item} />}
              >
                <ServiceText service={item} />
              </OptionRow>
            ))}
        </fieldset>
      ))}
      {extras.length > 0 ? (
        <fieldset>
          <legend className="font-semibold">{t("Дополнительно")}</legend>
          {extras.map((item) => (
            <OptionRow
              key={item.id}
              type="checkbox"
              checked={extraIds.includes(item.id)}
              onChange={(event) =>
                setExtraIds(
                  event.target.checked
                    ? [...extraIds, item.id]
                    : extraIds.filter((id) => id !== item.id),
                )
              }
              trailing={<ServicePrice service={item} />}
            >
              <ServiceText service={item} />
            </OptionRow>
          ))}
        </fieldset>
      ) : null}
      <RadioChips
        label={t("Дата")}
        options={schedule.map((item) => ({ value: item.date, label: formatDay(item.date) }))}
        value={date}
        onChange={(value) => {
          setDate(value);
          // The same time can be busy on another day.
          setTime(null);
        }}
      />
      <RadioChips
        label={t("Время")}
        options={(day?.slots ?? []).map((slot) => ({
          value: slot.time,
          label: slot.time,
          disabled: !slot.available,
        }))}
        value={time}
        onChange={setTime}
      />
      <div
        data-bottom-bar={isInline ? undefined : "tall"}
        className={cn(
          !isInline &&
            "sticky bottom-0 -mx-4 border-t border-border bg-canvas px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:static lg:m-0 lg:border-0 lg:p-0",
        )}
      >
        <p role="status" className="mb-2 flex justify-between gap-4 text-sm">
          <span className="text-muted">{formatMinutes(totals.minutes)}</span>
          <span className="font-semibold">
            {totals.price > 0 ? formatPrice(totals.price) : t("Бесплатно")}
          </span>
        </p>
        <Button type="submit" className="w-full" disabled={!booking || isPending}>
          {booking ? (submitLabel ?? t("Записаться")) : t("Выберите время")}
        </Button>
      </div>
    </form>
  );
}

function ServiceText({ service }: { service: ProviderService }) {
  useI18n();
  return (
    <>
      <span className="block">{service.name}</span>
      <span className="block text-sm text-muted">
        {formatMinutes(service.minutes)}
        {service.note ? ` · ${service.note}` : ""}
      </span>
    </>
  );
}

function ServicePrice({ service }: { service: ProviderService }) {
  useI18n();
  return (
    <span className="font-semibold text-foreground">
      {service.price > 0 ? formatPrice(service.price) : t("Бесплатно")}
    </span>
  );
}
