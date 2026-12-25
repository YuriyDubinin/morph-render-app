import type { Block } from "~/blocks/types";
import { Button } from "~/components/button";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { Section } from "~/components/section";
import { ShowMore } from "~/components/show-more";
import { SortSelect } from "~/components/sort-select";
import { EmptyState, QueryView } from "~/components/states";
import { useStays } from "~/data/queries";
import { StayCard } from "~/features/stays/stay-card";
import { StayFilterPanel } from "~/features/stays/stay-filters";
import { filterStays, parseStayFilters, sortStays, staySorts } from "~/features/stays/trip";
import { TripForm } from "~/features/stays/trip-form";
import { useTrip } from "~/features/stays/use-trip";
import { t, useI18n } from "~/i18n/translate";
import { useUrlState } from "~/lib/use-url-state";

export function TripFormBlock({ block }: { block: Block<"trip-form"> }) {
  return (
    <section aria-label={block.props.title} className="rounded-2xl bg-tone-stays p-4 lg:max-w-2xl">
      <TripForm />
    </section>
  );
}

export function FilteredStaysBlock({ block }: { block: Block<"stay-list"> }) {
  useI18n();
  const stays = useStays();
  const { params, set } = useUrlState();
  const { trip } = useTrip();
  const filters = parseStayFilters(params);
  const sort = params.get("sort") ?? "popular";

  return (
    <Section title={block.props.title}>
      <StayFilterPanel
        filters={filters}
        isUseful={(changes) =>
          !stays.data || filterStays(stays.data, { ...filters, ...changes }, trip).length > 0
        }
        onChange={set}
      />
      <div className="mb-6 flex lg:justify-end">
        <SortSelect options={staySorts} value={sort} onChange={(value) => set({ sort: value })} />
      </div>
      <QueryView query={stays} skeleton={<CardGridSkeleton />}>
        {(list) => {
          const filtered = filterStays(list, filters, trip);
          return filtered.length > 0 ? (
            <ShowMore list={sortStays(filtered, sort, trip)}>
              {(visible) => (
                <CardGrid>
                  {visible.map((stay) => (
                    <StayCard key={stay.id} stay={stay} trip={trip} />
                  ))}
                </CardGrid>
              )}
            </ShowMore>
          ) : (
            <EmptyState
              title={t("Ничего не подошло")}
              text={t("Уберите часть фильтров или уменьшите число гостей.")}
              action={
                <Button
                  variant="secondary"
                  onClick={() => set({ place: null, max: null, rating: null, with: null })}
                >
                  {t("Сбросить фильтры")}
                </Button>
              }
            />
          );
        }}
      </QueryView>
    </Section>
  );
}
