import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, INDEXABLE_ROBOTS, NOINDEX_FOLLOW_ROBOTS } from "@/lib/seo";
import { AdvancedLabPage } from "@/components/advanced-lab-page";

export const metadata: Metadata = {
  title: "Quantization and LLM memory calculator",
  description: "Estimate packed weight memory and dense transformer KV cache for a specified architecture, precision and context.",
  alternates: { canonical: absoluteUrl("/labs/model-memory-calculator") },
  robots: process.env.VERCEL_ENV === "preview" ? NOINDEX_FOLLOW_ROBOTS : INDEXABLE_ROBOTS,
};

export default function Page() {
  return (
    <>
      <aside className="mx-auto max-w-4xl px-4 pt-6 text-sm text-slate-600">
        Once you know how much memory your model needs,{" "}
        <Link href="/calculators/gpu-cloud-cost-calculator" className="text-[#1748dd] underline underline-offset-2">
          compare cloud GPU rental costs
        </Link>{" "}
        for your expected runtime.
      </aside>
      <AdvancedLabPage slug="model-memory-calculator" />
    </>
  );
}
