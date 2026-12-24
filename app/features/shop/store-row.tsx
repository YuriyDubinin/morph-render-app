import { ChevronRight, Store as StoreIcon } from "lucide-react";
import { Link } from "react-router";

import { Picture } from "~/components/picture";
import { Rating } from "~/components/rating";
import type { Store } from "~/data/types";

export function StoreRow({ store }: { store: Store }) {
  return (
    <Link
      to={`/shop/store/${store.id}`}
      viewTransition
      className="flex min-h-16 items-center gap-3 rounded-xl border border-border p-3"
    >
      <Picture
        photo={store.photo}
        icon={StoreIcon}
        tone="shop"
        ratio="square"
        sizes="3.5rem"
        className="size-14 shrink-0"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{store.name}</span>
        <Rating value={store.rating} reviews={store.reviews} />
      </span>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
    </Link>
  );
}
