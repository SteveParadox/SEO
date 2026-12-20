import test from "node:test";
import assert from "node:assert/strict";
import { calculators, findCalculator } from "../lib/calculators";
import { calculatorLinks } from "../lib/calculators/links";
import { api, gpu } from "../lib/calculators/compute";
import { kling } from "../lib/calculators/video";
import { defaults } from "../lib/calculators/types";
import { evaluate, asDraft, update } from "../lib/calculators/inputs";
import { readScenario, scenarioHash } from "../lib/calculators/share";
import { commercialLink } from "../lib/commerce";

test("all calculators have discoverable, unique pages with reproducible examples", () => {
  assert.equal(new Set(calculatorLinks.map(c => c.slug)).size, 7);
  assert.equal(calculators.length, calculatorLinks.length);
  assert.equal(findCalculator("unknown"), undefined);
  for (const {slug} of calculatorLinks) {
    const calc = findCalculator(slug)!;
    assert.ok(calc);
    assert.ok(calc.sources.length > 0 && calc.sources.every(s=>new URL(s.url).protocol === "https:"));
    assert.ok(calc.sections.length >= 2);
    assert.equal(new Set(calc.fields.map(f=>f.key)).size, calc.fields.length);
    const initial = defaults(calc);
    const { result, error } = evaluate(calc, asDraft(initial));
    assert.equal(error, undefined);
    assert.ok(result);
    assert.doesNotMatch(JSON.stringify(result), /NaN|Infinity|undefined/);
    const shared = readScenario(calc, scenarioHash(calc, initial));
    assert.deepEqual(evaluate(calc, shared.draft).result, result);
    assert.ok(!JSON.stringify(shared).includes("NaN"));
  }
});

test("a preset updates dependent rates and the link retains later manual edits", () => {
  for (const calc of [api, gpu]) {
    const selector = calc.fields.find(f=>f.options?.[1]?.set)!;
    const chosen = selector.options![1];
    const inputs = update(calc, asDraft(defaults(calc)), selector.key, String(chosen.value));
    for (const [id, rate] of Object.entries(chosen.set!)) assert.equal(inputs[id], String(rate));
    const customized = update(calc, inputs, Object.keys(chosen.set!)[0], "1.08");
    const {values, result} = evaluate(calc, customized);
    assert.ok(result);
    const {draft} = readScenario(calc, scenarioHash(calc, values));
    assert.deepEqual(evaluate(calc, draft).result, result);
  }
});

test("empty, negative, fractional count and out of range inputs cannot produce an estimate", () => {
  for (const invalid of ["", " ", "-1", "NaN", "3.25", "Infinity", "1e200", "34"]) {
    const { result, errors } = evaluate(gpu,{...asDraft(defaults(gpu)), days:invalid});
    assert.equal(result, null);
    assert.ok(errors.days);
  }
  assert.ok(!evaluate(gpu,{...asDraft(defaults(gpu)), card:"25"}).result);
  assert.ok(!evaluate(api,{...asDraft(defaults(api)), input:"0",output:"0"}).result);
  assert.ok(evaluate(kling,{...asDraft(defaults(kling)), quote:""}).result);
});

test("incomplete and out-of-date links restore defaults with a notice", () => {
  for (const hash of ["#rates=2000-12-01&calls=1",scenarioHash(api,defaults(api)).replace("calls=10000","calls=bogus"),scenarioHash(api,defaults(api)).replace("&input=2000","")]) {
    const {draft,notice} = readScenario(api, hash);
    assert.ok(notice);
    assert.deepEqual(draft, asDraft(defaults(api)));
  }
});

test("a referral uses the provider's own destination, falls back to official links and can be disabled", () => {
  const url = "https://www.example.com/pricing?language=en";
  assert.deepEqual(commercialLink(url, undefined, '{"example.com":"ref=company"}'),{href:url+"&ref=company",sponsored:true});
  for (const input of ['{"example.com":"url=example.org"}','{"example.com":"ref=me&ref=other"}','{}','invalid']) {
    assert.deepEqual(commercialLink(url, "https://elsewhere.example", input),{href:url,sponsored:false});
  }
  assert.equal(commercialLink(url, url+"&via=test", '{}').sponsored, true);
  assert.equal(commercialLink(url, url+"&via=test", '{"example.com":false}').sponsored, false);
});

test("Higgsfield accepts an exact issued homepage link only and retains independent pricing", async () => {
  const { higgsfieldHomepage } = await import("../lib/commerce");
  const home = "https://higgsfield.ai/?ref=sample";
  assert.equal(higgsfieldHomepage(home), home);
  for (const unsafe of ["", home.replace("/?", "/pricing?"), home.replace(".ai", ".ai.invalid"), home + "&other=1", "https://higgsfield.ai/?url=example.org"]) {
    assert.equal(higgsfieldHomepage(unsafe), undefined);
  }
  const href = "https://higgsfield.ai/pricing";
  assert.deepEqual(commercialLink(href, undefined, '{"higgsfield.ai":"ref=sample"}'), { href, sponsored: false });
  assert.equal(commercialLink("https://elevenlabs.io", undefined, '{"elevenlabs.io":"ref=sample"}').sponsored, false);
});
