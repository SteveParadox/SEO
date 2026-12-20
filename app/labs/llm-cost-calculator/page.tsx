import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS } from "@/lib/seo";
import { AdvancedLabPage } from "@/components/advanced-lab-page";
import { TokenCounter } from "@/components/token-counter";

export const metadata: Metadata = {
  title: "Token calculator and LLM cost estimator",
  description: "Count text tokens in your browser with o200k_base. Estimate LLM costs per request or batch using your own input, cached input and output rates.",
  alternates: { canonical: absoluteUrl("/labs/llm-cost-calculator") },
  robots: process.env.VERCEL_ENV === "preview" ? NOINDEX_FOLLOW_ROBOTS : INDEXABLE_ROBOTS,
};

export default function Page() {
  return (
    <>
      <TokenCounter />
      <nav aria-label="Token pricing" className="mx-auto flex max-w-4xl flex-wrap gap-x-6 gap-y-3 px-4 pt-5 text-sm font-medium text-blue-700 underline underline-offset-2">
        <a href="#custom-rates">Calculate with your own rates</a>
        <Link href="/calculators/ai-api-cost-calculator">Compare AI API costs</Link>
      </nav>
      <div id="custom-rates" className="scroll-mt-16">
        <AdvancedLabPage slug="llm-cost-calculator" />
      </div>
    </>
  );
}
