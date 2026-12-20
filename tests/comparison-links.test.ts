import assert from "node:assert/strict";
import test from "node:test";
import { DATA, findComparisonsContainingTool, getComparisonBySlug, resolveComparisonContenders } from "../lib/data";

test("every directory link resolves to a named subject, in comparison order", () => {
  const catalog = new Set([...DATA.tools, ...DATA.prompts].map(item => item.slug));
  for (const comparison of DATA.comparisons) {
    const subjects = comparison.slug.split("-vs-").map(s => s === "vscode-ai" ? "vscode-copilot" : s);
    const resolved = resolveComparisonContenders(comparison);
    assert.equal(resolved.length, comparison.contenders.length, comparison.slug);
    assert.deepEqual(resolved.map(({ item }) => item.slug), subjects.filter(s => catalog.has(s)), comparison.slug);
  }
});

test("unlisted subjects never acquire unrelated links in either direction", () => {
  const clouds = getComparisonBySlug("aws-vs-gcp-vs-azure");
  assert.ok(clouds);
  assert.deepEqual(resolveComparisonContenders(clouds), []);
  for (const slug of ["loom", "vercel", "supabase"]) {
    const tool = DATA.tools.find(t => t.slug === slug);
    assert.ok(tool);
    assert.ok(!findComparisonsContainingTool(tool.id).includes(clouds));
  }
});

test("partially covered comparisons still link to every listed product", () => {
  const delivery = getComparisonBySlug("mailchimp-vs-sendgrid-vs-postmark");
  assert.ok(delivery);
  const entries = resolveComparisonContenders(delivery);
  assert.deepEqual(entries.map(e => e.item.slug), ["sendgrid", "postmark"]);
  for (const entry of entries) {
    assert.equal(entry.kind, "tool");
    assert.ok(findComparisonsContainingTool(entry.item.id).includes(delivery));
  }
});
