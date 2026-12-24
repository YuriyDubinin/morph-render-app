import { type ReactNode, useEffect, useState } from "react";

import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { SearchField } from "~/components/search-field";
import { Section } from "~/components/section";
import { EmptyState } from "~/components/states";
import { Tabs } from "~/components/tabs";
import { useCuisines, useProducts, useProviders, useVenues } from "~/data/queries";
import { VenueCard } from "~/features/food/venue-card";
import { ProviderCard } from "~/features/services/provider-card";
import { ProductCard } from "~/features/shop/product-card";
import { useUrlState } from "~/lib/use-url-state";
import { Page } from "~/shell/page";
import { usePreferences } from "~/stores/preferences";

const POPULAR = ["Пицца", "Наушники", "Уборка", "Бургеры", "Плед"];
const DEBOUNCE_MS = 300;
const TABS = ["all", "food", "shop", "services"];

function matches(query: string, ...fields: (string | undefined)[]): boolean {
  return fields.some((field) => field?.toLocaleLowerCase("ru").includes(query));
}

export default function Search() {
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
    <Page title="Поиск" backTo="/">
      <search>
        <SearchField
          label="Поиск по всем сервисам"
          placeholder="Еда, товары, услуги"
          value={text}
          onChange={setText}
        />
      </search>
      {query ? (
        <Results query={query} onSuggest={setText} />
      ) : (
        <>
          {recent.length > 0 ? (
            <Suggestions title="Недавние запросы" items={recent} onSelect={setText} />
          ) : null}
          <Suggestions title="Популярные запросы" items={POPULAR} onSelect={setText} />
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
  const { params, set } = useUrlState();
  const venues = useVenues();
  const cuisines = useCuisines();
  const products = useProducts();
  const providers = useProviders();

  if (!(venues.data && cuisines.data && products.data && providers.data)) {
    return <CardGridSkeleton />;
  }

  const text = query.toLocaleLowerCase("ru");
  const cuisineNames = new Map(cuisines.data.map((item) => [item.id, item.name]));
  const food = venues.data
    // Cuisine names stand in for dish search until the backend can do it.
    .filter((item) => matches(text, item.name, cuisineNames.get(item.cuisineId)))
    .map((item) => <VenueCard key={item.id} venue={item} />);
  const shop = products.data
    .filter((item) => matches(text, item.name))
    .map((item) => <ProductCard key={item.id} product={item} />);
  const services = providers.data
    .filter((item) =>
      matches(text, item.name, item.profession, ...item.services.map((service) => service.name)),
    )
    .map((item) => <ProviderCard key={item.id} provider={item} />);
  const all = [...food, ...shop, ...services];

  if (all.length === 0) {
    return (
      <>
        <EmptyState
          title={`По запросу «${query}» ничего не нашлось`}
          text="Проверьте написание или попробуйте один из популярных запросов."
        />
        <Suggestions title="Популярные запросы" items={POPULAR} onSelect={onSuggest} />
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
          <EmptyState title="В этом разделе ничего не нашлось" />
        ),
    };
  }

  return (
    <Tabs
      label="Результаты поиска"
      value={TABS.includes(tab) ? tab : "all"}
      onChange={(value) => set({ tab: value === "all" ? null : value })}
      items={[
        resultTab("all", "Всё", all),
        resultTab("food", "Еда", food),
        resultTab("shop", "Товары", shop),
        resultTab("services", "Услуги", services),
      ]}
    />
  );
}
