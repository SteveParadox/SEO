import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { topicGuide } from "@/lib/topic-guides";
import { JsonLd } from "@/components/json-ld";
import {
  DATA, PUBLIC_UPDATES,
  getItemsByTag,
  getRelatedTags,
  getTagKindCounts,
  hrefFor,
  getLatestUpdatedForTag,
} from "@/lib/data";
import {
  INDEXABLE_ROBOTS,
  NOINDEX_FOLLOW_ROBOTS,
  NOINDEX_NOFOLLOW_ROBOTS,
  absoluteUrl,
} from "@/lib/seo";

type PageProps = {
  params: Promise<{ tag: string }>;
};

type TagItem = ReturnType<typeof getItemsByTag>[number];

const KIND_LABELS: Record<TagItem["kind"], string> = {
  tool: "Tool",
  prompt: "Prompt",
  update: "Update",
  collection: "Collection",
  comparison: "Comparison",
  best: "Best List",
};

function titleCase(input: string) {
  return input
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(" ");
}

function normalizeTag(raw: string) {
  return decodeURIComponent(raw).trim().toLowerCase();
}

function sortTagItems(items: TagItem[]) {
  const order: Record<TagItem["kind"], number> = {
    best: 0,
    comparison: 1,
    collection: 2,
    tool: 3,
    prompt: 4,
    update: 5,
  };

  return [...items].sort((a, b) => {
    const byKind = order[a.kind] - order[b.kind];
    if (byKind !== 0) return byKind;
    return a.title.localeCompare(b.title);
  });
}

export function generateStaticParams() {
  const set = new Set<string>();

  for (const t of DATA.tools) for (const tag of t.tags ?? []) set.add(tag.trim().toLowerCase());
  for (const p of DATA.prompts) for (const tag of p.tags ?? []) set.add(tag.trim().toLowerCase());
  for (const u of PUBLIC_UPDATES) for (const tag of u.tags ?? []) set.add(tag.trim().toLowerCase());
  for (const c of DATA.collections) for (const tag of c.tags ?? []) set.add(tag.trim().toLowerCase());
  for (const c of DATA.comparisons) for (const tag of c.tags ?? []) set.add(tag.trim().toLowerCase());
  for (const b of DATA.bestPages) for (const tag of b.tags ?? []) set.add(tag.trim().toLowerCase());

  return Array.from(set).map((tag) => ({
    tag: encodeURIComponent(tag),
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag: rawTag } = await params;
  const tag = normalizeTag(rawTag);

  if (!tag) {
    return {
      title: "Tag not found - Xavkit",
      robots: NOINDEX_NOFOLLOW_ROBOTS,
    };
  }

  const items = getItemsByTag(tag);
  if (!items.length) {
    return {
      title: "Tag not found - Xavkit",
      robots: NOINDEX_NOFOLLOW_ROBOTS,
    };
  }

  const displayTag = titleCase(tag).trim();
  const editorial = topicGuide(tag);
  const title = editorial?.title ?? `${displayTag} resources`;
  const description = editorial ? `${editorial.intro.split(". ")[0]}. ${editorial.label}.` : `Browse ${items.length} entries tagged ${displayTag}.`;
  const url = absoluteUrl(`/tags/${encodeURIComponent(tag)}`);
  const shouldIndex = items.length >= 2 && Boolean(editorial);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: shouldIndex ? INDEXABLE_ROBOTS : NOINDEX_FOLLOW_ROBOTS,
    openGraph: {
      title,
      description,
      url,
      siteName: "Xavkit",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function TagPage({ params }: PageProps) {
  const { tag: rawTag } = await params;

  const tag = normalizeTag(rawTag);
  if (!tag) return notFound();

  const items = getItemsByTag(tag);
  if (!items.length) return notFound();

  const displayTag = titleCase(tag);
  const sortedItems = sortTagItems(items);
  const kindCounts = getTagKindCounts(tag);
  const relatedTags = getRelatedTags(tag, 8);
  const latestUpdate = getLatestUpdatedForTag(tag);
  const pageUrl = absoluteUrl(`/tags/${encodeURIComponent(tag)}`);
  const editorial = topicGuide(tag);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${displayTag} resources`,
    description: editorial?.intro,
    url: pageUrl,
    dateModified: latestUpdate ?? undefined,
    isPartOf: absoluteUrl("/tags"),
    about: displayTag,
    mainEntity: sortedItems.map((item) => ({
      "@type": "ListItem",
      name: item.title,
      url: absoluteUrl(hrefFor(item.kind, item.slug)),
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd data={collectionSchema} />

      <Link href="/tags" className="text-sm font-medium text-[#1748dd] hover:underline">All topics</Link>
      <h1 className="mt-4 text-3xl font-semibold">{editorial?.title ?? displayTag}</h1>
      {editorial && <div className="mt-4 max-w-2xl leading-7">
        <p>{editorial.intro}</p>
        <Link href={editorial.href} className="mt-3 inline-block font-semibold text-[#1748dd] hover:underline">{editorial.label}</Link>
      </div>}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <div className="text-sm text-muted-foreground">Matched pages</div>
            <div className="mt-2 text-3xl font-semibold">{items.length}</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <div className="text-sm text-muted-foreground">Content types</div>
            <div className="mt-2 text-3xl font-semibold">{kindCounts.length}</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <div className="text-sm text-muted-foreground">Latest update</div>
            <div className="mt-2 text-lg font-semibold">
              {latestUpdate
                ? new Date(`${latestUpdate}T00:00:00`).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "N/A"}
            </div>
          </CardContent>
        </Card>

      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.6fr_minmax(0,0.9fr)]">
        <div className="grid gap-4 md:grid-cols-2">
          {sortedItems.map((item) => (
            <Link key={`${item.kind}-${item.id}`} href={hrefFor(item.kind, item.slug)} className="block">
              <Card className="h-full rounded-2xl hover:bg-muted/40 transition">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Badge variant="outline" className="rounded-full capitalize">
                      {KIND_LABELS[item.kind]}
                    </Badge>
                    <span className="line-clamp-1">{item.title}</span>
                  </CardTitle>
                </CardHeader>

                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground line-clamp-3">{item.subtitle}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid gap-4 self-start">
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base">Content mix</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {kindCounts.map(({ kind, count }) => (
                <div key={kind} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm">
                  <span>{KIND_LABELS[kind]}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {relatedTags.length > 0 ? (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base">Related tags</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {relatedTags.map(({ tag: relatedTag, count }) => {
                  const slug = encodeURIComponent(relatedTag);
                  return (
                    <Link key={slug} href={`/tags/${slug}`}>
                      <Badge variant="secondary" className="rounded-full">
                        {titleCase(relatedTag)} {count > 1 ? `(${count})` : ""}
                      </Badge>
                    </Link>
                  );
                })}
              </CardContent>
            </Card>
          ) : null}

          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base">Explore further</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              <Link href="/tags" className="rounded-full border px-3 py-1 hover:bg-muted/40 transition">
                All tags
              </Link>
              <Link href="/tools" className="rounded-full border px-3 py-1 hover:bg-muted/40 transition">
                Tools
              </Link>
              <Link href="/prompts" className="rounded-full border px-3 py-1 hover:bg-muted/40 transition">
                Prompts
              </Link>
              <Link href="/best" className="rounded-full border px-3 py-1 hover:bg-muted/40 transition">
                Best lists
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
