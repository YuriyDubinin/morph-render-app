import { splitWords } from "~/lib/search/words";
import { type Intent, type IntentPart, refineIntent } from "~/lib/yuka-agent/intent";
import { askModel } from "~/lib/yuka-agent/model";
import { type AgentContext, readByRules } from "~/lib/yuka-agent/rules";

export interface Understanding {
  /** The complete wish: a refinement is already added to the previous one. */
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
  return { type: "new", parts: withConditions };
}

/**
 * Turns a phrase into a wish. The rules answer at once when they know every word;
 * otherwise the model has a chance to understand more.
 */
export async function understand(
  text: string,
  context: AgentContext,
  signal: AbortSignal,
): Promise<Understanding> {
  const rules = readByRules(text, context);
  const byRules: Understanding = {
    intent:
      rules.intent.type === "refine" && context.previous
        ? refineIntent(context.previous, rules.intent)
        : rules.intent,
    source: "rules",
  };

  if (rules.isCertain || splitWords(text).length === 0) {
    return byRules;
  }

  const answer = await askModel(text, context.previous, signal);
  return answer ? { intent: combine(answer, rules.intent), source: "model" } : byRules;
}
