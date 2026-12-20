import assert from "node:assert/strict";
import test from "node:test";
import { subscriptions } from "../lib/calculators/subscriptions";
import { defaults } from "../lib/calculators/types";

const monthly = defaults(subscriptions);
const claudeOnly = { ...monthly, chatgpt: 0, google: 0, perplexity: 0 };

test("the annual comparison uses invoice amounts and retains monthly-only ChatGPT", () => {
  const all = subscriptions.calculate(monthly);
  assert.equal(all.value, "$959.88");
  assert.match(all.note, /\$79.99 due at signup/);
  assert.match(all.note, /saves \$119.89/);
  const mixed = subscriptions.calculate({ ...monthly, claude: 2, google: 2, perplexity: 2 });
  assert.equal(mixed.value, "$839.99");
  assert.match(mixed.note, /\$619.99 due at signup/);
  assert.doesNotMatch(mixed.note, /saves/);
  assert.equal(mixed.rows.at(-1)?.value, "$70.00");
  assert.ok(!subscriptions.fields.find(f => f.key === "chatgpt")?.options?.some(o => o.value === 2));
  assert.deepEqual(mixed.rows.filter(r => r.url).map(r => r.url), subscriptions.sources.map(s => s.url));
});

test("prepaid plans incur their whole charge even for a short project", () => {
  const short = subscriptions.calculate({ ...claudeOnly, months: 9, claude: 2 });
  assert.equal(short.value, "$200.00");
  assert.equal(short.rows.at(-1)?.value, "$22.22");
  assert.match(short.note, /saves \$20.00/);
  assert.equal(short.action?.url, "https://claude.com/pricing");
  const tie = subscriptions.calculate({ ...claudeOnly, months: 10 });
  assert.equal(tie.value, "$200.00");
  assert.match(tie.rows[0].detail ?? "", /cost the same/);
  assert.doesNotMatch(tie.note, /saves/);
  assert.match(subscriptions.calculate({ ...claudeOnly, months: 11 }).note, /saves \$20.00/);
});

test("edited prices can favor opposite billing schedules across providers", () => {
  const result = subscriptions.calculate({
    ...claudeOnly, months: 4, claude: 2, claude_monthly: 10, claude_annual: 60,
    google: 1, google_monthly: 12.01, google_annual: 44.03,
  });
  assert.equal(result.value, "$108.04");
  assert.match(result.note, /\$72.01 due at signup/);
  assert.match(result.note, /saves \$24.01/);
  assert.match(result.rows[0].detail ?? "", /Monthly billing saves \$20.00/);
  assert.match(result.rows[1].detail ?? "", /Annual billing saves \$4.01/);
});

test("excluded plans do not count or block results, including the empty selection", () => {
  const none = { ...claudeOnly, claude: 0, claude_monthly: 10.123 };
  assert.equal(subscriptions.validate?.(none), undefined);
  assert.ok(subscriptions.validate?.({ ...none, claude: 1 }));
  assert.equal(subscriptions.validate?.(monthly), undefined);
  const empty = subscriptions.calculate(none);
  assert.equal(empty.value, "$0.00");
  assert.equal(empty.action, undefined);
  assert.equal(empty.rows.length, 0);
  const one = subscriptions.calculate({ ...none, google: 1, months: 1 });
  assert.equal(one.rows.length, 1);
  assert.equal(one.value, "$19.99");
});
