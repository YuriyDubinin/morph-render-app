import { ChipGroup } from "~/components/chip-group";
import { amenities } from "~/features/stays/amenities";
import type { StayFilters } from "~/features/stays/trip";
import { localize, t, useI18n } from "~/i18n/translate";

const priceOptions = [
  { value: "600000", label: "До 6 000 ₽" },
  { value: "1000000", label: "До 10 000 ₽" },
];
const ratingOptions = [{ value: "4.7", label: "Рейтинг 4.7+" }];
const amenityOptions = ["breakfast", "pool", "sauna", "parking", "pets"].map((id) => ({
  value: id,
  label: amenities[id]?.name ?? id,
}));

interface StayFilterPanelProps {
  filters: StayFilters;
  onChange: (changes: Record<string, string | null>) => void;
}

export function StayFilterPanel({ filters, onChange }: StayFilterPanelProps) {
  useI18n();
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      <ChipGroup
        label={t("Цена за ночь")}
        options={localize(priceOptions)}
        value={filters.maxPrice ? [String(filters.maxPrice)] : []}
        onChange={([max]) => onChange({ max: max ?? null })}
      />
      <ChipGroup
        label={t("Рейтинг")}
        options={localize(ratingOptions)}
        value={filters.minRating ? [String(filters.minRating)] : []}
        onChange={([rating]) => onChange({ rating: rating ?? null })}
      />
      <ChipGroup
        label={t("Удобства")}
        options={localize(amenityOptions)}
        value={filters.amenities}
        onChange={(value) => onChange({ with: value.join(",") })}
        multiple
      />
    </div>
  );
}
