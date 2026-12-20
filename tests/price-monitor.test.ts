import test from "node:test";
import assert from "node:assert/strict";
import { inspectRates, pricingAge, pricingSources } from "../lib/price-monitor";

function rates(source: string, content: string) {
  const page = pricingSources.find(s => s.url.includes(source));
  assert.ok(page);
  return inspectRates(page.url, content);
}

test("every source either supplies evidence or requires review", () => {
  assert.equal(pricingSources.length, 16);
  for (const { url } of pricingSources) {
    const checks = inspectRates(url, "<html>Please sign in</html>");
    assert.ok(checks.length > 0, url);
    assert.ok(checks.every(c => c.status === "unverified" && c.observed === null && c.expected > 0), url);
  }
});

test("the review window uses UTC dates and flags invalid or future reviews", () => {
  const day = new Date("2027-01-18T23:59:59Z");
  assert.equal(pricingAge(day, "2026-12-20").reviewDue, false);
  assert.equal(pricingAge(day, "2026-12-19").reviewDue, true);
  assert.equal(pricingAge(day, "2027-01-19").reviewDue, true);
  assert.equal(pricingAge(day, "invalid").reviewDue, true);
});

test("OpenAI uses Standard short input and output, excluding cache, long and batch", () => {
  const row = "gpt-6.1-terra | Short $1.00 Long $2.00 | Short $6.00 Long $7.50 | Short $0.05 Long $0.10 |";
  const body = "Prices per 1M tokens. Tabs Standard | Prompt caching | Model | Input | Output | Cached input | " +
    row + " All models Batch " + row.replace("$6.00", "$5.00");
  const result = rates("developers.openai", body);
  assert.equal(result[0].status, "matched");
  assert.equal(result[1].status, "changed");
  assert.equal(result[1].observed, 6);
  assert.ok(result.slice(2).every(r => r.status === "unverified"));
  assert.equal(rates("developers.openai", body.replace("1M", "1K"))[0].status, "unverified");
});

test("Google's free tier and Anthropic's batch rates cannot supply missing standard token prices", () => {
  const google = "## Gemini Hydrogen {#hydrogen} Standard Feature | Free Tier | Paid Tier, per 1M tokens in USD | " +
    "Input price | $0 | $1.50 | Output price (including thinking tokens) | $0 | $7.50 |";
  const claude = "Model | Base tokens | Prompt caching | Name | Input | Output | " +
    "Claude Sonnet 5.5 | $2 / MTok | $10 / MTok | Additional models Claude Sonnet 5.5 | $1 / MTok | $5 / MTok |";
  assert.deepEqual(rates("aistudio", google).slice(0, 2).map(r => r.observed), [1.5, 7.5]);
  assert.deepEqual(rates("platform.claude", claude).slice(0, 2).map(r => r.observed), [2, 10]);
  assert.equal(rates("platform.claude", claude.replace("Base", "Batch"))[0].status, "unverified");
});

test("Kling adds voice control only to native audio and keeps resolutions separate", () => {
  const result = rates("kling.ai/quickstart", "| 1080p | 720p | 3.0 Video-Native Audio | 12 Credits/s | 9 Credits/s | " +
    "3.0 Video-No Native Audio | 8 Credits/s | 6 Credits/s | 3.0 Video-Voice Control | 3 Credits/s | 2 Credits/s |");
  assert.deepEqual(result.filter(r => r.status !== "matched").map(r => r.observed), [15]);
  assert.match(result.find(r => r.status === "changed")!.label, /1080p, audio \+ voice control/);
});

test("Higgsfield matches the credit tier at renewal and keeps Kling and Seedance presets distinct", () => {
  const plans = "| Ultra | 3,000 | $79 first month, then $129/mo | $45/mo, billed annually |";
  const rate = (table: string) => rates("pricing.md", table).find(r => r.label.startsWith("Ultra 3000"))!;
  assert.equal(rate(plans).observed, 129);
  assert.equal(rate(plans.replace("$129", "$119")).status, "changed");
  assert.equal(rate(plans + plans.replace("$129", "$119")).status, "unverified");
  const modes = rates("kling-4-5", "2.5 credits per second at 1080p and 1 credit per second at 480p.");
  assert.ok(modes.every(m => m.label.includes("Kling 4.5") && m.status === "matched"));
});

test("GPU checks ignore spot, multi-GPU and PCIe rates", () => {
  const data = "Preemptible, GPU-hour * On-demand, GPU-hour NVIDIA HGX H100 16 200 from $0.79 $4.50";
  assert.equal(rates("nebius.com", data)[0].observed, 4.5);
  const row = "PRICE/GPU/HR* | NVIDIA H100 SXM | 80 GB | 26 | 225 GiB | 2.75 TiB SSD | $4.89 |";
  assert.equal(rates("lambda.com", row)[0].observed, 4.89);
  assert.equal(rates("lambda.com", row.replace("26", "208"))[0].status, "unverified");
  assert.equal(rates("runpod.io", "H100 PCIe 80 GB VRAM 125 GB RAM 20 vCPUs $ 4.39 /hr")[0].status, "unverified");
});

test("subscription checks distinguish annual upfront amounts and exclude script contents", () => {
  const body = "Pro For everyday work $17 Per month with annual subscription discount ( $200 billed up front). $20 if billed monthly.";
  assert.deepEqual(rates("//claude.com", body).map(r => r.observed), [20, 200]);
  const hidden = "<script>ChatGPT Plus Price: $20/month (billed monthly)</script>";
  assert.equal(rates("help.openai", hidden)[0].status, "unverified");
  assert.equal(rates("one.google", "Google AI Pro $19.99")[0].status, "unverified");
});

test("check both US Google AI Pro invoices and flag other regions and conflicting quotes", () => {
  const summary = "Monthly ($19.99) Annual ($199.99) Your estimated savings Google AI Pro bundle";
  assert.deepEqual(rates("one.google", summary + " USD").map(r => r.observed), [19.99, 199.99]);
  assert.equal(rates("one.google", summary + " Australia")[0].status, "unverified");
  assert.equal(rates("one.google", summary + " USD " + summary.replace("19.99", "29.99"))[0].status, "unverified");
});

test("Markdown token tables use short context and the output column after all cached rates", () => {
  const openai = "Prices per 1M tokens. Standard ### Standard pricing data | Model | Short context input | Short context output | Cached input | " +
    "gpt-6.1-terra | $1 | $5 | $0.10 | ### Fast gpt-6.1-terra | $2 | $10 |";
  const anthropic = "Model | Base input tokens | 5m cache writes | 1h cache writes | Cache hits and refreshes | Output tokens | " +
    "Claude Haiku 5.5 (for prompts up to 100,000 tokens) | $0.10 / MTok | $0.125 / MTok | $0.20 / MTok | $0.01 / MTok | $0.50 / MTok | " +
    "Claude Haiku 5.5 (for prompts over 100,000 tokens) | $0.50 / MTok | $0.625 / MTok | $1 / MTok | $0.05 / MTok | $2.50 / MTok |";
  assert.deepEqual(rates("developers.openai", openai).slice(0, 2).map(r => r.observed), [1, 5]);
  assert.deepEqual(rates("platform.claude", anthropic).slice(2, 4).map(r => r.observed), [0.1, 0.5]);
  assert.deepEqual(rates("perplexity.ai", "Perplexity Pro is $20/month or $200/year").map(r => r.observed), [20, 200]);
});
