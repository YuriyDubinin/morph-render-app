import { ChipGroup } from "~/components/chip-group";
import { SortSelect } from "~/components/sort-select";
import { t, useI18n } from "~/i18n/translate";

type Choice = readonly { value: string; label: string }[];

interface ListControlsProps {
  label: string;
  filters: Choice;
  value: string[];
  onFilter: (value: string[]) => void;
  /** With this filter added nothing would be left, so it cannot be pressed. */
  isEmpty: (filter: string) => boolean;
  sorts: Choice;
  sort: string;
  onSort: (value: string) => void;
}

/** Filters and the order above a long list. */
export function ListControls({
  label,
  filters,
  value,
  onFilter,
  isEmpty,
  sorts,
  sort,
  onSort,
}: ListControlsProps) {
  useI18n();
  return (
    <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
      <ChipGroup
        label={label}
        options={filters.map((filter) => ({
          value: filter.value,
          label: t(filter.label),
          disabled: isEmpty(filter.value),
        }))}
        value={value}
        onChange={onFilter}
        multiple
      />
      <SortSelect options={sorts} value={sort} onChange={onSort} />
    </div>
  );
}
