import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CalculatorSponsor } from "@/components/calculator-sponsor";
import { CostWorkbench } from "@/components/cost-workbench";
import { JsonLd } from "@/components/json-ld";
import { calculators, findCalculator } from "@/lib/calculators";
import { pricingReviewDate, calculatorLinks, calculatorPath } from "@/lib/calculators/links";
import { INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS, NOINDEX_NOFOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return calculators.map(({ slug }) => ({ slug }));
}

const titles: Record<string, string> = {
  "ai-video-production-cost-calculator": "AI video production cost calculator | Shots and retakes",
  "video-bitrate-calculator": "Video bitrate calculator | File size and storage",
  "ai-api-cost-calculator": "AI API cost calculator | OpenAI, Claude and Gemini",
  "kling-credit-calculator": "Kling AI credit calculator | Clips per balance",
  "higgsfield-video-cost-calculator": "Higgsfield video cost calculator | Credits per clip",
  "ai-subscription-comparison": "AI subscription comparison | Monthly vs annual cost",
  "gpu-cloud-cost-calculator": "GPU cloud cost calculator | H100 and B200 pricing",
};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const { slug } = await params;
  const calc = findCalculator(slug);
  if (!calc) return {title: "Calculator unavailable", robots: NOINDEX_NOFOLLOW_ROBOTS};
  const title = titles[slug] || calc.title;
  const { description } = calc;
  const url = absoluteUrl(calculatorPath(slug));
  return {
    title, description, alternates: { canonical: url },
    robots: process.env.VERCEL_ENV === "preview" ? NOINDEX_FOLLOW_ROBOTS : INDEXABLE_ROBOTS,
    openGraph: { title, description, url, siteName: "Xavkit", type: "website" },
    twitter: { card: "summary", title, description },
  };
}

const nextStep: Record<string, [string, string]> = {
  "ai-api-cost-calculator": ["/labs/llm-cost-calculator", "Include cached tokens in your budget"],
  "ai-subscription-comparison": ["/comparisons/chatgpt-vs-claude-vs-gemini", "Compare ChatGPT, Claude and Gemini features"],
  "gpu-cloud-cost-calculator": ["/labs/model-memory-calculator", "Check how much GPU memory your model needs"],
  "kling-credit-calculator": ["/calculators/ai-video-production-cost-calculator", "Budget a full film, including retakes"],
  "ai-video-production-cost-calculator": ["/calculators/video-bitrate-calculator", "Plan storage for the footage and backups"],
  "video-bitrate-calculator": ["/calculators/ai-video-production-cost-calculator", "Estimate the production cost of your video"],
  "higgsfield-video-cost-calculator": ["/calculators/ai-video-production-cost-calculator", "Budget a full video with editing and sound"],
};

export default async function CalculatorPage({ params }: Props) {
  const { slug } = await params;
  const calc = findCalculator(slug);
  if (!calc) notFound();
  const { title, description, sources, sections } = calc;
  const [nextHref, nextText] = nextStep[slug] ?? ["/calculators", "All calculators"];
  const storage = slug === "video-bitrate-calculator";
  const sourceLabel = storage ? "Sources and units" : "Pricing sources";
  return (
    <div className="border-t border-slate-100 bg-[#f7f9fc] text-slate-950">
      <div className="mx-auto max-w-6xl px-4 pt-7 pb-16 sm:px-6 sm:pt-10">
        <JsonLd data={{
          "@context":"https://schema.org", "@type":"WebApplication",
          name: title, description, url: absoluteUrl(calculatorPath(slug)),
          operatingSystem:"Any", applicationCategory:storage ? "MultimediaApplication" : "FinanceApplication",
          browserRequirements:"Requires JavaScript for interactive estimates",
          isAccessibleForFree:true, offers:{"@type":"Offer", price:"0", priceCurrency:"USD"},
          dateModified: pricingReviewDate, publisher:{"@type":"Organization",name:"Xavkit",url:absoluteUrl("/")},
          citation: sources.map(s => s.url),
        }}/>
        <h1 className="max-w-4xl text-[2rem] leading-[1.12] font-semibold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-slate-700 sm:text-lg">{description}</p>
        <p className="mt-3 mb-7 text-sm text-slate-600">{storage ? "MB · Mbps" : "USD"} · Checked <time dateTime={pricingReviewDate}>{new Date(pricingReviewDate).toLocaleDateString("en-GB",{timeZone:"UTC",day:"numeric",month:"long",year:"numeric"})}</time> · <a href="#sources" className="whitespace-nowrap text-blue-700 underline underline-offset-2">{sourceLabel}</a></p>
        <CostWorkbench key={slug} slug={slug}/>
        <CalculatorSponsor slug={slug}/>
        <div className="mt-12 grid items-start gap-10 border-t border-slate-200 pt-9 md:grid-cols-[1.6fr_1fr] md:gap-16">
          <article className="space-y-8">
            {sections.map(s => <section key={s.title}>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{s.title}</h2>
              <p className="mt-2 leading-7 text-slate-700">{s.body}</p>
            </section>)}
            {slug === "ai-api-cost-calculator" && <p><Link href="/labs/llm-cost-calculator#token-counter" className="text-blue-700 underline">Count tokens in a sample prompt</Link> before setting the input size.</p>}
            <Link href={nextHref} className="inline-block font-medium text-blue-700 hover:underline">{nextText}</Link>
          </article>
          <aside className="text-[.96rem] leading-6">
            <h2 id="sources" className="scroll-mt-24 text-lg font-semibold">{sourceLabel}</h2>
            <ul className="mt-3 space-y-3">{sources.map(source =>
              <li key={source.url}><a href={source.url} className="text-blue-700 hover:underline" target="_blank" rel="noopener noreferrer">
                {source.name} <ExternalLink className="inline" size={14}/>
              </a></li>)}</ul>
            {storage ? <p className="mt-5 text-slate-600"><Link href="/contact#corrections" className="underline">Report a calculation error</Link></p> :
            <p className="mt-5 text-slate-600">Prices can change. <Link className="underline" href="/contact#corrections">Report a different rate</Link> with the plan and region.</p>}
            <h2 className="mt-8 border-t border-slate-200 pt-6 text-lg font-semibold">Other calculators</h2>
            <ul className="mt-3 space-y-3">{calculatorLinks.filter(c=>c.slug!==slug).map(c =>
              <li key={c.slug}><Link className="text-blue-700 hover:underline" href={calculatorPath(c.slug)}>{c.title}</Link></li>)}</ul>
          </aside>
        </div>
      </div>
    </div>
  );
}
