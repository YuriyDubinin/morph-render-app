import { ShoppingCart } from "lucide-react";
import { Link } from "react-router";

import { Counter } from "~/components/counter";
import { iconButtonClass } from "~/components/icon-button";
import { countItems } from "~/features/cart/cart";
import { cn } from "~/lib/cn";
import { useCart } from "~/stores/cart";

export function CartButton({ className }: { className?: string }) {
  const count = useCart((state) => countItems(state.lines));

  return (
    <Link
      to="/cart"
      viewTransition
      aria-label={count > 0 ? `Корзина, товаров: ${count}` : "Корзина"}
      className={cn(iconButtonClass, className)}
    >
      <ShoppingCart aria-hidden="true" />
      <Counter value={count} />
    </Link>
  );
}
