/**
 * Build-time data validation script
 * Run this before deployment to catch data issues early
 * Usage: tsx scripts/validate-data.ts
 */

import { DATA } from "@/lib/data";
import { SEARCH_DEMAND_GUIDES } from "@/lib/content/search-demand-guides";

interface ValidationError {
  type: string;
  item: string;
  message: string;
}

const errors: ValidationError[] = [];

function validateItem<T extends { id: string; slug: string }>(
  item: T, kind: string, requiredFields: (keyof T & string)[],
) {
  const id = item.id || item.slug || "unknown";
  for (const field of requiredFields) {
    if (!item[field]) {
      errors.push({
        type: kind,
        item: `${kind}:${id}`,
        message: `Missing required field: ${field}`,
      });
    }
  }
}

// Validate tools
console.log("Validating tools...");
DATA.tools.forEach((t) => {
  validateItem(t, "tool", ["id", "slug", "name", "oneLiner", "description", "pricing", "useCases", "pros", "cons"]);
  if (t.useCases.length === 0) {
    errors.push({ type: "tool", item: `tool:${t.id}`, message: "useCases array is empty" });
  }
});

// Validate prompts
console.log("Validating prompts...");
DATA.prompts.forEach((p) => {
  validateItem(p, "prompt", ["id", "slug", "title", "purpose", "prompt", "variations", "modelCompatibility"]);
  if (!p.prompt || p.prompt.trim().length < 10) {
    errors.push({ type: "prompt", item: `prompt:${p.id}`, message: "Prompt text is empty or too short" });
  }
});

// Validate updates
console.log("Validating updates...");
DATA.updates.forEach((u) => {
  validateItem(u, "update", ["id", "slug", "model", "headline", "whatChanged", "whoItAffects", "whatToDoNow"]);
  if (u.publishedAtISO && (!u.announcedAtISO || !u.sources?.length)) {
    errors.push({ type: "update", item: `update:${u.id}`, message: "A published news item needs a dated announcement and source" });
  }
  for (const source of u.sources ?? []) {
    try {
      const parsed = new URL(source.url);
      if (parsed.protocol !== "https:" || !source.label.trim()) throw new Error("Invalid source");
    } catch {
      errors.push({ type: "update", item: `update:${u.id}`, message: "Invalid HTTPS source: " + source.url });
    }
  }
  if (!Array.isArray(u.whatChanged) || u.whatChanged.length === 0) {
    errors.push({ type: "update", item: `update:${u.id}`, message: "whatChanged must be a non-empty array" });
  }
});

// Validate collections
console.log("Validating collections...");
DATA.collections.forEach((c) => {
  validateItem(c, "collection", ["id", "slug", "title", "description", "items"]);
  if (!Array.isArray(c.items) || c.items.length === 0) {
    errors.push({ type: "collection", item: `collection:${c.id}`, message: "Collection has no items" });
  }
  // Verify items exist
  c.items.forEach((item) => {
    const found = DATA[`${item.kind}s` as "tools" | "prompts" | "updates"]?.find(x => x.id === item.id);
    if (!found) {
      errors.push({
        type: "collection",
        item: `collection:${c.id}`,
        message: `Referenced ${item.kind}:${item.id} not found in DATA`,
      });
    }
  });
});

// A comparison may cover products without a directory page. Check the linked
// subjects by slug as well as ID so an unrelated but valid record cannot pass.
console.log("Validating comparisons...");
const outsideDirectory = new Set([
  "evernote", "aws", "gcp", "azure", "postgres", "mysql", "mongodb",
  "react", "vue", "svelte", "mailchimp", "docker", "kubernetes", "serverless",
  "github", "gitlab", "bitbucket", "contentful", "sanity", "strapi", "google-analytics",
]);
const directory = new Map([
  ...DATA.tools.map(t => [t.slug, "tool:" + t.id] as const),
  ...DATA.prompts.map(p => [p.slug, "prompt:" + p.id] as const),
]);

for (const c of DATA.comparisons) {
  validateItem(c, "comparison", ["id", "slug", "title", "description", "contenders", "criteria", "verdict"]);
  const fail = (message: string) => errors.push({ type: "comparison", item: "comparison:" + c.id, message });
  const subjects = c.slug.split("-vs-").map(s => s === "vscode-ai" ? "vscode-copilot" : s);
  if (subjects.length < 2 || new Set(subjects).size !== subjects.length ||
      subjects.length !== c.title.split(/\s+vs\s+/i).length) {
    fail("Title and slug must identify at least two distinct subjects");
  }
  const expected: string[] = [];
  for (const subject of subjects) {
    const ref = directory.get(subject);
    if (ref) expected.push(ref);
    else if (!outsideDirectory.has(subject)) fail("Unknown comparison subject: " + subject);
  }
  if (!Array.isArray(c.contenders) || expected.length !== c.contenders.length ||
      c.contenders.some((ref, i) => ref.kind + ":" + ref.id !== expected[i])) {
    fail("Expected directory references in comparison order: " + (expected.join(", ") || "none"));
  }
}

// Validate ranked guides, which are rendered as indexable pages.
console.log("Validating ranked guides...");
DATA.bestPages.forEach((page) => {
  validateItem(page, "best page", ["id", "slug", "title", "description", "primaryKeyword", "intro", "picks", "faqs", "updatedAtISO", "tags"]);
  if (!Array.isArray(page.intro) || page.intro.length < 2 || page.intro.some((paragraph) => typeof paragraph !== "string" || paragraph.trim().length < 40)) {
    errors.push({ type: "best page", item: `best:${page.id}`, message: "intro must contain at least two substantive paragraphs" });
  }
  if (!Array.isArray(page.picks) || page.picks.length < 2) {
    errors.push({ type: "best page", item: `best:${page.id}`, message: "ranked guide must have at least two picks" });
  }
  const seenToolIds = new Set<string>();
  for (const pick of page.picks ?? []) {
    if (!DATA.tools.some((tool) => tool.id === pick.toolId)) {
      errors.push({ type: "best page", item: `best:${page.id}`, message: `Unknown tool reference: ${pick.toolId}` });
    }
    if (seenToolIds.has(pick.toolId)) {
      errors.push({ type: "best page", item: `best:${page.id}`, message: `Duplicate tool pick: ${pick.toolId}` });
    }
    seenToolIds.add(pick.toolId);
    if (!pick.why?.trim() || !Array.isArray(pick.bestFor) || pick.bestFor.length === 0) {
      errors.push({ type: "best page", item: `best:${page.id}`, message: `Pick ${pick.toolId} needs a reason and at least one use case` });
    }
  }
  if (!Array.isArray(page.faqs) || page.faqs.some((faq) => !faq.q?.trim() || !faq.a?.trim())) {
    errors.push({ type: "best page", item: `best:${page.id}`, message: "Every FAQ must have a question and answer" });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(page.updatedAtISO) || !Number.isFinite(Date.parse(page.updatedAtISO))) {
    errors.push({ type: "best page", item: `best:${page.id}`, message: "updatedAtISO must be a valid YYYY-MM-DD date" });
  }
});


// Guides are outside DATA, so validate them explicitly in the build pipeline.
console.log("Validating task guides...");
const guideIds = new Set<string>();
const guideSlugs = new Set<string>();
for (const guide of SEARCH_DEMAND_GUIDES) {
  validateItem(guide, "guide", ["id", "slug", "title", "description", "primaryQuery", "updatedAtISO", "answer", "steps", "faqs", "sources"]);
  if (guideIds.has(guide.id)) errors.push({ type: "guide", item: guide.id, message: "Duplicate ID" });
  if (guideSlugs.has(guide.slug.toLowerCase())) errors.push({ type: "guide", item: guide.id, message: "Duplicate slug" });
  guideIds.add(guide.id);
  guideSlugs.add(guide.slug.toLowerCase());
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.slug)) {
    errors.push({ type: "guide", item: guide.id, message: "Invalid URL slug" });
  }
  if (guide.description.length < 100 || guide.description.length > 160) {
    errors.push({ type: "guide", item: guide.id, message: "Meta description should be 100-160 characters" });
  }
  if (!Array.isArray(guide.steps) || guide.steps.length < 4 ||
      guide.steps.some((step) => step.body.trim().length < 90 || step.example.trim().length < 50)) {
    errors.push({ type: "guide", item: guide.id, message: "Steps and examples must be substantive" });
  }
  if (!Array.isArray(guide.faqs) || guide.faqs.length < 3 ||
      guide.faqs.some((faq) => !faq.q.endsWith("?") || faq.a.trim().length < 70)) {
    errors.push({ type: "guide", item: guide.id, message: "FAQs must be substantive" });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(guide.updatedAtISO) ||
      !Number.isFinite(Date.parse(guide.updatedAtISO))) {
    errors.push({ type: "guide", item: guide.id, message: "Invalid content version date" });
  }
  if (guide.publishedAtISO && (!/^\d{4}-\d{2}-\d{2}$/.test(guide.publishedAtISO) ||
      guide.publishedAtISO > guide.updatedAtISO)) {
    errors.push({ type: "guide", item: guide.id, message: "Invalid or future publication date" });
  }
  const pools: Record<string, readonly { slug: string }[]> = {
    tools: DATA.tools, prompts: DATA.prompts, best: DATA.bestPages,
    collections: DATA.collections, comparisons: DATA.comparisons,
  };
  for (const link of guide.relatedLinks) {
    const segments = link.href.split("/").filter(Boolean);
    if (!link.href.startsWith("/") || segments.length !== 2 ||
        !pools[segments[0]]?.some((item) => item.slug === segments[1])) {
      errors.push({ type: "guide", item: guide.id, message: "Broken internal link: " + link.href });
    }
  }
  for (const source of guide.sources) {
    try {
      if (new URL(source.url).protocol !== "https:" || !source.label.trim()) throw new Error("Invalid source");
    } catch {
      errors.push({ type: "guide", item: guide.id, message: "Invalid source URL: " + source.url });
    }
  }
}

// Check for slug collisions
console.log("Checking for slug collisions...");
const slugs = new Map<string, string>();
const allItems = [
  ...DATA.tools.map((t) => ({ slug: t.slug, type: "tool", id: t.id })),
  ...DATA.prompts.map((p) => ({ slug: p.slug, type: "prompt", id: p.id })),
  ...DATA.updates.map((u) => ({ slug: u.slug, type: "update", id: u.id })),
  ...DATA.collections.map((c) => ({ slug: c.slug, type: "collection", id: c.id })),
  ...DATA.comparisons.map((c) => ({ slug: c.slug, type: "comparison", id: c.id })),
  ...DATA.bestPages.map((p) => ({ slug: p.slug, type: "best", id: p.id })),
  ...SEARCH_DEMAND_GUIDES.map((g) => ({ slug: g.slug, type: "guide", id: g.id })),
];

allItems.forEach(({ slug, type, id }) => {
  const key = slug.toLowerCase();
  if (slugs.has(key)) {
    errors.push({
      type: "general",
      item: "slug-collision",
      message: `Slug collision: "${slug}" used in both ${slugs.get(key)} and ${type}:${id}`,
    });
  } else {
    slugs.set(key, `${type}:${id}`);
  }
});

// Report results
console.log("\n=== Data Validation Results ===\n");
if (errors.length === 0) {
  console.log("✅ All data validation checks passed!");
  process.exit(0);
} else {
  console.error(`❌ Found ${errors.length} validation error(s):\n`);
  errors.forEach(({ type, item, message }) => {
    console.error(`  [${type.toUpperCase()}] ${item}: ${message}`);
  });
  process.exit(1);
}
