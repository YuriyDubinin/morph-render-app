import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import type { ScheduleDay } from "~/data/types";
import { BookingForm } from "~/features/services/booking";
import { formatDay } from "~/lib/format";

const services = [{ id: "cut", name: "Стрижка", price: 1800_00, minutes: 60 }];
const schedule: ScheduleDay[] = [
  {
    date: "2030-05-06T12:00:00.000Z",
    slots: [
      { time: "09:00", available: false },
      { time: "10:30", available: true },
    ],
  },
  { date: "2030-05-07T12:00:00.000Z", slots: [{ time: "10:30", available: false }] },
];

test("books only a free slot", async () => {
  const onBook = vi.fn();
  render(<BookingForm services={services} schedule={schedule} isPending={false} onBook={onBook} />);

  expect(screen.getByRole("radio", { name: /09:00/ })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Выберите время" })).toBeDisabled();

  await userEvent.click(screen.getByRole("radio", { name: "10:30" }));
  await userEvent.click(screen.getByRole("button", { name: /Записаться/ }));

  expect(onBook).toHaveBeenCalledWith({
    service: services[0],
    date: schedule[0]?.date,
    time: "10:30",
  });
});

test("changing the day clears the chosen time", async () => {
  render(
    <BookingForm services={services} schedule={schedule} isPending={false} onBook={vi.fn()} />,
  );

  await userEvent.click(screen.getByRole("radio", { name: "10:30" }));
  await userEvent.click(screen.getByRole("radio", { name: formatDay("2030-05-07T12:00:00.000Z") }));

  expect(screen.getByRole("button", { name: "Выберите время" })).toBeDisabled();
});
