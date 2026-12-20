import { defaults, type Calculator, type Values } from "./types";

export type Draft = Record<string, string>;
export function asDraft(v: Values): Draft {
  return Object.fromEntries(Object.entries(v).map(([key, value]) => [key, String(value)]));
}

export function update(calc: Calculator, current: Draft, key: string, raw: string): Draft {
  const field = calc.fields.find(f => f.key === key);
  const option = field?.options?.find(o => o.value === Number(raw));
  return { ...current, [key]: raw, ...asDraft(option?.set ?? {}) };
}

// Disallow blanks and malformed numbers. Never silently charge for zero
// requests just because someone is still typing.
export function evaluate(calc: Calculator, draft: Draft) {
  const values = defaults(calc);
  for (const f of calc.fields) values[f.key] = Number(draft[f.key]);
  const fields = calc.fields.filter(f => !f.visible || f.visible(values));
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const value = values[f.key];
    const low = f.min ?? 0;
    const high = f.max ?? 1_000_000;
    if (!draft[f.key]?.trim() || !Number.isFinite(value))
      errors[f.key] = "Enter a number.";
    else if (f.options) {
      if (!f.options.some(o => o.value === value)) errors[f.key] = "Choose an option.";
    } else if (value < low || value > high)
      errors[f.key] = "Enter a value from " + low.toLocaleString("en-US", {maximumFractionDigits:12}) + " to " + high.toLocaleString("en-US") + ".";
    else if (f.integer && !Number.isSafeInteger(value))
      errors[f.key] = "Enter a whole number.";
  }
  const error = Object.keys(errors).length ? "Check the highlighted inputs." : calc.validate?.(values);
  return { values, fields, error, errors, result: error ? null : calc.calculate(values) };
}
