import { type ReactNode, useState } from "react";
import { useNavigate } from "react-router";

import { ConfirmSheet } from "~/components/lazy-sheet";
import { type CartLine, hasVenueConflict } from "~/features/cart/cart";
import { useCart } from "~/stores/cart";
import { useToast } from "~/stores/toast";

/**
 * Adds lines to the cart and asks for confirmation when food of another venue
 * would be replaced. Render `confirmation` anywhere in the calling component.
 */
export function useAddToCart(): {
  addToCart: (lines: CartLine[]) => void;
  confirmation: ReactNode;
} {
  const [pending, setPending] = useState<CartLine[] | null>(null);
  const showToast = useToast((state) => state.show);
  const navigate = useNavigate();

  function add(lines: CartLine[]) {
    useCart.getState().add(lines);
    showToast("Добавлено в корзину", {
      label: "Открыть",
      onClick: () => void navigate("/cart", { viewTransition: true }),
    });
  }

  function addToCart(lines: CartLine[]) {
    if (hasVenueConflict(useCart.getState().lines, lines)) {
      setPending(lines);
    } else {
      add(lines);
    }
  }

  return {
    addToCart,
    confirmation: pending ? (
      <ConfirmSheet
        open
        onOpenChange={(open) => {
          if (!open) {
            setPending(null);
          }
        }}
        title="Начать новый заказ?"
        description="В корзине уже есть блюда из другого заведения. Они будут удалены."
        confirmLabel="Заменить"
        onConfirm={() => add(pending)}
      />
    ) : null,
  };
}
