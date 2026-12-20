import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getAlternativePageDataBySlug } from "@/lib/alternatives";
import { INDEXABLE_ROBOTS, absoluteUrl } from "@/lib/seo";

const title = "Software alternatives and migration guides";
const description = "Compare replacements for Linear, Streamlabs, Square and other tools. Check what happens to your files, reports or costs before you switch.";
const url = absoluteUrl("/alternatives");
export const metadata: Metadata = {
  title, description, alternates: { canonical: url }, robots: INDEXABLE_ROBOTS,
  openGraph: { title, description, url, siteName: "Xavkit", type: "website" },
  twitter: { card: "summary", title, description },
};

const groups = [
  ["Work and research", ["linear", "cal-com", "mendeley", "alfred", "spotlight"]],
  ["Recording and streaming", ["streamlabs", "riverside", "podcastle", "zencastr"]],
  ["Design and diagrams", ["figma", "adobe-xd", "affinity-designer", "excalidraw"]],
  ["Websites and payments", ["square", "google-domains", "bluehost"]],
  ["Analytics and automation", ["posthog", "mixpanel", "make", "langfuse", "helicone"]],
] as const;

export default function AlternativesIndexPage() {
  return <div className="mx-auto max-w-5xl px-5 py-10 text-slate-950 sm:py-16">
    <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Software alternatives</h1>
    <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">
      Pick the product you use today. Each guide gives you a small job to try in the replacement, with a worksheet to record what worked.
    </p>
    <div className="mt-10">
      {groups.map(([label, slugs]) => <section key={label} className="grid border-t border-slate-300 py-7 md:grid-cols-[13rem_1fr] md:gap-10">
        <h2 className="text-lg font-semibold tracking-tight text-slate-600">{label}</h2>
        <ul className="divide-y divide-slate-200">
          {slugs.map(slug => {
            const page = getAlternativePageDataBySlug(slug);
            return page && <li key={slug}>
              <Link href={`/alternatives/${slug}`} className="group flex items-start justify-between gap-4 py-4 md:pt-2 md:pb-5">
                <div>
                  <h3 className="font-semibold text-[#1748dd] group-hover:underline">{page.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-700">{page.description}</p>
                </div>
                <ArrowUpRight className="mt-1 size-4 shrink-0 text-slate-500" aria-hidden />
              </Link>
            </li>;
          })}
        </ul>
      </section>)}
    </div>
    <p className="border-t pt-6">Looking for another product? <Link className="text-[#1748dd] underline" href="/tools">Browse the directory</Link> for shorter comparisons.</p>
  </div>;
}
