import { api } from "./calculators/compute";
import { calculatorPath } from "./calculators/links";
import { scenarioHash } from "./calculators/share";
import { defaults } from "./calculators/types";

// Even at four bytes per code point, one count fits the API lab's 100k input cap.
export const textLimit = 20_000;
export function fitsCounter(text: string) {
  return text.length <= textLimit * 2 && Array.from(text).length <= textLimit;
}

export async function countText(text: string) {
  if (!fitsCounter(text)) throw new RangeError("Text is too long for this counter.");
  if (!text) return 0;
  const { countTokens, clearMergeCache } = await import("gpt-tokenizer/encoding/o200k_base");
  try {
    // Treat pasted control markers as plain text, just like the rest of the prompt.
    return countTokens(text, { disallowedSpecial: new Set<string>() });
  } finally {
    clearMergeCache();
  }
}

export function inputCostLink(count: number) {
  const max = api.fields.find(field => field.key === "input")?.max;
  if (!Number.isSafeInteger(count) || count <= 0 || (max && count > max)) return undefined;
  const scenario = { ...defaults(api), calls: 1, input: count, output: 0 };
  return calculatorPath(api.slug) + scenarioHash(api, scenario);
}
