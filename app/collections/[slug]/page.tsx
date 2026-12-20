import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DATA,
  getCollectionBySlug,
  resolveCollectionItems,
  getRelatedCollections,
  hrefFor,
} from "@/lib/data";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS, NOINDEX_NOFOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";
import { SaveButton } from "@/components/save-button";
import { TrackRecent } from "@/components/track-recent";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return DATA.collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollectionBySlug(slug);

  if (!c) {
    return {
      title: "Collection not found",
      robots: NOINDEX_NOFOLLOW_ROBOTS,
    };
  }

  // Sanitize and ensure title/description are not empty
  const baseTitle = c.title?.trim() || "Unnamed Collection";
  const baseDescription = c.description?.trim() || "AI tool collection";
  
  const title = baseTitle;
  const socialTitle = `${title} | Xavkit`;
  const description = baseDescription.slice(0, 160);
  const url = absoluteUrl(`/collections/${c.slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: resolveCollectionItems(c).length ? INDEXABLE_ROBOTS : NOINDEX_FOLLOW_ROBOTS,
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

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params;
  const c = getCollectionBySlug(slug);
  if (!c) return notFound();

  const relatedCollections = getRelatedCollections(c.id, 6);
  const items = resolveCollectionItems(c);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <TrackRecent
        kind="collection"
        id={c.id}
        slug={c.slug}
        title={c.title}
        subtitle={c.description}
      />

      <div className="flex flex-wrap gap-2">
        {c.tags.map((t) => {
          const tag = t.trim();
          const tagSlug = encodeURIComponent(tag.toLowerCase());
          return (
            <Link key={tagSlug} href={`/tags/${tagSlug}`}>
              <Badge variant="secondary" className="rounded-full">
                {tag}
              </Badge>
            </Link>
          );
        })}
      </div>

      <h1 className="mt-4 text-3xl font-semibold">{c.title}</h1>
      <p className="mt-2 text-muted-foreground">{c.description}</p>

      <div className="mt-4 flex items-center gap-2">
        <SaveButton kind="collection" id={c.id} className="rounded-xl" />
      </div>

      <div className="mt-6 grid gap-3">
        {!items.length && <p className="rounded-xl border p-4 text-sm">This collection is under editorial review. Explore <Link href="/guides" className="underline">current guides</Link> or <Link href="/labs" className="underline">Xavkit Labs</Link>.</p>}
        {items.map((x, i) => {
          const { item, kind } = x;
          if (!item) return null;
          const itemSlug = item.slug;

          const title =
            kind === "tool"
              ? item.name
              : kind === "prompt"
              ? item.title
              : item.headline;

          const subtitle =
            kind === "tool"
              ? item.oneLiner
              : kind === "prompt"
              ? item.purpose
              : item.tldr;

          return (
            <Link
              key={`${kind}-${item.id}`}
              href={hrefFor(kind, itemSlug)}
              className="block"
            >
              <Card className="rounded-2xl hover:bg-muted/40 transition">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge variant="outline" className="rounded-full capitalize">
                      {kind}
                    </Badge>
                    <span className="line-clamp-1">
                      {i + 1}. {title}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 text-sm text-muted-foreground">
                  {subtitle}
                </CardContent>
              </Card>
            </Link>
          );
        })}

        {relatedCollections.length > 0 ? (
          <Card className="mt-8 rounded-2xl">
            <CardHeader>
              <CardTitle>More collections like this</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {relatedCollections.map((rc) => (
                <Link
                  key={rc.id}
                  href={`/collections/${rc.slug}`}
                  className="block rounded-xl border p-3 hover:bg-muted/40 transition"
                >
                  <div className="font-medium">{rc.title}</div>
                  <div className="text-sm text-muted-foreground">
                    {rc.description}
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
