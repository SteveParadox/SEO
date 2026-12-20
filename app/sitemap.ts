import type { MetadataRoute } from "next";
import { DATA, getAllTagsWithCounts, getLatestUpdatedForTag, resolveCollectionItems } from "@/lib/data";
import { topicGuide } from "@/lib/topic-guides";
import { absoluteUrl } from "@/lib/seo";
import { getAlternativePageStaticSlugs } from "@/lib/alternatives";
import { PROMPT_TOPICS } from "@/lib/prompt-topics";
import { SEARCH_DEMAND_GUIDES } from "@/lib/content/search-demand-guides";
import { evaluationGuide, EVALUATION_GUIDES_REVISED } from "@/lib/evaluation-guides";
import { calculatorLinks, calculatorPath, pricingReviewDate } from "@/lib/calculators/links";

// The profile alternatives and curated topic sections first shipped together.
const switchingReview = "2026-12-20";
const reviewedDate = (date?: string | null) =>
  new Date(date && date > switchingReview ? date : switchingReview);

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: new Date(pricingReviewDate) },
    { url: absoluteUrl("/calculators"), lastModified: new Date(pricingReviewDate) },
    ...calculatorLinks.map(({slug}) => ({url: absoluteUrl(calculatorPath(slug)), lastModified: new Date(pricingReviewDate)})),
    { url: absoluteUrl("/tools") },
    { url: absoluteUrl("/alternatives"), lastModified: new Date("2026-12-20") },
    { url: absoluteUrl("/prompts") },
    { url: absoluteUrl("/prompts/topics") },
    { url: absoluteUrl("/guides") },
    { url: absoluteUrl("/labs") },
    { url: absoluteUrl("/labs/retrieval-benchmark"), lastModified: new Date("2026-12-08") },
    { url: absoluteUrl("/labs/chunk-overlap"), lastModified: new Date("2026-12-08") },
    { url: absoluteUrl("/labs/llm-cost-calculator"), lastModified: new Date("2026-12-20") },
    { url: absoluteUrl("/labs/hybrid-retrieval") },
    { url: absoluteUrl("/labs/embedding-evaluation") },
    { url: absoluteUrl("/labs/prompt-compression") },
    { url: absoluteUrl("/labs/model-memory-calculator") },
    { url: absoluteUrl("/labs/coding-assistant-benchmark") },
    { url: absoluteUrl("/labs/rag-retrieval-latency") },
    { url: absoluteUrl("/ai-stack-builder") },
    { url: absoluteUrl("/compare-tools") },
    { url: absoluteUrl("/updates") },
    { url: absoluteUrl("/collections") },
    { url: absoluteUrl("/comparisons") },
    { url: absoluteUrl("/best") },
    { url: absoluteUrl("/tags") },
    { url: absoluteUrl("/about") },
    { url: absoluteUrl("/editorial-policy"), lastModified: new Date("2026-12-20") },
    { url: absoluteUrl("/contact"), lastModified: new Date("2026-12-20") },
    { url: absoluteUrl("/privacy") },
    { url: absoluteUrl("/terms") },
  ];

  const tools = DATA.tools.map((t) => ({
    url: absoluteUrl(`/tools/${t.slug}`),
    lastModified: reviewedDate(t.updatedAtISO),
  }));

  const prompts = DATA.prompts.map((p) => ({
    url: absoluteUrl(`/prompts/${p.slug}`),
    lastModified: p.slug === "customer-support-email-reply-writer" ? reviewedDate(p.updatedAtISO) : new Date(p.updatedAtISO),
  }));

  // Curated, crawlable topic hubs make important prompt families easy to discover.
  const promptTopics = PROMPT_TOPICS.map((topic) => ({
    url: absoluteUrl(`/prompts/topics/${topic.slug}`),
  }));

  const guides = SEARCH_DEMAND_GUIDES.map((guide) => ({
    url: absoluteUrl("/guides/" + guide.slug),
    lastModified: new Date(guide.updatedAtISO),
  }));

  const updates = DATA.updates.filter(u => !u.archived).map((u) => ({
    url: absoluteUrl(`/updates/${u.slug}`),
    lastModified: new Date(u.updatedAtISO),
  }));

  const collections = DATA.collections.filter(c => resolveCollectionItems(c).length > 0).map((c) => ({
    url: absoluteUrl(`/collections/${c.slug}`),
    lastModified: new Date(c.updatedAtISO),
  }));

  const comparisons = DATA.comparisons.map((c) => ({
    url: absoluteUrl(`/comparisons/${c.slug}`),
    lastModified: new Date(evaluationGuide(`comparisons/${c.slug}`) && EVALUATION_GUIDES_REVISED > c.updatedAtISO ? EVALUATION_GUIDES_REVISED : c.updatedAtISO),
  }));

  const alternatives = getAlternativePageStaticSlugs().map((slug) => {
    const guide = evaluationGuide(`alternatives/${slug}`);
    return {
      url: absoluteUrl(`/alternatives/${slug}`),
      ...(guide ? { lastModified: new Date(guide.revisedAt ?? EVALUATION_GUIDES_REVISED) } : {}),
    };
  });

  const bestPages = DATA.bestPages.map((b) => ({
    url: absoluteUrl(`/best/${b.slug}`),
    lastModified: new Date(b.updatedAtISO),
  }));

  const tags = getAllTagsWithCounts()
    .filter(({ tag, count }) => count >= 2 && topicGuide(tag))
    .map(({ tag }) => {
      const lastModified = getLatestUpdatedForTag(tag);
      const slug = encodeURIComponent(tag.trim().toLowerCase());
      return { url: absoluteUrl(`/tags/${slug}`), lastModified: reviewedDate(lastModified) };
    });

  return [
    ...staticPages,
    ...bestPages,
    ...collections,
    ...comparisons,
    ...alternatives,
    ...tools,
    ...prompts,
    ...promptTopics,
    ...guides,
    ...updates,
    ...tags,
  ];
}
