import { useState } from "react";

import { Button } from "~/components/button";
import { OptionRow } from "~/components/option-row";
import { RadioChips } from "~/components/radio-chips";
import type { ProviderService, ScheduleDay } from "~/data/types";
import { formatDay, formatPrice } from "~/lib/format";

export interface Booking {
  service: ProviderService;
  date: string;
  time: string;
}

interface BookingFormProps {
  services: ProviderService[];
  schedule: ScheduleDay[];
  isPending: boolean;
  onBook: (booking: Booking) => void;
}

export function BookingForm({ services, schedule, isPending, onBook }: BookingFormProps) {
  const [serviceId, setServiceId] = useState(services[0]?.id);
  const [date, setDate] = useState(schedule[0]?.date ?? null);
  const [time, setTime] = useState<string | null>(null);
  const service = services.find((item) => item.id === serviceId);
  const day = schedule.find((item) => item.date === date);
  const booking = service && date && time ? { service, date, time } : null;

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
      <fieldset>
        <legend className="font-semibold">Услуга</legend>
        {services.map((item) => (
          <OptionRow
            key={item.id}
            type="radio"
            name="service"
            checked={item.id === serviceId}
            onChange={() => setServiceId(item.id)}
            trailing={
              <span className="font-semibold text-foreground">{formatPrice(item.price)}</span>
            }
          >
            <span className="block">{item.name}</span>
            <span className="block text-sm text-muted">{item.minutes} мин</span>
          </OptionRow>
        ))}
      </fieldset>
      <RadioChips
        label="Дата"
        options={schedule.map((item) => ({ value: item.date, label: formatDay(item.date) }))}
        value={date}
        onChange={(value) => {
          setDate(value);
          // The same time can be busy on another day.
          setTime(null);
        }}
      />
      <RadioChips
        label="Время"
        options={(day?.slots ?? []).map((slot) => ({
          value: slot.time,
          label: slot.time,
          disabled: !slot.available,
        }))}
        value={time}
        onChange={setTime}
      />
      <div className="sticky bottom-0 -mx-4 border-t border-border bg-canvas px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:static lg:m-0 lg:border-0 lg:p-0">
        <Button type="submit" className="w-full" disabled={!booking || isPending}>
          {booking ? `Записаться · ${formatPrice(booking.service.price)}` : "Выберите время"}
        </Button>
      </div>
    </form>
  );
}
