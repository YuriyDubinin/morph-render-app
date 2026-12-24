import type { QueryClient } from "@tanstack/react-query";
import { getSearchIndex } from "~/features/search/use-search-index";
import { localDate } from "~/features/stays/trip";
import { currencies } from "~/i18n/currencies";
import { type Intent, understand } from "~/lib/yuka-agent";
import { planScene } from "~/scene/planner";
import type { Scene } from "~/scene/scene";
import { useLocale } from "~/stores/locale";

/*
 * The only way from a phrase to a screen: phrase → wish → search → plan.
 * A separate chunk: it is needed only after the first phrase.
 */

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export async function composeFromText(
  text: string,
  previous: Intent | undefined,
  queryClient: QueryClient,
  signal: AbortSignal,
): Promise<Scene> {
  const index = await getSearchIndex(queryClient);
  const today = localDate(new Date());
  const { intent } = await understand(
    text,
    {
      currency: useLocale.getState().currency,
      rates: {
        RUB: currencies.RUB.rubles,
        USD: currencies.USD.rubles,
        THB: currencies.THB.rubles,
      },
      today,
      previous,
      lookup: (word) =>
        index.verticalsOf(word).map(({ vertical, score }) => ({ service: vertical, score })),
    },
    signal,
  );
  signal.throwIfAborted();
  return planScene({ id: newId(), text, intent, index, today });
}

export async function composeFromIntent(
  text: string,
  intent: Intent,
  queryClient: QueryClient,
): Promise<Scene> {
  const index = await getSearchIndex(queryClient);
  return planScene({ id: newId(), text, intent, index, today: localDate(new Date()) });
}
