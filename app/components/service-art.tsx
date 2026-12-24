import type { ReactNode } from "react";
import type { Vertical } from "~/data/types";

/** Small illustrations of the services. Gradient ids are shared: every copy is the same. */
const art: Record<Vertical, ReactNode> = {
  taxi: (
    <>
      <defs>
        <linearGradient id="art-taxi-body" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffdc5e" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="art-taxi-glass" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#7dafd4" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="53" rx="27" ry="3.5" fill="#78350f" opacity=".18" />
      <rect x="25" y="9.5" width="13" height="7" rx="2.5" fill="#fff7d6" />
      <path d="M27 13h9" stroke="#27272a" strokeWidth="2" strokeDasharray="2 1.5" />
      <path
        d="M4 43v-5c0-5 3-8 8-9l3-1 5-8c2-3 4.5-4.5 8-4.5h8c4 0 7 1.5 9.5 4.5L52 28l3 .7c4 1 6 4 6 8V43c0 3-1.5 5-4.5 5h-48C5.5 48 4 46 4 43Z"
        fill="url(#art-taxi-body)"
      />
      <path d="M21 27.5 24 22c1-1.7 2.5-2.5 4.5-2.5H31v8H21Z" fill="url(#art-taxi-glass)" />
      <path d="M34 19.5h2c2.5 0 4.5.9 6 2.7l4.3 5.3H34v-8Z" fill="url(#art-taxi-glass)" />
      <path
        d="M5 36.5h55M7.5 39.5h52"
        stroke="#27272a"
        strokeWidth="3"
        strokeDasharray="3 3"
        opacity=".85"
      />
      <path d="M12 31.5c10-1.5 28-1.5 40 0" stroke="#fff" strokeWidth="1.5" opacity=".6" />
      <rect x="56" y="31.5" width="4.5" height="3.5" rx="1.7" fill="#fff" />
      <g fill="#27272a">
        <circle cx="17.5" cy="47" r="7" />
        <circle cx="47.5" cy="47" r="7" />
      </g>
      <g fill="#e4e4e7">
        <circle cx="17.5" cy="47" r="3" />
        <circle cx="47.5" cy="47" r="3" />
      </g>
    </>
  ),
  food: (
    <>
      <defs>
        <linearGradient id="art-food-bun" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fdba5c" />
          <stop offset="1" stopColor="#e07a1f" />
        </linearGradient>
        <linearGradient id="art-food-meat" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#8a4522" />
          <stop offset="1" stopColor="#5b2a12" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="55" rx="24" ry="3.5" fill="#7c2d12" opacity=".18" />
      <path d="M9 45h46v2c0 4-3 7-7 7H16c-4 0-7-3-7-7v-2Z" fill="url(#art-food-bun)" />
      <rect x="7" y="37" width="50" height="9" rx="4.5" fill="url(#art-food-meat)" />
      <path d="M8 35h48L46 43.5 37 37l-8 5-8-5H8v-2Z" fill="#ffd043" />
      <rect x="10" y="30.5" width="44" height="5" rx="2.5" fill="#ef4444" />
      <path
        d="M6 29.5c0-2 1.5-3 3-3h46c1.5 0 3 1 3 3 0 3-3 4.5-5.5 2.5-2.5 3-6 3-8.5 0-2.5 3-6 3-8.5 0-2.5 3-6 3-8.5 0-2.5 3-6 3-8.5 0-2 2.5-5.5 2.5-7.5 0C9 34 6 32.5 6 29.5Z"
        fill="#65b741"
      />
      <path
        d="M9 27C9 15 19 8 32 8s23 7 23 19c0 1-.7 1.5-1.5 1.5h-43C9.7 28.5 9 28 9 27Z"
        fill="url(#art-food-bun)"
      />
      <path
        d="M15 20c2.5-5 7-7.5 12-8.3"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity=".55"
      />
      <g fill="#fff3d6">
        <ellipse cx="33" cy="14" rx="2" ry="1.2" transform="rotate(-15 33 14)" />
        <ellipse cx="42" cy="17" rx="2" ry="1.2" transform="rotate(25 42 17)" />
        <ellipse cx="27" cy="20" rx="2" ry="1.2" transform="rotate(20 27 20)" />
        <ellipse cx="37" cy="22" rx="2" ry="1.2" transform="rotate(-20 37 22)" />
        <ellipse cx="47" cy="23" rx="2" ry="1.2" transform="rotate(15 47 23)" />
      </g>
    </>
  ),
  shop: (
    <>
      <defs>
        <linearGradient id="art-shop-bag" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#a5b4fc" />
          <stop offset="1" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id="art-shop-box" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fbcfe8" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="55.5" rx="23" ry="3.5" fill="#312e81" opacity=".18" />
      <path d="M24 22v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#3730a3" strokeWidth="3" />
      <path
        d="M15.5 20h33c2 0 3.3 1.2 3.5 3l2.5 27c.3 3-1.7 5-4.5 5H14c-2.8 0-4.8-2-4.5-5L12 23c.2-1.8 1.5-3 3.5-3Z"
        fill="url(#art-shop-bag)"
      />
      <path
        d="M16.5 24 14.5 47"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity=".5"
      />
      <path d="M24 28v-1M40 28v-1" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M24 34c1.5 5 4.5 7 8 7s6.5-2 8-7"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="40" y="39" width="19" height="16" rx="3" fill="url(#art-shop-box)" />
      <path d="M49.5 39v16M40 45h19" stroke="#fff" strokeWidth="2.5" />
      <path
        d="M49.5 39c-7-1-6.5-7-3-6.5 2 .3 3 3.5 3 6.5Zm0 0c7-1 6.5-7 3-6.5-2 .3-3 3.5-3 6.5Z"
        fill="#fff"
        stroke="#ec4899"
        strokeWidth="1"
      />
    </>
  ),
  services: (
    <>
      <defs>
        <linearGradient id="art-services-box" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#4ade9b" />
          <stop offset="1" stopColor="#0d9467" />
        </linearGradient>
        <linearGradient id="art-services-steel" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#f4f4f5" />
          <stop offset="1" stopColor="#a1a1aa" />
        </linearGradient>
      </defs>
      <ellipse cx="31" cy="55" rx="26" ry="3.5" fill="#064e3b" opacity=".18" />
      <g transform="rotate(-14 20 20)">
        <path d="M17.5 16h6v20h-6z" fill="url(#art-services-steel)" />
        <path
          d="M13 9.5c0-3.5 2.5-6 5.5-6.5v6l2 1.5 2-1.5V3c3 .5 5.5 3 5.5 6.5 0 4-3.3 7-7.5 7s-7.5-3-7.5-7Z"
          fill="url(#art-services-steel)"
        />
      </g>
      <g transform="rotate(14 42 20)">
        <path d="M39 6h7l-1 5h-5z" fill="#fde68a" />
        <rect x="38.5" y="11" width="8" height="5" rx="1" fill="#a1a1aa" />
        <rect x="39.5" y="16" width="6" height="20" rx="2.5" fill="#fb923c" />
      </g>
      <path
        d="M22 31v-2.5c0-2 1.5-3.5 3.5-3.5h11c2 0 3.5 1.5 3.5 3.5V31"
        fill="none"
        stroke="#065f46"
        strokeWidth="3.5"
      />
      <rect x="5" y="30" width="52" height="25" rx="5" fill="url(#art-services-box)" />
      <path d="M5 40h52" stroke="#065f46" strokeWidth="2" opacity=".45" />
      <path d="M10 34.5h30" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".5" />
      <rect x="26" y="36.5" width="10" height="8" rx="2" fill="#fff3c4" />
      <path
        d="M55 8c.8 5 2.2 6.4 7 7.2-4.8.8-6.2 2.2-7 7-.8-4.8-2.2-6.2-7-7 4.8-.8 6.2-2.2 7-7.2Z"
        fill="#facc15"
      />
    </>
  ),
  stays: (
    <>
      <defs>
        <linearGradient id="art-stays-house" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id="art-stays-sun" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fde047" />
          <stop offset="1" stopColor="#fb923c" />
        </linearGradient>
        <linearGradient id="art-stays-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#4ade80" />
          <stop offset="1" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="55" rx="28" ry="3.5" fill="#0c4a6e" opacity=".18" />
      <circle cx="47" cy="17" r="10" fill="url(#art-stays-sun)" />
      <path d="M9 55V17c0-2.5 1.5-4 4-4h19c2.5 0 4 1.5 4 4v38H9Z" fill="url(#art-stays-house)" />
      <path d="M12.5 17v33" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".5" />
      <g fill="#fff6cf">
        <rect x="16" y="19" width="6" height="6" rx="1.5" />
        <rect x="25.5" y="19" width="6" height="6" rx="1.5" />
        <rect x="16" y="29" width="6" height="6" rx="1.5" />
        <rect x="25.5" y="29" width="6" height="6" rx="1.5" />
        <path d="M18 55V43.5c0-2.5 2-4.5 4.7-4.5s4.7 2 4.7 4.5V55H18Z" />
      </g>
      <path d="M34 55c4-6 22-6 27 0H34Z" fill="#fcd58a" />
      <path
        d="M47 53c-1.5-7-1-13 1.5-19"
        fill="none"
        stroke="#a16207"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <g fill="url(#art-stays-leaf)">
        <path d="M49 34c-3-6-9-7-13-3 5-1 9 0 13 3Z" />
        <path d="M49 34c-6-1-11 2-11 8 3-4 6-7 11-8Z" />
        <path d="M49 34c-1-6 2-10 8-10-4 3-6 6-8 10Z" />
        <path d="M49 34c5-4 11-2 13 3-4-3-8-4-13-3Z" />
        <path d="M49 34c6 1 9 6 7 11-1-5-3-8-7-11Z" />
      </g>
    </>
  ),
};

export function ServiceArt({ id, className }: { id: Vertical; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      {art[id]}
    </svg>
  );
}
