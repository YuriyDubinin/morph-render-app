import type { GeoPoint } from "~/data/types";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";

interface MapViewProps {
  from?: GeoPoint;
  to?: GeoPoint;
  /** Where the car is on the route, 0 to 1. */
  carProgress?: number;
  /** Accessible name. */
  label?: string;
  className?: string;
}

const SIZE = 1000;
/** Keeps points away from the edges, where panels cover the map. */
const PADDING = 150;

function project({ lat, lng }: GeoPoint) {
  const scale = SIZE - PADDING * 2;
  return { x: PADDING + lng * scale, y: PADDING + lat * scale };
}

const streets = [120, 290, 455, 610, 790, 910];

/**
 * Schematic stand-in for a real map. A map SDK can replace the inside of this
 * component: screens only pass coordinates and never touch the drawing.
 */
export function MapView({ from, to, carProgress, label, className }: MapViewProps) {
  useI18n();
  const start = from && project(from);
  const end = to && project(to);
  // The route follows the street grid: first along, then across.
  const corner = start && end && { x: end.x, y: start.y };

  function carPosition(progress: number) {
    if (!(start && end && corner)) {
      return null;
    }
    const first = Math.abs(corner.x - start.x);
    const second = Math.abs(end.y - corner.y);
    const passed = progress * (first + second);
    return passed <= first
      ? { x: start.x + Math.sign(corner.x - start.x) * passed, y: start.y }
      : { x: corner.x, y: corner.y + Math.sign(end.y - corner.y) * (passed - first) };
  }

  // A lone point is shown in the middle, otherwise a wide map could cut it off.
  const origin = end && !start ? { x: end.x - SIZE / 2, y: end.y - SIZE / 2 } : { x: 0, y: 0 };

  const car = carProgress === undefined ? null : carPosition(carProgress);

  return (
    <svg
      viewBox={`${origin.x} ${origin.y} ${SIZE} ${SIZE}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label ?? (start && end ? t("Схема маршрута поездки") : t("Схема города"))}
      className={cn("size-full bg-surface", className)}
    >
      <g className="stroke-canvas" strokeWidth="26">
        {streets.map((offset) => (
          <g key={offset}>
            <path d={`M-1000 ${offset}H2000`} />
            <path d={`M${offset} -1000V2000`} />
          </g>
        ))}
      </g>
      <rect x="480" y="640" width="105" height="125" rx="14" className="fill-tone-services" />
      <path
        d="M-1000 400C200 300 500 480 2000 330"
        className="stroke-tone-shop"
        strokeWidth="44"
        fill="none"
      />
      {start && end && corner ? (
        <path
          d={`M${start.x} ${start.y}L${corner.x} ${corner.y}L${end.x} ${end.y}`}
          className="stroke-accent"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ) : null}
      {start ? (
        <circle
          cx={start.x}
          cy={start.y}
          r="17"
          className="fill-canvas stroke-accent"
          strokeWidth="10"
        />
      ) : null}
      {end ? (
        <circle
          cx={end.x}
          cy={end.y}
          r="19"
          className="fill-accent stroke-canvas"
          strokeWidth="8"
        />
      ) : null}
      {car ? (
        <g
          style={{ transform: `translate(${car.x}px, ${car.y}px)` }}
          className="motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-linear"
        >
          <circle r="30" className="fill-foreground" />
          <path
            d="M-15 5v-6l5-10h20l5 10v6zM-9 5v5M9 5v5"
            className="fill-canvas stroke-canvas"
            strokeWidth="4"
          />
        </g>
      ) : null}
    </svg>
  );
}
