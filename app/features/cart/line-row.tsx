import { Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { IconButton } from "~/components/icon-button";
import { QuantityStepper } from "~/components/quantity-stepper";
import type { CartLine } from "~/features/cart/cart";
import { formatPrice } from "~/lib/format";
import { useCart } from "~/stores/cart";
import { useToast } from "~/stores/toast";

/** Removes lines and offers to bring them back. */
function removeWithUndo(line: CartLine) {
  const { lines, remove, restore } = useCart.getState();
  remove([line.key]);
  useToast.getState().show(`Удалено: ${line.title}`, {
    label: "Вернуть",
    onClick: () => restore(lines),
  });
}

export function LineRow({ line, leading }: { line: CartLine; leading?: ReactNode }) {
  const setQuantity = useCart((state) => state.setQuantity);

  return (
    <li className="flex gap-3 py-3">
      {leading}
      <div className="min-w-0 flex-1">
        <p className="font-medium">{line.title}</p>
        {line.details ? <p className="text-sm text-muted">{line.details}</p> : null}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            label={line.title}
            value={line.quantity}
            onChange={(quantity) => setQuantity(line.key, quantity)}
          />
          <span className="font-semibold">{formatPrice(line.unitPrice * line.quantity)}</span>
        </div>
      </div>
      <IconButton
        label={`Удалить: ${line.title}`}
        icon={<Trash2 />}
        onClick={() => removeWithUndo(line)}
        className="-mt-2 -mr-2 text-muted [&_svg]:size-5"
      />
    </li>
  );
}
