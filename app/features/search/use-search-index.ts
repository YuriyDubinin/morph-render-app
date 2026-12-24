import type { QueryClient } from "@tanstack/react-query";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { loadCatalog } from "~/data/queries";
import { localize, useI18n } from "~/i18n/translate";
import { SearchIndex } from "~/lib/search/search";
import { useLocale } from "~/stores/locale";

const FRESH_MS = 60_000;

/** The index is built once per language, on the first search. */
function indexQuery(queryClient: QueryClient, language: string) {
  return {
    queryKey: ["search-index", language],
    queryFn: async () => {
      const catalog = await loadCatalog(queryClient);
      return new SearchIndex(language === "ru" ? [catalog] : [catalog, localize(catalog)]);
    },
    staleTime: FRESH_MS,
    // The index is a class instance, comparing it field by field makes no sense.
    structuralSharing: false,
  };
}

export function getSearchIndex(queryClient: QueryClient): Promise<SearchIndex> {
  return queryClient.fetchQuery(indexQuery(queryClient, useLocale.getState().language));
}

export function useSearchIndex() {
  useI18n();
  const language = useLocale((state) => state.language);
  return useQuery(indexQuery(useQueryClient(), language));
}
