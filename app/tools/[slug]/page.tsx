import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  DATA,
  getToolBySlug,
  getRelatedTools,
  findCollectionsContaining,
  findBestPagesContainingTool,
  findComparisonsContainingTool,
} from "@/lib/data";
import { commercialLink } from "@/lib/commerce";
import { buildComparisonQueryString } from "@/lib/tool-comparison";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { INDEXABLE_ROBOTS, NOINDEX_NOFOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";
import { SaveButton } from "@/components/save-button";
import { TrackRecent } from "@/components/track-recent";
import { JsonLd } from "@/components/json-ld";
import { TrackedExternalLink } from "@/components/tracked-external-link";
import { hasAlternativePageForTool } from "@/lib/alternatives";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const planLinks: Record<string, string> = {
  chatgpt: "https://chatgpt.com/pricing/",
  claude: "https://claude.com/pricing",
  gemini: "https://one.google.com/about/google-ai-plans/",
  runpod: "https://www.runpod.io/pricing",
};

const costLinks = {
  plans: { slug: "ai-subscription-comparison", label: "Compare individual subscriptions" },
  api: { slug: "ai-api-cost-calculator", label: "Estimate API costs from token counts" },
  gpu: { slug: "gpu-cloud-cost-calculator", label: "Compare GPU rental costs" },
  kling: { slug: "kling-credit-calculator", label: "Calculate Kling credits" },
  higgsfield: { slug: "higgsfield-video-cost-calculator", label: "Estimate a Higgsfield video budget" },
};

function budgetFor(slug: string) {
  if (["chatgpt", "claude", "gemini"].includes(slug)) {
    return {
      note: "If you use both a chat app and an API, budget for each separately.",
      links: [costLinks.plans, costLinks.api],
    };
  }
  if (slug === "perplexity") {
    return {
      note: "Before renewing, compare the cost of keeping Perplexity alongside your other subscriptions.",
      links: [costLinks.plans],
    };
  }
  if (["stable-diffusion", "runpod"].includes(slug)) {
    return {
      note: "Include setup time and idle hours when pricing a rented GPU.",
      links: [costLinks.gpu],
    };
  }
  if (["langfuse", "langsmith", "helicone", "wandb-weave", "promptlayer"].includes(slug)) {
    return {
      note: "Use the input and output token counts from a typical request to price the model calls separately.",
      links: [costLinks.api],
    };
  }
  if (["descript", "adobe-premiere", "final-cut-pro"].includes(slug)) {
    return {
      note: "If you generate footage before editing, include the takes you discard in the production budget.",
      links: [costLinks.kling, costLinks.higgsfield],
    };
  }
}

export function generateStaticParams() {
  return DATA.tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return {
      title: "Tool not found",
      robots: NOINDEX_NOFOLLOW_ROBOTS,
    };
  }

  const baseName = tool.name?.trim() || "Unnamed Tool";
  const baseDescription = (tool.description || tool.oneLiner)?.trim() || "AI tool information";
  const title = `${baseName} pricing, features and alternatives`;
  const socialTitle = `${title} | Xavkit`;
  const description = baseDescription.slice(0, 160);
  const url = absoluteUrl(`/tools/${tool.slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      title: socialTitle,
      description,
      url,
      siteName: "Xavkit",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}

export default async function ToolPage({ params }: PageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return notFound();

  const related = getRelatedTools(tool.id, 6);
  const inCollections = findCollectionsContaining({ kind: "tool", id: tool.id });
  const inComparisons = findComparisonsContainingTool(tool.id);
  const featured = findBestPagesContainingTool(tool.id);
  const sections = [
    { title: "Common uses", items: tool.useCases },
    { title: "Strengths", items: tool.pros },
    { title: "Limitations", items: tool.cons },
  ];
  const budget = budgetFor(tool.slug);
  const official = tool.officialUrl || planLinks[tool.slug];
  const provider = official
    ? commercialLink(official, tool.isAffiliate ? tool.affiliateUrl : undefined)
    : null;
  const compareUrl = (other?: string) =>
    "/compare-tools?" + buildComparisonQueryString({
      toolSlugs: other ? [tool.slug, other] : [tool.slug],
      priority: "balanced",
    });
  const toolUrl = absoluteUrl(`/tools/${tool.slug}`);
  const hasAlternativesPage = hasAlternativePageForTool(tool.slug);

  const toolSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.description ?? tool.oneLiner,
    url: toolUrl,
    keywords: tool.tags?.join(", "),
    // Ratings require verified review-count provenance. Editorial scores are
    // not a substitute for actual user reviews in AggregateRating schema.
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 text-slate-950 sm:px-6 sm:py-12">
      <JsonLd data={toolSchema} />
      <TrackRecent
        kind="tool"
        id={tool.id}
        slug={tool.slug}
        title={tool.name}
        subtitle={tool.oneLiner}
      />

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <header>
          <nav aria-label="Topics" className="mb-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
            {tool.tags.map((tag) => (
              <Link key={tag} href={`/tags/${encodeURIComponent(tag.trim().toLowerCase())}`} className="hover:underline">
                #{tag.trim()}
              </Link>
            ))}
          </nav>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{tool.name}</h1>
          <p className="mt-4 max-w-prose leading-relaxed text-slate-700">{tool.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {provider && (
              <TrackedExternalLink
                href={provider.href}
                kind="tool"
                id={tool.id}
                slug={tool.slug}
                title={tool.name}
                subtitle={tool.oneLiner}
                target="_blank"
                rel={provider.sponsored ? "sponsored nofollow noopener" : "noopener"}
                className="inline-flex min-h-11 items-center rounded-lg bg-[#1748dd] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                {tool.officialUrl ? `Visit ${tool.name}` : `View ${tool.name} pricing`}
              </TrackedExternalLink>
            )}
            <Link
              href={compareUrl()}
              className={`inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold ${provider ? "border hover:bg-slate-50" : "bg-[#1748dd] text-white hover:bg-blue-800"}`}
            >
              Compare {tool.name}
            </Link>
            <SaveButton kind="tool" id={tool.id} className="min-h-11 rounded-lg" />
          </div>
          {provider?.sponsored && (
            <p className="mt-2 text-sm text-slate-600">
              Xavkit may earn a commission if you buy through the {tool.name} link.
            </p>
          )}
          <p className="mt-5 text-sm text-slate-600">
            Directory profile · <Link className="underline underline-offset-4" href="/editorial-policy">How we evaluate tools</Link>
          </p>
        </header>
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Pricing</h2>
          <p className="mt-3 font-medium text-slate-900">
            {tool.pricing.note || <span className="capitalize">{tool.pricing.tier}</span>}
          </p>
          {tool.pricing.details && <p className="mt-2 text-sm leading-6 text-slate-700">{tool.pricing.details}</p>}
          <p className="mt-3 text-sm text-slate-600">
            Directory entry dated <time dateTime={tool.updatedAtISO}>{tool.updatedAtISO}</time>. Check current terms before paying.
          </p>
          {budget && (
            <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm leading-6">
              <p className="text-slate-700">{budget.note}</p>
              {budget.links.map((link) => (
                <Link key={link.slug} href={`/calculators/${link.slug}`} className="block font-semibold text-[#1748dd] hover:underline">
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="mt-9 grid gap-7 border-y py-8 md:grid-cols-3">
        {sections.map(({ title, items }) => (
          <section key={title}>
            <h2 className="text-lg font-semibold">{title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700 marker:text-slate-400">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Alternatives to {tool.name}</h2>
          <Link href={hasAlternativesPage ? `/alternatives/${tool.slug}` : "/tools"} className="text-sm font-medium text-[#1748dd] hover:underline">
            {hasAlternativesPage ? "See the full comparison" : "Browse all tools"}
          </Link>
        </div>
        <ul className="mt-3 divide-y">
          {tool.alternatives.map(({ name, slug }) => {
            const alternative = getToolBySlug(slug);
            return (
              <li key={slug} className="flex flex-wrap items-center justify-between gap-3 py-3">
                {alternative ? (
                  <>
                    <Link href={`/tools/${alternative.slug}`} className="font-medium hover:underline">{alternative.name}</Link>
                    <Link href={compareUrl(alternative.slug)} className="text-sm font-medium text-[#1748dd] hover:underline">
                      Compare {tool.name} and {alternative.name}
                    </Link>
                  </>
                ) : <span>{name}</span>}
              </li>
            );
          })}
        </ul>
      </section>

      {featured.length > 0 ? (
        <div className="mt-10">
          <h2 className="text-xl font-semibold">Buying guides</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {featured.map((page) => (
              <Link key={page.id} href={`/best/${page.slug}`}>
                <Card className="rounded-2xl hover:bg-muted/40 transition">
                  <CardContent className="p-4">
                    <div className="font-medium">{page.title}</div>
                    <div className="text-sm text-muted-foreground line-clamp-2">
                      {page.intro?.[0] ?? page.description}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {inComparisons.length > 0 ? (
        <div className="mt-10">
          <h2 className="text-xl font-semibold">Related comparisons</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {inComparisons.slice(0, 6).map((comparison) => (
              <Link key={comparison.id} href={`/comparisons/${comparison.slug}`} className="block">
                <Card className="rounded-2xl hover:bg-muted/40 transition">
                  <CardContent className="p-4">
                    <div className="font-medium">{comparison.title}</div>
                    <div className="text-sm text-muted-foreground line-clamp-2">
                      {comparison.description}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-8 grid gap-4">
        {inCollections.length > 0 ? (
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Collections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {inCollections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.slug}`}
                  className="block rounded-xl border p-3 hover:bg-muted/40 transition"
                >
                  <div className="font-medium">{collection.title}</div>
                  <div className="text-sm text-muted-foreground">{collection.description}</div>
                </Link>
              ))}
            </CardContent>
          </Card>
        ) : null}

        {related.length > 0 ? (
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Related tools</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {related.map((relatedTool) => (
                <Link
                  key={relatedTool.id}
                  href={`/tools/${relatedTool.slug}`}
                  className="block rounded-xl border p-3 hover:bg-muted/40 transition"
                >
                  <div className="font-medium">{relatedTool.name}</div>
                  <div className="text-sm text-muted-foreground">{relatedTool.useCases.slice(0, 2).join(" · ")}</div>
                </Link>
              ))}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
