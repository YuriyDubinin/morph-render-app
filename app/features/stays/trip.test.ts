import { expect, test } from "vitest";

import type { Room, Stay } from "~/data/types";
import {
  countNights,
  filterStays,
  freeCancelUntil,
  parseStayFilters,
  parseTrip,
  roomTotal,
} from "~/features/stays/trip";
import { stays } from "~/mocks/stays";

const TODAY = "2030-05-10";
const parse = (query: string) => parseTrip(new URLSearchParams(query), TODAY);

test("counts nights across months, years, leap days and clock changes", () => {
  expect(countNights({ checkIn: "2030-01-30", checkOut: "2030-02-02" })).toBe(3);
  expect(countNights({ checkIn: "2030-12-31", checkOut: "2031-01-01" })).toBe(1);
  expect(countNights({ checkIn: "2028-02-28", checkOut: "2028-03-01" })).toBe(2);
  // Clocks change in Europe on the last Sundays of March and October.
  expect(countNights({ checkIn: "2030-03-30", checkOut: "2030-04-01" })).toBe(2);
  expect(countNights({ checkIn: "2030-10-26", checkOut: "2030-10-28" })).toBe(2);
});

test("keeps a valid trip from the URL", () => {
  expect(parse("in=2030-06-01&out=2030-06-05&guests=4")).toEqual({
    checkIn: "2030-06-01",
    checkOut: "2030-06-05",
    guests: 4,
  });
  expect(parse(`in=${TODAY}&out=2030-05-11`).checkIn).toBe(TODAY);
});

test("repairs impossible trips", () => {
  const byDefault = { checkIn: "2030-05-11", checkOut: "2030-05-12", guests: 2 };
  expect(parse("")).toEqual(byDefault);
  // In the past, a date that does not exist, leaving before arriving.
  expect(parse("in=2030-05-01&out=2030-05-02")).toEqual(byDefault);
  expect(parse("in=2030-02-30&guests=99")).toEqual(byDefault);
  expect(parse("in=2030-06-05&out=2030-06-01").checkOut).toBe("2030-06-06");
  expect(parse("in=2030-06-01&out=2031-06-01").checkOut).toBe("2030-07-01");
});

test("the total is nights times price", () => {
  const room = { price: 5_000_00 } as Room;
  expect(roomTotal(room, parse("in=2030-05-30&out=2030-06-02"))).toBe(15_000_00);
});

test("free cancellation ends the given number of days before check-in", () => {
  const stay = { freeCancelDays: 3 } as Stay;
  expect(freeCancelUntil(stay, parse("in=2030-05-20"), TODAY)).toBe("2030-05-17");
  expect(freeCancelUntil(stay, parse("in=2030-05-13"), TODAY)).toBe(TODAY);
  expect(freeCancelUntil(stay, parse("in=2030-05-12"), TODAY)).toBeNull();
});

test("filters by capacity, place, price and amenities together", () => {
  const filter = (query: string) => {
    const params = new URLSearchParams(query);
    return filterStays(stays, parseStayFilters(params), parseTrip(params, TODAY));
  };

  expect(filter("")).toHaveLength(stays.length);
  expect(filter("guests=6").every((stay) => stay.rooms.some((room) => room.guests >= 6))).toBe(
    true,
  );
  expect(filter("place=sea&with=pool").every((stay) => stay.placeId === "sea")).toBe(true);
  expect(filter("max=100")).toHaveLength(0);
});
