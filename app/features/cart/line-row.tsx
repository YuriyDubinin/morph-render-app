import { ShoppingBag, Trash2, UtensilsCrossed } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "~/components/icon-button";
import { Picture } from "~/components/picture";
import { QuantityStepper } from "~/components/quantity-stepper";
import type { CartLine } from "~/features/cart/cart";
import { t, useI18n } from "~/i18n/translate";
import { formatPrice } from "~/lib/format";
import { useCart } from "~/stores/cart";
import { useToast } from "~/stores/toast";

/** Removes lines and offers to bring them back. */
function removeWithUndo(line: CartLine) {
  const { lines, remove, restore } = useCart.getState();
  remove([line.key]);
  useToast.getState().show(t("Удалено: {0}", line.title), {
    label: t("Вернуть"),
    onClick: () => restore(lines),
  });
}

export function LineRow({ line, leading }: { line: CartLine; leading?: ReactNode }) {
  useI18n();
  const setQuantity = useCart((state) => state.setQuantity);

  return (
    <li className="flex gap-3 py-3">
      {leading}
      <div className="min-w-0 flex-1">
        <div className="flex gap-3">
          <Picture
            photo={line.photo}
            icon={line.group.kind === "food" ? UtensilsCrossed : ShoppingBag}
            tone={line.group.kind}
            ratio="square"
            sizes="3.5rem"
            className="size-14 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-medium">{line.title}</p>
            {line.details ? <p className="text-sm text-muted">{line.details}</p> : null}
          </div>
        </div>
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
        label={t("Удалить: {0}", line.title)}
        icon={<Trash2 />}
        onClick={() => removeWithUndo(line)}
        className="-mt-2 -mr-2 text-muted [&_svg]:size-5"
      />
    </li>
  );
}
