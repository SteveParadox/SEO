// Run with node --import tsx scripts/check-pricing.ts [--json].
// No credentials, paid inference, updates to the site, or writes to disk.
import { inspectRates, pricingAge, pricingSources } from "../lib/price-monitor";
import type { Source } from "../lib/calculators/types";

async function readSource(url: string) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(18_000),
    redirect: "manual",
    headers: { "Accept-Language": "en-US", Accept: "text/html,text/markdown,text/plain" },
  });
  const limit = 5 * 1024 * 1024;
  if (!response.ok || !response.body || !/^text\/(?:html|markdown|plain)\b/i.test(response.headers.get("content-type") || "")) {
    await response.body?.cancel();
    throw new Error(response.ok ? "Unexpected content type" : "HTTP " + response.status);
  }
  const reader = response.body.getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return Buffer.concat(parts).toString("utf8");
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new Error("Source exceeds 5 MiB");
    }
    parts.push(value);
  }
}

async function inspect(source: Source) {
  try {
    const checks = inspectRates(source.url, await readSource(source.url));
    if (!checks.length) throw new Error("No matching parser");
    return { ...source, checks, error: undefined };
  } catch (e) {
    return { ...source, checks: [], error: e instanceof Error ? e.message : "Fetch failed" };
  }
}

async function main() {
  const age = pricingAge();
  const results: Awaited<ReturnType<typeof inspect>>[] = [];
  for (let i = 0; i < pricingSources.length; i += 4) {
    results.push(...await Promise.all(pricingSources.slice(i, i + 4).map(inspect)));
  }
  const changes = results.some(r => r.checks.some(c => c.status === "changed"));
  const incomplete = results.some(r => r.error || r.checks.some(c => c.status === "unverified"));
  // 0 all checks matched, 1 detected change or review due, 2 incomplete coverage only.
  process.exitCode = changes || age.reviewDue ? 1 : incomplete ? 2 : 0;
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ age, changes, incomplete, results }, null, 2));
    return;
  }
  console.log("Last review", age.reviewed, "·", age.days, "days ago", age.reviewDue ? "· review due" : "");
  for (const { name, url, checks, error } of results) {
    const issues = checks.filter(c => c.status !== "matched");
    console.log(name, error ?? (checks.length - issues.length) + "/" + checks.length + " matched", url);
    for (const { label, expected, observed } of issues) {
      console.log("  ", label, "preset", expected, "·", observed === null ? "verify manually" : "source " + observed);
    }
  }
}

main().catch(e => {
  console.error(e);
  process.exitCode = 2;
});
