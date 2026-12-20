import assert from "node:assert/strict";
import test from "node:test";
import { countText, fitsCounter, inputCostLink, textLimit } from "../lib/token-counter";
import { api } from "../lib/calculators/compute";
import { readScenario } from "../lib/calculators/share";

test("the local o200k_base counter keeps whitespace, Unicode and literal control text", async () => {
  assert.equal(await countText(""), 0);
  assert.equal(await countText("hello"), 1);
  assert.equal(await countText("hello "), 2);
  assert.equal(await countText("こんにちは世界"), 2);
  assert.equal(await countText("<|endoftext|>"), 7);
});

test("the character limit counts Unicode code points and rejects oversized input before tokenization", async () => {
  const text = "🙂".repeat(textLimit);
  assert.ok(fitsCounter(text));
  assert.ok(!fitsCounter(text + "!"));
  await assert.rejects(countText("a".repeat(textLimit + 1)), RangeError);
});

test("the link carries one call with a numeric count in the fragment, without prompt text or output fees", async () => {
  const prompt = "My private estimate";
  const count = await countText(prompt);
  const href = inputCostLink(count);
  assert.ok(href);
  const url = new URL(href, "https://xavkit.com");
  assert.equal(url.pathname, "/calculators/ai-api-cost-calculator");
  assert.equal(url.search, "");
  assert.ok(!decodeURIComponent(href).includes(prompt));
  const { draft } = readScenario(api, url.hash);
  assert.equal(draft.input, String(count));
  assert.equal(draft.calls, "1");
  assert.equal(draft.output, "0");
  for (const invalid of [0, -1, NaN, 100_001, 2.5]) assert.equal(inputCostLink(invalid), undefined);
});
