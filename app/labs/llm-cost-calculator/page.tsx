import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS } from "@/lib/seo";
import { AdvancedLabPage } from "@/components/advanced-lab-page";

export const metadata: Metadata = {
  title: "LLM token cost calculator for custom and cached rates",
  description: "Enter your own input, cached input and output rates to check inference costs per request and across a batch.",
  alternates: { canonical: absoluteUrl("/labs/llm-cost-calculator") },
  robots: process.env.VERCEL_ENV === "preview" ? NOINDEX_FOLLOW_ROBOTS : INDEXABLE_ROBOTS,
};

export default function Page() {
  return (
    <>
      <aside className="mx-auto max-w-4xl px-4 pt-6 text-sm text-slate-600">
        Use this lab to check a bill against your own rates. To price the same workload across models,{" "}
        <Link href="/calculators/ai-api-cost-calculator" className="text-[#1748dd] underline underline-offset-2">
          compare AI API costs
        </Link>.
      </aside>
      <AdvancedLabPage slug="llm-cost-calculator" />
    </>
  );
}
