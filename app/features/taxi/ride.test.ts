import { expect, test } from "vitest";

import type { Address, RideOption } from "~/data/types";
import { initialRide, type RideAction, type RideState, rideReducer } from "~/features/taxi/ride";

const from: Address = { id: "a", label: "Дом", line: "Улица, 1", point: { lat: 0, lng: 0 } };
const to: Address = { id: "b", label: "Парк", line: "Аллея, 2", point: { lat: 1, lng: 1 } };
const option: RideOption = {
  id: "economy",
  name: "Эконом",
  description: "",
  seats: 4,
  eta: 4,
  price: 320_00,
};

const choose: RideAction = { type: "chooseDestination", from, to };
const order: RideAction = { type: "order", option };

function play(...actions: RideAction[]): RideState {
  return actions.reduce(rideReducer, initialRide);
}

test("goes through the whole ride and can start again", () => {
  const steps = [
    choose,
    order,
    { type: "driverFound" },
    { type: "driverArrived" },
    { type: "finish" },
    { type: "reset" },
  ] satisfies RideAction[];
  const visited = steps.map((_, index) => play(...steps.slice(0, index + 1)).step);

  expect(visited).toEqual([
    "options",
    "searching",
    "arriving",
    "riding",
    "completed",
    "destination",
  ]);
});

test("ignores actions that are impossible in the current step", () => {
  expect(play(order)).toBe(initialRide);
  expect(play(choose, { type: "driverFound" }).step).toBe("options");
  expect(play(choose, order, { type: "finish" }).step).toBe("searching");
});

test("cancelling keeps the route", () => {
  const expected = { step: "options", from, to };

  expect(play(choose, order, { type: "cancel" })).toEqual(expected);
  expect(play(choose, order, { type: "driverFound" }, { type: "cancel" })).toEqual(expected);
});

test("a ride in progress cannot be cancelled", () => {
  const riding = play(choose, order, { type: "driverFound" }, { type: "driverArrived" });
  expect(rideReducer(riding, { type: "cancel" })).toBe(riding);
});
