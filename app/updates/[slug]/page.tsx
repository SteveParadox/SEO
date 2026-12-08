import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  DATA,
  getUpdateBySlug,
  getRelatedUpdates,
  findCollectionsContaining,
} from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS, NOINDEX_NOFOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";
import { SaveButton } from "@/components/save-button";
import { TrackRecent } from "@/components/track-recent";
import { JsonLd } from "@/components/json-ld";
import { buildUpdateArticleSchema, buildUpdateOpenGraphDates } from "@/lib/update-article-seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return DATA.updates.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const u = getUpdateBySlug(slug);

  if (!u) {
    return {
      title: "Update not found",
      robots: NOINDEX_NOFOLLOW_ROBOTS,
    };
  }

  if (u.archived) return {
    title: u.headline, description: u.tldr,
    alternates: { canonical: absoluteUrl(`/updates/${u.slug}`) },
    robots: NOINDEX_FOLLOW_ROBOTS,
  };

  // Sanitize and ensure title/description are not empty
  const baseHeadline = u.headline?.trim() || "Model Update";
  const baseTldr = u.tldr?.trim() || "AI model update";
  
  const title = baseHeadline;
  const socialTitle = `${title} | Xavkit`;
  const description = baseTldr.slice(0, 160);
  const url = absoluteUrl(`/updates/${u.slug}`);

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
      ...buildUpdateOpenGraphDates(u),
      
      tags: u.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}

export default async function UpdatePage({ params }: PageProps) {
  const { slug } = await params;
  const u = getUpdateBySlug(slug);

  if (!u) return notFound();

  if (u.archived) return <div className="mx-auto max-w-3xl space-y-5 px-4 py-12">
    <h1 className="text-3xl font-semibold">{u.headline}</h1>
    <p>This historical article is withheld pending verification of its original sources. The URL is preserved for existing readers and saved links.</p>
    <p>Browse <Link className="underline" href="/guides">current guides</Link>, <Link className="underline" href="/labs">reproducible experiments</Link> or our <Link className="underline" href="/editorial-policy">editorial methodology</Link>.</p>
  </div>;

  const related = getRelatedUpdates(u.id, 6).filter(item => !item.archived);
  const inCollections = findCollectionsContaining({ kind: "update", id: u.id });
  const pageUrl = absoluteUrl(`/updates/${u.slug}`);
  const articleSchema = buildUpdateArticleSchema(u, pageUrl);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <JsonLd data={articleSchema} />
      <TrackRecent
        kind="update"
        id={u.id}
        slug={u.slug}
        title={u.headline}
        subtitle={u.tldr}
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="rounded-full">
          {u.model}
        </Badge>

        {u.tags.map((t) => {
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

      <h1 className="mt-4 text-3xl font-semibold">{u.headline}</h1>
      <p className="mt-2 text-muted-foreground">{u.tldr}</p>

      <div className="mt-4 flex items-center gap-2">
        <SaveButton kind="update" id={u.id} className="rounded-xl" />
      </div>

      {u.announcedAtISO ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Announced: {u.announcedAtISO} · Published on Xavkit: {u.publishedAtISO ?? "Not recorded"} · Last editorial update: {u.updatedAtISO}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4">
        {u.context ? (
          <Card className="rounded-2xl">
            <CardHeader><CardTitle>{u.announcedAtISO ? "What happened" : "Context and evidence"}</CardTitle></CardHeader>
            <CardContent className="text-sm leading-relaxed">{u.context}</CardContent>
          </Card>
        ) : null}
        {u.why ? (
          <Card className="rounded-2xl">
            <CardHeader><CardTitle>Why it matters</CardTitle></CardHeader>
            <CardContent className="text-sm leading-relaxed">{u.why}</CardContent>
          </Card>
        ) : null}
        {u.sources?.length ? (
          <Card className="rounded-2xl">
            <CardHeader><CardTitle>Official sources</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {u.sources.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer"
                  className="block text-sm underline underline-offset-4 hover:text-primary">
                  {source.label}
                </a>
              ))}
            </CardContent>
          </Card>
        ) : null}

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>{u.announcedAtISO ? "What changed" : "Practical takeaways"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {u.whatChanged.map((x) => (
              <div key={x}>• {x}</div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Who it affects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {u.whoItAffects.map((x) => (
              <div key={x}>• {x}</div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>What to do now</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {u.whatToDoNow.map((x) => (
              <div key={x}>• {x}</div>
            ))}
          </CardContent>
        </Card>

        <div className="mt-8 grid gap-4">
          {inCollections.length > 0 ? (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Appears in collections</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {inCollections.map((c) => (
                  <Link
                    key={c.id}
                    href={`/collections/${c.slug}`}
                    className="block rounded-xl border p-3 hover:bg-muted/40 transition"
                  >
                    <div className="font-medium">{c.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {c.description}
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {related.length > 0 ? (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Related updates</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2">
                {related.map((ru) => (
                  <Link
                    key={ru.id}
                    href={`/updates/${ru.slug}`}
                    className="block rounded-xl border p-3 hover:bg-muted/40 transition"
                  >
                    <div className="font-medium">{ru.headline}</div>
                    <div className="text-sm text-muted-foreground">{ru.tldr}</div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Explore more</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Link
              href="/updates"
              className="rounded-full border px-3 py-1 text-sm hover:bg-muted/40 transition"
            >
              Browse all updates
            </Link>

            <Link
              href="/tags"
              className="rounded-full border px-3 py-1 text-sm hover:bg-muted/40 transition"
            >
              Browse tags
            </Link>

            {u.tags.slice(0, 3).map((t) => {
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
    </div>
  );
}
