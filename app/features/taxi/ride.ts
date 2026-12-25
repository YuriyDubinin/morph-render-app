import type { Address, RideOption } from "~/data/types";

/** The usual cars are always in sight; the rest waits under a heading that says what it is for. */
export const RIDE_GROUPS = [
  { id: "special", name: "С детьми, питомцем или багажом" },
  { id: "other", name: "Не только поездка" },
] as const;

export interface Trip {
  from: Address;
  to: Address;
  option: RideOption;
}

/** Every step carries exactly the data that exists at that moment. */
export type RideState =
  | { step: "destination" }
  | { step: "options"; from: Address; to: Address }
  | { step: "searching"; trip: Trip }
  | { step: "arriving"; trip: Trip }
  | { step: "riding"; trip: Trip }
  | { step: "completed"; trip: Trip };

export type RideAction =
  | { type: "chooseDestination"; from: Address; to: Address }
  | { type: "changeDestination" }
  | { type: "order"; option: RideOption }
  | { type: "driverFound" }
  | { type: "driverArrived" }
  | { type: "finish" }
  | { type: "cancel" }
  | { type: "reset" };

export const initialRide: RideState = { step: "destination" };

/** A ride prepared on another screen. It travels in the history state, not in the URL. */
export interface PreparedRide {
  from: Address;
  to: Address;
  optionId: string;
}

export function startRide(prepared: PreparedRide | undefined): RideState {
  return prepared ? { step: "options", from: prepared.from, to: prepared.to } : initialRide;
}

/** Actions that make no sense in the current step leave the state untouched. */
export function rideReducer(state: RideState, action: RideAction): RideState {
  switch (action.type) {
    case "chooseDestination":
      return state.step === "destination"
        ? { step: "options", from: action.from, to: action.to }
        : state;
    case "changeDestination":
      return state.step === "options" ? initialRide : state;
    case "order":
      return state.step === "options"
        ? { step: "searching", trip: { from: state.from, to: state.to, option: action.option } }
        : state;
    case "driverFound":
      return state.step === "searching" ? { step: "arriving", trip: state.trip } : state;
    case "driverArrived":
      return state.step === "arriving" ? { step: "riding", trip: state.trip } : state;
    case "finish":
      return state.step === "riding" ? { step: "completed", trip: state.trip } : state;
    case "cancel":
      // Back to the options: the route is most likely still needed.
      return state.step === "searching" || state.step === "arriving"
        ? { step: "options", from: state.trip.from, to: state.trip.to }
        : state;
    case "reset":
      return state.step === "completed" ? initialRide : state;
  }
}
