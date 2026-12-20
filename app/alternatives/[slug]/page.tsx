import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { EvaluationWorksheet } from "@/components/evaluation-worksheet";
import { getAlternativePageDataBySlug, getAlternativePageStaticSlugs } from "@/lib/alternatives";
import { INDEXABLE_ROBOTS, NOINDEX_NOFOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAlternativePageStaticSlugs().map(slug => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = getAlternativePageDataBySlug((await params).slug);
  if (!page) return { title: "Guide unavailable", robots: NOINDEX_NOFOLLOW_ROBOTS };
  const { title, description } = page;
  const url = absoluteUrl(`/alternatives/${page.source.slug}`);
  return {
    title, description, alternates: { canonical: url }, robots: INDEXABLE_ROBOTS,
    openGraph: { title, description, url, siteName: "Xavkit", type: "article", modifiedTime: page.revisedAt },
    twitter: { card: "summary", title, description },
  };
}

const extraLinks: Record<string, [string, string]> = {
  streamlabs: ["/calculators/video-bitrate-calculator", "Estimate recording size from bitrate"],
  riverside: ["/calculators/video-bitrate-calculator", "Budget storage for separate camera files"],
  langfuse: ["/labs/embedding-evaluation", "Run a retrieval experiment"],
  helicone: ["/calculators/ai-api-cost-calculator", "Estimate API costs from the token count"],
  "google-domains": ["/alternatives/bluehost", "Moving your hosting as well?"],
  bluehost: ["/alternatives/google-domains", "Check domain ownership before a transfer"],
};

export default async function AlternativesPage({ params }: PageProps) {
  const page = getAlternativePageDataBySlug((await params).slug);
  if (!page) return notFound();
  const { source, title, guide, revisedAt, description } = page;
  const { slug } = source;
  const url = absoluteUrl(`/alternatives/${slug}`);
  const extra = extraLinks[slug];
  const crumbs = [["Home", "/"], ["Alternatives", "/alternatives"], [source.name, `/alternatives/${slug}`]];
  return <article className="mx-auto max-w-4xl px-5 py-9 text-slate-950 sm:py-14">
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: crumbs.map(([name, path], i) => ({
        "@type": "ListItem", position: i + 1, name, item: absoluteUrl(path),
      })),
    }} />
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "Article", headline: title,
      description, mainEntityOfPage: url, dateModified: revisedAt,
      publisher: { "@type": "Organization", name: "Xavkit", url: absoluteUrl("/") },
      citation: guide.sources.map(item => item.url),
    }} />
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-2 text-sm text-slate-600">
      <Link href="/" className="hover:underline">Home</Link> / <Link href="/alternatives" className="hover:underline">Alternatives</Link> / {source.name}
    </nav>
    <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h1>
    <p className="mt-5 max-w-prose text-lg leading-8 text-slate-800">{guide.summary}</p>
    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
      <a href="#worksheet" className="rounded-lg bg-[#1748dd] px-4 py-3 font-semibold text-white hover:bg-blue-800">Try the worksheet</a>
      <a href="#sources" className="font-medium text-[#1748dd] hover:underline">Sources</a>
      <span className="text-slate-600">Updated <time dateTime={revisedAt}>{new Date(revisedAt).toLocaleDateString("en-GB", {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})}</time></span>
    </div>
    <section className="mt-10">
      <h2 className="text-2xl font-semibold tracking-tight">Which one fits?</h2>
      <div className="mt-4 divide-y border-y">
        {guide.choices.map(choice => <div key={choice.name} className="grid gap-2 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
          <h3 className="font-semibold">{choice.name}</h3>
          <div className="space-y-2 leading-7"><p>{choice.fit}</p><p className="text-slate-600">{choice.tradeoff}</p></div>
        </div>)}
      </div>
    </section>
    <section id="worksheet" className="mt-10 scroll-mt-24">
      <h2 className="text-2xl font-semibold tracking-tight">{guide.heading}</h2>
      <EvaluationWorksheet key={slug} checks={guide.checks} choices={guide.choices} />
    </section>
    <section id="sources" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-semibold">Sources</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">We used the documentation below to design the checks. The worksheet records your own results. <Link href="/editorial-policy" className="underline">Editorial policy</Link></p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[#1748dd]">
        {guide.sources.map(({ url, label }) => <li key={url}><a href={url} className="underline underline-offset-4">{label}</a></li>)}
      </ul>
    </section>
    <nav aria-label="Related reading" className="mt-9 flex flex-wrap gap-5 border-t pt-5 text-sm font-medium text-[#1748dd]">
      {extra && <Link className="hover:underline" href={extra[0]}>{extra[1]}</Link>}
      {guide.next.map(link => <Link key={link.href} className="hover:underline" href={link.href}>{link.label}</Link>)}
      <Link href={`/tools/${slug}`} className="hover:underline">{source.name} profile</Link>
    </nav>
  </article>;
}
