import type { Span } from "~/lib/yuka-agent/conditions";
import type { Intent, IntentConditions, IntentPart, Service } from "~/lib/yuka-agent/intent";
import { askModel } from "~/lib/yuka-agent/model";
import { type AgentContext, readByRules } from "~/lib/yuka-agent/rules";

export interface Understanding {
  intent: Intent;
  source: "rules" | "model";
}

/**
 * The model chooses the section and the words. Numbers and dates always come from the rules:
 * they read them exactly, and a small model sometimes makes them up.
 */
function combine(parts: IntentPart[], rules: Intent): Intent {
  const withConditions = parts.map((part): IntentPart => {
    const same = rules.parts.find((item) => item.service === part.service);
    const {
      service: _,
      words: __,
      ...conditions
    } = same ?? rules.parts.find((item) => !item.service) ?? rules.parts[0] ?? part;
    return part.service === "taxi"
      ? { ...part, ...conditions, destination: conditions.destination ?? part.words[0], words: [] }
      : { ...conditions, ...part, destination: undefined, screen: conditions.screen };
  });
  return { parts: withConditions };
}

/**
 * Turns a phrase into a wish. The rules answer at once when they know every word;
 * otherwise the model has a chance to understand more.
 * Null means that the phrase says nothing yet: "хочу".
 */
export async function understand(
  text: string,
  context: AgentContext,
  signal: AbortSignal,
): Promise<Understanding | null> {
  const { intent, isCertain, hasSubject } = readByRules(text, context);
  if (!hasSubject) {
    return null;
  }
  const answer = isCertain ? null : await askModel(text, signal);
  return answer
    ? { intent: combine(answer, intent), source: "model" }
    : { intent, source: "rules" };
}

/** Prepositions left without their number: "бургер с [рейтингом от 4,5]". */
const HANGING = /(?<!\p{L})(?:с|со|в|во|на|до|за|от|для|и|with|for|in|at|on|under|and)\s*$/iu;

/** The phrase without the words that set the condition. */
export function withoutCondition(
  text: string,
  service: Service | null,
  condition: keyof IntentConditions,
  context: AgentContext,
): string {
  const { intent, spans } = readByRules(text, context);
  const places = spans.flatMap((all, position) =>
    all[condition] ? [{ service: intent.parts[position]?.service, pieces: all[condition] }] : [],
  );
  // The model can name another section than the rules do.
  const { pieces } = places.find((place) => place.service === service) ?? places[0] ?? {};
  const fromEnd = [...(pieces ?? [])].sort(([a]: Span, [b]: Span) => b - a);

  return fromEnd
    .reduce(
      (rest, [start, end]) => `${rest.slice(0, start).replace(HANGING, "")} ${rest.slice(end)}`,
      text.normalize("NFC"),
    )
    .replace(/\s+/g, " ")
    .replace(/ (?=[.,;!?])/g, "")
    .replace(/^[\s,;]+|[\s,;]+$/g, "");
}
