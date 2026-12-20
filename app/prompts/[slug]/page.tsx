import { PromptWorkbench } from "@/components/prompt-workbench";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  DATA,
  getPromptBySlug,
  getRelatedPrompts,
  findCollectionsContaining,
} from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { INDEXABLE_ROBOTS, NOINDEX_NOFOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";
import { CopyButton } from "@/components/copy-button";
import { SaveButton } from "@/components/save-button";
import { TrackRecent } from "@/components/track-recent";
import { JsonLd } from "@/components/json-ld";
import { PROMPT_TOPICS } from "@/lib/prompt-topics";
import { getGuidesRelatedToUrl } from "@/lib/content/search-demand-guides";

type PageProps = {
  params: Promise<{ slug: string }>;
};

type PromptSection = {
  key: string;
  title: string;
  body?: string;
};

function extractPlaceholders(prompt: string) {
  return Array.from(new Set(prompt.match(/\{[A-Z0-9_]+\}/g) ?? []));
}

function buildSections(prompt: NonNullable<ReturnType<typeof getPromptBySlug>>) {
  const sections: PromptSection[] = [
    { key: "description", title: "What this prompt helps you do", body: prompt.description },
    { key: "when-to-use", title: "When to use it", body: prompt.whenToUse },
    { key: "decision-context", title: "Decision context", body: prompt.decisionContext },
    { key: "how-it-works", title: "How it works", body: prompt.howItWorks },
    { key: "best-practices", title: "Best practices", body: prompt.bestPractices },
    { key: "common-mistakes", title: "Common mistakes", body: prompt.commonMistakes },
    { key: "expected-output", title: "What you should expect back", body: prompt.expectedOutput },
    { key: "limitations", title: "Limitations", body: prompt.limitations },
    { key: "technical-requirements", title: "Model notes", body: prompt.technicalRequirements },
    { key: "real-world-applications", title: "Real-world applications", body: prompt.realWorldApplications },
    { key: "success-metrics", title: "How to tell if it worked", body: prompt.successMetrics },
    { key: "specific-recommendations", title: "Specific recommendations", body: prompt.specificRecommendations },
    { key: "related-prompts", title: "Where to go next", body: prompt.relatedPrompts },
    { key: "when-to-ignore", title: "When to skip this prompt", body: prompt.whenToIgnore },
  ];

  return sections.filter((section) => Boolean(section.body?.trim()));
}

const supportSlug = "customer-support-email-reply-writer";
const supportTitle = "Customer support email reply prompt with examples";
const supportDescription = "Copy the prompt or adapt a reply for a missing item or refund request. See when to pause because the order records disagree.";

const supportExamples = [
  {
    title: "Missing item in a split shipment",
    message: "I ordered two notebooks and only one arrived. Can you send the missing one?",
    facts: "Two parcels shipped. One arrived. The carrier estimates delivery of the other on Friday.",
    policy: "If the parcel hasn’t arrived by Friday evening, the customer can reply here for help tracking it. A replacement needs approval.",
    reply: "Your second notebook is on its way. We sent the notebooks in separate parcels, and I’m sorry for the confusion.\n\nThe carrier expects to deliver it on Friday. If it hasn’t arrived by Friday evening, reply to this email and we can check with the carrier.",
  },
  {
    title: "Refund awaiting approval",
    message: "It’s been a week since you received my return. Where’s my refund?",
    facts: "The warehouse received the return last Tuesday. The refund is waiting for manager approval. No payment has been issued.",
    policy: "You can email a status update by Thursday afternoon. Only a manager can approve the refund.",
    reply: "We received your return last Tuesday. I’m sorry you’ve had to wait a week for an update. Your refund still needs a manager’s approval, so we haven’t issued it yet.\n\nI’ll email you by Thursday afternoon with an update. You don’t need to send us anything else.",
  },
  {
    title: "Conflicting delivery records",
    message: "Has my replacement shipped?",
    facts: "The order page says dispatched, but the warehouse marked the replacement as cancelled. Both records have the same order number.",
    policy: "Confirm dispatch with the warehouse before sharing tracking details.",
    check: "Can the warehouse confirm whether the carrier collected the replacement? Check that first. A tracking link alone could send the customer looking for a parcel that never left.",
  },
];

function SupportExamples({ template }: { template: string }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Sample tickets and replies</h2>
      {supportExamples.map(({ title, message, facts, policy, reply, check }, index) => {
        const example = template
          .replace("{CUSTOMER_MESSAGE}", message)
          .replace("{ORDER_FACTS}", facts)
          .replace("{POLICY}", policy);
        return (
          <details key={title} open={index === 0} className="rounded-xl border p-4 text-sm leading-relaxed">
            <summary className="cursor-pointer font-semibold">{title}</summary>
            <blockquote className="mt-3">“{message}”</blockquote>
            <p className="mt-3 text-muted-foreground">{facts} {policy}</p>
            <div className="my-3 rounded-lg bg-slate-50 p-4 text-slate-900">
              <h3 className="font-semibold">{reply ? "Sample reply" : "Check before replying"}</h3>
              <p className="mt-2 whitespace-pre-line">{reply ?? check}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <CopyButton text={example} analyticsEvent="prompt_copy" label="Copy filled prompt" />
              {reply && <CopyButton text={reply} label="Copy reply" />}
            </div>
          </details>
        );
      })}
    </section>
  );
}

export function generateStaticParams() {
  return DATA.prompts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const prompt = getPromptBySlug(slug);

  if (!prompt) {
    return {
      title: "Prompt not found",
      robots: NOINDEX_NOFOLLOW_ROBOTS,
    };
  }

  const baseTitle = prompt.title?.trim() || "Unnamed Prompt";
  const baseDescription = (prompt.description || prompt.purpose)?.trim() || "AI prompt template";
  const title = prompt.slug === supportSlug ? supportTitle : baseTitle;
  const socialTitle = `${title} | Xavkit`;
  const description = prompt.slug === supportSlug ? supportDescription : baseDescription.slice(0, 160);
  const url = absoluteUrl(`/prompts/${prompt.slug}`);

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

export default async function PromptPage({ params }: PageProps) {
  const { slug } = await params;
  const prompt = getPromptBySlug(slug);

  if (!prompt) return notFound();

  const related = getRelatedPrompts(prompt.id, 6);
  const inCollections = findCollectionsContaining({ kind: "prompt", id: prompt.id });
  const placeholders = extractPlaceholders(prompt.prompt);
  const isSupport = prompt.slug === supportSlug;
  const title = isSupport ? supportTitle : prompt.title;
  const description = isSupport ? supportDescription : prompt.description || prompt.purpose;
  const sections = buildSections(prompt).filter(
    (section) => !isSupport || ["when-to-use", "success-metrics"].includes(section.key)
  );
  const guides = getGuidesRelatedToUrl(`/prompts/${prompt.slug}`);
  const pageUrl = absoluteUrl(`/prompts/${prompt.slug}`);
  const topics = PROMPT_TOPICS.filter((topic) =>
    prompt.tags.some((tag) => topic.tags.includes(tag.trim().toLowerCase()))
  ).slice(0, 3);

  const promptSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description,
    text: prompt.prompt,
    url: pageUrl,
    dateModified: prompt.updatedAtISO,
    keywords: prompt.tags.join(", "),
    about: prompt.purpose,
  };

  const faqSections = sections
    .filter((section) =>
      ["when-to-use", "best-practices", "common-mistakes", "limitations"].includes(section.key)
    )
    .slice(0, 4);

  const faqSchema =
    faqSections.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqSections.map((section) => ({
            "@type": "Question",
            name: section.title,
            acceptedAnswer: {
              "@type": "Answer",
              text: section.body,
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <JsonLd data={promptSchema} />
      {faqSchema ? <JsonLd data={faqSchema} /> : null}

      <TrackRecent
        kind="prompt"
        id={prompt.id}
        slug={prompt.slug}
        title={prompt.title}
        subtitle={prompt.purpose}
      />

      <div className="flex flex-wrap gap-2">
        {prompt.tags.map((tag) => {
          const label = tag.trim();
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

      {topics.length > 0 ? (
        <nav className="mt-4 flex flex-wrap items-center gap-2 text-sm" aria-label="Explore related prompt workflows">
          <span className="text-muted-foreground">Browse related workflows:</span>
          {topics.map((topic) => (
            <Link
              key={topic.slug}
              className="rounded-full border px-3 py-1 hover:bg-muted"
              href={`/prompts/topics/${topic.slug}`}
            >
              {topic.title}
            </Link>
          ))}
        </nav>
      ) : null}

      <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">{description}</p>
      {isSupport && (
        <p className="mt-2 text-sm">Remove identifying details first. Check the dates and promises in the reply against the actual ticket before sending it.</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SaveButton kind="prompt" id={prompt.id} className="rounded-xl" />
        <Badge variant="outline" className="rounded-full">
          {prompt.modelCompatibility.join(" / ")}
        </Badge>
        {placeholders.length > 0 ? (
          <Badge variant="outline" className="rounded-full">
            {placeholders.length} variable{placeholders.length === 1 ? "" : "s"}
          </Badge>
        ) : null}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)]">
        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <CardTitle>Prompt</CardTitle>
            <CopyButton text={prompt.prompt} analyticsEvent="prompt_copy" label="Copy prompt" className="rounded-xl" />
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap break-words rounded-xl border p-4 text-sm">{prompt.prompt}</pre>
            <PromptWorkbench key={prompt.id} template={prompt.prompt} tokens={placeholders} goal={prompt.expectedOutput || prompt.purpose} />
            {guides.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm">
                {guides.map((guide) => (
                  <li key={guide.id}>
                    <Link className="text-primary underline underline-offset-4" href={`/guides/${guide.slug}`}>
                      {guide.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </CardContent>
        </Card>

        <div className="grid gap-4 self-start">
          {isSupport ? (
            <SupportExamples template={prompt.prompt} />
          ) : (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base">Quick brief</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div>
                  <div className="font-medium text-foreground">Purpose</div>
                  <p className="mt-1">{prompt.purpose}</p>
                </div>
                {prompt.expectedOutput ? (
                  <div>
                    <div className="font-medium text-foreground">Expected output</div>
                    <p className="mt-1">{prompt.expectedOutput}</p>
                  </div>
                ) : null}
              </CardContent>
            </Card>

          )}

          {!isSupport && placeholders.length > 0 ? (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base">Customize before copying</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Replace these placeholders with your own context before you run the prompt.
                </p>
                <div className="flex flex-wrap gap-2">
                  {placeholders.map((token) => (
                    <Badge key={token} variant="outline" className="rounded-full">
                      {token}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : null}

          {!isSupport && (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base">Works well with</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {prompt.modelCompatibility.map((model) => (
                  <div key={model} className="rounded-xl border px-3 py-2 text-sm">
                    {model}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Variations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {prompt.variations.map((variation) => (
              <div
                key={variation}
                className="flex items-start justify-between gap-3 rounded-xl border p-3"
              >
                <div className="text-sm">{variation}</div>
                <CopyButton text={variation} analyticsEvent="prompt_copy" label="Copy" className="rounded-xl" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {sections.length > 0 ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {sections.map((section) => (
            <Card key={section.key} className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base">{section.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed text-muted-foreground">
                {section.body}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      <div className="mt-8 grid gap-4">
        {inCollections.length > 0 ? (
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Appears in collections</CardTitle>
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
              <CardTitle>Related prompts</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {related.map((relatedPrompt) => (
                <Link
                  key={relatedPrompt.id}
                  href={`/prompts/${relatedPrompt.slug}`}
                  className="block rounded-xl border p-3 hover:bg-muted/40 transition"
                >
                  <div className="font-medium">{relatedPrompt.title}</div>
                  <div className="text-sm text-muted-foreground">{relatedPrompt.purpose}</div>
                </Link>
              ))}
            </CardContent>
          </Card>
        ) : null}
      </div>

      <Card className="mt-6 rounded-2xl">
        <CardHeader>
          <CardTitle>Explore more</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Link
            href="/prompts"
            className="rounded-full border px-3 py-1 text-sm hover:bg-muted/40 transition"
          >
            Browse all prompts
          </Link>

          <Link
            href="/tags"
            className="rounded-full border px-3 py-1 text-sm hover:bg-muted/40 transition"
          >
            Browse tags
          </Link>

          {prompt.tags.slice(0, 3).map((tag) => {
            const label = tag.trim();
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
