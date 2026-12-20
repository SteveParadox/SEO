import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolComparisonBuilder } from "@/components/tool-comparison-builder";
import { INDEXABLE_ROBOTS, absoluteUrl } from "@/lib/seo";

const title = "Compare AI tools side by side";
const description =
  "Compare two or three tools by pricing tier, common uses and limitations. Share your shortlist or calculate the cost of an individual subscription.";
const url = absoluteUrl("/compare-tools");

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  robots: INDEXABLE_ROBOTS,
  openGraph: { title, description, url, type: "website", siteName: "Xavkit" },
  twitter: { card: "summary", title, description },
};

const examples = [
  { href: "/comparisons/chatgpt-vs-claude-vs-gemini", label: "ChatGPT, Claude and Gemini" },
  { href: "/comparisons/cursor-vs-vscode-ai-vs-jetbrains-ai", label: "Cursor, VS Code and JetBrains AI" },
  { href: "/comparisons/perplexity-vs-kagi-vs-google", label: "Perplexity, Kagi and Google" },
];

export default function CompareToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-9 text-slate-950 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-slate-700">
        Choose two or three tools to compare their features and limitations. To see what you’d pay,
        use the <Link href="/calculators/ai-subscription-comparison" className="text-[#1748dd] underline underline-offset-4">subscription calculator</Link> or
        {" "}<Link href="/calculators/ai-api-cost-calculator" className="text-[#1748dd] underline underline-offset-4">compare API costs</Link>.
      </p>

      <div className="mt-8">
        <Suspense fallback={<p className="text-slate-600">Loading the comparison table…</p>}>
          <ToolComparisonBuilder />
        </Suspense>
      </div>

      <div className="mt-12 grid gap-8 border-t pt-8 md:grid-cols-[1.4fr_1fr]">
        <section className="space-y-3 leading-relaxed text-slate-700">
          <h2 className="text-xl font-semibold text-slate-950">How to read the scores</h2>
          <p>
            Each score uses the product’s directory entry. For example, if you choose “Entry cost”,
            the pricing tier accounts for 70% of the score. Two apps with a free tier can earn
            the same pricing points even when their paid plans cost very different amounts.
          </p>
          <p>
            Descriptions with more use cases can score higher for versatility. Try the same task
            in each app to check whether those extra features help. For a writing assistant, that
            might mean shortening a client brief while keeping every deadline intact.
          </p>
        </section>
        <nav aria-label="More comparisons">
          <h2 className="text-xl font-semibold">Comparison guides</h2>
          <ul className="mt-3 space-y-3 text-[#1748dd]">
            {examples.map(({ href, label }) => (
              <li key={href}><Link href={href} className="hover:underline">{label}</Link></li>
            ))}
            <li><Link href="/comparisons" className="font-semibold hover:underline">All comparisons</Link></li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
