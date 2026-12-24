import { ChevronRight, Store as StoreIcon } from "lucide-react";
import { Link } from "react-router";

import { Rating } from "~/components/rating";
import type { Store } from "~/data/types";

export function StoreRow({ store }: { store: Store }) {
  return (
    <Link
      to={`/shop/store/${store.id}`}
      viewTransition
      className="flex min-h-16 items-center gap-3 rounded-xl border border-border p-3"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-tone-shop">
        <StoreIcon aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{store.name}</span>
        <Rating value={store.rating} reviews={store.reviews} />
      </span>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
    </Link>
  );
}
