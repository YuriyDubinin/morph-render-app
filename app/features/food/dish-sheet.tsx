import { UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/button";
import { Field } from "~/components/field";
import { OptionRow } from "~/components/option-row";
import { Picture } from "~/components/picture";
import { QuantityStepper } from "~/components/quantity-stepper";
import { Sheet } from "~/components/sheet";
import type { Dish } from "~/data/types";
import { type DishChoice, dishUnitPrice } from "~/features/cart/cart";
import { t, useI18n } from "~/i18n/translate";
import { formatNumber, formatPrice } from "~/lib/format";

interface DishSheetProps {
  dish: Dish;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (choice: DishChoice) => void;
}

export function DishSheet({ dish, open, onOpenChange, onAdd }: DishSheetProps) {
  useI18n();
  const [sizeId, setSizeId] = useState(dish.sizes[0]?.id);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [quantity, setQuantity] = useState(1);

  const choice: DishChoice = {
    size: dish.sizes.find((size) => size.id === sizeId),
    extras: dish.extras.filter((extra) => extraIds.includes(extra.id)),
    note,
    quantity,
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={dish.name}
      description={dish.description}
      footer={
        <>
          <QuantityStepper label={dish.name} value={quantity} onChange={setQuantity} />
          <Button className="flex-1 whitespace-nowrap" onClick={() => onAdd(choice)}>
            {t("Добавить")} · {formatPrice(dishUnitPrice(dish, choice) * quantity)}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Picture
          photo={dish.photo}
          icon={UtensilsCrossed}
          tone="food"
          sizes="(min-width: 40rem) 30rem, 100vw"
          priority
          className="aspect-video"
        />
        <p className="text-sm text-muted">
          {dish.weight}
          {dish.kcal > 0 ? ` · ${t("{0} ккал", formatNumber(dish.kcal))}` : null}
          <span className="block">
            {dish.allergens.length > 0
              ? t("Аллергены: {0}", dish.allergens.join(", "))
              : t("Основных аллергенов в составе нет")}
          </span>
        </p>
        {dish.sizes.length > 0 ? (
          <fieldset>
            <legend className="font-semibold">{dish.sizeLabel}</legend>
            {dish.sizes.map((size) => (
              <OptionRow
                key={size.id}
                type="radio"
                name="size"
                checked={size.id === sizeId}
                onChange={() => setSizeId(size.id)}
                trailing={size.price > 0 ? `+${formatPrice(size.price)}` : null}
              >
                {size.name}
              </OptionRow>
            ))}
          </fieldset>
        ) : null}
        {dish.extras.length > 0 ? (
          <fieldset>
            <legend className="font-semibold">{t("Добавки")}</legend>
            {dish.extras.map((extra) => (
              <OptionRow
                key={extra.id}
                type="checkbox"
                checked={extraIds.includes(extra.id)}
                onChange={(event) =>
                  setExtraIds(
                    event.target.checked
                      ? [...extraIds, extra.id]
                      : extraIds.filter((id) => id !== extra.id),
                  )
                }
                trailing={`+${formatPrice(extra.price)}`}
              >
                {extra.name}
              </OptionRow>
            ))}
          </fieldset>
        ) : null}
        <Field
          label={t("Комментарий")}
          placeholder={t("Например, без лука")}
          maxLength={120}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
    </Sheet>
  );
}
