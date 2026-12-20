import { asDraft, evaluate, type Draft } from "./inputs";
import { defaults, type Calculator, type Values } from "./types";
import { pricingReviewDate } from "./links";

// Only explicit numeric inputs go into a fragment. URL query parameters
// would be sent to web servers and could create crawlable duplicate pages.
export function scenarioHash(calc: Calculator, values: Values) {
  const qs = new URLSearchParams({ rates: pricingReviewDate });
  for (const field of calc.fields) {
    if (field.visible && !field.visible(values)) continue;
    qs.set(field.key, String(values[field.key]));
  }
  return "#" + qs.toString();
}

export function readScenario(calc: Calculator, hash: string): { draft: Draft; notice?: string } {
  const initial = asDraft(defaults(calc));
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (!params.has("rates")) return { draft: initial };
  if (params.get("rates") !== pricingReviewDate)
    return { draft: initial, notice: "The rates have changed since this link was created. Showing current defaults." };
  const next = { ...initial };
  for (const field of calc.fields) {
    const raw = params.get(field.key);
    if (raw !== null) next[field.key] = raw;
  }
  const { error, fields } = evaluate(calc, next);
  if (error || fields.some(f => !params.has(f.key) || !/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(next[f.key])))
    return { draft: initial, notice: "This estimate link is incomplete. Showing default inputs." };
  return { draft: next, notice: "Shared estimate loaded. Check the inputs, including any custom rates." };
}
