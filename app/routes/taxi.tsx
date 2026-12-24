import * as m from "motion/react-m";
import { useEffect, useReducer, useState } from "react";
import { useLocation } from "react-router";
import { ConfirmSheet } from "~/components/sheet";
import { useAddress, useCreateOrder, usePaymentMethods } from "~/data/queries";
import type { NewOrder } from "~/data/types";
import { ORDER_STEPS } from "~/data/verticals";
import { MapView } from "~/features/taxi/map-view";
import {
  type PreparedRide,
  type RideAction,
  type RideState,
  rideReducer,
  startRide,
  type Trip,
} from "~/features/taxi/ride";
import {
  ArrivingStep,
  CompletedStep,
  DestinationStep,
  OptionsStep,
  RidingStep,
  SearchingStep,
} from "~/features/taxi/steps";
import { localize, t, toSource, useI18n } from "~/i18n/translate";
import { MotionProvider } from "~/motion/motion-provider";
import { BackButton } from "~/shell/page";
import { usePreferences } from "~/stores/preferences";

/** The demo ride moves on by itself. */
const NEXT_STEP: Partial<Record<RideState["step"], { action: RideAction; delay: number }>> = {
  searching: { action: { type: "driverFound" }, delay: 3000 },
  arriving: { action: { type: "driverArrived" }, delay: 4000 },
  riding: { action: { type: "finish" }, delay: 6000 },
};

function routeOf(state: RideState) {
  switch (state.step) {
    case "destination":
      return null;
    case "options":
      return { from: state.from.point, to: state.to.point };
    default:
      return { from: state.trip.from.point, to: state.trip.to.point };
  }
}

export default function Taxi() {
  useI18n();
  const prepared = (useLocation().state as { ride?: PreparedRide } | null)?.ride;
  const [ride, dispatchRide] = useReducer(rideReducer, prepared, startRide);
  // The ride keeps the source text, so it follows the language in the middle of a trip.
  const state = localize(ride);
  const dispatch = (action: RideAction) => dispatchRide(toSource(action));
  const [isCancelling, setIsCancelling] = useState(false);
  const home = useAddress(usePreferences((store) => store.addressId)).data;
  const route = routeOf(state);
  const payments = usePaymentMethods();
  const paymentId = usePreferences((store) => store.paymentId);
  const payment = payments.data?.find((method) => method.id === paymentId)?.name ?? "";
  const { mutate: createOrder } = useCreateOrder();
  const trip = "trip" in state ? state.trip : null;

  useEffect(() => {
    const next = NEXT_STEP[state.step];
    if (!next) {
      return;
    }

    // Cleared when the step changes or the page is left.
    const timer = setTimeout(() => {
      dispatchRide(next.action);
      if (next.action.type === "finish" && trip) {
        createOrder(toOrder(trip, payment));
      }
    }, next.delay);
    return () => clearTimeout(timer);
  }, [state.step, trip, payment, createOrder]);

  const cancel = () => setIsCancelling(true);

  return (
    <div className="relative h-dvh overflow-hidden lg:flex lg:h-[calc(100dvh-var(--bar))]">
      <title>{`${t("Такси")} — MorphRender`}</title>
      <div className="absolute inset-x-0 top-0 h-[60%] lg:relative lg:order-2 lg:h-full lg:flex-1">
        <MapView
          from={route?.from ?? home?.point}
          to={route?.to}
          carProgress={state.step === "arriving" ? 0 : undefined}
          className={state.step === "riding" ? "hidden" : undefined}
        />
        {state.step === "riding" && route ? <MovingMap {...route} /> : null}
      </div>
      <BackButton
        fallback="/"
        className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] left-4 z-10 ml-0 bg-canvas shadow-md lg:hidden"
      />
      <section
        data-bottom-bar="sheet"
        aria-labelledby="taxi-title"
        className="absolute inset-x-0 bottom-0 max-h-[75%] min-h-[42%] overflow-y-auto rounded-t-2xl border-t border-border bg-canvas px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:static lg:max-h-none lg:w-[26rem] lg:rounded-none lg:border-t-0 lg:border-r lg:p-8"
      >
        <h1 id="taxi-title" className="mb-3 text-2xl font-bold tracking-tight">
          {t("Такси")}
        </h1>
        <MotionProvider>
          <m.div key={state.step} initial={{ y: 16 }} animate={{ y: 0 }}>
            <Step
              state={state}
              optionId={prepared?.optionId}
              dispatch={dispatch}
              onCancel={cancel}
            />
          </m.div>
        </MotionProvider>
      </section>
      <ConfirmSheet
        open={isCancelling && (state.step === "searching" || state.step === "arriving")}
        onOpenChange={setIsCancelling}
        title={t("Отменить поездку?")}
        description={t("Маршрут сохранится, и вы сможете выбрать другой тариф.")}
        confirmLabel={t("Да, отменить")}
        onConfirm={() => dispatch({ type: "cancel" })}
      />
    </div>
  );
}

const MOVE_INTERVAL_MS = 1000;

/** Remounted for every ride, so the car always starts from the beginning. */
function MovingMap(route: NonNullable<ReturnType<typeof routeOf>>) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const step = MOVE_INTERVAL_MS / (NEXT_STEP.riding?.delay ?? MOVE_INTERVAL_MS);
    const timer = setInterval(
      () => setProgress((value) => Math.min(1, value + step)),
      MOVE_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, []);

  return <MapView {...route} carProgress={progress} />;
}

interface StepProps {
  state: RideState;
  optionId: string | undefined;
  dispatch: (action: RideAction) => void;
  onCancel: () => void;
}

function Step({ state, optionId, dispatch, onCancel }: StepProps) {
  switch (state.step) {
    case "destination":
      return (
        <DestinationStep
          onChoose={(from, to) => dispatch({ type: "chooseDestination", from, to })}
        />
      );
    case "options":
      return (
        <OptionsStep
          from={state.from}
          to={state.to}
          initialOptionId={optionId}
          onChangeDestination={() => dispatch({ type: "changeDestination" })}
          onOrder={(option) => dispatch({ type: "order", option })}
        />
      );
    case "searching":
      return <SearchingStep trip={state.trip} onCancel={onCancel} />;
    case "arriving":
      return <ArrivingStep trip={state.trip} onCancel={onCancel} />;
    case "riding":
      return <RidingStep trip={state.trip} />;
    case "completed":
      return <CompletedStep trip={state.trip} onReset={() => dispatch({ type: "reset" })} />;
  }
}

function toOrder(trip: Trip, payment: string): NewOrder {
  return {
    kind: "taxi",
    title: `Поездка: ${trip.to.label}`,
    state: "completed",
    step: ORDER_STEPS.taxi.length - 1,
    items: [
      { id: "ride", title: trip.option.name, details: "", quantity: 1, price: trip.option.price },
    ],
    total: trip.option.price,
    address: `${trip.from.line} → ${trip.to.line}`,
    payment,
    comment: "",
    repeatHref: "/taxi",
    lines: [],
  };
}
