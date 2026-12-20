import "./site-origin";
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import * as tools from "../app/tools/[slug]/page";
import * as prompts from "../app/prompts/[slug]/page";
import * as comparisons from "../app/comparisons/[slug]/page";

async function render(page: typeof tools | typeof prompts | typeof comparisons, slug: string) {
  const params = Promise.resolve({ slug });
  const metadata = await page.generateMetadata({ params });
  const html = renderToStaticMarkup(await page.default({ params }));
  assert.ok(String(metadata.alternates?.canonical).endsWith("/" + slug));
  assert.ok(metadata.description && metadata.description.length <= 160);
  return html;
}

test("Logseq shows the annual totals and links both sides of the DB sync discrepancy", async () => {
  const html = await render(tools, "logseq");
  assert.match(html, /\$60</);
  assert.match(html, /\$180</);
  assert.match(html, /db-version\.md#sync/);
  assert.match(html, /contribute\/backers-21161/);
  assert.doesNotMatch(await render(tools, "obsidian"), /logseq-cost/);
});

test("conflicting order records never supply a customer-facing response to copy", async () => {
  const html = await render(prompts, "customer-support-email-reply-writer");
  const examples = html.match(/<details[^>]*>[\s\S]*?<\/details>/g) ?? [];
  const conflict = examples.find(example => example.includes("Conflicting delivery records"));
  assert.ok(conflict);
  assert.doesNotMatch(conflict, /Copy reply/);
  assert.equal(examples.filter(example => example.includes("Copy reply")).length, 2);
});

test("the runnable Java example and current product name appear on the coding comparison only", async () => {
  const html = await render(comparisons, "cursor-vs-vscode-ai-vs-jetbrains-ai");
  assert.match(html, /OrderCheck\.java/);
  assert.match(html, /grok\.com\/news\/cursor-is-now-grok-build/);
  assert.doesNotMatch(await render(comparisons, "aws-vs-gcp-vs-azure"), /OrderCheck\.java/);
});
