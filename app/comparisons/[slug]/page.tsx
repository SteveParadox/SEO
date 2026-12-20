import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DATA,
  getComparisonBySlug,
  resolveComparisonContenders,
  getRelatedComparisons,
} from "@/lib/data";
import { INDEXABLE_ROBOTS, NOINDEX_NOFOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SaveButton } from "@/components/save-button";
import { TrackRecent } from "@/components/track-recent";
import { EvaluationGuideSection } from "@/components/evaluation-guide";
import { EditorTrial } from "@/components/editor-trial";

const editorSlug = "cursor-vs-vscode-ai-vs-jetbrains-ai";
const editorTitle = "Cursor vs VS Code vs JetBrains AI (with a Java test)";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return DATA.comparisons.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cmp = getComparisonBySlug(slug);

  if (!cmp) {
    return {
      title: "Comparison not found",
      robots: NOINDEX_NOFOLLOW_ROBOTS,
    };
  }

  const baseTitle = cmp.title?.trim() || "Unnamed Comparison";
  const baseDescription = cmp.description?.trim() || "AI tool comparison";

  const title = cmp.slug === editorSlug ? editorTitle : baseTitle;
  const socialTitle = `${title} | Xavkit`;
  const description = cmp.slug === editorSlug
    ? "Which editor fits your project? Compare Cursor (now Grok Build), VS Code with Copilot and IntelliJ IDEA with a Java test you can copy and run."
    : baseDescription.slice(0, 160);
  const url = absoluteUrl(`/comparisons/${cmp.slug}`);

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

function hrefFor(kind: "tool" | "prompt", slug: string) {
  return kind === "tool" ? `/tools/${slug}` : `/prompts/${slug}`;
}

const calculators: Record<string, { href: string; label: string }[]> = {
  "chatgpt-vs-claude-vs-gemini": [
    { href: "/calculators/ai-subscription-comparison", label: "Compare subscription prices" },
    { href: "/calculators/ai-api-cost-calculator", label: "Estimate monthly API costs" },
  ],
  "perplexity-vs-kagi-vs-google": [
    { href: "/calculators/ai-subscription-comparison", label: "Check the cost of Perplexity Pro" },
  ],
  "aws-vs-gcp-vs-azure": [
    { href: "/calculators/gpu-cloud-cost-calculator", label: "Compare GPU rental rates at other providers" },
  ],
  "midjourney-vs-dalle-vs-stable-diffusion": [
    { href: "/calculators/gpu-cloud-cost-calculator", label: "Estimate GPU costs for self-hosting" },
  ],
  "reel-hook-generator-vs-carousel-post-outline-vs-social-content-repurposer": [
    { href: "/calculators/kling-credit-calculator", label: "Check Kling credits for a reel" },
    { href: "/calculators/higgsfield-video-cost-calculator", label: "Estimate your Higgsfield video costs" },
  ],
};

const reading: Record<string, [string, string][]> = {
  "elevenlabs-vs-playht-vs-azure-tts": [
    ["ElevenLabs pronunciation editor", "https://elevenlabs.io/docs/help-center/product/studio/studio/how-do-i-use-the-pronunciations-editor-in-studio"],
    ["Azure pronunciation markup", "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-pronunciation"],
    ["PlayHT closure timeline", "https://tierradar.com/tools/playht/"],
  ],
  "midjourney-vs-dalle-vs-stable-diffusion": [
    ["DALL·E 3 API status", "https://developers.openai.com/api/docs/models/dall-e-3"],
    ["OpenAI image generation guide", "https://developers.openai.com/api/docs/guides/image-generation"],
    ["Midjourney aspect ratios", "https://docs.midjourney.com/hc/en-us/articles/31894244298125-Aspect-Ratio"],
    ["Hugging Face inpainting guide", "https://huggingface.co/docs/diffusers/main/en/using-diffusers/inpaint"],
  ],
  "figma-vs-sketch-vs-adobe-xd": [
    ["Sketch collaboration", "https://www.sketch.com/docs/sharing-and-collaborating/real-time-collaboration/"],
    ["Adobe XD maintenance notice", "https://helpx.adobe.com/xd/desktop.html"],
  ],
  "stripe-vs-paypal-vs-square": [
    ["Stripe Payment Links", "https://docs.stripe.com/payment-links"],
    ["PayPal Checkout", "https://developer.paypal.com/checkout"],
    ["Square payment methods", "https://developer.squareup.com/docs/payments-overview"],
    ["Square regional availability", "https://developer.squareup.com/docs/international-development"],
  ],
};

export default async function ComparisonPage({ params }: PageProps) {
  const { slug } = await params;
  const cmp = getComparisonBySlug(slug);

  if (!cmp) return notFound();

  const contenders = resolveComparisonContenders(cmp);
  const related = getRelatedComparisons(cmp.id, 6);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <TrackRecent
        kind="comparison"
        id={cmp.id}
        slug={cmp.slug}
        title={cmp.title}
        subtitle={cmp.description}
      />

      <div className="flex flex-wrap gap-2">
        {cmp.tags.map((t) => {
          const label = t.trim();
          const tagSlug = encodeURIComponent(label.toLowerCase());
          return (
            <Link key={tagSlug} href={`/tags/${tagSlug}`}>
              <Badge variant="secondary" className="rounded-full">
                {label}
              </Badge>
            </Link>
          );
        })}
      </div>

      <h1 className="mt-4 text-3xl font-semibold">{cmp.slug === editorSlug ? editorTitle : cmp.title}</h1>
      <p className="mt-2 text-muted-foreground">{cmp.description}</p>
      {cmp.slug === editorSlug && (
        <p className="mt-3 text-sm leading-6">
          <a className="underline underline-offset-4" href="https://grok.com/news/cursor-is-now-grok-build">Cursor became Grok Build</a>{" "}
          on 30 November 2026. Use the desktop app for this comparison.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <SaveButton kind="comparison" id={cmp.id} className="rounded-xl" />
        {calculators[cmp.slug]?.map(({ href, label }) => (
          <Link key={href} href={href} className="text-sm font-semibold text-[#1748dd] hover:underline">
            {label}
          </Link>
        ))}
      </div>

      {cmp.slug === editorSlug && <EditorTrial />}
      <EvaluationGuideSection guideKey={`comparisons/${cmp.slug}`} />
      <p className="mt-5 text-sm text-muted-foreground">Editorial comparison · <Link href="/editorial-policy" className="underline">Review our methodology</Link>.</p>
      <div className="mt-8 max-w-3xl space-y-4 text-muted-foreground">
        {cmp.whenToUse ? (
          <div>
            <h2 className="mb-2 font-semibold text-foreground">
              When to use this guide
            </h2>
            <p>{cmp.whenToUse}</p>
          </div>
        ) : null}

        {cmp.decisionContext && cmp.slug !== editorSlug ? (
          <div>
            <h2 className="mb-2 font-semibold text-foreground">What to consider</h2>
            <p>{cmp.decisionContext}</p>
          </div>
        ) : null}

        {cmp.keyTradeoffs ? (
          <div>
            <h2 className="mb-2 font-semibold text-foreground">Tradeoffs</h2>
            <p>{cmp.keyTradeoffs}</p>
          </div>
        ) : null}
      </div>

      {contenders.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">In the directory</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {contenders.map(({ kind, item }) => (
              <Link
                key={`${kind}-${item.id}`}
                href={hrefFor(kind, item.slug)}
                className="rounded-xl border p-4 hover:bg-slate-50"
              >
                <div className="font-medium">{"name" in item ? item.name : item.title}</div>
                <div className="mt-1 text-sm text-slate-600">
                  {"useCases" in item ? item.useCases.slice(0, 2).join(" · ") : item.purpose}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Criteria</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {cmp.criteria.map((c) => (
              <div key={c.name} className="rounded-xl border p-3">
                <div className="font-medium">{c.name}</div>
                <div className="text-muted-foreground mt-1">{c.notes}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Verdict</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground leading-relaxed">
            {cmp.verdict}
          </CardContent>
        </Card>
      </div>

      {reading[cmp.slug] && <section className="mt-7 border-t pt-5">
        <h2 className="font-semibold">Sources</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {reading[cmp.slug].map(([label, url]) => <li key={url}><a href={url} className="text-[#1748dd] underline underline-offset-4">{label}</a></li>)}
        </ul>
      </section>}

      {related.length > 0 ? (
        <Card className="mt-8 rounded-2xl">
          <CardHeader>
            <CardTitle>Related comparisons</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {related.map((rc) => (
              <Link
                key={rc.id}
                href={`/comparisons/${rc.slug}`}
                className="block rounded-xl border p-3 hover:bg-muted/40 transition"
              >
                <div className="font-medium">{rc.title}</div>
                <div className="text-sm text-muted-foreground">{rc.description}</div>
              </Link>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card className="mt-8 rounded-2xl">
        <CardHeader>
          <CardTitle>Explore more</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Link
            href="/comparisons"
            className="rounded-full border px-3 py-1 text-sm hover:bg-muted/40 transition"
          >
            Browse all comparisons
          </Link>

          <Link
            href="/tags"
            className="rounded-full border px-3 py-1 text-sm hover:bg-muted/40 transition"
          >
            Browse tags
          </Link>

          {cmp.tags.slice(0, 3).map((t) => {
            const label = t.trim();
            const tagSlug = encodeURIComponent(label.toLowerCase());
            return (
              <Link
                key={`more-${tagSlug}`}
                href={`/tags/${tagSlug}`}
                className="rounded-full border px-3 py-1 text-sm hover:bg-muted/40 transition"
              >
                More in {label}
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
