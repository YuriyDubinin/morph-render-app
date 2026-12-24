import { type ReactNode, useEffect, useState } from "react";
import { CardGrid, CardGridSkeleton } from "~/components/card-grid";
import { SearchField } from "~/components/search-field";
import { Section } from "~/components/section";
import { EmptyState } from "~/components/states";
import { Tabs } from "~/components/tabs";
import { useDishes, useProducts, useProviders, useStays, useVenues } from "~/data/queries";
import { DishCard } from "~/features/food/dish-card";
import { VenueCard } from "~/features/food/venue-card";
import { useSearchIndex } from "~/features/search/use-search-index";
import { ProviderCard } from "~/features/services/provider-card";
import { ProductCard } from "~/features/shop/product-card";
import { StayCard } from "~/features/stays/stay-card";
import { localize, t, useI18n } from "~/i18n/translate";
import type { EntityKind } from "~/lib/search/catalog";
import { useUrlState } from "~/lib/use-url-state";
import { Page } from "~/shell/page";
import { usePreferences } from "~/stores/preferences";

const POPULAR = ["Пицца", "Наушники", "Маникюр", "Рацион", "Море"];
const DEBOUNCE_MS = 300;
const TABS = ["all", "food", "shop", "services", "stays"];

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
  const products = useProducts();
  const providers = useProviders();
  const dishes = useDishes();
  const stays = useStays();
  const index = useSearchIndex();

  if (
    !(venues.data && products.data && providers.data && dishes.data && stays.data && index.data)
  ) {
    return <CardGridSkeleton />;
  }

  const hits = index.data.search({ text: query });
  /** Cards of the found things, the best match first. */
  function cardsOf<T extends { id: string }>(
    kind: EntityKind,
    list: T[],
    card: (item: T) => ReactNode,
  ): ReactNode[] {
    const items = new Map(list.map((item) => [item.id, item]));
    return hits.flatMap((hit) => {
      const item = hit.kind === kind ? items.get(hit.id) : undefined;
      return item ? [card(item)] : [];
    });
  }

  const food = [
    ...cardsOf("venue", venues.data, (item) => <VenueCard key={item.id} venue={item} />),
    ...cardsOf("dish", dishes.data, (item) => <DishCard key={item.id} item={item} />),
  ];
  const shop = cardsOf("product", products.data, (item) => (
    <ProductCard key={item.id} product={item} />
  ));
  const services = cardsOf("provider", providers.data, (item) => (
    <ProviderCard key={item.id} provider={item} />
  ));
  const hotels = cardsOf("stay", stays.data, (item) => <StayCard key={item.id} stay={item} />);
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
