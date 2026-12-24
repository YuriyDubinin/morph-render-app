import { useState } from "react";

import { addDays, localDate, parseTrip, type Trip } from "~/features/stays/trip";
import { useUrlState } from "~/lib/use-url-state";

/** The trip lives in the URL, so it survives moving between the list and a hotel. */
export function useTrip() {
  const { params, set } = useUrlState();
  // Fixed for the lifetime of the screen, so the form does not change at midnight.
  const [today] = useState(() => localDate(new Date()));
  const trip = parseTrip(params, today);

  function setTrip(changes: Partial<Trip>) {
    const next = { ...trip, ...changes };
    if (next.checkOut <= next.checkIn) {
      next.checkOut = addDays(next.checkIn, 1);
    }
    set({ in: next.checkIn, out: next.checkOut, guests: String(next.guests) });
  }

  return { trip, setTrip, today };
}
