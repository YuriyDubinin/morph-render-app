import { OptionRow } from "~/components/option-row";
import { RadioChips } from "~/components/radio-chips";
import type { Store } from "~/data/types";
import type { ProductFilters } from "~/features/shop/filters";
import { localize, t, useI18n } from "~/i18n/translate";

const ANY = "any";
const priceOptions = [
  { value: ANY, label: "Любая" },
  { value: "100000", label: "До 1 000 ₽" },
  { value: "300000", label: "До 3 000 ₽" },
  { value: "600000", label: "До 6 000 ₽" },
];
const ratingOptions = [
  { value: ANY, label: "Любой" },
  { value: "4.5", label: "4.5+" },
  { value: "4.7", label: "4.7+" },
];

interface FilterPanelProps {
  filters: ProductFilters;
  stores: Store[];
  /** False when nothing would be left with this choice. */
  isUseful: (changes: Partial<ProductFilters>) => boolean;
  onChange: (changes: Record<string, string | null>) => void;
}

export function FilterPanel({ filters, stores, isUseful, onChange }: FilterPanelProps) {
  useI18n();
  const orNull = (value: string) => (value === ANY ? null : value);

  return (
    <div className="flex flex-col gap-6">
      <RadioChips
        label={t("Цена")}
        options={localize(priceOptions).map((option) => ({
          ...option,
          disabled: option.value !== ANY && !isUseful({ maxPrice: Number(option.value) }),
        }))}
        value={filters.maxPrice?.toString() ?? ANY}
        onChange={(value) => onChange({ max: orNull(value) })}
      />
      <RadioChips
        label={t("Рейтинг")}
        options={localize(ratingOptions).map((option) => ({
          ...option,
          disabled: option.value !== ANY && !isUseful({ minRating: Number(option.value) }),
        }))}
        value={filters.minRating?.toString() ?? ANY}
        onChange={(value) => onChange({ rating: orNull(value) })}
      />
      <fieldset>
        <legend className="font-semibold">{t("Магазины")}</legend>
        {stores.map((store) => (
          <OptionRow
            key={store.id}
            type="checkbox"
            checked={filters.stores.includes(store.id)}
            disabled={
              !filters.stores.includes(store.id) &&
              !isUseful({ stores: [...filters.stores, store.id] })
            }
            onChange={(event) =>
              onChange({
                stores: (event.target.checked
                  ? [...filters.stores, store.id]
                  : filters.stores.filter((id) => id !== store.id)
                ).join(","),
              })
            }
          >
            {store.name}
          </OptionRow>
        ))}
      </fieldset>
      <OptionRow
        type="checkbox"
        checked={filters.inStock}
        disabled={!filters.inStock && !isUseful({ inStock: true })}
        onChange={(event) => onChange({ stock: event.target.checked ? "1" : null })}
      >
        {t("Только в наличии")}
      </OptionRow>
    </div>
  );
}
