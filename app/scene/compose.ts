import type { QueryClient } from "@tanstack/react-query";
import { getSearchIndex } from "~/features/search/use-search-index";
import { localDate } from "~/features/stays/trip";
import { currencies } from "~/i18n/currencies";
import type { SearchIndex } from "~/lib/search/search";
import {
  type AgentContext,
  readUnfinished,
  type Service,
  understand,
  withoutCondition,
} from "~/lib/yuka-agent";
import { planScene, type RemovableCondition } from "~/scene/planner";
import type { Scene } from "~/scene/scene";
import { useLocale } from "~/stores/locale";

/*
 * The only way from a phrase to a screen: phrase → wish → search → plan.
 * A separate chunk: it is needed only after the first letter.
 */

function contextOf(index: SearchIndex): AgentContext {
  return {
    currency: useLocale.getState().currency,
    rates: {
      RUB: currencies.RUB.rubles,
      USD: currencies.USD.rubles,
      THB: currencies.THB.rubles,
    },
    today: localDate(new Date()),
    lookup: (word) =>
      index.verticalsOf(word).map(({ vertical, score }) => ({ service: vertical, score })),
    complete: (start) => index.verticalsStartingWith(start),
    finish: (start, service) => (service === "account" ? start : index.finish(start, service)),
  };
}

/**
 * A screen for a phrase that is still being typed. Null while the meaning can change with the
 * next letter: a wrong screen is worse than a late one.
 */
export async function glance(
  text: string,
  id: string,
  queryClient: QueryClient,
): Promise<{ scene: Scene; used: number } | null> {
  const index = await getSearchIndex(queryClient);
  const context = contextOf(index);
  const reading = readUnfinished(text, context);
  if (!reading) {
    return null;
  }
  const { intent, used, written } = reading;
  const { today } = context;
  const scene = planScene({ id, text: text.slice(0, written), intent, index, today });
  // Remarks about what is missing are for finished phrases.
  return scene.blocks.length > 0 && scene.notes.length === 0 ? { scene, used } : null;
}

/** A screen for a finished phrase; without blocks when nothing is found. Null for "хочу". */
export async function compose(
  text: string,
  id: string,
  queryClient: QueryClient,
  signal: AbortSignal,
): Promise<Scene | null> {
  const index = await getSearchIndex(queryClient);
  const context = contextOf(index);
  const answer = await understand(text, context, signal);
  signal.throwIfAborted();
  return answer && planScene({ id, text, intent: answer.intent, index, today: context.today });
}

export async function withoutWordsOf(
  text: string,
  service: Service | null,
  condition: RemovableCondition,
  queryClient: QueryClient,
): Promise<string> {
  return withoutCondition(text, service, condition, contextOf(await getSearchIndex(queryClient)));
}
