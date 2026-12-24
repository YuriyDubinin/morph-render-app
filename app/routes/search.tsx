import { type ReactNode, useEffect, useState } from "react";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { SearchField } from "~/components/search-field";
import { Section } from "~/components/section";
import { EmptyState } from "~/components/states";
import { Tabs } from "~/components/tabs";
import {
  useCuisines,
  useDishes,
  usePlaces,
  useProducts,
  useProviders,
  useStays,
  useVenues,
} from "~/data/queries";
import { DishCard } from "~/features/food/dish-card";
import { VenueCard } from "~/features/food/venue-card";
import { ProviderCard } from "~/features/services/provider-card";
import { ProductCard } from "~/features/shop/product-card";
import { StayCard } from "~/features/stays/stay-card";
import { localize, t, useI18n } from "~/i18n/translate";
import { useUrlState } from "~/lib/use-url-state";
import { Page } from "~/shell/page";
import { usePreferences } from "~/stores/preferences";

const POPULAR = ["Пицца", "Наушники", "Маникюр", "Рацион", "Море"];
const DEBOUNCE_MS = 300;
const TABS = ["all", "food", "shop", "services", "stays"];

function matches(query: string, ...fields: (string | undefined)[]): boolean {
  return fields.some((field) => field?.toLocaleLowerCase("ru").includes(query));
}

export default function Search() {
  useI18n();
  const { params, set } = useUrlState();
  const query = params.get("q") ?? "";
  // The field reacts at once; the URL and the results follow after a pause.
  const [text, setText] = useState(query);
  const [lastQuery, setLastQuery] = useState(query);
  const rememberSearch = usePreferences((state) => state.rememberSearch);
  const recent = usePreferences((state) => state.recentSearches);

  // The query was changed from outside, for example with the back button.
  if (query !== lastQuery) {
    setLastQuery(query);
    if (query !== text.trim()) {
      setText(query);
    }
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: only typing restarts the delay
  useEffect(() => {
    const next = text.trim();
    if (next === query) {
      return;
    }

    const timer = setTimeout(() => {
      set({ q: next });
      if (next.length > 2) {
        rememberSearch(next);
      }
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <Page title={t("Поиск")} backTo="/">
      <search>
        <SearchField
          label={t("Поиск по всем сервисам")}
          placeholder={t("Еда, товары, услуги, отели")}
          value={text}
          onChange={setText}
        />
      </search>
      {query ? (
        <Results query={query} onSuggest={setText} />
      ) : (
        <>
          {recent.length > 0 ? (
            <Suggestions title={t("Недавние запросы")} items={recent} onSelect={setText} />
          ) : null}
          <Suggestions
            title={t("Популярные запросы")}
            items={localize(POPULAR)}
            onSelect={setText}
          />
        </>
      )}
    </Page>
  );
}

interface SuggestionsProps {
  title: string;
  items: string[];
  onSelect: (item: string) => void;
}

function Suggestions({ title, items, onSelect }: SuggestionsProps) {
  return (
    <Section title={title}>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item}>
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="min-h-11 rounded-full border border-border bg-surface px-4 text-sm font-medium"
            >
              {item}
            </button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Results({ query, onSuggest }: { query: string; onSuggest: (text: string) => void }) {
  useI18n();
  const { params, set } = useUrlState();
  const venues = useVenues();
  const cuisines = useCuisines();
  const products = useProducts();
  const providers = useProviders();
  const dishes = useDishes();
  const stays = useStays();
  const places = usePlaces();

  if (
    !(
      venues.data &&
      cuisines.data &&
      products.data &&
      providers.data &&
      dishes.data &&
      stays.data &&
      places.data
    )
  ) {
    return <CardGridSkeleton />;
  }

  const text = query.toLocaleLowerCase("ru");
  const cuisineNames = new Map(cuisines.data.map((item) => [item.id, item.name]));
  const food = [
    ...venues.data
      .filter((item) => matches(text, item.name, cuisineNames.get(item.cuisineId)))
      .map((item) => <VenueCard key={item.id} venue={item} />),
    ...dishes.data
      .filter(({ dish }) => matches(text, dish.name, dish.description, dish.section))
      .map((item) => <DishCard key={item.id} item={item} />),
  ];
  const shop = products.data
    .filter((item) => matches(text, item.name))
    .map((item) => <ProductCard key={item.id} product={item} />);
  const services = providers.data
    .filter((item) =>
      matches(text, item.name, item.profession, ...item.services.map((service) => service.name)),
    )
    .map((item) => <ProviderCard key={item.id} provider={item} />);
  const placeNames = new Map(places.data.map((place) => [place.id, place.name]));
  const hotels = stays.data
    .filter((item) =>
      matches(text, item.name, placeNames.get(item.placeId), item.location, item.about),
    )
    .map((item) => <StayCard key={item.id} stay={item} />);
  const all = [...food, ...shop, ...services, ...hotels];

  if (all.length === 0) {
    return (
      <>
        <EmptyState
          title={t("По запросу «{0}» ничего не нашлось", query)}
          text={t("Проверьте написание или попробуйте один из популярных запросов.")}
        />
        <Suggestions
          title={t("Популярные запросы")}
          items={localize(POPULAR)}
          onSelect={onSuggest}
        />
      </>
    );
  }

  const tab = params.get("tab") ?? "all";

  function resultTab(value: string, label: string, cards: ReactNode[]) {
    return {
      value,
      label: `${label} (${cards.length})`,
      content:
        cards.length > 0 ? (
          <CardGrid>{cards}</CardGrid>
        ) : (
          <EmptyState title={t("В этом разделе ничего не нашлось")} />
        ),
    };
  }

  return (
    <Tabs
      label={t("Результаты поиска")}
      value={TABS.includes(tab) ? tab : "all"}
      onChange={(value) => set({ tab: value === "all" ? null : value })}
      items={[
        resultTab("all", t("Всё"), all),
        resultTab("food", t("Еда"), food),
        resultTab("shop", t("Товары"), shop),
        resultTab("services", t("Услуги"), services),
        resultTab("stays", t("Отели"), hotels),
      ]}
    />
  );
}
