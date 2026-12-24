import { useState } from "react";
import { Field } from "~/components/field";
import { QuantityStepper } from "~/components/quantity-stepper";
import { addDays, countNights, MAX_GUESTS, MAX_NIGHTS } from "~/features/stays/trip";
import { useTrip } from "~/features/stays/use-trip";
import { t, useI18n } from "~/i18n/translate";
import { plural } from "~/lib/format";

interface DateFieldProps {
  label: string;
  value: string;
  min: string;
  max?: string;
  onChange: (value: string) => void;
}

/** Keeps what is being typed (a year goes through "0002") and reports only allowed dates. */
function DateField({ label, value, min, max, onChange }: DateFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <Field
      label={label}
      type="date"
      required
      min={min}
      max={max}
      value={draft ?? value}
      onChange={(event) => {
        const next = event.target.value;
        setDraft(next);
        if (next >= min && (!max || next <= max)) {
          onChange(next);
        }
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

/** Dates and guests. Native date fields give every platform its own familiar picker. */
export function TripForm() {
  useI18n();
  const { trip, setTrip, today } = useTrip();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3">
        <DateField
          label={t("Заезд")}
          min={today}
          value={trip.checkIn}
          onChange={(checkIn) => setTrip({ checkIn })}
        />
        <DateField
          label={t("Выезд")}
          min={addDays(trip.checkIn, 1)}
          max={addDays(trip.checkIn, MAX_NIGHTS)}
          value={trip.checkOut}
          onChange={(checkOut) => setTrip({ checkOut })}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-medium">
          {plural(countNights(trip), ["ночь", "ночи", "ночей"])},{" "}
          {plural(trip.guests, ["гость", "гостя", "гостей"])}
        </span>
        <QuantityStepper
          label={t("гости")}
          value={trip.guests}
          max={MAX_GUESTS}
          onChange={(guests) => setTrip({ guests })}
        />
      </div>
    </div>
  );
}
