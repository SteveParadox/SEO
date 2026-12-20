import assert from "node:assert/strict";
import test from "node:test";
import { film } from "../lib/calculators/film";
import { asDraft, evaluate } from "../lib/calculators/inputs";
import { readScenario, scenarioHash } from "../lib/calculators/share";
import { defaults, type Values } from "../lib/calculators/types";

function run(values: Values) {
  return evaluate(film, asDraft({ ...defaults(film), ...values }));
}

function budget(values: Values = {}) {
  const { result, error } = run(values);
  assert.ok(result, error);
  const row = (label: string) => result.rows.find(r => r.label === label);
  return { ...result, row };
}

test("10-minute movie example counts paid takes, trimming and editing separately", () => {
  const base = budget();
  assert.equal(base.value, "$96.00");
  assert.match(base.note, /10 min finished. 20 min generated across 240 paid takes/);
  assert.equal(base.row("Shots to generate")?.value, "120");
  assert.match(base.row("Video generation")?.detail ?? "", /7,200 credits/);
  assert.equal(base.row("Cost per finished minute")?.value, "$9.60");
  assert.ok(base.warning);
  assert.equal(budget({ hours: 4, hourly: 25 }).value, "$196.00");
  const shorter = budget({ trim: 1 });
  assert.equal(shorter.value, "$120.00");
  assert.equal(shorter.row("Shots to generate")?.value, "150");
});

test("Higgsfield uses its own rate, charges a full final shot and counts a single extra take once", () => {
  const result = budget({ generator: 2, minutes: 0, seconds: 31, covered: 5, takes: 1, extras: 1 });
  assert.equal(result.row("Shots to generate")?.value, "6");
  assert.match(result.note, /35 sec generated across 7 paid takes/);
  assert.match(result.row("Video generation")?.detail ?? "", /280 credits/);
  assert.equal(result.value, "$13.77");
  assert.equal(result.warning, undefined);
  assert.equal(result.action?.url, "https://higgsfield.ai/pricing");
});

test("decimal trimming rounds only a partial shot and preserves the custom estimate in share links", () => {
  const settings = { generator: 0, price: 0.125, minutes: 0, seconds: 14, clip: 2, trim: 0.6,
    takes: 2, hours: 1.5, hourly: 10.5, other: 5.75 };
  const result = budget(settings);
  assert.equal(result.row("Shots to generate")?.value, "10");
  assert.equal(result.row("Video generation")?.value, "$2.50");
  assert.equal(result.value, "$24.00");
  assert.equal(result.action, undefined);
  assert.equal(budget({ ...settings, seconds: 15 }).row("Shots to generate")?.value, "11");
  const { values, result: original } = run(settings);
  const restored = readScenario(film, scenarioHash(film, values));
  assert.deepEqual(evaluate(film, restored.draft).result, original);
});

test("the budget requires usable time, valid pricing precision and supported preset durations", () => {
  const invalid: Values[] = [
    { minutes: 0 }, { seconds: 60 }, { trim: 5 }, { trim: 0.01 }, { covered: 600 },
    { generator: 1, clip: 16 }, { generator: 2, clip: 3 }, { generator: 0, price: 1.23456 },
    { takes: 1.5 }, { extras: -1 }, { other: 1.234 }, { hourly: 7.213 },
  ];
  for (const values of invalid) assert.equal(run(values).result, null, JSON.stringify(values));
  assert.equal(budget({ minutes: 0, seconds: 1, takes: 1 }).value, "$0.40");
  assert.equal(budget({ generator: 0, clip: 60, price: 0 }).value, "$0.00");
});
