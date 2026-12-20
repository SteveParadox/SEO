import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorDirectory } from "@/components/calculator-directory";
import { JsonLd } from "@/components/json-ld";
import { calculatorLinks, calculatorPath, pricingReviewDate } from "@/lib/calculators/links";
import { INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS, absoluteUrl } from "@/lib/seo";

const title = "AI cost calculators for video, APIs, subscriptions and GPUs";
const description = "Estimate Kling credits, budget a Higgsfield shoot, compare AI subscriptions or calculate API and cloud GPU costs. Change the prices and export your estimate.";
const url = absoluteUrl("/calculators");
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  robots: process.env.VERCEL_ENV === "preview" ? NOINDEX_FOLLOW_ROBOTS : INDEXABLE_ROBOTS,
  openGraph: { title, description, url, siteName: "Xavkit", type: "website" },
  twitter: { card: "summary", title, description },
};

export default function Calculators() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-20 text-slate-950 sm:px-6 sm:pt-14">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CollectionPage", name: title, url, description,
        dateModified: pricingReviewDate,
        mainEntity: { "@type": "ItemList", itemListElement: [...calculatorLinks.map((link, i) => ({
          "@type": "ListItem", position: i + 1, name: link.title, url: absoluteUrl(calculatorPath(link.slug)),
        })), { "@type": "ListItem", position: calculatorLinks.length + 1, name: "Token calculator", url: absoluteUrl("/labs/llm-cost-calculator") }] },
      }}/>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">AI cost calculators</h1>
      <p className="mt-4 mb-9 max-w-2xl text-lg leading-relaxed text-slate-600">
        Estimate a project with published prices or enter a quote from your account. For a finished film, start with the running time. For a single clip, choose the service that charges you.
      </p>
      <CalculatorDirectory/>
      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="text-xl font-semibold tracking-tight">Which video calculator should I use?</h2>
          <p className="mt-3 leading-relaxed text-slate-700">Use the site that bills you. A Kling clip made through Higgsfield draws from your Higgsfield balance. The same number of credits buys different amounts of video on the two sites.</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold tracking-tight">What if my bill includes cached tokens?</h2>
          <p className="mt-3 leading-relaxed text-slate-700">Use the API calculator for a comparison at standard rates. If your invoice separates cached and uncached input, enter those quantities in the <Link className="text-blue-700 underline" href="/labs/llm-cost-calculator">token cost worksheet</Link>.</p>
        </section>
      </div>
    </div>
  );
}
